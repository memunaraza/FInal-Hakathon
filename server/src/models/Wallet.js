const mongoose = require("mongoose");

const walletSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    balance: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true }
);

walletSchema.statics.getOrCreateForUser = async function (user, session) {
  let wallet = await this.findOne({ user: user._id }).session(session || null);
  if (wallet) return wallet;

  try {
    await this.updateOne(
      { user: user._id },
      { $setOnInsert: { balance: user.walletBalance || 0 } },
      { upsert: true, session }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
  }
  wallet = await this.findOne({ user: user._id }).session(session || null);
  if (!wallet) throw new Error("Unable to initialize user wallet");
  return wallet;
};

module.exports = mongoose.model("Wallet", walletSchema);
