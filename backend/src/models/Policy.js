const mongoose = require("mongoose");

const policySchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    weekly_premium: { type: Number, required: true },
    risk_level: { type: String, enum: ["Low", "Medium", "High"], default: "Low" },
    active_status: { type: Boolean, default: true },
    rainfall_threshold: { type: Number, default: 45 },
    order_drop_threshold: { type: Number, default: 60 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Policy", policySchema);
