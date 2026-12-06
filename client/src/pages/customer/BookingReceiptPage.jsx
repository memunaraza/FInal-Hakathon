import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Printer, ShieldCheck } from "lucide-react";
import { bookingsAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { capitalizeArea, formatDateTime, formatPKR } from "../../utils/formatters";
import BrandMark from "../../components/common/BrandMark";
import StatusBadge from "../../components/common/StatusBadge";
import { ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function BookingReceiptPage({ backBasePath = "/customer/bookings" }) {
  const { id } = useParams();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReceipt = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await bookingsAPI.receipt(id);
      setReceipt(data.receipt);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadReceipt();
  }, [loadReceipt]);

  if (loading) return <SkeletonCard rows={6} />;

  if (error || !receipt) {
    return (
      <div className="space-y-4">
        <Link to={`${backBasePath}/${id}`} className="btn-ghost no-print">
          <ArrowLeft className="w-4 h-4" /> Back to Booking
        </Link>
        <ErrorBanner message={error || "Receipt unavailable"} onRetry={loadReceipt} />
      </div>
    );
  }

  const trackUrl = `${window.location.origin}/track/${receipt.trackingNumber}`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-3 no-print">
        <Link
          to={`${backBasePath}/${id}`}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#30352F] hover:text-[#171917]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Booking
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="btn-lime text-xs"
        >
          <Printer className="w-4 h-4" /> Print Receipt
        </button>
      </div>

      {/* Print-friendly Official Receipt */}
      <div className="bg-white border-2 border-[#171917] p-6 sm:p-10 shadow-citrus print-only-full space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b-2 border-[#171917]">
          <BrandMark to="/" theme="light" showTagline />
          <div className="text-right">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A9E96] block">
              Official Payment Receipt
            </span>
            <p className="font-mono text-lg font-bold text-[#171917]">
              {receipt.receiptNo}
            </p>
            <div className="mt-1">
              <StatusBadge status={receipt.paymentStatus} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-3">
            <div>
              <span className="citrus-label">Tracking Number</span>
              <p className="font-mono font-bold text-base">{receipt.trackingNumber}</p>
            </div>
            <div>
              <span className="citrus-label">Customer</span>
              <p className="font-semibold">{receipt.customer}</p>
            </div>
            <div>
              <span className="citrus-label">Service</span>
              <p className="font-display font-bold text-base">{receipt.service}</p>
              <p className="text-xs uppercase text-[#30352F]">{receipt.category}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <span className="citrus-label">Service Area</span>
              <p className="font-medium">{capitalizeArea(receipt.area)}</p>
            </div>
            <div>
              <span className="citrus-label">Scheduled Date</span>
              <p className="font-medium">{formatDateTime(receipt.scheduledAt)}</p>
            </div>
            <div>
              <span className="citrus-label">Assigned Specialist</span>
              {receipt.provider ? (
                <p className="font-semibold inline-flex items-center gap-1.5">
                  {receipt.provider.name}
                  {receipt.provider.verified && (
                    <ShieldCheck className="w-4 h-4 text-[#3A9D66]" />
                  )}
                </p>
              ) : (
                <p className="text-[#9A9E96]">Unassigned</p>
              )}
            </div>
          </div>
        </div>

        {/* Amount Box */}
        <div className="bg-[#F4F3EB] border border-[#171917] p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="citrus-label">Payment Method</span>
            <p className="font-medium text-sm">{receipt.method}</p>
            <p className="font-mono text-[11px] text-[#30352F] mt-1">
              Paid: {formatDateTime(receipt.paidAt)}
              {receipt.refundedAt ? ` · Refunded: ${formatDateTime(receipt.refundedAt)}` : ""}
            </p>
          </div>
          <div className="text-right">
            <span className="citrus-label">Total ({receipt.currency})</span>
            <p className="font-display text-3xl font-bold text-[#171917]">
              {formatPKR(receipt.amount)}
            </p>
          </div>
        </div>

        {/* QR Code Tracking Block */}
        <div className="border-t border-[#DADDD3] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-display text-sm font-bold uppercase">
              Public Verification &amp; Live Tracking
            </p>
            <p className="text-xs text-[#30352F] max-w-sm">
              Scan this QR code to verify booking status publicly at{" "}
              <span className="font-mono underline">{trackUrl}</span>
            </p>
          </div>

          <div className="p-2 border border-[#171917] bg-white shrink-0">
            <QRCodeSVG value={trackUrl} size={88} bgColor="#FFFFFF" fgColor="#171917" />
          </div>
        </div>
      </div>
    </div>
  );
}
