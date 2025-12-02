const WebSocket = require("ws");

function createClient(id) {
  const ws = new WebSocket("ws://localhost:8000/ws");

  ws.on("open", () => {
    console.log(`Client ${id} connected`);
  });

  ws.on("message", (msg) => {
    console.log(`Client ${id} received: ${msg}`);
  });

  ws.on("close", () => {
    console.log(`Client ${id} disconnected`);
  });
}

// create 100 fake clients
for (let i = 0; i < 100; i++) {
  createClient(i);
}
