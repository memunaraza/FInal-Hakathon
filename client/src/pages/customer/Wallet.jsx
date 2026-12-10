import { useState } from "react";
import { useForm } from "react-hook-form";
import api, { getErrorMessage } from "../../lib/api";
import { fmtDate, money } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Empty, ErrorBox, Field, Loading, PageHeader, Pagination } from "../../components/ui";

const TYPE = {
  topup: { label: "Top-up", sign: "+", color: "text-emerald-700" },
  refund: { label: "Refund", sign: "+", color: "text-emerald-700" },
  payment: { label: "Payment", sign: "-", color: "text-red-600" },
};

export default function Wallet() {
  const { refreshUser } = useAuth();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useFetch("/wallet", { page, limit: 10 });
  const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting } } = useForm();

  const onTopup = async ({ amount }) => {
    try {
      await api.post("/wallet/topup", { amount: Number(amount) });
      toast.success(`Added ${money(amount)} (simulated)`);
      reset();
      await refreshUser();
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Simulated money" title="Sahulat" italic="Wallet" />
      <ErrorBox message={error} />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="wallet-card card">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">Balance</p>
          <p className="mt-2 text-4xl font-semibold">{money(data?.balance)}</p>
          <p className="mt-6 text-xs text-white/50">Used to pay for bookings. Cancelled paid bookings are refunded here.</p>
        </div>

        <form onSubmit={handleSubmit(onTopup)} className="card space-y-3">
          <Field label="Add money (PKR 100 to 50,000)" error={errors.amount?.message}>
            <input
              type="number"
              className="input"
              {...register("amount", {
                required: "Enter an amount",
                min: { value: 100, message: "Minimum is 100" },
                max: { value: 50000, message: "Maximum is 50,000" },
                validate: (v) => Number.isInteger(Number(v)) || "Whole numbers only",
              })}
            />
          </Field>
          <div className="flex gap-2">
            {[500, 1000, 5000].map((n) => (
              <button type="button" key={n} className="btn btn-light !px-3 !py-1.5" onClick={() => setValue("amount", n)}>{n}</button>
            ))}
          </div>
          <button className="btn btn-dark w-full" disabled={isSubmitting}>{isSubmitting ? "Adding..." : "Top up"}</button>
        </form>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-semibold">History</h2>
      {loading && !data && <Loading />}
      {data && data.data.length === 0 && <Empty text="No transactions yet" />}
      <div className="card divide-y divide-line !p-0">
        {data?.data.map((t) => (
          <div key={t._id} className="flex items-center justify-between px-5 py-3">
            <div>
              <p className="text-sm font-semibold">{TYPE[t.type].label}</p>
              <p className="text-xs text-ink/50">{t.note || ""} &middot; {fmtDate(t.createdAt)}</p>
            </div>
            <div className="text-right">
              <p className={`text-sm font-semibold ${TYPE[t.type].color}`}>{TYPE[t.type].sign}{money(t.amount)}</p>
              <p className="text-[11px] text-ink/40">Balance {money(t.balanceAfter)}</p>
            </div>
          </div>
        ))}
      </div>
      <Pagination pagination={data?.pagination} onChange={setPage} />
    </div>
  );
}
