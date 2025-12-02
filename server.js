const express = require("express");
const http = require("http");
const { WebSocketServer } = require("ws");

const clients = require("./server/utils/webSocket/client");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(require("./server/middlewares/latencyTracker"));
app.use(require("./server/middlewares/requestCounter"));

app.use(require("./server/routes"));

let {requestCount} = require("./server/utils/metrics");
setInterval(() => {
  rps = requestCount / 5;
  requestCount = 0;
}, 5000);

const checkInterval = 100;
setInterval(() => {
  const start = Date.now();
  setTimeout(() => {
    lag = Date.now() - start - checkInterval;
  }, checkInterval);
}, checkInterval);

const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (req, socket, head) => {
  if (req.url === "/ws") {
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit("connection", ws, req);
    });
  } else {
    socket.destroy();
  }
});

wss.on("connection", (ws) => {
  clients.add(ws);
  ws.on("close", () => clients.delete(ws));
});

const workerLoop = require("./server/utils/webSocket/worker");
workerLoop(); 

server.listen(8000, () => {
  console.log("Server is listening on http://localhost:8000");
});

