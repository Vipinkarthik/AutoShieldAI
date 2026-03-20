const Transaction = require("../models/Transaction");

const simulateUPIPayout = async ({ userId, amount }) => {
  const reference = `UPI-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  const transaction = await Transaction.create({
    user_id: userId,
    amount,
    status: "success",
    method: "UPI",
    reference
  });

  return {
    success: true,
    reference,
    transaction
  };
};

module.exports = { simulateUPIPayout };
