let { latencies } = require("../utils/metrics");

module.exports = function latencyTracker(req, res, next) {
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const diff = Number(process.hrtime.bigint() - start) / 1e6;
    latencies.push(diff);
    if (latencies.length > 1000) latencies.shift();
  });
  next();
};