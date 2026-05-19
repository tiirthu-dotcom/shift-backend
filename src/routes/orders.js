const express = require('express');
const { body, validationResult } = require('express-validator');
const prisma = require('../lib/prisma');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// All order routes require authentication
router.use(requireAuth);

// ─── POST /api/orders ──────────────────────────────────────────────────────────
// Create a new order (one order per store — frontend splits multi-store carts)
router.post('/', [
  body('storeId').notEmpty(),
  body('address').trim().notEmpty().withMessage('Delivery address is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('items').isArray({ min: 1 }).withMessage('Order must have at least one item'),
  body('items.*.productId').notEmpty(),
  body('items.*.qty').isInt({ min: 1 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { storeId, address, phone, items } = req.body;
  const customerId = req.dbUser?.id;
  if (!customerId) return res.status(401).json({ message: 'User record not found' });

  try {
    // Verify store exists
    const store = await prisma.store.findFirst({ where: { OR: [{ id: storeId }, { slug: storeId }] } });
    if (!store) return res.status(404).json({ message: 'Store not found' });

    // Fetch current prices for all products in this order
    const productIds = items.map(i => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, storeId, inStock: true },
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({ message: 'One or more products are unavailable' });
    }

    // Build a price map
    const priceMap = Object.fromEntries(products.map(p => [p.id, p.price]));

    // Calculate totals
    const subtotal = items.reduce((sum, item) => {
      return sum + priceMap[item.productId] * item.qty;
    }, 0);

    const deliveryFee = subtotal >= store.freeDeliveryThreshold
      ? 0
      : store.deliveryFee;

    const taxes = parseFloat(((subtotal + deliveryFee) * 0.13).toFixed(2));
    const total = parseFloat((subtotal + deliveryFee + taxes).toFixed(2));

    // Create the order with nested items
    const order = await prisma.order.create({
      data: {
        customerId,
        storeId,
        address,
        phone,
        subtotal,
        deliveryFee,
        taxes,
        total,
        status: 'PENDING',
        items: {
          create: items.map(item => ({
            productId:   item.productId,
            qty:         item.qty,
            priceAtTime: priceMap[item.productId],
          })),
        },
      },
      include: {
        items: {
          include: { product: { select: { name: true, imageUrl: true } } },
        },
        store: { select: { name: true, logoUrl: true, deliveryTimeMin: true, deliveryTimeMax: true } },
      },
    });

    res.status(201).json(order);
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(500).json({ message: 'Could not create order' });
  }
});

// ─── GET /api/orders ───────────────────────────────────────────────────────────
// All orders for the authenticated user
router.get('/', async (req, res) => {
  const customerId = req.dbUser?.id;
  if (!customerId) return res.status(401).json({ message: 'User record not found' });

  try {
    const orders = await prisma.order.findMany({
      where: { customerId },
      include: {
        store:  { select: { name: true, logoUrl: true, slug: true } },
        items:  { include: { product: { select: { name: true, imageUrl: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch orders' });
  }
});

// ─── GET /api/orders/:id ───────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  const customerId = req.dbUser?.id;
  if (!customerId) return res.status(401).json({ message: 'User record not found' });

  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, customerId }, // scoped to customer
      include: {
        store: { select: { name: true, logoUrl: true, slug: true, address: true,
          deliveryTimeMin: true, deliveryTimeMax: true } },
        items: { include: { product: { select: { name: true, imageUrl: true, brand: true } } } },
      },
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch order' });
  }
});

// ─── PATCH /api/orders/:id/cancel ─────────────────────────────────────────────
// Customers can cancel only PENDING orders
router.patch('/:id/cancel', async (req, res) => {
  const customerId = req.dbUser?.id;
  if (!customerId) return res.status(401).json({ message: 'User record not found' });

  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, customerId },
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'PENDING') {
      return res.status(400).json({ message: 'Only pending orders can be cancelled' });
    }

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: { status: 'CANCELLED' },
    });
    // Notify anyone tracking this order in real-time
    req.app.get('io')?.to(`order:${order.id}`).emit('order:status', { orderId: order.id, status: 'CANCELLED' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Could not cancel order' });
  }
});

// ─── PATCH /api/orders/:id/status ─────────────────────────────────────────────
// Internal status updates (merchant/driver/admin only — add role check when ready)
router.patch('/:id/status', [
  body('status').isIn(['CONFIRMED','ACCEPTED','AT_STORE','PICKED_UP','EN_ROUTE','DELIVERED','CANCELLED']),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  // TODO: add role guard (MERCHANT | DRIVER | ADMIN) once driver app is in place
  try {
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data:  { status: req.body.status },
    });
    // Push live update to anyone tracking this order
    req.app.get('io')?.to(`order:${order.id}`).emit('order:status', { orderId: order.id, status: order.status });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Could not update order status' });
  }
});

module.exports = router;
