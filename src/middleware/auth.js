// Verifies the Supabase JWT sent in the Authorization header.
// Attaches req.user (the Supabase user) and req.dbUser (our Prisma User row).

const { supabase } = require('../lib/supabase');
const prisma = require('../lib/prisma');

module.exports = async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing or invalid Authorization header' });
  }

  const token = header.replace('Bearer ', '');

  try {
    // Ask Supabase to validate the token and return the user
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      return res.status(401).json({ message: 'Token expired or invalid — please log in again' });
    }

    req.user = data.user; // { id, email, ... }

    // Attach our Prisma User row so routes can use role etc.
    const dbUser = await prisma.user.findUnique({
      where: { supabaseId: data.user.id },
    });
    if (dbUser) req.dbUser = dbUser;

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Authentication failed' });
  }
};
