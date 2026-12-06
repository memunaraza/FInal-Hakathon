import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarCheck,
  Wallet,
  Bell,
  Star,
  Plus,
  Radio,
  Briefcase,
  ShieldCheck,
  Banknote,
  Users,
  Layers,
  BarChart3,
} from "lucide-react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { useRealtime } from "../context/RealtimeContext";
import { formatPKR } from "../utils/formatters";

export function CustomerShell() {
  const { user } = useAuth();
  const { unreadCount } = useRealtime() || { unreadCount: 0 };

  const navItems = [
    { to: "/customer", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/customer/bookings", label: "My Bookings", icon: CalendarCheck },
    { to: "/customer/wallet", label: "Wallet", icon: Wallet },
    { to: "/customer/reviews", label: "Reviews", icon: Star },
    {
      to: "/customer/notifications",
      label: "Notifications",
      icon: Bell,
      badge: unreadCount,
    },
  ];

  const headerExtra = (
    <div className="flex items-center gap-2">
      <Link
        to="/customer/wallet"
        className="hidden sm:inline-flex items-center gap-1.5 border border-[#171917] bg-white px-3 py-1.5 font-mono text-xs font-bold hover:bg-[#D5FF36] transition"
      >
        <Wallet className="w-3.5 h-3.5" />
        {formatPKR(user?.walletBalance ?? 0)}
      </Link>
      <Link to="/book" className="btn-lime px-3.5 py-2 text-xs">
        <Plus className="w-3.5 h-3.5" /> Book
      </Link>
    </div>
  );

  return (
    <DashboardLayout
      role="customer"
      navItems={navItems}
      notificationsPath="/customer/notifications"
      headerExtra={headerExtra}
    />
  );
}

export function ProviderShell() {
  const { unreadCount } = useRealtime() || { unreadCount: 0 };

  const navItems = [
    { to: "/provider", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/provider/incoming", label: "Incoming Jobs", icon: Radio },
    { to: "/provider/jobs", label: "My Jobs", icon: Briefcase },
    { to: "/provider/verification", label: "Profile & KYC", icon: ShieldCheck },
    { to: "/provider/earnings", label: "Earnings", icon: Banknote },
    {
      to: "/provider/notifications",
      label: "Notifications",
      icon: Bell,
      badge: unreadCount,
    },
  ];

  return (
    <DashboardLayout
      role="provider"
      navItems={navItems}
      notificationsPath="/provider/notifications"
    />
  );
}

export function AdminShell() {
  const { unreadCount } = useRealtime() || { unreadCount: 0 };

  const navItems = [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/admin/verification", label: "Verification", icon: ShieldCheck },
    { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
    { to: "/admin/customers", label: "Customers", icon: Users },
    { to: "/admin/providers", label: "Providers", icon: Briefcase },
    { to: "/admin/categories", label: "Categories", icon: Layers },
    { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    {
      to: "/admin/notifications",
      label: "Notifications",
      icon: Bell,
      badge: unreadCount,
    },
  ];

  return (
    <DashboardLayout
      role="admin"
      navItems={navItems}
      notificationsPath="/admin/notifications"
    />
  );
}
