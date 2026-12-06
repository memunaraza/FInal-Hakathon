import { useState, useEffect, useCallback } from "react";
import { Bell, CheckCheck, Check } from "lucide-react";
import { notificationsAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { useRealtime } from "../../context/RealtimeContext";
import { formatDateTime } from "../../utils/formatters";
import Pagination from "../../components/common/Pagination";
import { EmptyState, ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function NotificationsPage() {
  const { unreadCount, markRead, markAllRead, fetchNotifications } = useRealtime() || {};
  const [filterUnread, setFilterUnread] = useState(false);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadList = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 15 };
      if (filterUnread) params.read = "false";
      const { data } = await notificationsAPI.list(params);
      setItems(data.data || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, filterUnread]);

  useEffect(() => {
    loadList();
  }, [loadList, unreadCount]);

  const handleMarkOne = async (id) => {
    try {
      if (markRead) await markRead(id);
      setItems((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleMarkAll = async () => {
    try {
      if (markAllRead) await markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      if (fetchNotifications) await fetchNotifications();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DADDD3]">
        <div>
          <span className="section-kicker">Real-Time Alerts</span>
          <h1 className="font-display text-3xl font-bold uppercase mt-1">
            Notifications{" "}
            <span className="font-mono text-lg text-[#30352F]">({unreadCount} unread)</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFilterUnread((v) => !v);
              setPage(1);
            }}
            className={`px-3.5 py-2 text-xs font-display font-bold uppercase tracking-wider border ${
              filterUnread
                ? "bg-[#D5FF36] text-[#171917] border-[#171917]"
                : "bg-white text-[#30352F] border-[#DADDD3]"
            }`}
          >
            {filterUnread ? "Showing Unread" : "Unread Only"}
          </button>

          <button
            type="button"
            onClick={handleMarkAll}
            disabled={unreadCount === 0}
            className="btn-dark px-4 py-2 text-xs"
          >
            <CheckCheck className="w-4 h-4" /> Mark All Read
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadList} />

      {loading ? (
        <SkeletonCard rows={4} />
      ) : items.length > 0 ? (
        <div className="space-y-2.5">
          {items.map((n) => (
            <div
              key={n._id}
              className={`border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                n.read
                  ? "bg-white border-[#DADDD3]"
                  : "bg-[#D5FF36]/20 border-[#171917] shadow-citrus-sm"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.read && <span className="w-2 h-2 bg-[#171917]" />}
                  <h3 className="font-display text-sm font-bold uppercase text-[#171917]">
                    {n.title}
                  </h3>
                  <span className="font-mono text-[10px] uppercase tracking-wider bg-[#F4F3EB] border border-[#DADDD3] px-1.5 py-0.5 text-[#30352F]">
                    {n.type}
                  </span>
                </div>
                <p className="text-sm text-[#30352F]">{n.message}</p>
                <p className="font-mono text-[11px] text-[#9A9E96]">
                  {formatDateTime(n.createdAt)}
                </p>
              </div>

              {!n.read && (
                <button
                  type="button"
                  onClick={() => handleMarkOne(n._id)}
                  className="btn-outline px-3 py-1.5 text-xs shrink-0"
                >
                  <Check className="w-3.5 h-3.5" /> Mark Read
                </button>
              )}
            </div>
          ))}
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      ) : (
        <EmptyState
          icon={Bell}
          title="All caught up"
          description="Real-time booking updates and alerts will appear here automatically."
        />
      )}
    </div>
  );
}
