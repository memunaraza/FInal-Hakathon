# Sahulat Client

The Sahulat frontend is a React 18 application built with Vite, Tailwind CSS, React Router, Axios, React Hook Form, Lucide icons, and Recharts.

## Run locally

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` to the Express API base URL (local default: `http://localhost:5000/api`). The backend must allow the client origin in its CORS configuration. Seed the backend before using the demo login buttons.

Build and preview the production client:

```powershell
npm run build
npm run preview
```

## Workspaces and routes

| Area | Routes and capabilities |
|---|---|
| Public | Premium landing page, English/Urdu language control, saved dark/light theme, signup/login, and limited public booking tracking |
| Customer | Dashboard, service search/filter/details, booking request and status history, wallet, paid-booking history and receipts, notifications, completed-booking reviews, read-only account details |
| Provider | Dashboard, matching open jobs, assigned jobs and status updates, provider application, private document upload, verification status |
| Admin | API-backed statistics and charts, booking search/filter/CSV export, provider review, service create/edit/deactivate, users, and booking-linked payment status |

Protected routes are convenience only; the Express API remains responsible for authorization and ownership checks. The Axios client stores access tokens in memory, uses the httpOnly refresh cookie, and retries an eligible request once after refreshing.

## REST integration

`src/lib/api.js` is the centralized Axios client. Authentication and role-specific pages use the existing server routes; the client does not create simulated booking, provider, or revenue data. Admin revenue is labeled simulated because the backend reports simulated wallet/payment totals.

Notifications and booking updates use ordinary REST requests. Notifications refresh periodically, and relevant pages can reload from REST; there are no WebSockets or real-time delivery claims.

Booking payments send an `Idempotency-Key`. Failed requests reuse the same key for the same attempt, while a definitive server response allows a new attempt.

## API gaps reflected in the UI

The connected API does not provide password reset, customer account editing, provider availability editing, provider job rejection, or a separate payment-transaction listing endpoint. Those actions are not presented as working controls. Provider earnings/payouts are also not exposed. The admin payment view therefore shows payment status from linked bookings rather than an independent transaction ledger.

The backend has no public provider-list endpoint; the landing page does not invent provider profiles or testimonials for signed-out visitors. Authenticated customers see verified profiles and available services returned by the API. Provider reviews can be opened from verified provider details.

The language selector updates the document language/direction and localizes the navigation and primary landing copy; some account and workflow forms remain English. Theme and language choices are stored in `localStorage`. The landing page uses externally hosted Unsplash photography and Google Fonts.

The Sahulat symbol and full wordmark supplied for this project are stored locally under `public/brand/` and used in the navbar, authentication pages, and favicon.

## Deployment

1. Deploy the Express API to a public Node.js host. A browser cannot reach a developer's `localhost`.
2. The production build uses `https://sahulat-server.vercel.app/api` from `.env.production`. If deploying a different API, set `VITE_API_URL` in Vercel project settings to its public URL ending in `/api`. Do not use `localhost`; Vercel environment variables override `.env.production`.
3. On the API host, set `CLIENT_URL` to the exact frontend origin, such as `https://frontend-sahulat.vercel.app`. Multiple allowed origins can be comma-separated, for example `https://frontend-sahulat.vercel.app,http://localhost:5173`.
4. Set `NODE_ENV=production` on the API host so the refresh cookie uses `Secure` and `SameSite=None`. Keep `withCredentials` enabled; the API already enables credentialed CORS.
5. Redeploy the Vercel frontend after changing `VITE_API_URL`; Vite embeds it at build time. Restart/redeploy the API after changing `CLIENT_URL`.

`vercel.json` supplies the SPA fallback for Vercel deployments.
