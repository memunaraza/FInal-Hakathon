import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, Languages, LogOut, Menu, Moon, Sun, UserRound, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { usePreferences } from "../context/PreferencesContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../lib/api";
import { Modal } from "./ui";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutConfirmationOpen, setLogoutConfirmationOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const accountMenuRef = useRef(null);
  const { user, logout } = useAuth();
  const { theme, toggleTheme, toggleLanguage, language, t } = usePreferences();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const onLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("You have been logged out");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLogoutConfirmationOpen(false);
      setLoggingOut(false);
      navigate("/");
    }
  };

  const linkClass = ({ isActive }) =>
    `inline-flex whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${isActive ? "bg-card text-ink" : "text-ink/60 hover:bg-card hover:text-ink"}`;

  return (
    <header className="sticky top-0 z-30 border-b border-line surface-glass print:hidden">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Sahulat home">
          <img src="/brand/sahulat-symbol.png" alt="" className="h-10 w-11 rounded-lg object-cover" />
          <span className="leading-tight">
            <span className="block text-sm font-extrabold tracking-[0.12em]">SAHULAT</span>
            <span className="hidden text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/45 sm:block">Everyday, made easier</span>
          </span>
        </Link>

        {!user && (
          <nav className="hidden items-center gap-5 md:flex" aria-label="Main navigation">
            <NavLink to="/" end className={linkClass}>{t("home")}</NavLink>
            <a href="/#services" className={linkClass({ isActive: false })}>{t("services")}</a>
            <NavLink to="/track" className={linkClass}>{t("track")}</NavLink>
          </nav>
        )}

        <div className="flex items-center gap-2">
          {!user && (
            <button
              type="button"
              className="icon-button md:hidden"
              onClick={() => setMobileNavOpen((open) => !open)}
              aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-navigation"
            >
              {mobileNavOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
            </button>
          )}
          <button
            type="button"
            className="icon-button"
            onClick={toggleLanguage}
            aria-label={t("language")}
            title={t("language")}
          >
            <Languages size={16} aria-hidden="true" />
            <span className="text-[10px] font-bold">{language === "en" ? "اردو" : "EN"}</span>
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={toggleTheme}
            aria-label={t("theme")}
            title={t("theme")}
          >
            {theme === "dark" ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>

          {user ? (
            <>
              <NotificationBell />
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Account menu"
                  aria-expanded={accountMenuOpen}
                  aria-controls="account-menu"
                  onClick={() => setAccountMenuOpen((open) => !open)}
                >
                  <UserRound size={16} aria-hidden="true" />
                  <span className="hidden max-w-28 truncate text-xs font-semibold sm:inline">{user.name}</span>
                  <ChevronDown size={12} aria-hidden="true" />
                </button>
                {accountMenuOpen && (
                  <div id="account-menu" className="absolute right-0 z-40 mt-2 w-56 rounded-2xl border border-line bg-paper p-2 shadow-xl">
                    <div className="border-b border-line px-3 py-2">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-ink/50">{user.email}</p>
                      <p className="mt-1 text-[10px] uppercase tracking-wider text-ink/45">{user.role}</p>
                    </div>
                    <button
                      type="button"
                      className="mt-1 flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-ink/70 transition hover:bg-card hover:text-ink"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setLogoutConfirmationOpen(true);
                      }}
                    >
                      <LogOut size={14} aria-hidden="true" />
                      {t("logout")}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="hidden px-2 text-xs font-semibold text-ink/70 hover:text-ink sm:inline">{t("login")}</Link>
              <Link to="/signup" className="btn btn-sage !px-3 !py-2">{t("signup")}</Link>
            </>
          )}
        </div>
      </div>
      {!user && mobileNavOpen && (
        <nav id="mobile-navigation" className="border-t border-line bg-paper px-4 py-3 md:hidden" aria-label="Mobile navigation">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-1">
            <NavLink to="/" end onClick={() => setMobileNavOpen(false)} className={linkClass}>{t("home")}</NavLink>
            <a href="/#services" onClick={() => setMobileNavOpen(false)} className="rounded-lg px-2 py-2 text-xs font-semibold text-ink/60 hover:bg-card hover:text-ink">{t("services")}</a>
            <NavLink to="/track" onClick={() => setMobileNavOpen(false)} className={linkClass}>{t("track")}</NavLink>
          </div>
        </nav>
      )}
      {logoutConfirmationOpen && (
        <Modal title="Log out?" onClose={() => setLogoutConfirmationOpen(false)}>
          <p className="text-sm text-ink/70">Are you sure you want to log out of your Sahulat account?</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn btn-light" disabled={loggingOut} onClick={() => setLogoutConfirmationOpen(false)}>
              Stay logged in
            </button>
            <button type="button" className="btn btn-danger" disabled={loggingOut} onClick={onLogout}>
              {loggingOut ? "Logging out…" : "Log out"}
            </button>
          </div>
        </Modal>
      )}
    </header>
  );
}
