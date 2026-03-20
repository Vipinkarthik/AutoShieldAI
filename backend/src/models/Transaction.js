const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ["success", "failed"], default: "success" },
    method: { type: String, default: "UPI" },
    reference: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);
