const express = require("express");
const http = require("http");
const { WebSocketServer, WebSocket } = require("ws"); 

const app = express();

// parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// register routes
app.use(require("./server/routes"));

// create HTTP server from express app
const server = http.createServer(app);

// create WebSocket server that doesn’t bind its own port
const wss = new WebSocketServer({ noServer: true });
const clients = new Set();

// handle upgrade requests for /ws
server.on("upgrade", (req, socket, head) => {
  if (req.url === "/ws") {
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit("connection", ws, req);
    });
  } else {
    socket.destroy();
  }
});

// WebSocket connection handling
wss.on("connection", (ws) => {
  clients.add(ws);
  ws.on("close", () => clients.delete(ws));
});


const inMemoryQueue = require("./server/utils/dataStructures/queue");

// worker loop
async function workerLoop() {
  while (true) {
    if (!inMemoryQueue.isEmpty()) {
      const msg = inMemoryQueue.dequeue();
      for (const client of clients) {
        if (client.readyState === WebSocket.OPEN) {
          client.send(msg);
        }
      }
    }
    await new Promise((r) => setTimeout(r, 1)); // avoid tight loop
  }
}
workerLoop();

// IMPORTANT: listen with the same `server` object
server.listen(8000, () => {
  console.log("Server is listening on http://localhost:8000");
});