require("dotenv").config();

const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Policy = require("../models/Policy");
const Claim = require("../models/Claim");
const Transaction = require("../models/Transaction");

const samples = [
  {
    name: "Arjun Kumar",
    phone: "9000000001",
    city: "Bengaluru",
    avg_income: 1200,
    working_hours: 8,
    work_zones: ["BTM", "Koramangala"],
    current_zone: "BTM"
  },
  {
    name: "Priya Sharma",
    phone: "9000000002",
    city: "Bengaluru",
    avg_income: 1500,
    working_hours: 9,
    work_zones: ["HSR", "Indiranagar"],
    current_zone: "HSR"
  },
  {
    name: "Rahul Verma",
    phone: "9000000003",
    city: "Hyderabad",
    avg_income: 1100,
    working_hours: 7,
    work_zones: ["Madhapur", "Kondapur"],
    current_zone: "Madhapur"
  },
  {
    name: "Sneha Reddy",
    phone: "9000000004",
    city: "Chennai",
    avg_income: 1300,
    working_hours: 8,
    work_zones: ["OMR", "Adyar"],
    current_zone: "OMR"
  }
];

const runSeed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({ phone: { $in: samples.map((s) => s.phone) } }),
  ]);

  const password = await bcrypt.hash("Pass@123", 10);
  const createdUsers = [];

  for (const sample of samples) {
    const user = await User.create({
      ...sample,
      password,
      phone_verified: true,
      is_active: true
    });

    await Policy.create({
      user_id: user._id,
      weekly_premium: 299,
      risk_level: "Medium",
      active_status: true,
      rainfall_threshold: 45,
      order_drop_threshold: 60
    });

    const claim = await Claim.create({
      user_id: user._id,
      disruption_type: "Rainfall",
      zone: user.current_zone,
      loss_amount: Math.round(user.avg_income * 0.55),
      status: "paid",
      ai_risk_score: 0.72,
      fraud_flag: false
    });

    await Transaction.create({
      user_id: user._id,
      amount: claim.loss_amount,
      status: "success",
      method: "UPI",
      reference: `SEED-UPI-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    });

    createdUsers.push(user.phone);
  }

  console.log("Seed completed for users:", createdUsers.join(", "));
  process.exit(0);
};

runSeed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
