# Experiment 6: Connecting Frontend with Backend (Full-Stack Application)

## Aim

To connect a React frontend with an Express.js and MongoDB backend using RESTful APIs, enabling product listing, category filtering, search, product creation, and order placement in the UniKart application.

## Features

- Express.js REST API with `/api/health`, `/api/products`, and `/api/orders` endpoints, plus JSON 404 and centralized error-handling middleware for `/api` routes.
- Mongoose schemas for `Product` (`name`, `category`, `price`, `stock`, `description`, timestamps) and `Order` (`customerName`, `customerEmail`, `items`, `totalAmount`, `status`, timestamps), with automatic in-memory fallback when MongoDB is offline.
- React 18 + Vite 6 frontend with `/api` proxy configuration (`client/vite.config.js`).
- Category filtering (`All`, `Electronics`, `Accessories`, `Lifestyle`), case-insensitive keyword search over `name` and `description` (regex-escaped), shopping cart quantity controls, and order checkout with server-calculated total.
- Product creation form with validation and banner feedback (`Created product "..."`) plus live API connection badge (`API: ok (mongodb)` or `API: ok (in-memory)`).
- Client-side network error handling (`try/catch`) on product creation and order placement.

## Requirements

- Node.js 20+ and npm (verified with Node.js v24.17.0 and npm 11.13.0)
- MongoDB Community Server 7.x listening on `127.0.0.1:27017` (optional — automatically falls back to in-memory storage if unavailable, and reports it honestly via `/api/health` and the UI badge)
- React, Vite, Express 4, Mongoose 8, CORS, dotenv

## Environment Variables

Copy `server/.env.example` to `server/.env` to override defaults (never commit `.env`; `.gitignore` ignores `.env` and `.env.*` while allowing `.env.example`):

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Express API listen port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/unikart_exp6` | MongoDB connection URI (database `unikart_exp6`) |

## Setup and Run

Ports: API `5000`, Vite dev server `5173` (configured in `client/vite.config.js`, which proxies `/api` to `http://localhost:5000`). Database: `unikart_exp6`.

1. Start the backend server from `EXP 6/server`:

   ```powershell
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

   (`npm start` also runs `node server.js` without file watching.) The API runs on `http://localhost:5000`. With MongoDB running it seeds four products into `unikart_exp6.products` if empty (`UniKart Wireless Headphones` ₹2499, `Campus Everyday Backpack` ₹1299, `Mechanical Study Keyboard` ₹3199, `Insulated Steel Bottle` ₹599).

2. Start the frontend from `EXP 6/client` in a second terminal:

   ```powershell
   npm install
   npm run dev
   ```

   Open `http://localhost:5173` in a browser.

3. Production frontend build (from `EXP 6/client`):

   ```powershell
   npm run build
   ```

   Writes the production bundle to `client/dist` (`npm run preview` serves it locally).

## API Endpoints

| Method | Endpoint | Query / Body | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | — | Returns `status: "ok"` and `storage` (`"mongodb"` or `"in-memory"`) |
| `GET` | `/api/products` | `category` (optional), `search` (optional, literal match on `name` and `description`) | Fetch matching products |
| `POST` | `/api/products` | `{ name, category, price, stock?, description? }` | Create product (`201`); `400` if name/category empty, price non-finite or `<= 0`, or stock `< 0` |
| `GET` | `/api/orders` | — | Fetch placed orders (most recent first) |
| `POST` | `/api/orders` | `{ customerName, customerEmail, items: [{ productId?, name?, price, quantity }] }` | Place order (`201`) with server-computed `totalAmount` and status `Confirmed`; `400` on invalid details/items |

Unknown `/api/*` routes return JSON `404` (`{ "message": "API endpoint not found." }`); malformed JSON bodies and Mongoose validation errors return HTTP `400` JSON.

## Fixes and Hardening Applied During Verification

Minimal, non-redesigning fixes were applied so the project runs cleanly and handles invalid input safely:

- `server/package.json`: added `"type": "module"` (the server source uses ES module `import` statements).
- `server/server.js`:
  - `POST /api/products` rejects non-finite or non-positive prices and negative stock with `400` (previously `NaN`/`Infinity`/negative values could slip past simple truthiness checks).
  - `POST /api/orders` validates `customerName`, `customerEmail` (contains `@`), non-empty `items` array, and positive `price`/`quantity` on every item.
  - `GET /api/products` escapes `$regex` metacharacters and matches `search` across both `name` and `description` using `$or` (and equivalent `.includes()` logic in memory).
  - Added `/api` JSON 404 handler and error middleware mapping JSON `SyntaxError` and Mongoose `ValidationError` to HTTP `400`.
- `client/src/App.jsx`: wrapped `handleCreateProduct` and `handlePlaceOrder` fetch calls in `try/catch` so network failures show a banner instead of an unhandled promise rejection.
- Added `.gitignore` (`node_modules/`, `.env`, `.env.*`, `!.env.example`, `*.log`, `~$*.docx`). `client/dist` is tracked in this folder and was rebuilt in place so the tracked bundle matches `src`.

## Verification Results (This Run)

