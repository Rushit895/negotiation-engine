const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const prisma = require('../lib/prisma');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/create-checkout-session', auth, async (req, res) => {
  const { negotiationId } = req.body;

  try {
    const negotiation = await prisma.negotiation.findUnique({
      where: { id: negotiationId },
      include: { product: true }
    });

    if (!negotiation) return res.status(404).json({ error: 'Negotiation not found' });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: negotiation.product.name,
              description: `Negotiated wholesale order`,
            },
            unit_amount: Math.round(negotiation.currentPrice * 100), 
          },
          quantity: negotiation.quantity,
        },
      ],
      mode: 'payment',
      success_url: `${req.headers.origin}/order-success?id=${negotiationId}`,
      cancel_url: `${req.headers.origin}/negotiation/${negotiationId}`,
      metadata: {
        negotiationId: negotiationId,
        buyerId: req.user.id
      }
    });

    res.json({ id: session.id, url: session.url });
  } catch (err) {
    console.error('STRIPE ERROR:', err.message);
    // Explicitly send the error message so the frontend can show it
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
