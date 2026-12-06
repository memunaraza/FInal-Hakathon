# Sahulat Frontend Route Documentation

| Path | Access | Layout | Page Component | Purpose |
|---|---|---|---|---|
| `/` | Public | `PublicLayout` | `HomePage` | Split-layout Electric Citrus hero, search + area selector, category cards, live services/providers (when signed in), 3-step workflow, public tracker, provider CTA |
| `/explore` | Public (live data requires auth) | `PublicLayout` | `ExplorePage` | Search, category, area, price ceiling, sorting, and pagination for Services and Verified Providers |
| `/providers/:id` | Authenticated | `PublicLayout` | `ProviderDetailPage` | Verified specialist profile, bio, experience, areas, rating summary, and paginated customer reviews |
| `/track` | Public | `PublicLayout` | `TrackOrderPage` | Public booking tracking lookup (`SH-YYYY-NNNN`) |
| `/track/:trackingNumber` | Public | `PublicLayout` | `TrackOrderPage` | Direct QR-code tracking view showing status timeline without exposing private customer data |
| `/login` | Public | `PublicLayout` | `LoginPage` | Email/password login with visibility toggle, Zod validation, and role-based redirect |
| `/signup` | Public | `PublicLayout` | `SignupPage` | Role-aware registration for Customer, Provider (with document upload), and Admin (invite code required) |
| `/book` | `customer` | `PublicLayout` | `CreateBookingPage` | 7-step booking flow with server-verified pricing and duplicate-submission protection |
| `/dashboard` | Authenticated | — | `RoleRedirect` | Redirects user to `/customer`, `/provider`, or `/admin` based on backend role |
| `/customer` | `customer` | `CustomerShell` | `CustomerOverviewPage` | Wallet balance, booking KPIs, status chart, recent bookings, and live notifications |
| `/customer/bookings` | `customer` | `CustomerShell` | `CustomerBookingsPage` | Status-filtered booking history, search, and pagination |
| `/customer/bookings/:id` | `customer` | `CustomerShell` | `CustomerBookingDetailPage` | Visual booking timeline, idempotent wallet payment, eligible cancellation, and review submission |
| `/customer/bookings/:id/receipt` | `customer` | `CustomerShell` | `BookingReceiptPage` | Print-friendly receipt with QR tracking code |
| `/customer/wallet` | `customer` | `CustomerShell` | `CustomerWalletPage` | Simulated wallet balance, PKR 100–50,000 top-up, and paginated transaction ledger |
| `/customer/reviews` | `customer` | `CustomerShell` | `CustomerReviewsPage` | Completed bookings ready for customer rating & feedback |
| `/customer/notifications` | `customer` | `CustomerShell` | `NotificationsPage` | Unread count, filter, mark read / mark all read with Socket.IO sync |
| `/provider` | `provider` | `ProviderShell` | `ProviderOverviewPage` | Verification status banner, open requests count, active/completed KPIs |
| `/provider/incoming` | `provider` | `ProviderShell` | `ProviderIncomingJobsPage` | Available `Requested` jobs matching verified provider's categories & areas; atomic Accept CTA |
| `/provider/jobs` | `provider` | `ProviderShell` | `ProviderJobsPage` | Assigned provider bookings filtered by status |
| `/provider/jobs/:id` | `provider` | `ProviderShell` | `ProviderJobDetailPage` | Customer street address, notes, timeline, and authorized milestone updates (`On the way`, `In Progress`, `Completed`, `Cancelled`) |
| `/provider/jobs/:id/receipt` | `provider` | `ProviderShell` | `BookingReceiptPage` | Official booking receipt view |
| `/provider/verification` | `provider` | `ProviderShell` | `ProviderVerificationPage` | KYC status, signed document links, and application/resubmission form |
| `/provider/earnings` | `provider` | `ProviderShell` | `ProviderEarningsPage` | Completed job earnings summary and settlement table |
| `/provider/notifications` | `provider` | `ProviderShell` | `NotificationsPage` | Live job alerts and verification notifications |
| `/admin` | `admin` | `AdminShell` | `AdminOverviewPage` | Live platform KPIs, simulated revenue, pending approvals, and booking status chart |
| `/admin/verification` | `admin` | `AdminShell` | `AdminVerificationPage` | Pending/verified/rejected provider KYC queue with signed documents, approve & reject actions |
| `/admin/bookings` | `admin` | `AdminShell` | `AdminBookingsPage` | Global booking search, status/category/area/date filters, and CSV export |
| `/admin/bookings/:id` | `admin` | `AdminShell` | `AdminBookingDetailPage` | Booking audit timeline, receipt link, and admin cancellation with auto-refund |
| `/admin/bookings/:id/receipt` | `admin` | `AdminShell` | `BookingReceiptPage` | Official booking receipt view |
| `/admin/customers` | `admin` | `AdminShell` | `AdminUsersPage` | User directory searchable by name/email and filterable by role |
| `/admin/providers` | `admin` | `AdminShell` | `AdminProvidersPage` | Full provider directory with status filtering |
| `/admin/categories` | `admin` | `AdminShell` | `AdminServicesPage` | Backend category overview + Service creation, editing, and active/disable toggles |
| `/admin/analytics` | `admin` | `AdminShell` | `AdminAnalyticsPage` | Recharts analytics by status, category, area, and revenue with date range filters |
| `/admin/notifications` | `admin` | `AdminShell` | `NotificationsPage` | Admin alerts (`provider:application`, `booking:updated`) |
