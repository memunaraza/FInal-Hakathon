import { useState } from "react";
import { fmtDate } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { Empty, ErrorBox, Loading, PageHeader, Pagination } from "../../components/ui";

export default function Users() {
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error } = useFetch("/admin/users", { page, limit: 10, role: role || undefined, search: search || undefined });

  return (
    <div>
      <PageHeader eyebrow="Admin" title="All" italic="users">
        <div className="flex gap-2">
          <input className="input" placeholder="Search name or email" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          <select className="input !w-auto" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
            <option value="">All roles</option>
            <option value="customer">Customers</option>
            <option value="provider">Providers</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </PageHeader>

      <ErrorBox message={error} />
      {loading && !data && <Loading />}
      {data && data.data.length === 0 && <Empty text="No users found" />}
      {data && data.data.length > 0 && (
        <div className="card overflow-x-auto !p-0">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-line text-[11px] uppercase tracking-wider text-ink/50">
              <tr>{["Name", "Email", "Role", "Joined"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.data.map((u) => (
                <tr key={u._id} className="hover:bg-card">
                  <td className="px-4 py-3 font-semibold">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3 text-xs text-ink/50">{fmtDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination pagination={data?.pagination} onChange={setPage} />
    </div>
  );
}
