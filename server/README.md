# Sahulat Backend

REST API for Sahulat, a Pakistani home and health services marketplace. Built with Node.js, Express, MongoDB, Mongoose, JWT, Zod, Multer, and Cloudinary. Notifications and booking updates are stored in MongoDB and retrieved through REST; this backend does not use WebSockets.

Requires Node.js 20.19 or newer.

## Setup

```powershell
cd server
Copy-Item .env.example .env
npm install
# Set the variables in .env before starting the server.
npm run seed   # optional; development only and clears existing collections
npm run dev
```

The API listens on `http://localhost:5000`; endpoints use the `/api` prefix. Health check: `GET /api/health`.
For production, run `npm start` and set `NODE_ENV=production`.

MongoDB transactions are used for booking creation and status history, wallet top-ups, payments, cancellations/refunds, and related ledger updates. Use MongoDB Atlas or a replica-set deployment; standalone MongoDB instances do not support these operations.

## Environment

Copy [`.env.example`](./.env.example). Do not commit `.env` or use the sample values in production.

| Variable | Purpose |
|---|---|
| `PORT` | HTTP port (defaults to `5000`) |
| `NODE_ENV` | Set to `production` for secure cookies and production error responses |
| `MONGO_URI` | MongoDB connection string; transaction routes require a replica set |
| `CLIENT_URL` | Allowed browser origin(s), comma-separated when needed |
| `JWT_ACCESS_SECRET` | Secret of at least 32 characters used for short-lived access JWTs |
| `JWT_REFRESH_SECRET` | Different secret of at least 32 characters used for rotating refresh JWTs |
| `ADMIN_INVITE_CODE` | Required to create admin accounts |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Private provider-document uploads |

For Vercel, add the required variables in the API project's Environment Variables for the Production environment, then redeploy. The API connects to MongoDB before handling API routes, and `GET /api/health` verifies database connectivity.

## Authentication and permissions

Access tokens are sent as `Authorization: Bearer <token>`. Refresh tokens are rotated and sent in an httpOnly cookie. Browser clients must use credentials and an allowed `CLIENT_URL`.

Roles are `customer`, `provider`, and `admin`. Protected routes authenticate first, then enforce the required role and resource ownership. Booking IDs that belong to another user return 404. Admin registration is only allowed when the supplied `inviteCode` matches `ADMIN_INVITE_CODE`.

## API reference

All successful responses are JSON unless noted. List endpoints support `page` and `limit` (maximum 50); supported search, sort, and filter parameters are listed below.

| Method and path | Access | Purpose |
|---|---|---|
| `POST /api/auth/signup` | Public | Register; role defaults to customer; admins require `inviteCode` |
| `POST /api/auth/login` | Public | Login |
| `POST /api/auth/refresh` | Refresh cookie | Rotate refresh token and issue access token |
| `POST /api/auth/logout` | Public | Clear refresh cookie and revoke its token |
| `GET /api/auth/me` | Any signed-in user | Current user and customer wallet balance |
| `POST /api/providers/apply` | Provider | Apply with multipart `documents` (JPG, PNG, PDF; max 5 files, 3 MB each) and profile fields |
| `GET /api/providers/me` | Provider | Own profile and private document links |
| `GET /api/providers?category=&area=` | Signed-in user | Browse verified providers |
| `GET /api/providers/:id/reviews` | Signed-in user | Provider reviews |
| `GET /api/services?category=&area=&minPrice=&maxPrice=&search=` | Signed-in user | Browse active, available services |
| `POST /api/services` | Admin | Create a service |
| `PATCH /api/services/:id` | Admin | Update a service |
| `DELETE /api/services/:id` | Admin | Deactivate a service without breaking booking history |
| `POST /api/bookings` | Customer | Create a booking; price is read from the selected service |
| `GET /api/bookings` | Signed-in user | Role-scoped booking list; providers may use `scope=available` |
| `GET /api/bookings/:id` | Booking owner, assigned provider, or admin | Booking and append-only status history |
| `PATCH /api/bookings/:id/status` | Permitted booking party | Apply a valid state transition |
| `POST /api/bookings/:id/pay` | Booking customer | Pay from wallet; requires `Idempotency-Key` (8–100 allowed characters) |
| `GET /api/bookings/:id/receipt` | Booking owner, assigned provider, or admin | Payment receipt linked to its booking |
| `POST /api/bookings/:id/review` | Customer with completed booking | Add one review for the booking |
| `GET /api/wallet` | Customer | Wallet balance and transaction history |
| `POST /api/wallet/topup` | Customer | Simulated top-up (PKR 100–50,000) |
| `GET /api/notifications` | Signed-in user | Own notifications and unread count |
| `PATCH /api/notifications/:id/read` | Notification owner | Mark one notification as read |
| `PATCH /api/notifications/read-all` | Signed-in user | Mark all own notifications as read |
| `GET /api/admin/stats` | Admin | Customer/provider totals, pending applications, booking breakdowns, and simulated revenue |
| `GET /api/admin/users?role=&search=` | Admin | Search and filter users |
| `GET /api/admin/providers?status=` | Admin | Review provider applications and private documents |
| `PATCH /api/admin/providers/:id/verify` | Admin | Verify an application |
| `PATCH /api/admin/providers/:id/reject` | Admin | Reject with a reason |
| `GET /api/admin/bookings?status=&category=&area=&paymentStatus=&search=&from=&to=` | Admin | Search and filter bookings |
| `GET /api/admin/bookings/export.csv` | Admin | Export filtered bookings as CSV |
| `GET /api/public/track/:trackingNumber` | Public | Limited tracking data; excludes customer/provider names, address, price, and IDs |

