const express = require("express");
const auth = require("../middleware/auth");
const Claim = require("../models/Claim");
const Transaction = require("../models/Transaction");
const User = require("../models/User");
const { runDisruptionCheckForUser } = require("../services/triggerEngine");

const router = express.Router();

router.post("/trigger-claim", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const result = await runDisruptionCheckForUser(user);
    return res.json(result || { triggered: false });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/claims", auth, async (req, res) => {
  try {
    const claims = await Claim.find({ user_id: req.user.id }).sort({ createdAt: -1 });
    const transactions = await Transaction.find({ user_id: req.user.id }).sort({ createdAt: -1 });
    return res.json({ claims, transactions });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
