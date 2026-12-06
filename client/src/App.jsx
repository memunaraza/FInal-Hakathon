import { Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { useAuth } from "./context/AuthContext";
import { ROLE_HOME_PATH } from "./utils/constants";
import ProtectedRoute from "./components/common/ProtectedRoute";
import ToastStack from "./components/common/ToastStack";
import PublicLayout from "./layouts/PublicLayout";
import { CustomerShell, ProviderShell, AdminShell } from "./routes/RoleShells";

// Public & Auth
import HomePage from "./pages/public/HomePage";
import ExplorePage from "./pages/public/ExplorePage";
import ProviderDetailPage from "./pages/public/ProviderDetailPage";
import TrackOrderPage from "./pages/public/TrackOrderPage";
import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";
import CreateBookingPage from "./pages/booking/CreateBookingPage";

// Customer
import CustomerOverviewPage from "./pages/customer/CustomerOverviewPage";
import CustomerBookingsPage from "./pages/customer/CustomerBookingsPage";
import CustomerBookingDetailPage from "./pages/customer/CustomerBookingDetailPage";
import CustomerWalletPage from "./pages/customer/CustomerWalletPage";
import CustomerReviewsPage from "./pages/customer/CustomerReviewsPage";
import BookingReceiptPage from "./pages/customer/BookingReceiptPage";

// Provider
import ProviderOverviewPage from "./pages/provider/ProviderOverviewPage";
import ProviderIncomingJobsPage from "./pages/provider/ProviderIncomingJobsPage";
import ProviderJobsPage from "./pages/provider/ProviderJobsPage";
import ProviderJobDetailPage from "./pages/provider/ProviderJobDetailPage";
import ProviderVerificationPage from "./pages/provider/ProviderVerificationPage";
import ProviderEarningsPage from "./pages/provider/ProviderEarningsPage";

// Admin
import AdminOverviewPage from "./pages/admin/AdminOverviewPage";
import AdminVerificationPage from "./pages/admin/AdminVerificationPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminProvidersPage from "./pages/admin/AdminProvidersPage";
import AdminBookingsPage from "./pages/admin/AdminBookingsPage";
import AdminBookingDetailPage from "./pages/admin/AdminBookingDetailPage";
import AdminServicesPage from "./pages/admin/AdminServicesPage";
import AdminAnalyticsPage from "./pages/admin/AdminAnalyticsPage";

// Shared
import NotificationsPage from "./pages/common/NotificationsPage";

function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME_PATH[user.role] || "/"} replace />;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        {/* Public Website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route
            path="/providers/:id"
            element={
              <ProtectedRoute>
                <ProviderDetailPage />
              </ProtectedRoute>
            }
          />
          <Route path="/track" element={<TrackOrderPage />} />
          <Route path="/track/:trackingNumber" element={<TrackOrderPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute roles={["customer"]}>
                <CreateBookingPage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Legacy /dashboard redirect */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <RoleRedirect />
            </ProtectedRoute>
          }
        />

        {/* Customer Workspace */}
        <Route
          path="/customer"
          element={
            <ProtectedRoute roles={["customer"]}>
              <CustomerShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<CustomerOverviewPage />} />
          <Route path="bookings" element={<CustomerBookingsPage />} />
          <Route path="bookings/:id" element={<CustomerBookingDetailPage />} />
          <Route path="bookings/:id/receipt" element={<BookingReceiptPage backBasePath="/customer/bookings" />} />
          <Route path="wallet" element={<CustomerWalletPage />} />
          <Route path="reviews" element={<CustomerReviewsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>

        {/* Provider Workspace */}
        <Route
          path="/provider"
          element={
            <ProtectedRoute roles={["provider"]}>
              <ProviderShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<ProviderOverviewPage />} />
          <Route path="incoming" element={<ProviderIncomingJobsPage />} />
          <Route path="jobs" element={<ProviderJobsPage />} />
          <Route path="jobs/:id" element={<ProviderJobDetailPage />} />
          <Route path="jobs/:id/receipt" element={<BookingReceiptPage backBasePath="/provider/jobs" />} />
          <Route path="verification" element={<ProviderVerificationPage />} />
          <Route path="earnings" element={<ProviderEarningsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>

        {/* Admin Command Center */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminOverviewPage />} />
          <Route path="verification" element={<AdminVerificationPage />} />
          <Route path="customers" element={<AdminUsersPage defaultRole="customer" title="Customers & Users" />} />
          <Route path="providers" element={<AdminProvidersPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="bookings/:id" element={<AdminBookingDetailPage />} />
          <Route path="bookings/:id/receipt" element={<BookingReceiptPage backBasePath="/admin/bookings" />} />
          <Route path="categories" element={<AdminServicesPage />} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ToastStack />
    </MotionConfig>
  );
}
