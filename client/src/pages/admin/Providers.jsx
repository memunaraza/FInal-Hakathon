import { useState } from "react";
import { useForm } from "react-hook-form";
import api, { getErrorMessage } from "../../lib/api";
import { CATEGORY_LABEL } from "../../lib/constants";
import { useFetch } from "../../lib/useFetch";
import { usePollingRefresh } from "../../context/NotificationContext";
import { useToast } from "../../context/ToastContext";
import { Empty, ErrorBox, Field, Loading, Modal, PageHeader, Pagination, VerifiedBadge } from "../../components/ui";

const TABS = ["pending", "verified", "rejected"];

function RejectModal({ profile, onClose, onDone }) {
  const toast = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async ({ reason }) => {
    try {
      await api.patch(`/admin/providers/${profile.id}/reject`, { reason });
      toast.success("Application rejected");
      onDone();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Modal title={`Reject ${profile.user?.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <Field label="Reason (the provider will see this)" error={errors.reason?.message}>
          <textarea rows={3} className="input" {...register("reason", { required: "Reason is required", minLength: { value: 3, message: "At least 3 characters" }, maxLength: { value: 300, message: "Max 300 characters" } })} />
        </Field>
        <button className="btn btn-danger w-full" disabled={isSubmitting}>Reject application</button>
      </form>
    </Modal>
  );
}

export default function Providers() {
  const toast = useToast();
  const [tab, setTab] = useState("pending");
  const [page, setPage] = useState(1);
  const [rejecting, setRejecting] = useState(null);
  const { data, loading, error, reload } = useFetch("/admin/providers", { status: tab, page, limit: 6 });

  usePollingRefresh(reload);

  const verify = async (p) => {
    try {
      await api.patch(`/admin/providers/${p.id}/verify`);
      toast.success(`${p.user?.name} is now verified`);
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Admin" title="Provider" italic="applications" />

      <div className="mb-6 inline-flex rounded-full border border-line bg-white/70 p-1">
        {TABS.map((t) => (
          <button key={t} onClick={() => { setTab(t); setPage(1); }} className={`rounded-full px-5 py-1.5 text-xs font-semibold capitalize transition ${tab === t ? "bg-sage text-[#11170c]" : "text-ink/60"}`}>
            {t}
          </button>
        ))}
      </div>

      <ErrorBox message={error} />
      {loading && !data && <Loading />}
      {data && data.data.length === 0 && <Empty text={`No ${tab} applications`} />}

      <div className="grid gap-4 md:grid-cols-2">
        {data?.data.map((p) => (
          <div key={p.id} className="card space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{p.user?.name}</p>
                <p className="text-xs text-ink/50">{p.user?.email}</p>
              </div>
              {p.verified && <VerifiedBadge />}
            </div>
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-ink/50">Categories</dt><dd>{p.categories.map((c) => CATEGORY_LABEL[c]).join(", ")}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-ink/50">Areas</dt><dd className="capitalize">{p.areas.join(", ")}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-ink/50">Experience</dt><dd>{p.experienceYears} years</dd></div>
              {p.bio && <p className="pt-1 text-xs text-ink/60">"{p.bio}"</p>}
            </dl>
            <div className="border-t border-line pt-3">
              <p className="label">Documents</p>
              {p.documents.length === 0 && <p className="text-xs text-ink/40">None</p>}
              <ul className="space-y-1 text-sm">
                {p.documents.map((d) => (
                  <li key={d.id}>
                    {d.url ? <a href={d.url} target="_blank" rel="noreferrer" className="text-sage-dark hover:underline">{d.label}</a> : d.label}
                  </li>
                ))}
              </ul>
            </div>
            {p.rejectionReason && <p className="text-xs text-red-600">Rejected: {p.rejectionReason}</p>}
            <div className="flex gap-2 border-t border-line pt-3">
              {p.status !== "verified" && <button className="btn btn-sage" onClick={() => verify(p)}>Verify</button>}
              {p.status !== "rejected" && <button className="btn btn-light" onClick={() => setRejecting(p)}>Reject</button>}
            </div>
          </div>
        ))}
      </div>
      <Pagination pagination={data?.pagination} onChange={setPage} />

      {rejecting && <RejectModal profile={rejecting} onClose={() => setRejecting(null)} onDone={() => { setRejecting(null); reload(); }} />}
    </div>
  );
}
