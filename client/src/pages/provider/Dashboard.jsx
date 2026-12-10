import { ArrowRight, BadgeDollarSign, BriefcaseBusiness, CheckCircle2, Clock3, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useFetch } from "../../lib/useFetch";
import { CATEGORY_LABEL } from "../../lib/constants";
import BookingCard from "../../components/BookingCard";
import { Empty, ErrorBox, Loading, VerifiedBadge } from "../../components/ui";

function SummaryCard({ label, value, note, Icon }) {
  return (
    <article className="card">
      <div className="flex items-start justify-between">
        <p className="eyebrow">{label}</p>
        <Icon size={16} className="text-sage" aria-hidden="true" />
      </div>
      <p className="mt-4 text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-ink/50">{note}</p>
    </article>
  );
}

export default function ProviderDashboard() {
  const { data: profileData, loading: profileLoading, status: profileStatus, error: profileError } = useFetch("/providers/me");
  const profile = profileData?.profile;
  const { data: available, loading: availableLoading, error: availableError } = useFetch(
    profile?.verified ? "/bookings" : null,
    { scope: "available", page: 1, limit: 1 },
    Boolean(profile?.verified)
  );
  const { data: jobs, loading: jobsLoading, error: jobsError } = useFetch("/bookings", { page: 1, limit: 4, sort: "-createdAt" });
  const { data: totalJobs, error: totalJobsError } = useFetch("/bookings", { page: 1, limit: 1 });
  const { data: completedJobs, error: completedJobsError } = useFetch("/bookings", { status: "Completed", page: 1, limit: 1 });

  if (profileLoading && !profileData) return <Loading text="Loading your provider workspace…" />;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden border border-line bg-card px-6 py-8 sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-10 -top-20 h-60 w-60 rounded-full bg-sage/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow mb-2">Provider workspace</p>
            <h1 className="text-3xl font-semibold sm:text-4xl">Your work, <span className="font-serif font-normal italic text-sage">in good order.</span></h1>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {profile?.verified ? (
                <><VerifiedBadge /><span className="text-xs text-ink/50">Your profile is verified and can accept eligible requests.</span></>
              ) : (
                <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${profile?.status === "rejected" ? "border-red-300/40 bg-red-50 text-red-700" : "border-amber-300/40 bg-amber-50 text-amber-800"}`}>
                  <Clock3 size={13} /> {profile?.status || "Application not submitted"}
                </span>
              )}
            </div>
          </div>
          <Link to="/provider/profile" className="btn btn-light">View profile <ArrowRight size={14} /></Link>
        </div>
      </section>

      {profileError && profileStatus !== 404 && <ErrorBox message={profileError} />}
      {availableError && <ErrorBox message={availableError} />}
      {totalJobsError && <ErrorBox message={totalJobsError} />}
      {completedJobsError && <ErrorBox message={completedJobsError} />}
      {jobsError && <ErrorBox message={jobsError} />}

      {!profile && profileStatus === 404 && (
        <div className="flex flex-wrap items-center justify-between gap-4 border border-sage/30 bg-sage-light/40 p-5">
          <div>
            <h2 className="font-semibold">Complete your provider application</h2>
            <p className="mt-1 text-sm text-ink/60">Submit your service areas, categories and required documents for administrator review.</p>
          </div>
          <Link to="/provider/profile" className="btn btn-sage">Start application</Link>
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        <SummaryCard label="Available requests" value={available?.pagination?.total ?? "—"} note={availableLoading ? "Loading matched requests" : "Matching your verified areas and categories"} Icon={BriefcaseBusiness} />
        <SummaryCard label="All assigned jobs" value={totalJobs?.pagination?.total ?? "—"} note="Requests assigned to your account" Icon={ShieldCheck} />
        <SummaryCard label="Completed jobs" value={completedJobs?.pagination?.total ?? "—"} note="Jobs marked complete" Icon={CheckCircle2} />
      </section>

      <div className="border border-line bg-paper p-4 text-sm text-ink/60">
        <div className="flex gap-3">
          <BadgeDollarSign size={17} className="mt-0.5 shrink-0 text-sage" aria-hidden="true" />
          <p>Provider earnings and payout records are not exposed by the current API. This workspace shows booking records and their statuses only.</p>
        </div>
      </div>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow mb-1">Recent work</p>
            <h2 className="text-xl font-semibold">Your jobs</h2>
          </div>
          <Link to="/provider/jobs" className="text-xs font-semibold text-sage hover:underline">Manage jobs →</Link>
        </div>
        {jobsLoading && !jobs ? (
          <Loading />
        ) : jobs?.data?.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {jobs.data.map((job) => <BookingCard key={job._id} booking={job} showCustomer />)}
          </div>
        ) : jobs ? (
          <Empty text="Jobs assigned to you will appear here." />
        ) : (
          <Loading />
        )}
      </section>

      {profile?.verified && (
        <section>
          <div className="mb-4">
            <p className="eyebrow mb-1">Matching your profile</p>
            <h2 className="text-xl font-semibold">New requests</h2>
          </div>
          {available?.data?.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              {available.data.map((job) => (
                <BookingCard key={job._id} booking={job} showCustomer>
                  <Link to={`/bookings/${job._id}`} className="btn btn-light">Review request <ArrowRight size={13} /></Link>
                </BookingCard>
              ))}
            </div>
          ) : available && <Empty text="No matching open requests right now." />}
          <p className="mt-3 text-xs text-ink/40">Available work is filtered by your categories and service areas. Requests are refreshed from the REST API when you open or reload this page.</p>
        </section>
      )}

      {profile?.categories?.length > 0 && (
        <p className="text-xs text-ink/45">Your service categories: {profile.categories.map((category) => CATEGORY_LABEL[category]).join(", ")} · Serving {profile.areas.join(", ")}</p>
      )}
    </div>
  );
}
