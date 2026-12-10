import { useAuth } from "../../context/AuthContext";
import { PageHeader } from "../../components/ui";
import { ShieldCheck, UserRound } from "lucide-react";

export default function CustomerProfile() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Your account" title="Profile" italic="& settings" />
      <div className="card">
        <div className="flex items-center gap-4 border-b border-line pb-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-light text-sage-dark"><UserRound size={20} /></span>
          <div>
            <h2 className="font-semibold">{user?.name}</h2>
            <p className="text-sm text-ink/55">{user?.email}</p>
          </div>
        </div>
        <dl className="grid gap-5 py-5 sm:grid-cols-2">
          <div><dt className="eyebrow mb-1">Account role</dt><dd className="text-sm font-medium capitalize">{user?.role}</dd></div>
          <div><dt className="eyebrow mb-1">Wallet balance</dt><dd className="text-sm font-medium">PKR {Number(user?.walletBalance || 0).toLocaleString("en-PK")}</dd></div>
        </dl>
        <div className="flex gap-3 border-t border-line pt-5">
          <ShieldCheck size={17} className="mt-0.5 shrink-0 text-sage" />
          <div>
            <p className="text-sm font-semibold">Your account is protected</p>
            <p className="mt-1 text-xs leading-5 text-ink/55">The current API supports viewing account details but does not provide profile editing or password reset.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
