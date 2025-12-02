// 1. Dependencies
const express = require("express");
const http = require("http");
const { WebSocketServer } = require("ws");

// 2. Metrics setup
let requestCount = 0;
let rps = 0;
const latencies = [];
let lag = 0;

// 3. WebSocket clients
const clients = require("./server/utils/webSocket/client");

// 4. Express app
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// 5. Metrics middlewares
app.use((req, res, next) => {
  requestCount++;
  next();
});

app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const diff = Number(process.hrtime.bigint() - start) / 1e6;
    latencies.push(diff);
    if (latencies.length > 1000) latencies.shift();
  });
  next();
});

// 6. Metrics endpoint
app.get("/metrics", (req, res) => {
  res.json({
    rps,
    p95LatencyMs: getP95Latency(),
    eventLoopLagMs: lag,
    wsClients: clients.size,
  });
});

// 7. Your normal routes
app.use(require("./server/routes"));

// 8. Compute RPS
setInterval(() => {
  rps = requestCount / 5;
  requestCount = 0;
}, 5000);

// 9. Event loop lag measurement
const checkInterval = 100;
setInterval(() => {
  const start = Date.now();
  setTimeout(() => {
    lag = Date.now() - start - checkInterval;
  }, checkInterval);
}, checkInterval);

// 10. HTTP + WS server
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

// 11. Start worker loop
const workerLoop = require("./server/utils/webSocket/worker");
workerLoop(); // no await

// 12. Listen
server.listen(8000, () => {
  console.log("Server is listening on http://localhost:8000");
});

// 13. Helper functions
function getP95Latency() {
  if (!latencies.length) return 0;
  const sorted = [...latencies].sort((a, b) => a - b);
  const idx = Math.floor(0.95 * sorted.length);
  return sorted[idx];
}
