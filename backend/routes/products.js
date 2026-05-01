const express = require('express');
const prisma = require('../lib/prisma');
const auth = require('../middleware/auth');

const router = express.Router();

// Create Product (Vendor only)
router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'VENDOR') {
    return res.status(403).json({ error: 'Only vendors can create products' });
  }

  const { name, description, basePrice, moq, isNegotiable } = req.body;

  try {
    // Ensure vendor has a business
    let business = await prisma.business.findUnique({ where: { userId: req.user.id } });
    if (!business) {
      // Auto-create a basic business profile if it doesn't exist
      business = await prisma.business.create({
        data: {
          name: `${req.user.name}'s Business`,
          userId: req.user.id
        }
      });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        basePrice: parseFloat(basePrice),
        moq: parseInt(moq),
        isNegotiable,
        businessId: business.id
      }
    });

    res.status(201).json(product);
  } catch (e) {
    console.error('PRODUCT CREATION ERROR:', e);
    res.status(500).json({ error: e.message || 'Server error' });
  }
});

// Get all products (Buyer discovery)
router.get('/', async (req, res) => {
  const { search } = req.query;

  try {
    const products = await prisma.product.findMany({
      where: search ? {
        OR: [
          { name: { contains: search } },
          { description: { contains: search } }
        ]
      } : {},
      include: {
        business: {
          select: { name: true, isVerified: true }
        }
      }
    });
    res.json(products);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get Vendor's products
router.get('/vendor', auth, async (req, res) => {
  if (req.user.role !== 'VENDOR') {
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    const products = await prisma.product.findMany({
      where: {
        business: { userId: req.user.id }
      }
    });
    res.json(products);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
