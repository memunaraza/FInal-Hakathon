import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, ArrowUpRight, LayoutDashboard, LogOut } from "lucide-react";
import BrandMark from "../common/BrandMark";
import { useAuth } from "../../context/AuthContext";
import { ROLE_HOME_PATH } from "../../utils/constants";

export default function PublicNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `text-xs font-semibold uppercase tracking-[0.14em] transition-colors px-2 py-1 ${
      isActive ? "text-[#D5FF36]" : "text-[#F4F3EB]/80 hover:text-[#D5FF36]"
    }`;

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-[#171917] border-b border-[#30352F] no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <BrandMark to="/" theme="dark" />

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/explore" className={navLinkClass}>
            Explore Services
          </NavLink>
          <a
            href="/#how-it-works"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F3EB]/80 hover:text-[#D5FF36] transition-colors px-2 py-1"
          >
            How It Works
          </a>
          <NavLink to="/track" className={navLinkClass}>
            Track Order
          </NavLink>
          <Link
            to="/signup?role=provider"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D5FF36] hover:underline px-2 py-1"
          >
            Become a Provider
          </Link>
        </nav>

        {/* Auth Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to={ROLE_HOME_PATH[user.role] || "/customer"}
                className="inline-flex items-center gap-2 bg-[#D5FF36] text-[#171917] px-4 py-2 font-display text-xs font-bold uppercase tracking-wider hover:bg-[#c8f520] transition"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                {user.role} Workspace
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 border border-[#30352F] text-[#F4F3EB] px-3 py-2 text-xs font-semibold uppercase tracking-wider hover:border-[#D5FF36] hover:text-[#D5FF36] transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F3EB] hover:text-[#D5FF36] px-3 py-2 transition"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 bg-[#D5FF36] text-[#171917] px-4 py-2 font-display text-xs font-bold uppercase tracking-wider hover:bg-[#c8f520] transition"
              >
                Get Started
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden p-2 text-[#F4F3EB] hover:text-[#D5FF36] border border-[#30352F]"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden bg-[#171917] border-t border-[#30352F] px-4 py-5 space-y-4">
          <div className="flex flex-col gap-3">
            <NavLink to="/" end onClick={() => setOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/explore" onClick={() => setOpen(false)} className={navLinkClass}>
              Explore Services
            </NavLink>
            <a
              href="/#how-it-works"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F3EB]/80 hover:text-[#D5FF36] px-2 py-1"
            >
              How It Works
            </a>
            <NavLink to="/track" onClick={() => setOpen(false)} className={navLinkClass}>
              Track Order
            </NavLink>
            <Link
              to="/signup?role=provider"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D5FF36] px-2 py-1"
            >
              Become a Provider
            </Link>
          </div>
          <div className="pt-4 border-t border-[#30352F] flex flex-col gap-2.5">
            {user ? (
              <>
                <Link
                  to={ROLE_HOME_PATH[user.role] || "/customer"}
                  onClick={() => setOpen(false)}
                  className="btn-lime w-full justify-center"
                >
                  Open {user.role} Workspace
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full border border-[#30352F] text-[#F4F3EB] py-2.5 text-xs font-semibold uppercase tracking-wider"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="w-full text-center border border-[#30352F] text-[#F4F3EB] py-2.5 text-xs font-semibold uppercase tracking-wider"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="btn-lime w-full justify-center"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
