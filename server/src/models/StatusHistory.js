const mongoose = require("mongoose");
const { STATUSES } = require("../config/constants");

// Append-only log of every status change of a booking.
// There is no route that edits or deletes it, and the hooks below also block it in code.
const statusHistorySchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    from: { type: String, enum: [...STATUSES, null], default: null },
    to: { type: String, enum: STATUSES, required: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    actorRole: { type: String, required: true },
    note: { type: String, maxlength: 200, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const fail = () => {
  throw new Error("Status history is append-only");
};

[
  "updateOne",
  "updateMany",
  "findOneAndUpdate",
  "findOneAndReplace",
  "replaceOne",
  "findOneAndDelete",
  "deleteMany",
].forEach((op) => statusHistorySchema.pre(op, fail));
statusHistorySchema.pre("deleteOne", { document: false, query: true }, fail);
statusHistorySchema.pre("deleteOne", { document: true, query: false }, fail);
statusHistorySchema.pre("save", function (next) {
  if (!this.isNew) return next(new Error("Status history is append-only"));
  next();
});

module.exports = mongoose.model("StatusHistory", statusHistorySchema);
