const express = require("express");

const app = express();

// parser
app.use(express.urlencoded({extended: true}));
app.use(express.json());

// register routes
app.use(require("./server/routes"));

// server listens on port 8000
app.listen(8000, () => {
  console.log('Server is listening on http://localhost:8000')
});