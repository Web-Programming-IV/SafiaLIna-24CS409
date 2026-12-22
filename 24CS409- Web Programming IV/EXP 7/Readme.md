# Experiment 7: Real-Time Web Application using WebSockets

## Aim

To build a real-time web application for UniKart using WebSockets (`ws`) and React, supporting live bidirectional support chat, real-time order status broadcasting, and active client count tracking.

## Features

- Express + `ws` WebSocket server at `/ws` with broadcast and initial state sync.
- Real-time bidirectional support chat with sender name and timestamps.
- Live order status tracker that broadcasts updates to all connected clients.
- Active connected clients counter and live connection status badge.

## Requirements

- Node.js 20+ and npm
- React, Vite, Express, `ws`, CORS

## Setup and Run

1. Start the WebSocket server from `EXP 7/server`:

   ```powershell
   npm install
   npm run dev
   ```

   The server runs on `http://localhost:5001` with WebSocket endpoint `ws://localhost:5001/ws`.

2. Start the React client from `EXP 7/client`:

   ```powershell
   npm install
   npm run dev
   ```

   Open `http://localhost:5174` in a browser.
