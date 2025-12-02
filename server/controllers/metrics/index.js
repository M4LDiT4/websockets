// metricsHandler.js
const metrics = require("../../utils/metrics");

module.exports = (req, res) => {
  try {
    res.json({
      rps: metrics.rps,
      p95LatencyMs: metrics.getP95Latency(),
      eventLoopLagMs: metrics.lag,
      wsClients: metrics.clients.size,
    });
  } catch (err) {
    res
      .status(400)
      .send({ message: `something went wrong while getting metrics: ${err.message}` });
  }
};