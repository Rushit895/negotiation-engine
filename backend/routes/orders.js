const express = require('express');
const prisma = require('../lib/prisma');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user's orders
router.get('/', auth, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: req.user.role === 'BUYER' 
        ? { buyerId: req.user.id } 
        : { vendor: { userId: req.user.id } },
      include: {
        negotiation: {
          include: {
            product: true
          }
        },
        buyer: { select: { name: true, email: true } },
        vendor: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update order status (Vendor only, e.g., to SHIPPED)
router.patch('/:id/status', auth, async (req, res) => {
  if (req.user.role !== 'VENDOR') {
    return res.status(403).json({ error: 'Only vendors can update order status' });
  }

  const { status } = req.body;

  try {
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status }
    });
    res.json(order);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
