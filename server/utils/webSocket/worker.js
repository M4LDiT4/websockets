const inMemoryQueue = require("../dataStructures/queue");
const clients = require("./client");
const {WebSocket} = require("ws");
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

module.exports = workerLoop;