const multer = require("multer");
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const isConfigured = () =>
  process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET;

const httpError = (message, status) => Object.assign(new Error(message), { status });

const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];

// Files are kept in memory (never written to disk), max 3 MB each, max 5 files
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(httpError("Only JPG, PNG or PDF files are allowed", 400));
  },
});

// The mimetype comes from the client, so also check the real file signature ("magic bytes")
function hasValidSignature(file) {
  const b = file.buffer;
  if (!b || b.length < 8) return false;
  if (file.mimetype === "application/pdf") return b.subarray(0, 5).toString("latin1") === "%PDF-";
  if (file.mimetype === "image/png") return b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (file.mimetype === "image/jpeg") return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  return false;
}

// Upload as type "authenticated": the file has NO public URL, only signed URLs work.
function uploadPrivate(buffer, folder) {
  return new Promise((resolve, reject) => {
    if (!isConfigured()) return reject(httpError("File upload is not configured on the server (Cloudinary keys missing)", 503));
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image", type: "authenticated" },
      (err, result) =>
        err ? reject(err) : resolve({ publicId: result.public_id, format: result.format, resourceType: "image" })
    );
    stream.end(buffer);
  });
}

// Signed delivery URL. Only generate this for the owner or an admin.
function signedUrl(doc) {
  if (!isConfigured()) return null;
  return cloudinary.url(doc.publicId, {
    resource_type: doc.resourceType || "image",
    type: "authenticated",
    sign_url: true,
    secure: true,
    format: doc.format,
  });
}

async function deleteDoc(doc) {
  if (!doc?.publicId || !isConfigured()) return;
  try {
    await cloudinary.uploader.destroy(doc.publicId, { resource_type: doc.resourceType || "image", type: "authenticated" });
  } catch (e) {
    console.error("Cloudinary delete failed:", e.message);
  }
}

module.exports = { upload, hasValidSignature, uploadPrivate, signedUrl, deleteDoc };
