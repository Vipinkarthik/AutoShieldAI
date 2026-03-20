const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    city: { type: String, required: true },
    avg_income: { type: Number, required: true },
    working_hours: { type: Number, required: true, default: 8 },
    work_zones: [{ type: String, required: true }],
    current_zone: { type: String },
    is_active: { type: Boolean, default: true },
    phone_verified: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
