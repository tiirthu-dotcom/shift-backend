const { PrismaClient } = require('@prisma/client');

// Reuse a single Prisma instance (prevents connection pool exhaustion in dev)
const prisma = global.__prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}

module.exports = prisma;
