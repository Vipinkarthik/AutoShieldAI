const axios = require("axios");

const AI_BASE_URL = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

const predictRisk = async (payload) => {
  const { data } = await axios.post(`${AI_BASE_URL}/predict-risk`, payload, { timeout: 10000 });
  return data;
};

const detectFraud = async (payload) => {
  const { data } = await axios.post(`${AI_BASE_URL}/detect-fraud`, payload, { timeout: 10000 });
  return data;
};

module.exports = { predictRisk, detectFraud };
