import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { useNotifications } from "../context/NotificationContext";
import { fmtDate } from "../lib/format";

export default function NotificationBell() {
  const { items, unread, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  // close when clicking outside
  useEffect(() => {
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const openItem = async (n) => {
    if (!n.read) await markRead(n._id);
    setOpen(false);
    if (n.booking) navigate(`/bookings/${n.booking}`);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="icon-button relative"
        aria-label="Notifications"
      >
        <Bell size={17} aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-paper p-2 shadow-xl">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-sm font-semibold">Notifications</span>
            <button onClick={markAllRead} className="text-xs font-semibold text-sage-dark hover:underline">Mark all read</button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 && <p className="px-3 py-6 text-center text-sm text-ink/50">Nothing yet</p>}
            {items.map((n) => (
              <button
                key={n._id}
                onClick={() => openItem(n)}
                className={`block w-full rounded-xl px-3 py-2 text-left hover:bg-card ${n.read ? "opacity-60" : ""}`}
              >
                <p className="flex items-center gap-2 text-sm font-semibold">
                  {!n.read && <span className="h-2 w-2 rounded-full bg-sage" />}
                  {n.title}
                </p>
                <p className="text-xs text-ink/70">{n.message}</p>
                <p className="mt-0.5 text-[10px] text-ink/40">{fmtDate(n.createdAt)}</p>
              </button>
            ))}
          </div>
          <Link to="/notifications" onClick={() => setOpen(false)} className="block px-3 py-2 text-center text-xs font-semibold text-sage-dark hover:underline">
            See all
          </Link>
        </div>
      )}
    </div>
  );
}
