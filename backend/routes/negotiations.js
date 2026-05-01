const express = require('express');
const prisma = require('../lib/prisma');
const auth = require('../middleware/auth');

const router = express.Router();

// Start a negotiation
router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'BUYER') {
    return res.status(403).json({ error: 'Only buyers can start negotiations' });
  }

  const { productId, offerPrice, quantity } = req.body;

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { business: true }
    });

    if (!product) return res.status(404).json({ error: 'Product not found' });

    const negotiation = await prisma.negotiation.create({
      data: {
        productId,
        buyerId: req.user.id,
        vendorId: product.businessId,
        currentPrice: parseFloat(offerPrice),
        quantity: parseInt(quantity),
        messages: {
          create: {
            senderId: req.user.id,
            content: `Initial offer for ${product.name}`,
            offerPrice: parseFloat(offerPrice),
            offerQuantity: parseInt(quantity),
            type: 'OFFER'
          }
        }
      },
      include: {
        product: true,
        messages: true
      }
    });

    res.status(201).json(negotiation);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's negotiations
router.get('/', auth, async (req, res) => {
  try {
    const negotiations = await prisma.negotiation.findMany({
      where: req.user.role === 'BUYER' 
        ? { buyerId: req.user.id } 
        : { vendor: { userId: req.user.id } },
      include: {
        product: true,
        buyer: { select: { name: true } },
        vendor: { select: { name: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 }
      }
    });
    res.json(negotiations);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get specific negotiation details
router.get('/:id', auth, async (req, res) => {
  try {
    const negotiation = await prisma.negotiation.findUnique({
      where: { id: req.params.id },
      include: {
        product: true,
        messages: { orderBy: { createdAt: 'asc' } },
        buyer: { select: { name: true, id: true } },
        vendor: { select: { name: true, userId: true } }
      }
    });

    if (!negotiation) return res.status(404).json({ error: 'Not found' });
    
    // Check if user is part of this negotiation
    if (negotiation.buyerId !== req.user.id && negotiation.vendor.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json(negotiation);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
