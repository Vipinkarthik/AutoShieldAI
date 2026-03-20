const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    disruption_type: { type: String, required: true },
    zone: { type: String, required: true },
    loss_amount: { type: Number, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected", "paid"], default: "pending" },
    timestamp: { type: Date, default: Date.now },
    ai_risk_score: { type: Number, default: 0 },
    fraud_flag: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Claim", claimSchema);
