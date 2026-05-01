# Negotiation Engine - Technical Specification

This document outlines the technology stack and core features of the Negotiation-Driven Wholesale Marketplace.

## 1. Technology Stack

### Backend
- **Runtime:** Node.js (v20.13.1)
- **Framework:** Express.js (v5.2.1)
- **ORM:** Prisma (v5.22.0)
- **Real-time Communication:** Socket.io (v4.8.3)
- **Authentication:** JWT (jsonwebtoken) & bcryptjs
- **Payment Processing:** Stripe API
- **Validation:** express-validator
- **Environment Management:** dotenv

### Frontend
- **Library:** React (v19.2.4)
- **Language:** TypeScript
- **Routing:** React Router DOM (v7.13.1)
- **Real-time Communication:** Socket.io-client (v4.8.3)
- **API Client:** Axios
- **Icons:** lucide-react
- **Styling:** Vanilla CSS (Custom Variable System)

### Database
- **Engine:** SQLite (Local `dev.db`)
- **Schema Management:** Prisma Migrations

---

## 2. Core Features

### A. User Management & Authentication
- **Multi-Role System:** Separate dashboards and permissions for **Buyers** and **Vendors**.
- **Secure Auth:** JWT-based login and registration with hashed passwords.
- **Business Profiles:** Automatic business profile creation for vendors.

### B. Product Management
- **Wholesale Listings:** Support for Base Price, Minimum Order Quantity (MOQ), and Description.
- **Negotiation Toggle:** Vendors can enable or disable negotiation for specific products.
- **Discovery:** Searchable marketplace for buyers to find wholesale goods.

### C. Real-time Negotiation Engine
- **Live Chat:** Instant messaging between buyer and vendor using WebSockets.
- **Offer System:** Structured counter-offers (Price + Quantity) that update the negotiation state.
- **State Machine:** Logic-driven status updates (OPEN → ACCEPTED / REJECTED).
- **Auto-Order Creation:** Automatic generation of a `PENDING_PAYMENT` order once an offer is accepted.

### D. Order & Payment Flow
- **Stripe Integration:** Generation of checkout sessions for secure payments.
- **Order Tracking:** History of transactions for both parties.
- **Fulfillment Status:** Tracking orders through stages: PAID, SHIPPED, COMPLETED.
- **Success Handling:** Dedicated post-payment verification and success pages.

---

## 3. System Architecture

- **Client-Server Communication:** RESTful API for standard CRUD operations + WebSockets for negotiation rooms.
- **Database Schema:**
  - `User` & `Business`: Identity and corporate data.
  - `Product`: Catalog items.
  - `Negotiation` & `Message`: Thread-based negotiation history.
  - `Order`: Financial and fulfillment records.
