const controller = require("../controllers/metrics");
module.exports = (router) => {
  router.get("/metrics", controller)
}