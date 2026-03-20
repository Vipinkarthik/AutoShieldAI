const express = require("express");
const auth = require("../middleware/auth");
const Policy = require("../models/Policy");

const router = express.Router();

router.post("/create-policy", auth, async (req, res) => {
  try {
    const { weekly_premium, rainfall_threshold, order_drop_threshold } = req.body;

    let policy = await Policy.findOne({ user_id: req.user.id });
    if (policy) {
      policy.weekly_premium = weekly_premium;
      policy.rainfall_threshold = rainfall_threshold ?? policy.rainfall_threshold;
      policy.order_drop_threshold = order_drop_threshold ?? policy.order_drop_threshold;
      policy.active_status = true;
      await policy.save();
    } else {
      policy = await Policy.create({
        user_id: req.user.id,
        weekly_premium,
        rainfall_threshold: rainfall_threshold ?? 45,
        order_drop_threshold: order_drop_threshold ?? 60,
        active_status: true
      });
    }

    return res.status(201).json(policy);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/policy", auth, async (req, res) => {
  try {
    const policy = await Policy.findOne({ user_id: req.user.id });
    return res.json(policy);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
