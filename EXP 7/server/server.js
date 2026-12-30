import cors from 'cors';
import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';

const app = express();
const PORT = Number(process.env.PORT) || 5001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'unikart-exp7-ws', timestamp: new Date().toISOString() });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const chatHistory = [
  {
    id: 'm1',
    sender: 'UniKart Support',
    text: 'Welcome to UniKart Live Support! Ask anything about your order.',
    timestamp: new Date().toLocaleTimeString()
  }
];

const orderUpdates = [
  {
    id: 'o1',
    orderId: 'UK-1042',
    status: 'Shipped',
    note: 'Dispatched from Chennai Hub',
    timestamp: new Date().toLocaleTimeString()
  }
];

function broadcast(payload) {
  const data = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

function broadcastClientCount() {
  broadcast({ type: 'clients', count: wss.clients.size });
}

wss.on('connection', (ws) => {
  ws.send(
    JSON.stringify({
      type: 'init',
      chatHistory,
      orderUpdates,
      count: wss.clients.size
    })
  );
  broadcastClientCount();

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg.type === 'chat' && msg.text?.trim()) {
        const entry = {
          id: `m_${Date.now()}`,
          sender: msg.sender?.trim() || 'Guest',
          text: msg.text.trim(),
          timestamp: new Date().toLocaleTimeString()
        };
        chatHistory.push(entry);
        if (chatHistory.length > 50) chatHistory.shift();
        broadcast({ type: 'chat', entry });
      } else if (msg.type === 'order_update' && msg.orderId?.trim()) {
        const update = {
          id: `o_${Date.now()}`,
          orderId: msg.orderId.trim(),
          status: msg.status || 'In Transit',
          note: msg.note?.trim() || 'Status updated in real time',
          timestamp: new Date().toLocaleTimeString()
        };
        orderUpdates.unshift(update);
        if (orderUpdates.length > 20) orderUpdates.pop();
        broadcast({ type: 'order_update', update });
      }
    } catch {
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid WebSocket payload' }));
    }
  });

  ws.on('close', () => {
    broadcastClientCount();
  });
});

server.listen(PORT, () => {
  console.log(`UniKart EXP7 WebSocket server running on http://localhost:${PORT}`);
});
