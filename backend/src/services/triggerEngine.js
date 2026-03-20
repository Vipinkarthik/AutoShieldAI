const Claim = require("../models/Claim");
const Policy = require("../models/Policy");
const User = require("../models/User");
const { predictRisk, detectFraud } = require("./aiService");
const { simulateUPIPayout } = require("./payoutService");
const { buildDisruptionSnapshot } = require("../utils/mockData");
const { emitUserEvent } = require("./realtime");

const riskLevelFromScore = (score) => {
  if (score >= 0.7) return "High";
  if (score >= 0.4) return "Medium";
  return "Low";
};

const shouldTriggerParametric = ({ rainfall, aqi, orderDropPercent, policy }) => {
  return (
    rainfall > (policy?.rainfall_threshold || Number(process.env.RAINFALL_THRESHOLD || 45)) ||
    aqi > 300 ||
    orderDropPercent > (policy?.order_drop_threshold || 60)
  );
};

const computeLossAmount = ({ avgIncome, orderDropPercent, riskScore }) => {
  const dropMultiplier = Math.max(0.25, orderDropPercent / 100);
  const riskMultiplier = 1 + riskScore * 0.5;
  return Math.round(avgIncome * dropMultiplier * riskMultiplier);
};

const runDisruptionCheckForUser = async (user) => {
  const policy = await Policy.findOne({ user_id: user._id, active_status: true });
  if (!policy || !user.is_active || !user.current_zone) return null;

  const snapshot = buildDisruptionSnapshot(user.current_zone);
  const rainfall = snapshot.weather.rainfall;
  const aqi = snapshot.pollution.aqi;
  const orderDropPercent = snapshot.orders.orderDropPercent;

  const isInAffectedZone = user.work_zones.includes(snapshot.zone);
  const triggerByThreshold = shouldTriggerParametric({ rainfall, aqi, orderDropPercent, policy });

  const riskPayload = {
    temperature: snapshot.weather.temperature,
    rainfall,
    AQI: aqi,
    order_density: snapshot.orders.order_density,
    time_of_day: snapshot.time_of_day
  };

  const risk = await predictRisk(riskPayload);

  await Policy.updateOne(
    { _id: policy._id },
    { $set: { risk_level: riskLevelFromScore(risk.risk_score) } }
  );

  if (!isInAffectedZone || !triggerByThreshold) {
    return {
      triggered: false,
      snapshot,
      risk
    };
  }

  const claimFrequency = await Claim.countDocuments({ user_id: user._id, createdAt: { $gte: new Date(Date.now() - 30 * 86400000) } });

  const fraudInput = {
    user_activity: user.is_active ? 1 : 0,
    location_data: isInAffectedZone ? 1 : 0,
    claim_frequency: claimFrequency
  };

  const fraud = await detectFraud(fraudInput);
  const lossAmount = computeLossAmount({ avgIncome: user.avg_income, orderDropPercent, riskScore: risk.risk_score });

  const disruptionType = rainfall > (policy.rainfall_threshold || 45)
    ? "Rainfall"
    : aqi > 300
      ? "AQI"
      : "OrderDrop";

  const claim = await Claim.create({
    user_id: user._id,
    disruption_type: disruptionType,
    zone: snapshot.zone,
    loss_amount: lossAmount,
    status: fraud.fraud_flag ? "rejected" : "approved",
    ai_risk_score: risk.risk_score,
    fraud_flag: fraud.fraud_flag
  });

  let payout = null;
  if (!fraud.fraud_flag) {
    payout = await simulateUPIPayout({ userId: user._id, amount: lossAmount });
    claim.status = "paid";
    await claim.save();
  }

  emitUserEvent(String(user._id), "disruption-alert", {
    zone: snapshot.zone,
    disruption_type: disruptionType,
    claim_status: claim.status,
    loss_amount: lossAmount,
    payout_reference: payout?.reference || null,
    timestamp: new Date().toISOString()
  });

  return {
    triggered: true,
    snapshot,
    risk,
    fraud,
    claim,
    payout
  };
};

const runDisruptionSweep = async () => {
  const users = await User.find({ is_active: true });
  const results = [];

  for (const user of users) {
    try {
      const result = await runDisruptionCheckForUser(user);
      if (result) results.push({ userId: user._id, ...result });
    } catch (error) {
      results.push({ userId: user._id, error: error.message });
    }
  }

  return results;
};

module.exports = { runDisruptionCheckForUser, runDisruptionSweep, riskLevelFromScore };
