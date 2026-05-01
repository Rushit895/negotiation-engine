const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const negotiationRoutes = require('./routes/negotiations');
const paymentRoutes = require('./routes/payments');
const orderRoutes = require('./routes/orders');
const prisma = require('./lib/prisma');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3001", // Default CRA port
    methods: ["GET", "POST"]
  }
});

const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/negotiations', negotiationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/orders', orderRoutes);

// Socket.io real-time handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_negotiation', (negotiationId) => {
    socket.join(negotiationId);
    console.log(`User joined negotiation: ${negotiationId}`);
  });

  socket.on('send_offer', async (data) => {
    const { negotiationId, senderId, content, offerPrice, offerQuantity, type } = data;
    
    try {
      const message = await prisma.message.create({
        data: {
          negotiationId,
          senderId,
          content,
          offerPrice: parseFloat(offerPrice),
          offerQuantity: parseInt(offerQuantity),
          type
        }
      });

      if (type === 'OFFER') {
        await prisma.negotiation.update({
          where: { id: negotiationId },
          data: {
            currentPrice: parseFloat(offerPrice),
            quantity: parseInt(offerQuantity)
          }
        });
      }

      io.to(negotiationId).emit('receive_message', message);
    } catch (err) {
      console.error('Socket error:', err);
    }
  });

  socket.on('update_status', async (data) => {
    const { negotiationId, status } = data;
    try {
      const negotiation = await prisma.negotiation.findUnique({
        where: { id: negotiationId },
        include: { vendor: true }
      });

      const updated = await prisma.negotiation.update({
        where: { id: negotiationId },
        data: { status },
        include: {
          product: true,
          messages: { orderBy: { createdAt: 'asc' } },
          buyer: { select: { name: true, id: true } },
          vendor: { select: { name: true, userId: true } },
          order: true
        }
      });

      // Automatically create an Order if accepted
      if (status === 'ACCEPTED') {
        const order = await prisma.order.upsert({
          where: { negotiationId },
          update: {},
          create: {
            negotiationId,
            buyerId: negotiation.buyerId,
            vendorId: negotiation.vendorId,
            totalAmount: negotiation.currentPrice * negotiation.quantity,
            status: 'PENDING_PAYMENT'
          }
        });
        updated.order = order;
      }

      io.to(negotiationId).emit('status_updated', updated);
    } catch (err) {
      console.error('Status update error:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

app.get('/', (req, res) => {
  res.send('Negotiation Engine API is running with WebSockets!');
});

server.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