Verified against a genuine local **MongoDB 7.0.24** server (`mongod`) on `127.0.0.1:27017` (database `unikart_exp6`):

- **Builds and static checks:** `npm run build` passed in `client/` (Vite production bundle written to `client/dist`); `node --check server/server.js` passed; `npm ls --depth=0` clean in both `client` and `server`.
- **API tests (all passed):**
  - `GET /api/health` returned `status: "ok"`, `storage: "mongodb"`.
  - Seeded 4 products persisted with real 24-hex MongoDB ObjectIds; category filter (`Electronics`, etc.) and `search` over `name` and `description` returned correct subsets.
  - Invalid product price (`-5`, non-numeric) and invalid order payload (missing `@` in email / empty items) returned HTTP `400`; malformed JSON returned HTTP `400`; unknown `/api` route returned JSON `404`.
  - `POST /api/products` created `"Wireless Mouse Pro"` (`201`) and persisted it in MongoDB (5 products total).
  - `POST /api/orders` placed an order for `Safia Lina` (total `₹899` for a single item in UI test; multi-item total `3198` in API test), returned `201` with a MongoDB ObjectId and `Confirmed` status, and appeared in `GET /api/orders`.
- **Frontend browser tests (headless Chrome against Vite `http://localhost:5173` + API `5000`):**
  - Badge displayed `API: ok (mongodb)` and 4 product cards rendered.
  - Creating `"Wireless Mouse Pro"` through the React form showed banner `Created product "Wireless Mouse Pro".` and refreshed the grid to 5 cards.
  - Filtering + search + checkout through the UI produced banner `Order 6b34adc375f338261a92c117 confirmed for ₹899.` and listed `Safia Lina — ₹899 (Confirmed)` under Recent Orders.
  - Screenshots were validated programmatically via DOM assertions and element bounding boxes (the assistant cannot visually view PNG files).
- **Fallback test:** When MongoDB was unreachable (pointing `MONGODB_URI` at an unused port), the backend reported `storage: "in-memory"` and served/created products and orders from memory.

## Output Screenshots

Screenshots embedded in the practical record (fresh genuine captures from this verification run against MongoDB):

- [exp6-storefront-api-connected.png](Output/exp6-storefront-api-connected.png) — Storefront with `API: ok (mongodb)` badge, category filters and 4 seeded products (1184×1015 px).
- [exp6-create-product-output.png](Output/exp6-create-product-output.png) — Product creation success banner `Created product "Wireless Mouse Pro".` with 5 product cards (1184×990 px).
- [exp6-order-placement-output.png](Output/exp6-order-placement-output.png) — Order confirmation banner `Order 6b34adc375f338261a92c117 confirmed for ₹899.` and Recent Order `Safia Lina — ₹899 (Confirmed)` (1184×712 px).

Earlier screenshots preserved unchanged in `Output/` (not embedded in the record): `frontend-backend-connected.png`, `product-create-crud-output.png`, `order-placement-output.png`, and the original `storefront-output.png`.

## Practical Record

- Faculty template (preserved unchanged, 18,594 bytes): `Connecting Frontend with Backend (Full-Stack Application).docx`
- Final record: [Connecting Frontend with Backend (Full-Stack Application) - Final.docx](<Connecting Frontend with Backend (Full-Stack Application) - Final.docx>)
- Final PDF: [Connecting Frontend with Backend (Full-Stack Application) - Final.pdf](<Connecting Frontend with Backend (Full-Stack Application) - Final.pdf>)

Both `- Final` files were generated together (DOCX built fresh with `python-docx`, exported to PDF via Microsoft Word `ExportAsFixedFormat`, and verified with `pymupdf`):

- **Page setup & font:** A4 page size, 0.75 in margins, **Cambria 12 pt everywhere** (headings, body text, verbatim code, captions, rubrics table and header — all PDF spans verified to be size 12.0). No `Date of Submission`.
- **Header:** `Experiment No. 6` (Cambria 12 pt bold, right-aligned) in the **first-page header**; subsequent pages have an empty running header.
- **Sections (16 pages total):** Title, `Project Title`, `Aim`, `Algorithm`, `Software Required` and `Program` start on page 1; `Program` contains complete verbatim source of `server/server.js`, `server/package.json`, `client/src/App.jsx`, `client/src/main.jsx`, `client/vite.config.js`, and `client/package.json` (verified 1:1 line-for-line against disk files with indentation preserved), spanning pages 1–13 before `Output` on page 14 — well above the 2–3 page minimum.
- **Output:** Pages 14–15 with the three screenshots above and matching `Figure N:` captions.
- **Rubrics & Result:** Page 16 has the `Rubrics` heading and rubrics table (`S.No | Rubrics | Marks`, blank Marks cells for faculty) with `Result` immediately below it on the same page.

## Result

The React frontend was successfully connected to the Express.js backend through REST APIs and verified end-to-end against a real MongoDB 7.0.24 database (`unikart_exp6`). Product listing, category filtering, keyword search, product creation, and order placement persisted in MongoDB and were reflected immediately in the React UI, with honest in-memory fallback reporting when MongoDB was offline.
