import { useEffect, useState, useCallback } from "react";
import { Upload, ShieldCheck, ExternalLink, FileText, CheckCircle2 } from "lucide-react";
import { providersAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { CATEGORIES } from "../../utils/constants";
import { capitalizeArea } from "../../utils/formatters";
import StatusBadge from "../../components/common/StatusBadge";
import { ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function ProviderVerificationPage() {
  const [profile, setProfile] = useState(null);
  const [notApplied, setNotApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [selectedCategories, setSelectedCategories] = useState(["home"]);
  const [areas, setAreas] = useState("gulshan, dha");
  const [experienceYears, setExperienceYears] = useState(2);
  const [bio, setBio] = useState("");
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await providersAPI.me();
      setProfile(data.profile);
      setNotApplied(false);
      setSelectedCategories(data.profile.categories || ["home"]);
      setAreas((data.profile.areas || []).join(", "));
      setExperienceYears(data.profile.experienceYears ?? 0);
      setBio(data.profile.bio || "");
    } catch (err) {
      if (err.response?.status === 404) {
        setNotApplied(true);
        setProfile(null);
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const toggleCategory = (catId) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (selectedCategories.length === 0) {
      setError("Select at least one service category.");
      return;
    }
    if (!areas.trim()) {
      setError("Enter at least one service area.");
      return;
    }
    if (files.length === 0) {
      setError("Upload at least one verification document (JPG, PNG, or PDF).");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("categories", selectedCategories.join(","));
      fd.append("areas", areas);
      fd.append("experienceYears", String(experienceYears));
      fd.append("bio", bio);
      files.forEach((f) => fd.append("documents", f));

      const { data } = await providersAPI.apply(fd);
      setProfile(data.profile);
      setNotApplied(false);
      setFiles([]);
      setSuccessMsg("Verification documents submitted! Your application is now pending admin review.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <SkeletonCard rows={6} />;

  const canSubmit = notApplied || profile?.status === "rejected";

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-[#DADDD3] flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="section-kicker">Provider Profile &amp; KYC</span>
          <h1 className="font-display text-3xl font-bold uppercase mt-1">
            Verification &amp; Profile
          </h1>
        </div>
        {profile && <StatusBadge status={profile.status} />}
      </div>

      <ErrorBanner message={error} onRetry={loadProfile} />

      {successMsg && (
        <div className="border border-[#3A9D66] bg-[#3A9D66]/10 px-4 py-3 text-sm text-[#226e44] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Existing Profile View */}
      {profile && (
        <div className="citrus-card p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#171917]" />
              <h2 className="font-display text-xl font-bold uppercase">
                Application Summary
              </h2>
            </div>
            <StatusBadge status={profile.status} />
          </div>

          {profile.status === "rejected" && profile.rejectionReason && (
            <div className="border border-[#D94C4C] bg-[#D94C4C]/10 p-4 text-sm text-[#9e2727]">
              <p className="font-display font-bold uppercase text-xs mb-1">
                Rejection Reason
              </p>
              <p>{profile.rejectionReason}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F4F3EB] border border-[#DADDD3] p-4 text-sm">
            <div>
              <span className="citrus-label">Categories</span>
              <p className="font-semibold uppercase">
                {(profile.categories || []).join(", ")}
              </p>
            </div>
            <div>
              <span className="citrus-label">Service Areas</span>
              <p className="font-medium">
                {(profile.areas || []).map(capitalizeArea).join(", ")}
              </p>
            </div>
            <div>
              <span className="citrus-label">Experience</span>
              <p className="font-medium">{profile.experienceYears} years</p>
            </div>
          </div>

          {profile.bio && (
            <div>
              <span className="citrus-label">Bio</span>
              <p className="text-sm text-[#30352F]">{profile.bio}</p>
            </div>
          )}

          <div>
            <span className="citrus-label">Uploaded Private Documents</span>
            {profile.documents?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                {profile.documents.map((doc) => (
                  <a
                    key={doc.id || doc.url}
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="border border-[#DADDD3] bg-white hover:border-[#171917] p-3 flex items-center justify-between gap-2 text-xs font-medium"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <FileText className="w-4 h-4 text-[#30352F] shrink-0" />
                      <span className="truncate">{doc.label || "Document"}</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#9A9E96]">No documents attached.</p>
            )}
          </div>
        </div>
      )}

      {/* Application / Resubmission Form */}
      {canSubmit && (
        <form onSubmit={handleSubmit} className="citrus-card p-6 sm:p-8 shadow-citrus space-y-5">
          <h2 className="font-display text-xl font-bold uppercase">
            {profile?.status === "rejected"
              ? "Resubmit Verification Application"
              : "Submit Verification Application"}
          </h2>

          <div>
            <label className="citrus-label">Service Categories</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORIES.map((c) => {
                const checked = selectedCategories.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCategory(c.id)}
                    className={`border px-3 py-2 text-xs font-display font-bold uppercase tracking-wider transition ${
                      checked
                        ? "bg-[#171917] text-[#D5FF36] border-[#171917]"
                        : "bg-white text-[#30352F] border-[#DADDD3]"
                    }`}
                  >
                    {c.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="citrus-label">Service Areas (comma-separated)</label>
              <input
                type="text"
                value={areas}
                onChange={(e) => setAreas(e.target.value)}
                placeholder="gulshan, dha, clifton"
                className="citrus-input"
              />
            </div>

            <div>
              <label className="citrus-label">Experience (Years)</label>
              <input
                type="number"
                min={0}
                max={60}
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="citrus-input"
              />
            </div>
          </div>

          <div>
            <label className="citrus-label">Bio &amp; Qualifications</label>
            <textarea
              rows={3}
              maxLength={500}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Describe your experience, certifications, and tools..."
              className="citrus-input"
            />
          </div>

          <div>
            <label className="citrus-label">
              Documents (CNIC Front/Back, Certificates — JPG, PNG, PDF, max 3 MB each)
            </label>
            <label className="flex flex-col items-center justify-center border border-dashed border-[#171917] bg-[#F4F3EB]/60 p-5 cursor-pointer hover:bg-[#D5FF36]/20 transition">
              <Upload className="w-5 h-5 text-[#171917] mb-1.5" />
              <span className="text-xs font-semibold text-[#171917]">
                {files.length > 0
                  ? `${files.length} file(s): ${files.map((f) => f.name).join(", ")}`
                  : "Click to upload JPG, PNG, or PDF files (up to 5)"}
              </span>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf"
                className="hidden"
                onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
              />
            </label>
          </div>

          <button type="submit" disabled={submitting} className="btn-lime">
            {submitting
              ? "Uploading & Submitting..."
              : profile?.status === "rejected"
              ? "Resubmit Application"
              : "Submit for Verification"}
          </button>
        </form>
      )}
    </div>
  );
}
