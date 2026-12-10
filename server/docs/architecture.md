# Architecture

```mermaid
flowchart LR
  subgraph Client["React + Vite client"]
    UI["Pages: customer / provider / admin"]
    AX["Axios (access token in memory, refresh cookie)"]
    POLL["REST refresh polling"]
  end

  subgraph Server["Node.js + Express REST API"]
    MW["Middleware: helmet, CORS, rate limit, sanitize, JWT protect, restrictTo(role), validate (zod)"]
    CT["Controllers: auth, providers, bookings, payments/wallet, notifications, admin, public"]
    SV["services/notify: persist notifications"]
  end

  DB[("MongoDB / Mongoose")]
  CL[("Cloudinary (private 'authenticated' files)")]

  UI --> AX -->|REST /api| MW --> CT
  UI -.->|periodic REST refresh| AX
  CT --> DB
  CT -->|provider documents| CL
  CT --> SV --> DB
```

## Request path for a protected route
1. `protect` verifies the access token and loads the user from MongoDB.
2. `restrictTo(...)` checks the role.
3. The controller checks ownership (`canAccess` in `controllers/access.js`): a customer sees only their bookings, a provider only assigned ones, an admin everything.

## Booking state machine (`config/constants.js`)
```mermaid
stateDiagram-v2
  [*] --> Requested
  Requested --> Accepted: provider
  Requested --> Cancelled: customer / admin
  Accepted --> OnTheWay: provider
  Accepted --> Cancelled: customer / provider / admin
  OnTheWay --> InProgress: provider
  OnTheWay --> Cancelled: admin
  InProgress --> Completed: provider
  InProgress --> Cancelled: admin
  Completed --> [*]
  Cancelled --> [*]
```
(Status names: Requested, Accepted, On the way, In Progress, Completed, Cancelled.)

## Data model
User, ProviderProfile (documents, status, rating sum/count), Service, Booking, BookingCounter (tracking numbers), StatusHistory (append-only), Wallet (one per customer), WalletTransaction (ledger), Payment (unique per booking and idempotency key per customer), Notification, and Review.

Wallet top-ups, payments, paid cancellations/refunds, booking status history, and associated payment state changes use MongoDB transactions. Use MongoDB Atlas or a replica set for those operations.

Notifications and booking updates are delivered only through REST APIs and persisted in MongoDB. The client periodically refreshes relevant REST data; there are no WebSockets or real-time delivery guarantees.
