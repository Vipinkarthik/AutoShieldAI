const cron = require("node-cron");
const { runDisruptionSweep } = require("../services/triggerEngine");
const { emitGlobalEvent } = require("../services/realtime");

const startScheduler = () => {
  cron.schedule("0 * * * *", async () => {
    try {
      const results = await runDisruptionSweep();
      const triggeredCount = results.filter((r) => r.triggered).length;
      console.log(`Hourly disruption sweep complete. Triggered claims: ${triggeredCount}`);

      emitGlobalEvent("sweep-update", {
        timestamp: new Date().toISOString(),
        triggered_count: triggeredCount,
        total_users_checked: results.length
      });
    } catch (error) {
      console.error("Scheduler failed:", error.message);
    }
  });

  console.log("Scheduler started: disruption sweep every hour");
};

module.exports = startScheduler;
