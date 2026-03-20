const express = require("express");
const auth = require("../middleware/auth");
const User = require("../models/User");
const Claim = require("../models/Claim");
const Policy = require("../models/Policy");
const { buildDisruptionSnapshot, cityZones } = require("../utils/mockData");
const { predictRisk, detectFraud } = require("../services/aiService");
const { runDisruptionCheckForUser } = require("../services/triggerEngine");

const router = express.Router();

router.get("/check-disruption", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const zone = user.current_zone || user.work_zones[0];
    const snapshot = buildDisruptionSnapshot(zone);

    const risk = await predictRisk({
      temperature: snapshot.weather.temperature,
      rainfall: snapshot.weather.rainfall,
      AQI: snapshot.pollution.aqi,
      order_density: snapshot.orders.order_density,
      time_of_day: snapshot.time_of_day
    });

    const claimsThisMonth = await Claim.countDocuments({
      user_id: user._id,
      createdAt: { $gte: new Date(Date.now() - 30 * 86400000) }
    });

    const fraud = await detectFraud({
      user_activity: user.is_active ? 1 : 0,
      location_data: user.work_zones.includes(zone) ? 1 : 0,
      claim_frequency: claimsThisMonth
    });

    const policy = await Policy.findOne({ user_id: user._id, active_status: true });

    return res.json({ snapshot, risk, fraud, policy });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/dashboard", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const policy = await Policy.findOne({ user_id: req.user.id, active_status: true });
    const claims = await Claim.find({ user_id: req.user.id }).sort({ createdAt: -1 });

    const now = Date.now();
    const weekAgo = new Date(now - 7 * 86400000);
    const weeklyClaims = claims.filter((claim) => claim.createdAt >= weekAgo);

    const weeklyEarnings = Math.max(
      0,
      Math.round(user.avg_income * 7 - weeklyClaims.reduce((acc, c) => acc + c.loss_amount, 0) * 0.25)
    );

    const zones = cityZones[user.city] || user.work_zones;
    const zoneRisk = zones.map((zone) => {
      const s = buildDisruptionSnapshot(zone);
      const score = (s.weather.rainfall / 100 + s.pollution.aqi / 500 + s.orders.orderDropPercent / 100) / 3;
      return {
        zone,
        risk_score: Number(score.toFixed(2))
      };
    });

    const liveAlerts = zoneRisk
      .filter((z) => z.risk_score > 0.55)
      .map((z) => ({
        zone: z.zone,
        message: `Potential disruption in ${z.zone}`,
        severity: z.risk_score > 0.75 ? "High" : "Medium"
      }));

    return res.json({
      weekly_earnings: weeklyEarnings,
      active_policy: policy,
      risk_level: policy?.risk_level || "Low",
      past_claims: claims.slice(0, 10),
      live_alerts: liveAlerts,
      zone_risk_map: zoneRisk
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post("/run-auto-claim", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const result = await runDisruptionCheckForUser(user);
    return res.json(result || { triggered: false });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
