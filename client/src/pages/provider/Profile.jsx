import { useState } from "react";
import { useForm } from "react-hook-form";
import api, { getErrorMessage } from "../../lib/api";
import { CATEGORIES, CATEGORY_LABEL } from "../../lib/constants";
import { useFetch } from "../../lib/useFetch";
import { useToast } from "../../context/ToastContext";
import { ErrorBox, Field, Loading, PageHeader, VerifiedBadge } from "../../components/ui";

const STATUS_NOTE = {
  pending: "Under review. An admin will check your documents soon.",
  verified: "You are verified and can accept jobs.",
  rejected: "Your application was rejected. Fix the issue and apply again below.",
};
const STATUS_STYLE = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  verified: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

function ApplyForm({ onDone }) {
  const toast = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { categories: [] } });
  const [error, setError] = useState("");

  const onSubmit = async (v) => {
    setError("");
    const fd = new FormData();
    fd.append("categories", [].concat(v.categories).join(","));
    fd.append("areas", v.areas);
    fd.append("bio", v.bio || "");
    fd.append("experienceYears", v.experienceYears || 0);
    Array.from(v.documents).forEach((f) => fd.append("documents", f)); // field name must be "documents"
    try {
      await api.post("/providers/apply", fd);
      toast.success("Application sent for review");
      onDone();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
      <ErrorBox message={error} />
      <div>
        <span className="label">Categories you offer</span>
        <div className="flex flex-wrap gap-3">
          {CATEGORIES.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm">
              <input type="checkbox" value={c} {...register("categories", { validate: (v) => (v && v.length > 0) || "Choose at least one" })} />
              {CATEGORY_LABEL[c]}
            </label>
          ))}
        </div>
        {errors.categories && <p className="mt-1 text-xs text-red-600">{errors.categories.message}</p>}
      </div>

      <Field label="Areas you serve (comma separated, e.g. gulshan, dha)" error={errors.areas?.message}>
        <input className="input" {...register("areas", { required: "Add at least one area" })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Years of experience" error={errors.experienceYears?.message}>
          <input type="number" min="0" max="60" className="input" {...register("experienceYears")} />
        </Field>
        <Field label="Short bio" error={errors.bio?.message}>
          <input className="input" {...register("bio", { maxLength: { value: 500, message: "Max 500 characters" } })} />
        </Field>
      </div>
      <Field label="Documents (CNIC, certificates: JPG, PNG or PDF, max 3 MB each, up to 5)" error={errors.documents?.message}>
        <input
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
          className="input"
          {...register("documents", { validate: (f) => (f && f.length > 0) || "Upload at least one document" })}
        />
      </Field>
      <button className="btn btn-dark" disabled={isSubmitting}>{isSubmitting ? "Uploading..." : "Submit application"}</button>
    </form>
  );
}

export default function Profile() {
  const { data, loading, error, status, reload } = useFetch("/providers/me");
  const profile = data?.profile;
  const notApplied = status === 404;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow="Provider" title="My" italic="profile" />
      {loading && !data && <Loading />}
      {error && !notApplied && <ErrorBox message={error} />}

      {notApplied && (
        <>
          <p className="mb-4 text-sm text-ink/60">Apply once. After an admin verifies your documents you get the Verified badge and can accept jobs.</p>
          <ApplyForm onDone={reload} />
        </>
      )}

      {profile && (
        <div className="space-y-6">
          <div className="card space-y-3">
            <div className="flex items-center justify-between">
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[profile.status]}`}>{profile.status}</span>
              {profile.verified && <VerifiedBadge />}
            </div>
            <p className="text-sm text-ink/70">{STATUS_NOTE[profile.status]}</p>
            {profile.rejectionReason && <ErrorBox message={`Reason: ${profile.rejectionReason}`} />}
            <dl className="space-y-2 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-ink/50">Categories</dt><dd>{profile.categories.map((c) => CATEGORY_LABEL[c]).join(", ")}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/50">Areas</dt><dd className="capitalize">{profile.areas.join(", ")}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/50">Experience</dt><dd>{profile.experienceYears} years</dd></div>
              {profile.rating && <div className="flex justify-between"><dt className="text-ink/50">Rating</dt><dd>★ {profile.rating} ({profile.ratingCount})</dd></div>}
            </dl>
            <div className="border-t border-line pt-3">
              <p className="label">My documents (only you and admins can open these)</p>
              <ul className="space-y-1 text-sm">
                {profile.documents.map((d) => (
                  <li key={d.id}>
                    {d.url ? <a href={d.url} target="_blank" rel="noreferrer" className="text-sage-dark hover:underline">{d.label}</a> : d.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {profile.status === "rejected" && (
            <>
              <h2 className="text-lg font-semibold">Apply again</h2>
              <ApplyForm onDone={reload} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
