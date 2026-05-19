const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

// ─── GET /api/products/search?q=sony ──────────────────────────────────────────
// Cross-store search — returns results grouped by store
router.get('/search', async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2) {
    return res.status(400).json({ message: 'Query must be at least 2 characters' });
  }

  try {
    const products = await prisma.product.findMany({
      where: {
        OR: [
          { name:  { contains: q, mode: 'insensitive' } },
          { brand: { contains: q, mode: 'insensitive' } },
        ],
      },
      include: {
        store: {
          select: { id: true, slug: true, name: true, logoUrl: true, deliveryTime: false,
            deliveryTimeMin: true, deliveryTimeMax: true },
        },
      },
      orderBy: { rating: 'desc' },
      take: 60,
    });

    // Group results by store
    const grouped = {};
    for (const p of products) {
      const sid = p.store.slug;
      if (!grouped[sid]) {
        grouped[sid] = {
          store: {
            id:           p.store.id,
            slug:         p.store.slug,
            name:         p.store.name,
            logoUrl:      p.store.logoUrl,
            deliveryTime: `${p.store.deliveryTimeMin}–${p.store.deliveryTimeMax} min`,
          },
          products: [],
        };
      }
      const { store, ...product } = p;
      grouped[sid].products.push(product);
    }

    res.json({
      query:   q,
      total:   products.length,
      results: Object.values(grouped),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Search failed' });
  }
});

// ─── GET /api/products/:id ─────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { store: { select: { id: true, slug: true, name: true, logoUrl: true } } },
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch product' });
  }
});

module.exports = router;
