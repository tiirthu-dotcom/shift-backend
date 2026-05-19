const express = require('express');
const Stripe  = require('stripe');
const prisma  = require('../lib/prisma');
const requireAuth = require('../middleware/auth');

const router = express.Router();
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// ─── POST /api/payments/create-intent ─────────────────────────────────────────
// Creates a Stripe PaymentIntent for the cart total
// Called right before the user confirms payment on the frontend
router.post('/create-intent', requireAuth, async (req, res) => {
  const { groups } = req.body;
  // groups = [{ storeId, items: [{ productId, qty }] }]

  if (!groups || !groups.length) {
    return res.status(400).json({ message: 'No items provided' });
  }

  try {
    // Fetch real prices from DB to prevent client-side tampering
    let grandTotal = 0;

    for (const group of groups) {
      const store = await prisma.store.findFirst({ where: { OR: [{ id: group.storeId }, { slug: group.storeId }] } });
      if (!store) return res.status(404).json({ message: `Store not found: ${group.storeId}` });

      const productIds = group.items.map(i => i.productId);
      const products   = await prisma.product.findMany({
        where: { id: { in: productIds }, storeId: group.storeId, inStock: true },
      });

      const priceMap = Object.fromEntries(products.map(p => [p.id, p.price]));
      const subtotal = group.items.reduce((sum, i) => sum + (priceMap[i.productId] || 0) * i.qty, 0);
      const delivery = subtotal >= store.freeDeliveryThreshold ? 0 : store.deliveryFee;
      const taxes    = (subtotal + delivery) * 0.13;
      grandTotal    += subtotal + delivery + taxes;
    }

    const amountCents = Math.round(grandTotal * 100); // Stripe uses cents

    const paymentIntent = await stripe.paymentIntents.create({
      amount:   amountCents,
      currency: 'cad',
      automatic_payment_methods: { enabled: true },
      metadata: { userId: req.dbUser?.id || '' },
    });

    res.json({ clientSecret: paymentIntent.client_secret, amount: grandTotal });
  } catch (err) {
    console.error('Payment intent error:', err);
    res.status(500).json({ message: 'Could not create payment' });
  }
});

// ─── POST /api/payments/webhook ───────────────────────────────────────────────
// Stripe calls this when payment succeeds/fails
// For now we just log it — wire up order status updates here later
router.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const sig     = req.headers['stripe-signature'];
  const secret  = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secret) return res.json({ received: true }); // skip if not configured

  try {
    const event = stripe.webhooks.constructEvent(req.body, sig, secret);
    if (event.type === 'payment_intent.succeeded') {
      console.log('Payment succeeded:', event.data.object.id);
      // TODO: mark order as CONFIRMED here
    }
    res.json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

module.exports = router;
