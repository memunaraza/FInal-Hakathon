# Sahulat API Integration Report

## 1. Authentication & Security Architecture
- **Mechanism:** Short-lived JWT Access Token (15m, stored strictly in JavaScript memory inside `src/services/api.js`) + rotating `httpOnly` `refreshToken` cookie (`withCredentials: true`).
- **Session Restore:** On app mount, `AuthContext` calls `POST /api/auth/refresh` to obtain a fresh `accessToken` and `user` object.
- **401 Handling:** Axios response interceptor catches `401` on non-auth routes, deduplicates parallel refresh calls, updates the in-memory token (notifying Socket.IO to reconnect), and retries the original request. If refresh fails, `auth:logout` clears state and disconnects the socket.
- **Admin Invite Code:** `POST /api/auth/signup` with `role: "admin"` requires `inviteCode` matching `ADMIN_INVITE_CODE` on the backend.

## 2. Backend Endpoint Mapping

| Feature / Page | Backend Endpoint(s) | Notes |
|---|---|---|
| Signup / Login / Logout / Session | `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me` | Matches `server/src/routes/auth.js`. |
| Service Discovery & Admin Catalog | `GET /api/services`, `POST /api/services`, `PATCH /api/services/:id` | Behind `protect` middleware; admin-only for create/update. |
| Verified Providers & Reviews | `GET /api/providers`, `GET /api/providers/:id/reviews` | Behind `protect` middleware; returns only `status: "verified"` without documents. |
| Provider KYC & Profile | `GET /api/providers/me`, `POST /api/providers/apply` | Multipart `documents[]` (JPG/PNG/PDF, max 5 files, max 3 MB). Supports resubmission when `status === "rejected"`. |
| Booking Creation & Lifecycle | `POST /api/bookings`, `GET /api/bookings`, `GET /api/bookings/:id`, `PATCH /api/bookings/:id/status` | Server sets `price` from `Service.basePrice`. Provider uses `?scope=available` to claim open jobs atomically. |
| Wallet & Idempotent Payment | `GET /api/wallet`, `POST /api/wallet/topup`, `POST /api/bookings/:id/pay`, `GET /api/bookings/:id/receipt` | Payment sends `Idempotency-Key` header persisted per booking attempt in `sessionStorage` to guarantee zero double-charging. |
| Customer Reviews | `POST /api/bookings/:id/review` | Allowed only on `Completed` bookings; backend enforces uniqueness (`409`). |
| Notifications | `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all` | Synced with Socket.IO `notification:new` and `notification:unread`. |
| Admin Analytics & Management | `GET /api/admin/stats`, `GET /api/admin/users`, `GET /api/admin/providers`, `PATCH /api/admin/providers/:id/verify`, `PATCH /api/admin/providers/:id/reject`, `GET /api/admin/bookings`, `GET /api/admin/bookings/export.csv` | All admin dashboard KPIs and Recharts graphs pull strictly from `/api/admin/stats` and `/api/admin/providers`. |
| Public Order Tracking | `GET /api/public/track/:trackingNumber` | Unauthenticated endpoint used by `/track/:trackingNumber` and receipt QR codes. |

## 3. Real-Time Integration (Socket.IO vs Pusher)
- **Important Backend Finding:** While the frontend specification mentioned Pusher JS, inspecting `server/package.json` and `server/src/sockets/index.js` confirmed the backend implements **Socket.IO (`socket.io` v4.7.5)** with JWT handshake authentication (`io(SOCKET_URL, { auth: { token: accessToken } })`) and does **not** have Pusher or `/pusher/auth`.
- **Implementation:** The frontend integrates natively with the backend's Socket.IO server via `socket.io-client` (`src/services/socket.js` & `src/context/RealtimeContext.jsx`), subscribing to:
  - `notification:new`
  - `notification:unread`
  - `booking:updated`
  - `job:new`
  - `provider:application`
- On token refresh, the socket automatically reconnects with the new JWT. On disconnect/reconnect, notifications fall back to REST API synchronization (`GET /api/notifications`).

## 4. Reported Backend Gaps & Compatibility Notes
1. **Unauthenticated Discovery (`GET /api/services`, `GET /api/providers`):** Both routes are currently behind `router.use(protect)` in `server/src/routes/services.js` and `server/src/routes/providers.js`. Therefore, unauthenticated visitors on `/` and `/explore` see curated category cards and public tracking (`/track`), while live service pricing and verified provider rosters load automatically once signed in.
2. **Categories Enum:** Backend `CATEGORIES` in `server/src/config/constants.js` is fixed to `["home", "health", "bills", "tutoring"]` with no `/api/categories` CRUD route. Admin category/service management therefore manages individual services under those 4 categories via `/api/services` (`POST` / `PATCH` with `active` toggle).
3. **User `phone` Field:** `server/src/models/User.js` and `signupSchema` do not store a `phone` field; the customer signup form collects optional phone in UI without breaking backend Zod validation.
4. **Provider Profile Editing After Verification & Provider Earnings Endpoint:** Backend provides `POST /api/providers/apply` (initial + rejected resubmission) and `GET /api/providers/me`, but no `PATCH /api/providers/me` or dedicated `/api/providers/earnings` route. Provider earnings are computed accurately from `GET /api/bookings` (`status: "Completed"`).
5. **Google OAuth:** Legacy client code referenced `POST /api/auth/google`, which does not exist in `server/src/routes/auth.js`; removed from UI to prevent 404 errors.
