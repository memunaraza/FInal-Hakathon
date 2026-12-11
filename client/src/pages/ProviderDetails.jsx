import { useLocation, useParams, useSearchParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Star } from "lucide-react";
import { useFetch } from "../lib/useFetch";
import { CATEGORY_LABEL } from "../lib/constants";
import { ErrorBox, Loading, VerifiedBadge } from "../components/ui";
import { fmtDate } from "../lib/format";

export default function ProviderDetails() {
  const { id } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialProfile = location.state?.profile;
  const { data, loading, error } = useFetch(
    initialProfile?.id === id ? null : "/providers",
    {
      category: searchParams.get("category") || undefined,
      area: searchParams.get("area") || undefined,
      page: 1,
      limit: 50,
    },
    initialProfile?.id !== id
  );
  const profile = initialProfile?.id === id ? initialProfile : data?.data?.find((item) => item.id === id);
  const { data: reviews, loading: reviewsLoading, error: reviewsError } = useFetch(
    profile ? `/providers/${profile.id}/reviews` : null,
    { page: 1, limit: 10 },
    Boolean(profile)
  );

  if (loading && !profile) return <Loading />;
  if (error && !profile) return <ErrorBox message={error} />;
  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl border border-line bg-card p-8 text-center">
        <h1 className="text-xl font-semibold">Provider profile not found</h1>
        <p className="mt-2 text-sm text-ink/60">This verified profile may no longer be available.</p>
        <Link to="/services" className="btn btn-light mt-5">Browse services</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-ink/55 hover:text-sage"><ArrowLeft size={14} /> Back</Link>
      <section className="rounded-[24px] border border-line bg-card p-6 shadow-lg sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="eyebrow mb-2">Sahulat provider profile</p>
            <h1 className="text-3xl font-semibold">{profile.user?.name || "Verified provider"}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <VerifiedBadge />
              {profile.rating ? <span className="inline-flex items-center gap-1 text-xs font-semibold"><Star size={13} className="fill-current text-sage" /> {profile.rating} · {profile.ratingCount} reviews</span> : <span className="text-xs text-ink/50">No ratings yet</span>}
            </div>
          </div>
          <Link to={`/services?category=${encodeURIComponent(profile.categories[0] || "")}`} className="btn btn-sage">Browse matching services</Link>
        </div>
        {profile.bio && <p className="mt-7 max-w-2xl text-sm leading-7 text-ink/65">{profile.bio}</p>}
        <div className="mt-7 grid gap-5 border-t border-line pt-6 sm:grid-cols-3">
          <div><p className="eyebrow mb-2">Services</p><p className="text-sm">{profile.categories.map((category) => CATEGORY_LABEL[category]).join(", ")}</p></div>
          <div><p className="eyebrow mb-2">Areas covered</p><p className="flex items-start gap-2 text-sm capitalize"><MapPin size={15} className="mt-0.5 shrink-0 text-sage" />{profile.areas.join(", ")}</p></div>
          <div><p className="eyebrow mb-2">Experience</p><p className="text-sm">{profile.experienceYears ? `${profile.experienceYears} years` : "Not provided"}</p></div>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4">
          <p className="eyebrow mb-1">Customer feedback</p>
          <h2 className="text-xl font-semibold">Reviews</h2>
        </div>
        <ErrorBox message={reviewsError} />
        {reviewsLoading && !reviews && <Loading />}
        {reviews?.data?.length ? (
          <div className="space-y-3">
            {reviews.data.map((review) => (
              <article key={review._id} className="rounded-2xl border border-line bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1 text-sm font-bold"><Star size={14} className="fill-current text-sage" /> {review.rating} / 5</span>
                  <time className="text-xs text-ink/45">{fmtDate(review.createdAt)}</time>
                </div>
                {review.comment && <p className="mt-3 text-sm leading-6 text-ink/65">{review.comment}</p>}
              </article>
            ))}
          </div>
        ) : reviews && <p className="border border-dashed border-line p-8 text-center text-sm text-ink/50">No reviews have been shared yet.</p>}
      </section>
    </div>
  );
}
