
const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

// Create HTTP server and WebSocket server
const wss = new WebSocket.Server({ port: 8080 });
console.log("WebSocket server started on ws://localhost:8080");

// Store connected clients
const clients = new Map();

wss.on('connection', (ws) => {
  const clientId = uuidv4();
  clients.set(clientId, ws);

  console.log(`🟢 Client connected: ${clientId}`);

  // Send welcome message
  ws.send(JSON.stringify({ type: "connected", clientId }));

  // Handle incoming messages
  ws.on('message', (message) => {
    console.log(`📩 Message from ${clientId}:`, message.toString());

    // Example: Echo back
    ws.send(JSON.stringify({ type: "echo", data: message.toString() }));
  });

  // Handle client disconnect
  ws.on('close', () => {
    clients.delete(clientId);
    console.log(`🔴 Client disconnected: ${clientId}`);
  });

  // Handle errors
  ws.on('error', (err) => {
    console.error(`⚠️ Error from client ${clientId}:`, err.message);
  });
});

// Optional: Broadcast function
function broadcast(message) {
  const data = JSON.stringify(message);
  for (const [, client] of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  }
}
