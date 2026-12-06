const ProviderProfile = require("../models/ProviderProfile");
const { CATEGORIES } = require("../config/constants");
const Review = require("../models/Review");
const { hasValidSignature, uploadPrivate, signedUrl, deleteDoc } = require("../utils/upload");
const { paginate } = require("../utils/queryFeatures");
const { notifyAdmins } = require("../services/notify");
const { emitToRoom } = require("../sockets");

// Turns a profile into API output.
// Documents (CNIC, certificates) are only included for the owner or an admin, with signed URLs.
function serializeProfile(p, { includeDocuments = false } = {}) {
  const out = {
    id: p._id,
    user: p.user, // populated { _id, name } when requested
    categories: p.categories,
    areas: p.areas,
    bio: p.bio,
    experienceYears: p.experienceYears,
    verified: p.status === "verified", // the "Verified" badge shown to customers
    rating: p.ratingCount ? Number((p.ratingSum / p.ratingCount).toFixed(1)) : null,
    ratingCount: p.ratingCount,
  };
  if (includeDocuments) {
    out.status = p.status;
    out.rejectionReason = p.rejectionReason;
    out.documents = p.documents.map((d) => ({ id: d._id, label: d.label, url: signedUrl(d) }));
  }
  return out;
}

// POST /api/providers/apply   (multipart: documents[], categories, areas, bio, experienceYears)
exports.apply = async (req, res, next) => {
  try {
    if (!req.files?.length) {
      return res.status(400).json({ message: "At least one document is required (field name: documents)" });
    }
    if (!req.files.every(hasValidSignature)) {
      return res.status(400).json({ message: "One of the files is not a real JPG, PNG or PDF" });
    }

    let profile = await ProviderProfile.findOne({ user: req.user._id });
    if (profile && profile.status !== "rejected") {
      return res.status(409).json({ message: `You already applied (status: ${profile.status})` });
    }

    const folder = `sahulat/providers/${req.user._id}`;
    const uploaded = await Promise.all(
      req.files.map(async (f) => ({ label: f.originalname.slice(0, 80), ...(await uploadPrivate(f.buffer, folder)) }))
    );

    const { categories, areas, bio, experienceYears } = req.body;
    if (profile) {
      // re-applying after a rejection: remove the old files, start again as pending
      await Promise.all(profile.documents.map(deleteDoc));
      Object.assign(profile, {
        categories, areas, bio, experienceYears,
        documents: uploaded, status: "pending", rejectionReason: undefined,
      });
      await profile.save();
    } else {
      profile = await ProviderProfile.create({
        user: req.user._id, categories, areas, bio, experienceYears, documents: uploaded,
      });
    }

    emitToRoom("admins", "provider:application", { providerProfileId: profile._id });
    notifyAdmins({
      type: "provider_application",
      title: "New provider application",
      message: `${req.user.name} applied to become a provider`,
    }).catch(() => {});

    res.status(201).json({ profile: serializeProfile(profile, { includeDocuments: true }) });
  } catch (e) {
    next(e);
  }
};

// GET /api/providers/me
exports.myProfile = async (req, res, next) => {
  try {
    const profile = await ProviderProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: "You have not applied yet" });
    res.json({ profile: serializeProfile(profile, { includeDocuments: true }) });
  } catch (e) {
    next(e);
  }
};

// GET /api/providers?category=home&area=gulshan   (verified providers only, no documents)
exports.list = async (req, res, next) => {
  try {
    const baseFilter = { status: "verified" };
    // categories/areas are array fields, so they are added to the base filter here (whitelisted values only)
    if (typeof req.query.category === "string" && CATEGORIES.includes(req.query.category)) {
      baseFilter.categories = req.query.category;
    }
    if (typeof req.query.area === "string" && req.query.area.trim()) {
      baseFilter.areas = req.query.area.trim().toLowerCase();
    }
    const result = await paginate(ProviderProfile, baseFilter, req.query, {
      sortFields: ["createdAt", "ratingCount"],
      populate: { path: "user", select: "name" },
    });
    res.json({ ...result, data: result.data.map((p) => serializeProfile(p)) });
  } catch (e) {
    next(e);
  }
};

// GET /api/providers/:id/reviews   (id = provider profile id)
exports.reviews = async (req, res, next) => {
  try {
    const profile = await ProviderProfile.findOne({ _id: req.params.id, status: "verified" });
    if (!profile) return res.status(404).json({ message: "Provider not found" });
    const result = await paginate(Review, { provider: profile.user }, req.query, {
      select: "rating comment createdAt",
    });
    res.json({
      ...result,
      summary: {
        rating: profile.ratingCount ? Number((profile.ratingSum / profile.ratingCount).toFixed(1)) : null,
        ratingCount: profile.ratingCount,
      },
    });
  } catch (e) {
    next(e);
  }
};

module.exports.serializeProfile = serializeProfile;
