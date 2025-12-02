// metrics.js
let requestCount = 0;
let latencies = [];
let rps = 0;
let lag = 0;
let clients = new Set();

function getP95Latency() {
  if (latencies.length === 0) return 0;
  const sorted = [...latencies].sort((a, b) => a - b);
  const index = Math.floor(0.95 * sorted.length);
  return sorted[index];
}

module.exports = {
  requestCount,
  latencies,
  rps,
  lag,
  clients,
  getP95Latency,
};