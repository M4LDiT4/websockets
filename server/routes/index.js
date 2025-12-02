const express = require("express");
const router = express.Router();

require("./publish")(router);
require("./metrics")(router);

module.exports = router;
