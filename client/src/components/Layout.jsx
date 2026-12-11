import {
  Bell, BriefcaseBusiness, CreditCard, Grid2X2, LayoutDashboard,
  ListChecks, ReceiptText, Settings2, ShieldCheck, Star, Users, WalletCards,
} from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePreferences } from "../context/PreferencesContext";
import Navbar from "./Navbar";

const NAVIGATION = {
  customer: [
    ["/dashboard", "dashboard", LayoutDashboard],
    ["/services", "services", Grid2X2],
    ["/bookings", "bookings", ListChecks],
    ["/wallet", "wallet", WalletCards],
    ["/payments", "payments", ReceiptText],
    ["/reviews", "reviews", Star],
    ["/notifications", "notifications", Bell],
    ["/profile", "account", Settings2],
  ],
  provider: [
    ["/dashboard", "dashboard", LayoutDashboard],
    ["/provider/jobs", "jobs", BriefcaseBusiness],
    ["/provider/profile", "profile", ShieldCheck],
    ["/notifications", "notifications", Bell],
  ],
  admin: [
    ["/admin", "dashboard", LayoutDashboard],
    ["/admin/bookings", "bookings", ListChecks],
    ["/admin/payments", "payments", CreditCard],
    ["/admin/providers", "providers", ShieldCheck],
    ["/admin/services", "services", Grid2X2],
    ["/admin/users", "users", Users],
    ["/notifications", "notifications", Bell],
  ],
};

function RoleNavigation({ role }) {
  const { t } = usePreferences();
  const links = NAVIGATION[role] || [];

  return (
    <aside className="mb-6 lg:mb-0 lg:w-56 lg:shrink-0">
      <p className="eyebrow mb-3 hidden px-3 lg:block">Workspace</p>
      <nav className="flex gap-1 overflow-x-auto rounded-2xl border border-line bg-paper p-2 lg:sticky lg:top-24 lg:flex-col" aria-label="Workspace navigation">
        {links.map(([to, label, Icon]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/admin" || to === "/dashboard"}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                isActive
                  ? "bg-sage text-[#11170c]"
                  : "text-ink/60 hover:bg-card hover:text-ink"
              }`
            }
          >
            <Icon size={16} aria-hidden="true" />
            <span>{t(label)}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default function Layout() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const isPublic = !user || loading;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      {isPublic ? (
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 lg:py-10">
          <Outlet />
        </main>
      ) : (
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-4 py-6 sm:px-6 lg:flex-row lg:gap-8 lg:py-10">
          <RoleNavigation key={user.role} role={user.role} />
          <main key={location.pathname} className="min-w-0 flex-1">
            <Outlet />
          </main>
        </div>
      )}
      <footer className="mt-10 border-t border-line px-4 py-7 text-center text-xs text-ink/45 print:hidden">
        <span className="font-extrabold tracking-[0.18em]">SAHULAT</span>
        <span className="mx-2 text-sage">·</span>
        Everyday help, thoughtfully connected.
        <span className="mx-2 hidden text-ink/25 sm:inline">|</span>
        <span className="hidden sm:inline">Made for everyday life in Pakistan.</span>
      </footer>
    </div>
  );
}
