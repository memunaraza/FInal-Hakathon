import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Wallet, ArrowDownLeft, ArrowUpRight, RotateCcw, CheckCircle2 } from "lucide-react";
import { walletAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { topupSchema } from "../../validations/schemas";
import { formatDateTime, formatPKR } from "../../utils/formatters";
import Pagination from "../../components/common/Pagination";
import { EmptyState, ErrorBanner, SkeletonTable } from "../../components/common/Feedback";

const PRESETS = [500, 1000, 2500, 5000];

export default function CustomerWalletPage() {
  const { updateWalletBalance } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(topupSchema),
    defaultValues: { amount: 1000 },
  });

  const loadWallet = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 10 };
      if (typeFilter) params.type = typeFilter;
      const { data } = await walletAPI.get(params);
      setBalance(data.balance ?? 0);
      updateWalletBalance(data.balance ?? 0);
      setTransactions(data.data || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, updateWalletBalance]);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  const onTopup = async (values) => {
    setError("");
    setSuccessMsg("");
    try {
      const { data } = await walletAPI.topup(Number(values.amount));
      setBalance(data.balance);
      updateWalletBalance(data.balance);
      setSuccessMsg(`Added ${formatPKR(values.amount)} to your Sahulat Wallet.`);
      reset({ amount: 1000 });
      await loadWallet();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const typeBadge = (type) => {
    if (type === "topup") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-[#226e44] bg-[#3A9D66]/15 border border-[#3A9D66] px-2 py-0.5">
          <ArrowDownLeft className="w-3 h-3" /> Top-Up
        </span>
      );
    }
    if (type === "refund") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-[#171917] bg-[#D5FF36] border border-[#171917] px-2 py-0.5">
          <RotateCcw className="w-3 h-3" /> Refund
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-[#9e2727] bg-[#D94C4C]/15 border border-[#D94C4C] px-2 py-0.5">
        <ArrowUpRight className="w-3 h-3" /> Payment
      </span>
    );
  };

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-[#DADDD3]">
        <span className="section-kicker">Simulated Sahulat Ledger</span>
        <h1 className="font-display text-3xl font-bold uppercase mt-1">
          My Wallet &amp; Transactions
        </h1>
      </div>

      <ErrorBanner message={error} onRetry={loadWallet} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Balance Card */}
        <div className="lg:col-span-5 bg-[#171917] text-[#F4F3EB] border border-[#171917] p-6 sm:p-8 shadow-citrus-lime flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#D5FF36]">
                Available Balance
              </span>
              <Wallet className="w-5 h-5 text-[#D5FF36]" />
            </div>
            <p className="font-display text-4xl sm:text-5xl font-bold text-[#FFFFFF] mt-3">
              {formatPKR(balance)}
            </p>
            <p className="text-xs text-[#9A9E96] mt-2">
              Simulated balance for Sahulat demo bookings. Protected by atomic database updates.
            </p>
          </div>

          <div className="border-t border-[#30352F] pt-4 text-xs text-[#9A9E96]">
            Cancelled paid bookings are refunded to this wallet automatically.
          </div>
        </div>

        {/* Top-up Form */}
        <div className="lg:col-span-7 citrus-card p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold uppercase">
              Add Simulated Funds
            </h2>
            <p className="text-xs text-[#30352F] mt-1">
              Top up between PKR 100 and PKR 50,000 per request.
            </p>
          </div>

          {successMsg && (
            <div className="border border-[#3A9D66] bg-[#3A9D66]/10 px-4 py-3 text-sm text-[#226e44] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setValue("amount", amt, { shouldValidate: true })}
                className="border border-[#DADDD3] bg-[#F4F3EB] hover:border-[#171917] hover:bg-[#D5FF36] px-3 py-1.5 font-mono text-xs font-bold transition"
              >
                + {formatPKR(amt)}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onTopup)} className="flex flex-col sm:flex-row gap-3 items-start">
            <div className="flex-1 w-full">
              <input
                type="number"
                min={100}
                max={50000}
                className="citrus-input font-mono"
                {...register("amount")}
              />
              {errors.amount && (
                <p className="mt-1 text-xs text-[#D94C4C]">{errors.amount.message}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-lime shrink-0 w-full sm:w-auto justify-center"
            >
              {isSubmitting ? "Adding..." : "Top Up Wallet"}
            </button>
          </form>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold uppercase">
            Transaction History
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "", label: "All" },
              { id: "topup", label: "Top-Ups" },
              { id: "payment", label: "Payments" },
              { id: "refund", label: "Refunds" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setTypeFilter(f.id);
                  setPage(1);
                }}
                className={`px-3 py-1 text-xs font-display font-bold uppercase border ${
                  typeFilter === f.id
                    ? "bg-[#171917] text-[#D5FF36] border-[#171917]"
                    : "bg-white border-[#DADDD3]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <SkeletonTable rows={5} />
        ) : transactions.length > 0 ? (
          <div className="citrus-card overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#DADDD3] bg-[#F4F3EB] text-[11px] font-semibold uppercase tracking-wider text-[#30352F]">
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Note</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Balance After</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DADDD3]">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-[#F4F3EB]/50">
                    <td className="py-3 px-4">{typeBadge(tx.type)}</td>
                    <td className="py-3 px-4 text-[#30352F]">{tx.note || "—"}</td>
                    <td className="py-3 px-4 font-mono font-bold text-[#171917]">
                      {tx.type === "payment" ? "-" : "+"}
                      {formatPKR(tx.amount)}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#30352F]">
                      {formatPKR(tx.balanceAfter)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#9A9E96]">
                      {formatDateTime(tx.createdAt)}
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
            title="No transactions yet"
            description="Top up your Sahulat Wallet or pay for a booking to see ledger entries."
          />
        )}
      </div>
    </div>
  );
}
