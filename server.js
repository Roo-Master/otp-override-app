import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import cors from 'cors';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

// Store connected clients
const clients = new Map();
const otpHistory = [];

// WebSocket connection handling
wss.on('connection', (ws, req) => {
  const clientId = req.url?.split('?')[1]?.split('=')[1] || Date.now().toString();
  clients.set(clientId, ws);
  
  console.log(`Client ${clientId} connected`);

  // Send history to new client
  ws.send(JSON.stringify({
    type: 'history',
    data: otpHistory.slice(-50)
  }));

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      
      switch (data.type) {
        case 'otp_generated':
          const entry = {
            id: Date.now(),
            otp: data.otp,
            clientId,
            timestamp: new Date().toISOString(),
            ...data
          };
          otpHistory.push(entry);
          
          // Broadcast to all clients
          broadcast({
            type: 'otp_update',
            data: entry
          });
          break;
          
        case 'otp_filled':
          broadcast({
            type: 'otp_filled',
            data: {
              otp: data.otp,
              clientId,
              timestamp: new Date().toISOString()
            }
          });
          break;
          
        case 'sync_request':
          ws.send(JSON.stringify({
            type: 'sync_response',
            data: otpHistory.slice(-50)
          }));
          break;
      }
    } catch (error) {
      console.error('Error processing message:', error);
    }
  });

  ws.on('close', () => {
    clients.delete(clientId);
    console.log(`Client ${clientId} disconnected`);
  });
});

// Broadcast to all connected clients
function broadcast(data) {
  clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(JSON.stringify(data));
    }
  });
}

// API endpoints
app.get('/api/history', (req, res) => {
  res.json(otpHistory.slice(-100));
});

app.post('/api/generate', (req, res) => {
  const { length = 6, type = 'numeric' } = req.body;
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  
  const entry = {
    id: Date.now(),
    otp,
    timestamp: new Date().toISOString(),
    type,
    length,
  };
  
  otpHistory.push(entry);
  broadcast({
    type: 'otp_generated',
    data: entry
  });
  
  res.json(entry);
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 OTP Sync Server running on port ${PORT}`);
});