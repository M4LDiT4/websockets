const express = require("express");
const http = require("http");
const { WebSocketServer } = require("ws");

const clients = require("./server/utils/webSocket/client");

const app = express();

// Optional: Advertise keep-alive to all clients
app.use((req, res, next) => {
  res.setHeader("Connection", "keep-alive");
  next();
});

// Body parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Middlewares
app.use(require("./server/middlewares/latencyTracker"));
app.use(require("./server/middlewares/requestCounter"));

// Routes
app.use(require("./server/routes"));

// Metrics
let { requestCount } = require("./server/utils/metrics");

setInterval(() => {
  rps = requestCount / 5;
  requestCount = 0;
}, 5000);

// Event loop lag monitor
const checkInterval = 100;
setInterval(() => {
  const start = Date.now();
  setTimeout(() => {
    lag = Date.now() - start - checkInterval;
  }, checkInterval);
}, checkInterval);

// HTTP server
const server = http.createServer(app);

// ----------------------------------------------------
// 🔥 ENABLE PROPER HTTP KEEP-ALIVE
// ----------------------------------------------------
server.keepAliveTimeout = 60000;   // Allow TCP reuse for 60 seconds
server.headersTimeout = 65000;     // Must be slightly higher
server.requestTimeout = 0;         // Disable 120s request timeout
server.timeout = 0;                // Disable automatic socket timeout
// ----------------------------------------------------

// WebSocket server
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

// Worker loop for websockets
const workerLoop = require("./server/utils/webSocket/worker");
workerLoop();

server.listen(8000, () => {
  console.log("Server is listening on http://localhost:8000");
});
