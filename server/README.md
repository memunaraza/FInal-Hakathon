# Sahulat Services Platform: Backend (Node + Express + MongoDB + Socket.IO)

REST API and real-time server for customers, providers and admins.
Task paper: FemHack 2026 x Sahulat, MWAD Final.

## Quick start (run inside this folder)
```bash
cp .env.example .env      # fill MONGO_URI, two different JWT secrets, ADMIN_INVITE_CODE, Cloudinary keys
npm install
npm run seed              # demo data (development only)
npm run dev               # http://localhost:5000  (REST under /api, Socket.IO on the same port)
```
Health check: `GET /api/health`.
Import `docs/Sahulat.postman_collection.json` into Postman (48 requests, they save tokens and ids for you).

## Seeded accounts (synthetic data, password for all: `Password123!`)
| Role | Email | Notes |
|---|---|---|
| Admin | admin@sahulat.test | |
| Customer | customer1@sahulat.test | wallet PKR 10000 |
| Customer | customer2@sahulat.test | wallet PKR 2000 (to test insufficient balance) |
| Provider | provider1@sahulat.test | verified, home, areas: gulshan, dha |
| Provider | provider2@sahulat.test | verified, health, areas: gulshan, clifton |
| Provider | provider3@sahulat.test | pending (for the admin verification demo) |

Admin sign-up through the API needs `inviteCode` equal to `ADMIN_INVITE_CODE` in `.env`.

## How each requirement is covered
| Task | Where |
|---|---|
| 1. Auth + RBAC | `routes/auth.js`, `middleware/auth.js` (`protect`, `restrictTo`), `controllers/access.js` (ownership). bcrypt cost 12, access token 15 min, rotating refresh token in an httpOnly cookie (only its hash is stored). |
| 2. Provider management | `POST /api/providers/apply` (Multer, files in memory, type + magic-byte check, uploaded to Cloudinary as private "authenticated" files). Admin verifies or rejects. Customers see `verified: true` on provider lists and on booking details. Documents are visible only to the owner and admins. |
| 3. Booking lifecycle | `bookingController.js`. Tracking number `SH-2026-0001` from an atomic counter. State machine in `config/constants.js`. History in `StatusHistory` (append-only: no route edits it, model hooks block update/delete). |
| 4. Real-time | `sockets/index.js` (JWT handshake), `services/notify.js` (saves to MongoDB and pushes). Notifications API with `unreadCount`, mark one / all as read. |
| 5. Wallet payment | `paymentController.js`. `Idempotency-Key` header, unique indexes, atomic debit. Receipt: `GET /api/bookings/:id/receipt`. |
| 6. Admin dashboard | `adminController.js`: stats by status / category / area, simulated revenue, search and filters, CSV export. |
| Stretch | Public tracking `GET /api/public/track/:trackingNumber` (for a QR code), reviews with rating aggregation, CSV export. |

## API summary
Auth: `POST /api/auth/signup | login | refresh | logout`, `GET /api/auth/me`
Providers: `POST /api/providers/apply` (provider), `GET /api/providers/me`, `GET /api/providers?category=&area=`, `GET /api/providers/:id/reviews`
Services: `GET /api/services`, `POST /api/services` and `PATCH /api/services/:id` (admin)
Bookings: `POST /api/bookings` (customer), `GET /api/bookings` (role-scoped; provider `?scope=available`), `GET /api/bookings/:id`, `PATCH /api/bookings/:id/status`, `POST /api/bookings/:id/pay`, `GET /api/bookings/:id/receipt`, `POST /api/bookings/:id/review`
Wallet: `GET /api/wallet`, `POST /api/wallet/topup`
Notifications: `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
Admin: `GET /api/admin/stats | users | bookings | bookings/export.csv | providers`, `PATCH /api/admin/providers/:id/verify | reject`
Public: `GET /api/public/track/:trackingNumber`

List endpoints accept `page`, `limit` (max 50), `search`, `sort` and whitelisted filters.

## Socket.IO
Connect with `io(API_URL, { auth: { token: accessToken } })`. Without a valid token the connection is refused.
Server events: `notification:new { notification, unreadCount }`, `notification:unread { unreadCount }`, `booking:updated { id, trackingNumber, status, paymentStatus }`, `job:new { ... }` (verified providers matching category and area), `provider:application` (admins).

## Design decisions worth explaining in the viva
- **Three-layer access control:** authentication (token), role (`restrictTo`), ownership (`canAccess`). Someone else's booking returns 404, not 403, so ids cannot be probed.
- **Price and role never come from the client:** the price is read from the service, signup role "admin" needs the invite code.
- **Job claiming is atomic:** accepting uses `findOneAndUpdate({ status: "Requested", provider: null })`, so two providers cannot both get the job. Other status changes include the old status in the filter, so parallel changes cannot both succeed.
- **No double charge:** same key returns the stored result (header `Idempotent-Replay: true`); `Payment.booking` is unique, so two parallel requests with different keys still create one payment; the debit is one atomic update that checks the balance.
- **Cancel after payment refunds exactly once** (the payment flips paid to refunded atomically).
- **Security basics:** helmet, CORS limited to `CLIENT_URL`, rate limits (stricter on login and the public page), NoSQL-injection sanitising, zod validation on every body, whitelisted filters/sort, CSV formula-injection guard, no stack traces in production.

## Known limitations (honest list)
- No MongoDB transactions (they need a replica set). Payment is: reserve, atomic debit, mark paid. A crash between debit and "paid" would leave a `pending` payment that needs a manual fix.
- Document links are signed Cloudinary URLs but do not expire. Cloudinary's free plan may also block PDF delivery until you enable it in Cloudinary settings (Security).
- A socket is authenticated when it connects. When the 15-minute access token expires, the client must reconnect with the new token.
- Append-only history is enforced in application code (no routes, model hooks). Someone with direct database access could still change it.
- The seed script adds documents with placeholder ids (not real files) so seeded providers can be "verified".
- Wallet money is simulated; there is no payment gateway.

## Environment
See `.env.example`. Never commit `.env` or any key.

## AI tools declaration (edit before submitting)
The task paper requires declaring AI tools. Replace this paragraph with what you really used, for example:
"AI assistant used: Claude (Anthropic) for scaffolding the backend and the Postman collection. I read, tested and can explain all the code."
