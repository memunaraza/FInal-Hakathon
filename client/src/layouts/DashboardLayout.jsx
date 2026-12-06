import { useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, Bell, Wifi, WifiOff, ArrowUpRight } from "lucide-react";
import BrandMark from "../components/common/BrandMark";
import { useAuth } from "../context/AuthContext";
import { useRealtime } from "../context/RealtimeContext";

/**
 * Distinct sidebar styles per role:
 * - customer: Deep Black (#171917) vertical sidebar
 * - provider: Deep Graphite (#30352F) operational sidebar
 * - admin: Dark Charcoal (#1F221E) command-center sidebar
 */
const SIDEBAR_THEMES = {
  customer: {
    bg: "bg-[#171917]",
    border: "border-[#30352F]",
    badge: "Customer Workspace",
  },
  provider: {
    bg: "bg-[#30352F]",
    border: "border-[#171917]",
    badge: "Provider Operations",
  },
  admin: {
    bg: "bg-[#1D201C]",
    border: "border-[#30352F]",
    badge: "Command Center",
  },
};

export default function DashboardLayout({ role, navItems, notificationsPath, headerExtra }) {
  const { user, logout } = useAuth();
  const { unreadCount, connected } = useRealtime() || { unreadCount: 0, connected: false };
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const theme = SIDEBAR_THEMES[role] || SIDEBAR_THEMES.customer;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const renderNavLinks = (onClick) => (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClick}
            className={({ isActive }) =>
              `flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                isActive
                  ? "bg-[#D5FF36] text-[#171917] font-bold"
                  : "text-[#F4F3EB]/80 hover:bg-white/5 hover:text-[#D5FF36]"
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </span>
            {item.badge > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-[#171917] text-[#D5FF36] border border-[#D5FF36]/40">
                {item.badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F3EB] text-[#171917]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 ${theme.bg} text-[#F4F3EB] border-r ${theme.border} no-print`}
      >
        <div className={`px-5 py-5 border-b ${theme.border}`}>
          <BrandMark to="/" theme="dark" />
          <div className="mt-3 inline-flex items-center gap-2 border border-[#D5FF36]/40 bg-[#D5FF36]/10 px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.16em] text-[#D5FF36]">
            {theme.badge}
          </div>
        </div>

        {renderNavLinks(undefined)}

        <div className={`p-4 border-t ${theme.border} space-y-3`}>
          <div className="flex items-center justify-between text-[11px] text-[#9A9E96]">
            <span className="flex items-center gap-1.5">
              {connected ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-[#D5FF36]" />
                  <span className="text-[#F4F3EB]">Live sync active</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-[#E7A93B]" />
                  <span>REST synced</span>
                </>
              )}
            </span>
          </div>

          <div className="border border-white/10 bg-black/20 p-3">
            <p className="font-display text-sm font-semibold text-[#FFFFFF] truncate">
              {user?.name}
            </p>
            <p className="text-[11px] text-[#9A9E96] truncate">{user?.email}</p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 inline-flex items-center justify-center gap-1 border border-white/15 px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#F4F3EB]/80 hover:text-[#D5FF36] hover:border-[#D5FF36] transition"
            >
              Site <ArrowUpRight className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 inline-flex items-center justify-center gap-1.5 border border-white/15 px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#F4F3EB]/80 hover:bg-[#D94C4C]/20 hover:border-[#D94C4C] hover:text-white transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            className={`relative w-72 max-w-[85vw] h-full flex flex-col ${theme.bg} text-[#F4F3EB] border-r ${theme.border}`}
          >
            <div className={`px-5 py-4 border-b ${theme.border} flex items-center justify-between`}>
              <BrandMark to="/" theme="dark" size="sm" />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 text-[#F4F3EB] hover:text-[#D5FF36]"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavLinks(() => setDrawerOpen(false))}
            <div className={`p-4 border-t ${theme.border}`}>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 border border-white/20 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F4F3EB]"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-[#F4F3EB]/95 backdrop-blur-sm border-b border-[#DADDD3] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 border border-[#171917] bg-white text-[#171917]"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#30352F] hidden sm:inline">
              SAHULAT / {role.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {headerExtra}
            {notificationsPath && (
              <Link
                to={notificationsPath}
                className="relative inline-flex items-center justify-center w-9 h-9 border border-[#DADDD3] bg-white hover:border-[#171917] transition"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4 text-[#171917]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-[#D5FF36] border border-[#171917] text-[10px] font-mono font-bold text-[#171917] flex items-center justify-center">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
