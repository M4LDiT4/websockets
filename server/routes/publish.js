const controller = require("../controllers/publish");
module.exports = (router) => {
  router.post("/publish", controller);
}