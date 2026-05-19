const express = require('express');
const { body, validationResult } = require('express-validator');
const { supabase } = require('../lib/supabase');
const prisma = require('../lib/prisma');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// ─── POST /api/auth/signup ─────────────────────────────────────────────────────
router.post('/signup', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('name').trim().notEmpty().withMessage('Name is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { email, password, name, phone } = req.body;

  try {
    // 1. Create user in Supabase Auth (service role skips email confirmation)
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (authError) throw new Error(authError.message);

    // 2. Create matching record in our Postgres db
    const user = await prisma.user.create({
      data: {
        supabaseId: authData.user.id,
        email,
        name,
        phone: phone || null,
      },
    });

    // 3. Sign them in immediately to get a token
    const { data: session, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) throw new Error(signInError.message);

    res.status(201).json({
      token: session.session.access_token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  } catch (err) {
    // Handle duplicate email
    if (err.message.includes('already registered')) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    console.error('Signup error:', err.message);
    res.status(400).json({ message: err.message });
  }
});

// ─── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const user = await prisma.user.findUnique({ where: { supabaseId: data.user.id } });
    if (!user) throw new Error('User record not found — please contact support');

    res.json({
      token: data.session.access_token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  } catch (err) {
    res.status(401).json({ message: 'Invalid email or password' });
  }
});

// ─── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { supabaseId: req.user.id },
      select: { id: true, email: true, name: true, phone: true, address: true, role: true, createdAt: true },
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── PATCH /api/auth/me ────────────────────────────────────────────────────────
router.patch('/me', requireAuth, async (req, res) => {
  const { name, phone, address } = req.body;
  try {
    const user = await prisma.user.update({
      where: { supabaseId: req.user.id },
      data: { name, phone, address },
      select: { id: true, email: true, name: true, phone: true, address: true, role: true },
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Could not update profile' });
  }
});

module.exports = router;
