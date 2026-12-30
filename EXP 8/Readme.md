# Experiment 8: Integrating MongoDB with React for Data Display

## Aim

To integrate MongoDB with a React frontend via an Express.js and Mongoose REST API to fetch, filter, search, sort, and display UniKart catalog documents.

## Features

- **MongoDB persistence with Mongoose:** `CatalogItem` schema (`sku` unique, `name`, `category`, `price`, `stock`, `rating`, timestamps) connected through `MONGODB_URI` (default database `unikart_exp8`). On a successful connection, five UniKart products (`UK-101` to `UK-105`) are seeded into the `catalogitems` collection when it is empty:
  - `UK-101` UniKart Wireless Earbuds (Electronics, ₹1899)
  - `UK-102` Violet Campus Hoodie (Apparel, ₹1199)
  - `UK-103` Ergonomic Laptop Stand (Accessories, ₹899)
  - `UK-104` Mechanical Keyboard 75% (Electronics, ₹3299)
  - `UK-105` Canvas Tote Bag (Apparel, ₹499)
- **Storage transparency (`/api/health`):** returns `{ "status": "ok", "database": "mongodb" }` when connected to real MongoDB, or `{ "status": "ok", "database": "in-memory" }` when MongoDB is unreachable within 2 seconds and the automatic in-memory fallback is active. In-memory data is never reported as MongoDB data.
- **Catalog query API (`/api/catalog`):** supports category filtering (`All`, `Electronics`, `Apparel`, `Accessories`), case-insensitive **literal** substring search on `name` and `sku` (regex metacharacters are escaped before building `$regex`, matching the fallback's `.includes()` behaviour), and sorting by `name` (default `{ name: 1 }`), `price_asc`, or `price_desc`. In MongoDB mode this uses `CatalogItem.find(filter).sort(sortObj)`. Unknown `sort` values fall back to `name`.
- **API error handling:** unknown `/api/*` routes return JSON `404`; the error middleware maps malformed JSON / Mongoose validation errors to `400` and unexpected errors to JSON `500` instead of HTML error pages.
- **React data display:** category filter pills, keyword search input with **Search button and Enter-key support**, sort dropdown, styled document table (`SKU`, `Product Name`, `Category`, `Price (₹)`, `Stock`, `Rating`), safe handling of non-OK catalog responses (clears table items instead of showing stale data), and a live `Source: mongodb` / `Source: in-memory` badge. The Vite dev server proxies `/api` to the Express backend so the browser makes same-origin requests.

## Requirements

- Node.js 20+ and npm (verified with Node.js v24.17.0 and npm 11.13.0)
- MongoDB Community Server 7.x (`mongod`) listening locally on `127.0.0.1:27017`, or a MongoDB Atlas connection string, for real MongoDB mode. (If no MongoDB server is reachable, the backend intentionally falls back to in-memory data and displays `Source: in-memory`.)
- Express 4, Mongoose 8, CORS, dotenv (backend); React 18, Vite 6 (frontend)

## Project structure

```text
EXP 8/
|-- client/
|   |-- dist/                    (prebuilt Vite production bundle, tracked; rebuilt to match current src)
|   |-- src/ (App.jsx, main.jsx, styles.css)
|   `-- index.html, package.json, package-lock.json, vite.config.js
|-- server/
|   `-- .env.example, package.json, package-lock.json, server.js
|-- Output/                      (genuine application screenshots — see list below)
|-- .gitignore                   (ignores node_modules, .env, .env.*, logs, Office lock files; client/dist is tracked)
|-- Readme.md
|-- Integrating MongoDB with React for Data Display.docx          (faculty template, unchanged)
|-- Integrating MongoDB with React for Data Display - Final.docx
`-- Integrating MongoDB with React for Data Display - Final.pdf
```

## Environment variables

`server/.env.example` is tracked with local defaults. Copy it to `server/.env` (never commit `.env`) to override settings:

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5002` | Express API port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/unikart_exp8` | MongoDB connection string. Keep `unikart_exp8` as the database name in the URI path (also works with `mongodb+srv://.../unikart_exp8` for Atlas). |

## Setup and run

Ports: API `5002`, Vite dev server `5175`, Vite preview default `4173` (distinct from EXP6 `5000`/`5173`, EXP7 `5001`/`5174`, EXP9 `5003`/`5176`, and EXP10 `5004`/`5177`). Database: `unikart_exp8`.

1. Start a local MongoDB server on `127.0.0.1:27017` (or set `MONGODB_URI` in `server/.env` to your Atlas cluster for `unikart_exp8`).

2. Start the backend from `EXP 8/server`:

   ```powershell
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

   (`npm start` also runs `node server.js` without file watching.) On a real MongoDB connection the console prints `Connected to MongoDB (unikart_exp8)`; otherwise it prints `MongoDB unavailable, using in-memory fallback for EXP8`.

3. Start the frontend from `EXP 8/client` in a second terminal:

   ```powershell
   npm install
   npm run dev
   ```

   Open `http://localhost:5175` in a browser. The Vite server proxies `/api` to `http://localhost:5002`. Confirm the badge shows `Source: mongodb`.

4. Production build check (from `EXP 8/client`):

   ```powershell
   npm run build
   npm run preview   # optional: serves client/dist on http://localhost:4173
   ```

   `client/dist` was rebuilt after the `App.jsx` edits so the tracked production bundle matches the source. `npm run preview` inherits the `/api` proxy from `vite.config.js` — verified fetching `http://localhost:4175/api/health` through the preview server returned `200 {"status":"ok","database":"mongodb"}` while Express ran on port `5002`.

## API endpoints

| Method | Endpoint | Query parameters | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | — | Returns `{ "status": "ok", "database": "mongodb" \| "in-memory" }` |
| `GET` | `/api/catalog` | `category` (`All`, `Electronics`, `Apparel`, `Accessories`), `search` (literal text matched against `name`/`sku`), `sort` (`name`, `price_asc`, `price_desc`) | Returns matching catalog documents as a JSON array, sorted as requested |

Example requests:

```text
GET /api/health
GET /api/catalog
GET /api/catalog?category=Electronics&sort=price_desc
GET /api/catalog?search=hoodie&sort=name
```

## Fixes and Hardening Applied (Cumulative)

Earlier work escaped `$regex` metacharacters in `GET /api/catalog` so literal searches like `75%`, `.*`, `(`, `[` behave consistently in MongoDB and in-memory modes. During this verification pass, the following additional minimal fixes were applied and tested:

1. `server/package.json`: added `"type": "module"` so Node runs the ES module `import` syntax in `server.js`.
2. `server/server.js`:
   - Fixed seed product name `'ergonomic Laptop Stand'` -> `'Ergonomic Laptop Stand'` (consistent capitalization with all other products).
   - Added `/api` JSON `404` middleware (`{ message: 'API endpoint not found.' }`) and centralized error middleware (`SyntaxError`/validation -> `400`, other errors -> `500` JSON).
3. `client/src/App.jsx`:
   - Added Enter-key handling on the search input (`onKeyDown` with `e.key === 'Enter'`) so pressing Enter triggers `fetchCatalog()` like clicking **Search**.
   - When `/api/catalog` returns a non-OK response, `setItems([])` is called so stale rows are not left on screen.

Because `client/src/App.jsx` changed, `npm run build` generated updated asset hashes in `client/dist` (tracked in git and rebuilt in place; nothing was deleted from `Output/`).

## Verification on Real MongoDB (Latest Run)

Executed against a real local **MongoDB 7.0.24** server on `127.0.0.1:27017` with database `unikart_exp8`:

- **Build and syntax checks:** `client` `npm run build` passed; `node --check server/server.js` passed; `npm ls --depth=0` clean in both packages.
- **API tests (all passed):**
  - `GET /api/health` returned `{"status":"ok","database":"mongodb"}`.
  - Exactly 5 seeded documents persisted in `unikart_exp8.catalogitems` with 24-hex ObjectIds and timestamps.
  - Default `sort=name` uses MongoDB binary collation and now returns in order: `Canvas Tote Bag (UK-105)`, `Ergonomic Laptop Stand (UK-103)`, `Mechanical Keyboard 75% (UK-104)`, `UniKart Wireless Earbuds (UK-101)`, `Violet Campus Hoodie (UK-102)`.
  - Category filter `Apparel` returned 2 rows (`Canvas Tote Bag`, `Violet Campus Hoodie`).
  - Literal search verified for SKU (`UK-104` via Enter key and via Search button -> 1 row `Mechanical Keyboard 75%`), text (`stand` -> `Ergonomic Laptop Stand`), special characters (`75%` matches Mechanical Keyboard 75%) and regex metacharacters (`[a-z]` escaped -> 0 rows, HTTP 200).
  - Sorting verified on API: `price_asc` -> `[499, 899, 1199, 1899, 3299]`, `price_desc` -> `[3299, 1899, 1199, 899, 499]`, `name` -> alphabetical by name.
- **React browser tests (headless Chrome on `http://localhost:5175` against Express `5002` + MongoDB):**
  - `Source: mongodb` badge displayed with all 5 MongoDB rows in name-sorted order.
  - Clicking `Electronics` and selecting Price High to Low displayed `Mechanical Keyboard 75% - ₹3299` before `UniKart Wireless Earbuds - ₹1899`.
  - Pressing **Enter** in the search input with `UK-104` returned exactly 1 row (`UK-104 | Mechanical Keyboard 75%`); clicking **Search** with `stand` returned exactly 1 row (`UK-103 | Ergonomic Laptop Stand`).
  - Screenshots were verified programmatically via DOM assertions and element bounding boxes (the assistant cannot visually view PNG files).
- **Fallback honesty test:** With MongoDB unreachable (unused port in `MONGODB_URI`), `/api/health` reported `"database": "in-memory"` and filters/search/POST-less read flows worked on fallback data.

## Output Screenshots

Screenshots embedded in the practical record (fresh genuine captures from this verification run, all showing `Source: mongodb`):

1. [exp8-mongodb-connected-table.png](Output/exp8-mongodb-connected-table.png) — All 5 MongoDB catalog rows with `Source: mongodb` badge, default name sort (1084×538 px).
2. [exp8-category-filter-price-sort.png](Output/exp8-category-filter-price-sort.png) — `Electronics` category filter with `Price: High to Low` (`₹3299` then `₹1899`) (1084×412 px).
3. [exp8-search-by-sku-mongodb.png](Output/exp8-search-by-sku-mongodb.png) — Search for `UK-104` returning only `Mechanical Keyboard 75%` (`UK-104`) from MongoDB (captured live in Chrome with `Source: mongodb` badge).

Other screenshots preserved unchanged in `Output/` (not embedded in the record):

- `exp8-filter-sort-mongodb.png`, `exp8-mongodb-data-display.png`, `mongodb-display-connected.png`, `mongodb-filter-sort-output.png` — earlier verified captures.
- `mongodb-display-output.png` — original capture showing `Source: in-memory` (kept for reference; clearly an in-memory fallback capture, not MongoDB).

## Practical Record

- Faculty template (preserved unchanged, 18,623 bytes): `Integrating MongoDB with React for Data Display.docx`
- Final record: [Integrating MongoDB with React for Data Display - Final.docx](<Integrating MongoDB with React for Data Display - Final.docx>)
- Final PDF: [Integrating MongoDB with React for Data Display - Final.pdf](<Integrating MongoDB with React for Data Display - Final.pdf>)

Both `- Final` files were regenerated together from the current verified source and latest screenshots (DOCX via `python-docx`, PDF via Microsoft Word `ExportAsFixedFormat`) and verified programmatically with `python-docx` and `pymupdf`:

- **Page setup & font:** A4, 0.75 in margins, **Cambria 12 pt everywhere** (all PDF text spans size 12.0; `Cambria`/`Cambria-Bold` plus one `SegoeUISymbol 12.0` fallback glyph in verbatim code, same as the faculty reference). No `Date of Submission`.
- **Header:** `Experiment No. 8` (Cambria 12 pt bold) in the **first-page header only**.
- **Section order (10 pages total):** Title, `Project Title`, `Aim`, `Algorithm`, `Software Required`, `Program` (pages 1–7), `Output` (pages 8–9), `Rubrics` + `Result` (page 10).
- **Program section:** Complete **verbatim** source (verified 1:1 line-for-line with preserved indentation, zero omissions or duplicate/placeholder code) of `server/server.js`, `server/package.json`, `client/src/App.jsx`, `client/src/main.jsx`, `client/vite.config.js`, and `client/package.json`, spanning pages 1–7 — well above the 2–3 page minimum.
- **Output section:** All three fresh MongoDB screenshots embedded with centered `Figure N:` captions verified directly below each image on the same page.
- **Rubrics and Result:** Page 10 contains `Rubrics`, the rubrics table (`S.No | Rubrics | Marks`, criteria `5, 5, 15, 10, 10, 5`, blank Marks cells for faculty), and `Result` immediately below the table on the same page.

## Result

MongoDB was successfully integrated with React through an Express.js and Mongoose REST API. Executed against a real MongoDB 7.0.24 server, the `unikart_exp8.catalogitems` collection stored five seeded documents and the React interface displayed them with the `Source: mongodb` badge. Category filtering, literal case-insensitive search on name and SKU (including Enter-key search and special characters), and sorting by name and price (ascending `[499, 899, 1199, 1899, 3299]`) were all verified on API and UI, and the in-memory fallback was verified to report `Source: in-memory` honestly when MongoDB was offline.
