# Architecture

```mermaid
flowchart LR
  subgraph Client["React + Vite client"]
    UI["Pages: customer / provider / admin"]
    AX["Axios (access token in memory, refresh cookie)"]
    SC["socket.io-client (auth: accessToken)"]
  end

  subgraph Server["Node.js + Express (one HTTP server, one port)"]
    MW["Middleware: helmet, CORS, rate limit, sanitize, JWT protect, restrictTo(role), validate (zod)"]
    CT["Controllers: auth, providers, bookings, payments/wallet, notifications, admin, public"]
    SV["services/notify: save notification + push over socket"]
    IO["Socket.IO: JWT handshake, rooms user:id and admins"]
  end

  DB[("MongoDB / Mongoose")]
  CL[("Cloudinary (private 'authenticated' files)")]

  UI --> AX -->|REST /api| MW --> CT
  CT --> DB
  CT -->|provider documents| CL
  CT --> SV --> DB
  SV --> IO
  SC <-->|realtime events| IO
  IO -.->|verify JWT, load user| DB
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
User, ProviderProfile (documents, status, rating sum/count), Service, Booking, StatusHistory (append-only), Payment (unique per booking, unique idempotency key per customer), WalletTransaction (ledger), Notification, Review, Counter (tracking numbers).
