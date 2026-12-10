const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const User = require("../models/User");
const ProviderProfile = require("../models/ProviderProfile");
const { paginate, dateRangeFilter } = require("../utils/queryFeatures");
const { serializeProfile } = require("./providerController");
const { notify } = require("../services/notify");

// ---------------- provider verification ----------------
// GET /api/admin/providers?status=pending
exports.listProviders = async (req, res, next) => {
  try {
    const result = await paginate(ProviderProfile, {}, req.query, {
      filterFields: ["status"],
      populate: { path: "user", select: "name email" },
    });
    res.json({ ...result, data: result.data.map((p) => serializeProfile(p, { includeDocuments: true })) });
  } catch (e) {
    next(e);
  }
};

async function review(req, res, next, decision) {
  try {
    const profile = await ProviderProfile.findById(req.params.id);
    if (!profile) return res.status(404).json({ message: "Provider profile not found" });

    if (decision === "verified") {
      if (profile.status === "verified") return res.status(409).json({ message: "Already verified" });
      if (!profile.documents.length) return res.status(409).json({ message: "No documents uploaded, cannot verify" });
      profile.status = "verified";
      profile.verifiedAt = new Date();
      profile.rejectionReason = undefined;
    } else {
      if (profile.status === "rejected") return res.status(409).json({ message: "Already rejected" });
      profile.status = "rejected";
      profile.rejectionReason = req.body.reason;
    }
    profile.reviewedBy = req.user._id;
    await profile.save();

    notify(profile.user, {
      type: "provider_review_result",
      title: decision === "verified" ? "You are verified" : "Application rejected",
      message: decision === "verified" ? "Your provider account is verified. You can now accept jobs." : `Reason: ${profile.rejectionReason}`,
    }).catch((e) => console.error("Provider review notification could not be saved:", e.message));

    res.json({ profile: serializeProfile(profile, { includeDocuments: true }) });
  } catch (e) {
    next(e);
  }
}
exports.verifyProvider = (req, res, next) => review(req, res, next, "verified");
exports.rejectProvider = (req, res, next) => review(req, res, next, "rejected");

// ---------------- users ----------------
// GET /api/admin/users?role=provider&search=ali
exports.listUsers = async (req, res, next) => {
  try {
    res.json(
      await paginate(User, {}, req.query, {
        searchFields: ["name", "email"],
        filterFields: ["role"],
        select: "name email role createdAt",
      })
    );
  } catch (e) {
    next(e);
  }
};

// ---------------- bookings (search + filters) ----------------
const bookingFilter = (query) => dateRangeFilter(query);
const bookingOpts = {
  searchFields: ["trackingNumber", "serviceName", "address"],
  filterFields: ["status", "category", "area", "paymentStatus"],
  sortFields: ["createdAt", "scheduledAt", "price"],
  populate: [
    { path: "customer", select: "name email" },
    { path: "provider", select: "name" },
  ],
};

// GET /api/admin/bookings?status=&category=&area=&from=&to=&search=
exports.listBookings = async (req, res, next) => {
  try {
    res.json(await paginate(Booking, bookingFilter(req.query), req.query, bookingOpts));
  } catch (e) {
    next(e);
  }
};

// CSV cells starting with = + - @ can run formulas in Excel, so they get a leading '
const cell = (v) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

// GET /api/admin/bookings/export.csv  (same filters as the list, max 5000 rows)
exports.exportBookings = async (req, res, next) => {
  try {
    // same filters as the list (date range + status/category/area/payment); paginate() caps pages at 50, so query directly
    const rows = await Booking.find({ ...bookingFilter(req.query), ...exportFilter(req.query) })
      .sort("-createdAt").limit(5000).populate("customer", "name").populate("provider", "name").lean();

    const header = ["TrackingNumber", "Status", "Category", "Service", "Area", "Customer", "Provider", "Price", "Payment", "Scheduled", "Created"];
    const lines = [header.map(cell).join(",")].concat(
      rows.map((b) =>
        [b.trackingNumber, b.status, b.category, b.serviceName, b.area, b.customer?.name, b.provider?.name, b.price, b.paymentStatus,
          b.scheduledAt?.toISOString(), b.createdAt?.toISOString()].map(cell).join(",")
      )
    );
    res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="bookings.csv"' });
    res.send(lines.join("\n"));
  } catch (e) {
    next(e);
  }
};
function exportFilter(q) {
  const f = {};
  for (const k of ["status", "category", "area", "paymentStatus"]) if (typeof q[k] === "string" && q[k]) f[k] = q[k];
  return f;
}

// ---------------- dashboard ----------------
// GET /api/admin/stats?from=2026-01-01&to=2026-12-31
exports.stats = async (req, res, next) => {
  try {
    const match = dateRangeFilter(req.query);
    const paid = { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$price", 0] };

    const [byStatus, byCategory, byArea, payments, users, totalCustomers, totalProviders, pendingProviders, totalBookings] = await Promise.all([
      Booking.aggregate([{ $match: match }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
      Booking.aggregate([{ $match: match }, { $group: { _id: "$category", count: { $sum: 1 }, revenue: { $sum: paid } } }, { $sort: { count: -1 } }]),
      Booking.aggregate([{ $match: match }, { $group: { _id: "$area", count: { $sum: 1 }, revenue: { $sum: paid } } }, { $sort: { count: -1 } }, { $limit: 20 }]),
      Payment.aggregate([{ $match: match }, { $group: { _id: "$status", total: { $sum: "$amount" }, count: { $sum: 1 } } }]),
      User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "provider" }),
      ProviderProfile.countDocuments({ status: "pending" }),
      Booking.countDocuments(match),
    ]);

    const money = (status) => payments.find((p) => p._id === status) || { total: 0, count: 0 };
    res.json({
      totalBookings,
      bookingsByStatus: Object.fromEntries(byStatus.map((x) => [x._id, x.count])),
      bookingsByCategory: byCategory.map((x) => ({ category: x._id, bookings: x.count, revenue: x.revenue })),
      bookingsByArea: byArea.map((x) => ({ area: x._id, bookings: x.count, revenue: x.revenue })),
      revenue: {
        currency: "PKR",
        simulated: true,
        collected: money("paid").total, // paid and not refunded
        refunded: money("refunded").total,
        payments: money("paid").count,
      },
      usersByRole: Object.fromEntries(users.map((x) => [x._id, x.count])),
      totalCustomers,
      totalProviders,
      pendingProviderApplications: pendingProviders,
    });
  } catch (e) {
    next(e);
  }
};
