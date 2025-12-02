const inMemoryQueue = require("../dataStructures/queue");

const wss = new WebSocketServer({ noServer: true });
const clients = new Set();

wss.on("connection", ws => {
  clients.add(ws);
  ws.on("close", () => clients.delete(ws));
});

async function workerLoop() {
  while (true) {
    if (!inMemoryQueue.isEmpty()) {
      const msg = inMemoryQueue.dequeue();
      for (const client of clients) {
        if (client.readyState === 1) {
          client.send(msg);
        }
      }
    }
    await new Promise(r => setTimeout(r, 1)); // avoid tight loop
  }
}

// export and run on startup
module.exports = workerLoop;