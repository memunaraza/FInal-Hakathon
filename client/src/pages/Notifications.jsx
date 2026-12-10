import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../context/NotificationContext";
import { fmtDate } from "../lib/format";
import { useFetch } from "../lib/useFetch";
import { Empty, ErrorBox, Loading, PageHeader, Pagination } from "../components/ui";

export default function Notifications() {
  const { markRead, markAllRead, unread } = useNotifications();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const { data, loading, error, reload } = useFetch("/notifications", { page, limit: 10, ...(onlyUnread ? { read: "false" } : {}) });


  const open = async (n) => {
    if (!n.read) {
      await markRead(n._id);
      reload();
    }
    if (n.booking) navigate(`/bookings/${n.booking}`);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow={`${unread} unread`} title="Your" italic="notifications">
        <div className="flex gap-2">
          <button className="btn btn-light" onClick={() => { setOnlyUnread((v) => !v); setPage(1); }}>
            {onlyUnread ? "Show all" : "Only unread"}
          </button>
          <button className="btn btn-dark" onClick={async () => { await markAllRead(); reload(); }}>Mark all read</button>
        </div>
      </PageHeader>

      <ErrorBox message={error} />
      {loading && !data && <Loading />}
      {data && data.data.length === 0 && <Empty text="No notifications" />}
      <div className="space-y-2">
        {data?.data.map((n) => (
          <button
            key={n._id}
            onClick={() => open(n)}
            className={`card block w-full text-left transition hover:bg-card ${n.read ? "opacity-60" : ""}`}
          >
            <p className="flex items-center gap-2 text-sm font-semibold">
              {!n.read && <span className="h-2 w-2 rounded-full bg-sage" />}
              {n.title}
            </p>
            <p className="text-sm text-ink/70">{n.message}</p>
            <p className="mt-1 text-[11px] text-ink/40">{fmtDate(n.createdAt)}</p>
          </button>
        ))}
      </div>
      <Pagination pagination={data?.pagination} onChange={setPage} />
    </div>
  );
}
