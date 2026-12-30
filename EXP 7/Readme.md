# Experiment 7: Real-Time Web Application using WebSockets

## Aim

To build a real-time web application for UniKart using WebSockets (`ws`) and React, supporting live bidirectional support chat, real-time order status broadcasting, and active client count tracking.

## Features

- Express + `ws` WebSocket server (`WebSocketServer({ server, path: '/ws' })`) with initial state sync (`init` message carrying `chatHistory`, `orderUpdates`, and connected `count`) and JSON broadcast to all open sockets.
- Real-time bidirectional support chat with sender name (defaults to `Guest`), trimmed non-empty text validation, and timestamps (`chatHistory` capped at 50 entries).
- Live order status tracker broadcasting `order_update` messages (`orderId`, `status` defaulting to `In Transit`, `note`, `id`, `timestamp`) to every connected client; `orderUpdates` capped at 20 entries, newest first.
- Active connected clients counter (`clients` message broadcast on connect and disconnect) and live connection status badge (`WebSocket Connected` / disconnected, `Active Clients: N`).
- Automatic reconnect handling in React (`onclose` schedules reconnect), guarded sends, and safe JSON parsing.
- HTTP health endpoint `GET /api/health` returning `{ status: "ok", service: "unikart-exp7-ws", timestamp }`.
- **No database required:** live session state is held in server memory as designed for this experiment.

## Requirements

- Node.js 20+ and npm (verified with Node.js v24.17.0 and npm 11.13.0)
- Express 4, `ws` 8, CORS (backend); React 18, Vite 6, `@vitejs/plugin-react` (frontend)

## Environment Variables

- Backend port comes from `process.env.PORT` or defaults to `5001` (`server/.env.example` is not required; `PORT` can be set in the shell environment if needed).
- Frontend WebSocket URL is derived in `client/src/App.jsx` from the current page host (`ws(s)://<host>/ws`), so it works unchanged through the Vite dev server proxy or when served by any host.

## Setup and Run

Ports: server HTTP + WebSocket `5001` (WebSocket endpoint `ws://localhost:5001/ws`), Vite dev server `5174`. `client/vite.config.js` proxies `/ws` to `ws://localhost:5001` with `ws: true` (and `vite preview` also inherits this proxy).

1. Start the WebSocket server from `EXP 7/server`:

   ```powershell
   npm install
   npm run dev
   ```

   (`npm start` also runs `node server.js`.) The server listens on `http://localhost:5001` and accepts WebSocket upgrades on `ws://localhost:5001/ws`.

2. Start the React client from `EXP 7/client` in a second terminal:

   ```powershell
   npm install
   npm run dev
   ```

   Open `http://localhost:5174` in a browser (open a second tab or browser window to test multi-client synchronization).

3. Production frontend build (from `EXP 7/client`):

   ```powershell
   npm run build
   ```

   Writes the production bundle to `client/dist`. Running `npm run preview` (default port `4173`) while the backend on `5001` is running also proxies `/ws` — verified receiving the `init` message through the preview proxy on a custom port.

## API and WebSocket Protocol

### HTTP

| Method | Endpoint | Response |
|---|---|---|
| `GET` | `/api/health` | `{ "status": "ok", "service": "unikart-exp7-ws", "timestamp": "..." }` |

### WebSocket (`/ws`)

Server -> Client messages:

- `init`: `{ type: "init", chatHistory: [...], orderUpdates: [...], count: N }` (sent once on connect)
- `clients`: `{ type: "clients", count: N }` (broadcast on every connect/disconnect)
- `chat`: `{ type: "chat", entry: { id, sender, text, timestamp } }`
- `order_update`: `{ type: "order_update", update: { id, orderId, status, note, timestamp } }`
- `error`: `{ type: "error", message: "Invalid WebSocket payload" }` (sent only to the offending client on malformed JSON)

Client -> Server messages:

- Chat: `{ "type": "chat", "sender": "Safia", "text": "Hello" }` (blank `text` is ignored)
- Order update: `{ "type": "order_update", "orderId": "UK-1042", "status": "Out for Delivery", "note": "Out for delivery" }` (missing/blank `orderId` is ignored)
- Unknown `type` values are ignored without crashing the server; non-JSON frames receive the `error` reply.

## Fixes and Hardening Applied During Verification

- `server/package.json`: added `"type": "module"` so Node executes `import` syntax in `server.js` without module-type errors.
- `client/src/App.jsx`:
  - Guarded chat and order WebSocket sends with `wsRef.current && wsRef.current.readyState === WebSocket.OPEN` so clicking Send while disconnected/reconnecting never throws `InvalidStateError`.
  - Wrapped `JSON.parse(event.data)` in `ws.onmessage` inside `try/catch` so malformed frames cannot throw uncaught exceptions in the browser.
