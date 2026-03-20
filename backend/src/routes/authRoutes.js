const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { createOtpSession, verifyOtp, isSessionVerified, consumeSession } = require("../services/otpStore");

const router = express.Router();

router.post("/send-otp", async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ message: "Phone is required." });

    const otpSession = createOtpSession(phone);
    return res.json({
      message: "OTP sent successfully.",
      otp_session_id: otpSession.sessionId,
      expires_in_seconds: otpSession.expiresInSeconds,
      mock_otp: otpSession.otp
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post("/verify-otp", async (req, res) => {
  try {
    const { phone, otp, otp_session_id } = req.body;
    if (!phone || !otp || !otp_session_id) {
      return res.status(400).json({ message: "phone, otp and otp_session_id are required." });
    }

    const result = verifyOtp({ sessionId: otp_session_id, phone, otp });
    if (!result.ok) return res.status(400).json({ message: result.message });

    return res.json({ verified: true, message: "Phone verified successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post("/register", async (req, res) => {
  try {
    const {
      name,
      phone,
      password,
      city,
      avg_income,
      working_hours,
      work_zones,
      current_zone,
      otp_session_id
    } = req.body;

    if (!otp_session_id || !isSessionVerified({ sessionId: otp_session_id, phone })) {
      return res.status(400).json({ message: "Phone verification required before registration." });
    }

    const existing = await User.findOne({ phone });
    if (existing) return res.status(400).json({ message: "Phone already registered." });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      phone,
      password: hashedPassword,
      city,
      avg_income,
      working_hours,
      work_zones,
      current_zone: current_zone || work_zones?.[0],
      phone_verified: true
    });

    consumeSession(otp_session_id);

    const token = jwt.sign({ id: user._id, phone: user.phone }, process.env.JWT_SECRET, { expiresIn: "7d" });

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        city: user.city,
        avg_income: user.avg_income,
        working_hours: user.working_hours,
        work_zones: user.work_zones,
        current_zone: user.current_zone,
        phone_verified: user.phone_verified
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await User.findOne({ phone });
    if (!user) return res.status(400).json({ message: "Invalid credentials." });
    if (!user.phone_verified) return res.status(403).json({ message: "Phone not verified." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials." });

    const token = jwt.sign({ id: user._id, phone: user.phone }, process.env.JWT_SECRET, { expiresIn: "7d" });

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        city: user.city,
        avg_income: user.avg_income,
        working_hours: user.working_hours,
        work_zones: user.work_zones,
        current_zone: user.current_zone,
        phone_verified: user.phone_verified
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
