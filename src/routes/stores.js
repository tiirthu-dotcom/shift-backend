const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

// ─── GET /api/stores ───────────────────────────────────────────────────────────
// Returns all stores with their category list (no products, for the listing page)
router.get('/', async (req, res) => {
  try {
    const stores = await prisma.store.findMany({
      include: {
        categories: { orderBy: { sortOrder: 'asc' } },
        _count: { select: { products: { where: { inStock: true } } } },
      },
      orderBy: { name: 'asc' },
    });

    // Shape the response — cast Prisma Decimals to plain JS numbers
    const shaped = stores.map(store => ({
      id:                    store.id,
      slug:                  store.slug,
      name:                  store.name,
      logoUrl:               store.logoUrl,
      tagline:               store.tagline,
      address:               store.address,
      distance:              store.distance,
      deliveryFee:           Number(store.deliveryFee),
      freeDeliveryThreshold: Number(store.freeDeliveryThreshold),
      minOrder:              Number(store.minOrder),
      rating:                Number(store.rating),
      reviewCount:           store.reviewCount,
      isOpen:                store.isOpen,
      openTime:              store.openTime,
      deliveryTime:          `${store.deliveryTimeMin}–${store.deliveryTimeMax} min`,
      inStockCount:          store._count.products,
      categories:            store.categories.map(c => ({ id: c.slug, name: c.name })),
    }));

    res.json(shaped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch stores' });
  }
});

// ─── GET /api/stores/:id ───────────────────────────────────────────────────────
// Single store detail (accepts either cuid or slug)
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Try slug first, then fall back to id
    const store = await prisma.store.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        categories: { orderBy: { sortOrder: 'asc' } },
        _count: { select: { products: true } },
      },
    });
    if (!store) return res.status(404).json({ message: 'Store not found' });

    res.json({
      id:                    store.id,
      slug:                  store.slug,
      name:                  store.name,
      logoUrl:               store.logoUrl,
      tagline:               store.tagline,
      address:               store.address,
      distance:              store.distance,
      deliveryFee:           Number(store.deliveryFee),
      freeDeliveryThreshold: Number(store.freeDeliveryThreshold),
      minOrder:              Number(store.minOrder),
      rating:                Number(store.rating),
      reviewCount:           store.reviewCount,
      isOpen:                store.isOpen,
      openTime:              store.openTime,
      deliveryTime:          `${store.deliveryTimeMin}–${store.deliveryTimeMax} min`,
      categories:            store.categories.map(c => ({ id: c.slug, name: c.name })),
      productCount:          store._count.products,
    });
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch store' });
  }
});

// ─── GET /api/stores/:id/products ─────────────────────────────────────────────
// Products for a store — optional ?category=health filter
router.get('/:id/products', async (req, res) => {
  const { id } = req.params;
  const { category } = req.query;

  try {
    const store = await prisma.store.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      select: { id: true },
    });
    if (!store) return res.status(404).json({ message: 'Store not found' });

    const where = {
      storeId: store.id,
      ...(category ? { categoryId: category } : {}),
    };

    const products = await prisma.product.findMany({
      where,
      orderBy: [{ badge: 'desc' }, { rating: 'desc' }],
    });

    res.json(products.map(p => ({
      ...p,
      price:         Number(p.price),
      originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
      rating:        Number(p.rating),
    })));
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch products' });
  }
});

module.exports = router;