- Added `.gitignore` (`node_modules/`, `.env`, `.env.*`, `!.env.example`, `*.log`, `~$*.docx`). `client/dist` is tracked in this folder and was rebuilt in place so the tracked bundle matches `src`.

## Verification Results (This Run)

- **Builds and static checks:** `npm run build` passed in `client/`; `node --check server/server.js` passed; `npm ls --depth=0` clean in `client` and `server`.
- **API & WebSocket integration tests (using two concurrent `ws` clients on `ws://localhost:5001/ws`):**
  - `GET /api/health` returned `200` with `status: "ok"`.
  - Both clients received `init` (containing initial `chatHistory` and `orderUpdates`) and `clients` with `count: 2`.
  - A `chat` message sent by Client 1 was received in real time by Client 2 (broadcast verified).
  - An `order_update` message sent by Client 1 was broadcast to all clients.
  - Invalid non-JSON payload received `{ type: "error", message: "Invalid WebSocket payload" }` from the server without crashing it.
  - Blank chat text and unknown message types produced no broadcast and no crash.
  - Disconnecting a client broadcast the decremented client count.
- **Production build preview proxy test:** `vite preview` (serving `client/dist` on port `4174` with Express on `5001`) proxied `ws://localhost:4174/ws` and delivered `init` (`chatHistory` length 1).
- **Browser tests (two independent headless Chrome tabs on `http://localhost:5174`):**
  - Both tabs displayed badges `WebSocket Connected` and `Active Clients: 2`.
  - Three chat messages (initial support welcome, `Safia` asking about `UK-1042`, and `UniKart Agent` reply) appeared identically in both tabs in real time, along with live order status updates (`Shipped`, `Out for Delivery`, `Delivered`) in the Order Tracker.
  - Screenshots were validated programmatically via DOM text assertions and clip bounding boxes (the assistant cannot visually view PNG files).

## Output Screenshots

Screenshots embedded in the practical record (fresh genuine captures from this verification run):

- [exp7-websocket-connected.png](Output/exp7-websocket-connected.png) — Client 1 with `WebSocket Connected` and `Active Clients: 2` badges, initial history and order updates from `init` (1134×678 px).
- [exp7-realtime-chat-and-orders.png](Output/exp7-realtime-chat-and-orders.png) — Live chat exchange (`Safia`, `UniKart Agent`) and order status broadcasts (`Shipped`, `Out for Delivery`, `Delivered`) on Client 1 (1134×678 px).
- [exp7-second-client-sync.png](Output/exp7-second-client-sync.png) — Independent second browser tab synchronized with the identical chat conversation, order updates and `Active Clients: 2` (1134×678 px).

Earlier screenshots preserved unchanged in `Output/` (not embedded in the record): `websocket-hub-connected.png`, `realtime-chat-and-order-update.png`, and `second-client-sync.png`.

## Practical Record

- Faculty template (preserved unchanged, 18,609 bytes): `Real-Time Web Application using WebSockets.docx`
- Final record: [Real-Time Web Application using WebSockets - Final.docx](<Real-Time Web Application using WebSockets - Final.docx>)
- Final PDF: [Real-Time Web Application using WebSockets - Final.pdf](<Real-Time Web Application using WebSockets - Final.pdf>)

Both `- Final` files were generated together (DOCX via `python-docx`, PDF via Microsoft Word `ExportAsFixedFormat`, verified with `pymupdf`):

- **Format:** A4, 0.75 in margins, Cambria 12 pt everywhere (all PDF spans size 12.0), no `Date of Submission`, `Experiment No. 7` in the first-page header only.
- **Sections (11 pages total):** Title, `Project Title`, `Aim`, `Algorithm`, `Software Required` and `Program` start on page 1. `Program` contains the complete verbatim source of `server/server.js`, `server/package.json`, `client/src/App.jsx`, `client/src/main.jsx`, `client/vite.config.js` and `client/package.json` (verified 1:1 line-for-line with preserved indentation), spanning pages 1–8 before `Output` on page 9 — well above the 2–3 page requirement.
- **Output:** Pages 9–10 with the three genuine figures and captions.
- **Rubrics & Result:** Page 11 with the `Rubrics` table (`S.No | Rubrics | Marks`) and `Result` immediately below it on the same page.

## Result

A real-time web application using WebSockets was implemented and verified with a React client and an Express/`ws` server. Multiple clients connected simultaneously (`Active Clients: 2`), received initial state sync, and exchanged chat messages and order status updates in real time via server broadcast without polling, with live client count tracking and safe handling of malformed or invalid messages.
