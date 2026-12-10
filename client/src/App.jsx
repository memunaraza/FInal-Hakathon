import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Track from "./pages/Track";
import NotFound from "./pages/NotFound";
import Notifications from "./pages/Notifications";
import BookingDetail from "./pages/BookingDetail";
import Services from "./pages/customer/Services";
import Bookings from "./pages/customer/Bookings";
import Wallet from "./pages/customer/Wallet";
import Receipt from "./pages/customer/Receipt";
import Payments from "./pages/customer/Payments";
import CustomerProfile from "./pages/customer/Profile";
import Reviews from "./pages/customer/Reviews";
import ServiceDetails from "./pages/ServiceDetails";
import ProviderDetails from "./pages/ProviderDetails";
import RoleDashboard from "./pages/RoleDashboard";
import Jobs from "./pages/provider/Jobs";
import ProviderProfile from "./pages/provider/Profile";
import ProviderDashboard from "./pages/provider/Dashboard";
import AdminBookings from "./pages/admin/Bookings";
import AdminPayments from "./pages/admin/Payments";
import AdminProviders from "./pages/admin/Providers";
import AdminUsers from "./pages/admin/Users";
import ServicesAdmin from "./pages/admin/ServicesAdmin";
import { Loading } from "./components/ui";

const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));

export default function App() {
  return (
    <Suspense fallback={<Loading text="Opening workspace…" />}>
    <Routes>
      <Route element={<Layout />}>
        {/* public */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/track" element={<Track />} />
        <Route path="/track/:trackingNumber" element={<Track />} />

        {/* any logged-in user (the API decides what each role may see) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/bookings/:id" element={<BookingDetail />} />
          <Route path="/bookings/:id/receipt" element={<Receipt />} />
        </Route>

        <Route element={<ProtectedRoute roles={["customer", "provider"]} />}>
          <Route path="/dashboard" element={<RoleDashboard />} />
        </Route>

        {/* customer */}
        <Route element={<ProtectedRoute roles={["customer"]} />}>
          <Route path="/services" element={<Services />} />
          <Route path="/services/:id" element={<ServiceDetails />} />
          <Route path="/providers/:id" element={<ProviderDetails />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/profile" element={<CustomerProfile />} />
        </Route>

        {/* provider */}
        <Route element={<ProtectedRoute roles={["provider"]} />}>
          <Route path="/provider/dashboard" element={<ProviderDashboard />} />
          <Route path="/provider/jobs" element={<Jobs />} />
          <Route path="/provider/profile" element={<ProviderProfile />} />
        </Route>

        {/* admin */}
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/bookings" element={<AdminBookings />} />
          <Route path="/admin/payments" element={<AdminPayments />} />
          <Route path="/admin/providers" element={<AdminProviders />} />
          <Route path="/admin/services" element={<ServicesAdmin />} />
          <Route path="/admin/users" element={<AdminUsers />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
