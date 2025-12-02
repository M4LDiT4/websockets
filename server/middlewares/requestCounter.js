// requestCounter.js
let { requestCount } = require("../utils/metrics");

module.exports = function requestCounter(req, res, next) {
  requestCount++;
  next();
};