Service create/update fields include `name`, `category`, optional `subcategory`, `description`, `basePrice`, `imageUrl`, `areas`, `available`, and `active`. Empty `areas` means the service is available in all areas.

Booking states are `Requested`, `Accepted`, `On the way`, `In Progress`, `Completed`, and `Cancelled`. The allowed transitions and roles are defined in `src/config/constants.js`. Status-history records are append-only in the application and cannot be changed through the API.

## Data models

- `User`: identity, role, password hash, and refresh-token hash.
- `ProviderProfile`: provider coverage, verification status, private documents, and rating aggregate.
- `Service`: category/subcategory, price, image URL, service areas, and availability.
- `Booking`: customer/provider/service references, price snapshot, status, and tracking number.
- `BookingCounter`: atomic yearly tracking-number sequence.
- `StatusHistory`: actor-attributed booking status changes.
- `Wallet`: one balance per customer.
- `WalletTransaction`: append-only financial ledger entries.
- `Payment`: one payment per booking, with idempotency key and receipt fields.
- `Notification`: user-scoped persistent inbox.
- `Review`: one review per completed booking.

## Notifications and updates

Booking creation, provider application/review, booking status changes, reviews, and payments create database notifications for the relevant users. Clients fetch the inbox, unread count, and updated booking data via REST. The current client periodically refreshes these endpoints; delivery is not real-time.

## Seed data and Postman

Import [`docs/Sahulat.postman_collection.json`](./docs/Sahulat.postman_collection.json) into Postman for a set of REST request examples.

The optional seed script creates synthetic customer, provider, and admin accounts using `Password123!`. It deletes all collections before seeding, and refuses to run when `NODE_ENV=production`. Never run it against a database containing data you need.

Seeded logins are `admin@sahulat.test`, `customer1@sahulat.test`, `customer2@sahulat.test`, `provider1@sahulat.test`, `provider2@sahulat.test`, and `provider3@sahulat.test`.

Run the focused unit tests with `npm test`. No live database integration tests are included; use a disposable replica-set database for end-to-end testing.

## Security and operations

- Helmet, CORS allow-list, API/auth/public rate limits, JSON size limit, Mongo operator sanitization, and Zod validation.
- Password hashes use bcrypt; access/refresh secrets are separate; refresh tokens are stored hashed and rotated.
- Provider documents use in-memory Multer storage, size/type/signature checks, and Cloudinary authenticated assets. Signed links are only returned to the owning provider and admins.
- Query filters and sorting are allow-listed; CSV output escapes formula-leading values.
- Booking and wallet/payment transactions require MongoDB transaction support.
- Wallet balances and payments are simulated; no real payment gateway is connected.

## Project layout

```text
src/
  config/       database connection and domain constants
  controllers/  request handling and business rules
  middleware/  authentication, authorization, validation, errors, rate limits
  models/       Mongoose schemas and indexes
  routes/       REST route definitions and validation schemas
  scripts/      development seed utility
  services/     notification persistence
  utils/        tokens, uploads, query features, transactions
app.js          Express middleware and route registration
server.js       environment checks, database connection, HTTP startup
```
