# Product Implementation Spec: Negotiation-Driven Wholesale Marketplace

## 1. Purpose & User Problem
Build a B2B marketplace where wholesale pricing is dynamic and determined through a structured negotiation engine, solving the inefficiency of offline negotiations (calls/WhatsApp) and fragmented transaction management.

## 2. Major Implementation Phases

### Phase 1: Foundation & Authentication
*   **Goal:** Establish the database schema and secure multi-tenant authentication.
*   **Key Features:**
    *   PostgreSQL schema design (Users, Businesses, Products, Negotiations).
    *   JWT-based Auth for Buyers and Vendors.
    *   Business Verification flow (GST/Business License placeholders).
*   **Success Criteria:** Users can register as Buyer or Vendor and access their respective (empty) dashboards.

### Phase 2: Product Management & Discovery
*   **Goal:** Enable Vendors to list products and Buyers to find them.
*   **Key Features:**
    *   Vendor Product CRUD (Price tiers, MOQ, Negotiation toggle).
    *   Buyer Search & Advanced Filters (MOQ, Location, Price).
    *   Product Detail Page with Wholesale data.
*   **Success Criteria:** A Vendor can list a "Negotiable" product, and a Buyer can find it via search.

### Phase 3: Core Negotiation Engine (The "Secret Sauce")
*   **Goal:** The heart of the platform—structured bargaining.
*   **Key Features:**
    *   Real-time Messaging (Socket.io/WebSockets).
    *   Offer/Counter-offer state machine (Draft -> Sent -> Countered -> Accepted/Rejected).
    *   Smart Price Guidance (Historical price ranges).
*   **Success Criteria:** A Buyer and Vendor can successfully agree on a price and quantity through the UI.

### Phase 4: Order Settlement & Payments
*   **Goal:** Turn an accepted negotiation into a legal transaction.
*   **Key Features:**
    *   Auto-generation of Purchase Orders (PO).
    *   Payment Gateway Integration (Stripe/Razorpay).
    *   Order Tracking & Status updates.
*   **Success Criteria:** A payment is processed for a negotiated deal, and a PDF invoice is generated.

## 3. Technical Considerations
*   **Frontend:** React (TypeScript) with shared components for both dashboards.
*   **Backend:** Express.js (Shared Core) with PostgreSQL (Prisma ORM recommended for speed/safety).
*   **Real-time:** Socket.io for negotiation updates.
*   **Security:** Rigorous business verification checks before allowing negotiations.

## 4. Scope & Constraints
*   **In-Scope:** Web-based MVP for both interfaces, Core Negotiation Engine, Basic Verification.
*   **Out-of-Scope (for now):** Mobile App, Advanced Logistics/Shipment tracking, AI-driven price prediction.

---
**Does this capture your intent? Any changes needed to the phases or priorities?**
**If it looks good, type 'GO!' when you're ready for me to start Phase 1.**
