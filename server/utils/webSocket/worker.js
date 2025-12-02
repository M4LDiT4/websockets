const inMemoryQueue = require("../dataStructures/queue");
const clients = require("./client");
const {WebSocket} = require("ws");

async function workerLoop() {
  while (true) {
    if (!inMemoryQueue.isEmpty()) {
      const msg = inMemoryQueue.dequeue();

      const sendPromises = [...clients]  // convert Set to array
        .filter(c => c.readyState === WebSocket.OPEN)
        .map(c => new Promise((resolve, reject) =>
          c.send(msg, err => (err ? reject(err) : resolve()))
        ));

      try {
        await Promise.all(sendPromises);
      } catch (err) {
        console.error("Error sending message to clients:", err);
      }
    }

    // Always wait a tiny bit to prevent a tight CPU loop
    await new Promise((r) => setTimeout(r, 1));
  }
}

module.exports = workerLoop;
