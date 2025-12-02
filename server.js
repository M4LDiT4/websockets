const express = require("express");
const http = require("http");
const { WebSocketServer} = require("ws"); 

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

const clients = require("./server/utils/webSocket/client");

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

const workerLoop = require("./server/utils/webSocket/worker");
workerLoop();

// IMPORTANT: listen with the same `server` object
server.listen(8000, () => {
  console.log("Server is listening on http://localhost:8000");
});