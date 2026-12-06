import { useEffect, useState, useCallback } from "react";
import { Search, Users } from "lucide-react";
import { adminAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { formatDate } from "../../utils/formatters";
import Pagination from "../../components/common/Pagination";
import { EmptyState, ErrorBanner, SkeletonTable } from "../../components/common/Feedback";

export default function AdminUsersPage({ defaultRole = "customer", title = "Customers" }) {
  const [roleFilter, setRoleFilter] = useState(defaultRole);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setRoleFilter(defaultRole);
    setPage(1);
  }, [defaultRole]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 15 };
      if (roleFilter) params.role = roleFilter;
      if (search.trim()) params.search = search.trim();
      const { data } = await adminAPI.users(params);
      setUsers(data.data || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, roleFilter, search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#DADDD3]">
        <span className="section-kicker">User Directory</span>
        <h1 className="font-display text-3xl font-bold uppercase mt-1">{title}</h1>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "customer", label: "Customers" },
            { id: "provider", label: "Providers" },
            { id: "admin", label: "Admins" },
            { id: "", label: "All Users" },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setRoleFilter(r.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-display font-bold uppercase border ${
                roleFilter === r.id
                  ? "bg-[#171917] text-[#D5FF36] border-[#171917]"
                  : "bg-white border-[#DADDD3]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#9A9E96] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name or email..."
            className="citrus-input pl-10"
          />
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadUsers} />

      {loading ? (
        <SkeletonTable rows={6} />
      ) : users.length > 0 ? (
        <div className="citrus-card overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DADDD3] bg-[#F4F3EB] text-[11px] font-semibold uppercase tracking-wider text-[#30352F]">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADDD3]">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-[#F4F3EB]/50">
                  <td className="py-3 px-4 font-display font-bold text-[#171917]">
                    {u.name}
                  </td>
                  <td className="py-3 px-4 text-[#30352F]">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-[11px] uppercase bg-[#F4F3EB] border border-[#DADDD3] px-2 py-0.5">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#9A9E96]">
                    {formatDate(u.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4">
            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try clearing your search query or switching role tabs."
        />
      )}
    </div>
  );
}
