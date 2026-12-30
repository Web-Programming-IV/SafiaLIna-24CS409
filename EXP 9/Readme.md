# Experiment 9: Advanced Data Operations with MongoDB

## Aim

To perform advanced MongoDB operations on the UniKart product catalog using Express.js, Mongoose, and React: category aggregation, index-backed text search, filtering, sorting, pagination, bulk inserts, and bulk updates.

## Features

- **Aggregation pipeline:** `GET /api/analytics/categories` groups products with `$group`, `$project`, and `$sort` (using `$avg`, `$min`, `$max`, `$sum`, `$multiply`) to report product count, average/min/max price, total stock, and inventory value per category.
- **Indexing & query plan:** three declared indexes — text index `product_text_search` on `name`, `category`, `sku`; compound `category_price_idx` on `{ category: 1, price: 1 }`; and `price_desc_idx` on `{ price: -1 }` — alongside the default `_id_` index and unique `sku_1` index (5 live indexes total). `GET /api/indexes` lists live indexes and `GET /api/explain` runs `explain('executionStats')` and reports winning-plan stages (`IXSCAN` / `TEXT_MATCH`), `usedIndex`, and execution statistics.
- **Filtering, keyword search, sorting, pagination:** `GET /api/products` supports `category`, `search` (MongoDB `$text`), `sort` (`name_asc`, `name_desc`, `price_asc`, `price_desc`, `rating_desc`), `page`, and `limit`, returning items plus pagination metadata.
- **Bulk insert:** `POST /api/products/bulk` uses `insertMany` (`ordered: false`) with per-document validation (SKU format `^[A-Z0-9-]{3,24}$`, required name/category, finite price, non-negative stock) and duplicate-key handling (`409` on MongoDB error `11000`, `400` on invalid payloads).
- **Bulk update:** `PATCH /api/products/bulk-update` uses `bulkWrite` with `updateMany` (`action: "adjust_price"`: category percentage price adjustment and optional `stockDelta`) or `updateOne` batches (`action: "update_by_sku"`).
- **Validation & error handling:** strict payload checks, Mongoose validation/cast error mapping, duplicate-key `409`, `404` for unknown API routes, and JSON parse error handling.
- **Storage transparency & genuine MongoDB fallback chain:** `/api/health` reports `database` (`mongodb` or `in-memory`), `engine`, and `databaseName`. `connectDatabase()` tries in order:
  1. `MONGODB_URI` (default `mongodb://127.0.0.1:27017/unikart_exp9`, `serverSelectionTimeoutMS: 1500`) -> `engine: "local-mongodb"`.
  2. If unreachable, an ephemeral genuine `mongod` process via `mongodb-memory-server` -> `engine: "embedded-mongodb"` (real MongoDB engine, not JS mock).
  3. Only if both fail, an in-memory JS array store -> `database: "in-memory"`, `engine: "in-memory-fallback"` with a clearly labeled fallback badge in the UI.

## Requirements

- Node.js 20+ and npm (verified with Node.js v24.17.0 and npm 11.13.0)
- MongoDB Community Server 7.x for `unikart_exp9` (optional — embedded real `mongod` via `mongodb-memory-server` starts automatically if local MongoDB is unreachable)
- Express 4, Mongoose 8, CORS, dotenv, `mongodb-memory-server` 10 (backend); React 18, Vite 6 (frontend)

## Project structure

```text
EXP 9/
|-- client/
|   |-- src/ (App.jsx, main.jsx, styles.css)
|   `-- index.html, package.json, package-lock.json, vite.config.js
|-- server/
|   `-- .env.example, package.json, package-lock.json, server.js
|-- Output/ (genuine application screenshots — see list below)
|-- .gitignore (ignores node_modules, dist, .env, .env.*, *.log, ~$*.docx)
|-- Readme.md
|-- Advanced Data Operations with MongoDB.docx          (faculty template, unchanged)
|-- Advanced Data Operations with MongoDB - Final.docx
`-- Advanced Data Operations with MongoDB - Final.pdf
```

## Environment variables

Copy `server/.env.example` to `server/.env` to override defaults (never commit `.env`):

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5003` | Express API port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/unikart_exp9` | MongoDB connection URI (database `unikart_exp9`) |

## Setup and run

Ports: API `5003`, Vite `5176` (configured in `client/vite.config.js` with `/api` proxy to `http://localhost:5003`). Database: `unikart_exp9`.

1. Start the backend from `EXP 9/server`:

   ```powershell
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

   (`npm start` also runs `node server.js`.) On startup it calls `Product.syncIndexes()` and seeds 15 products when the collection is empty.

2. Start the frontend from `EXP 9/client` in a second terminal:

   ```powershell
   npm install
   npm run dev
   ```

   Open `http://localhost:5176`. Confirm the catalog badge reads `MongoDB: unikart_exp9 (local-mongodb)`.

3. Build check: `npm run build` inside `EXP 9/client` (writes production bundle to `client/dist`).

## API endpoints

| Method | Endpoint | Parameters / Body | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | — | API status, `database` (`mongodb` / `in-memory`), `engine` (`local-mongodb` / `embedded-mongodb` / `in-memory-fallback`), `databaseName` |
| `GET` | `/api/products` | `category`, `search` (`$text`), `sort`, `page`, `limit` | Filter, text search, sort, paginate products |
| `GET` | `/api/analytics/categories` | — | Aggregation statistics by category (`source: "mongodb-aggregation"`) |
| `GET` | `/api/indexes` | — | Active MongoDB indexes from the collection |
| `GET` | `/api/explain` | `category`, `search` | Query execution plan stages (`IXSCAN` / `TEXT_MATCH`), `usedIndex` and stats |
| `POST` | `/api/products/bulk` | `{ "products": [ { sku, name, category, price, stock, rating? } ] }` | Bulk insert via `insertMany` (`201` with `insertedCount`, `409` duplicate SKU, `400` invalid payload) |
| `PATCH` | `/api/products/bulk-update` | `{ "action": "adjust_price", "category": "...", "percent": 10, "stockDelta": 2 }` or `{ "action": "update_by_sku", "updates": [{ "sku": "...", "stock": 77 }] }` | Bulk update via `bulkWrite` (`updateMany` or `updateOne[]`) returning `matchedCount` and `modifiedCount` |

Example requests:

```text
GET  /api/products?category=Electronics&sort=price_desc&page=1&limit=2
GET  /api/products?search=hoodie
POST /api/products/bulk          {"products":[{"sku":"UK9-201","name":"UniKart Study Planner","category":"Accessories","price":299,"stock":40,"rating":4.5}]}
PATCH /api/products/bulk-update {"action":"adjust_price","category":"Lifestyle","percent":10,"stockDelta":5}
```

## Fixes and Configuration Changes During Verification

The core application logic was already sound and was preserved without redesign:

- `server/package.json` (and `server/package-lock.json` root metadata consistency) includes `"type": "module"` so Node executes the ES module `import` statements in `server.js` cleanly.
- `.gitignore` updated to ignore `.env.*` (while allowing `!.env.example`) and `~$*.docx` Office lock files in addition to `node_modules/`, `dist/`, `.env`, and `*.log`.

## Verification Results (This Run)

Executed against a genuine local **MongoDB 7.0.24** server on `127.0.0.1:27017` (database `unikart_exp9`):

- **Build & syntax checks:** `client` `npm run build` passed (production bundle in `client/dist`); `node --check server/server.js` passed; `npm ls --depth=0` clean in `client` and `server`.
- **API tests (all passed):**
  - `GET /api/health` returned `database: "mongodb"`, `engine: "local-mongodb"`, `databaseName: "unikart_exp9"` (`isActualMongoDB: true`).
  - `GET /api/products` with `category`, `sort`, `page`, `limit` returned the requested page slice with correct `total` / `totalPages` pagination metadata.
  - `$text` search (`?search=earbuds`) matched seeded products via `product_text_search`.
  - `GET /api/analytics/categories` returned `source: "mongodb-aggregation"` with per-category counts/averages/sums computed by MongoDB.
  - `GET /api/indexes` listed `product_text_search`, `category_price_idx`, `price_desc_idx` (plus `_id_` and `sku_1`).
  - `GET /api/explain` reported winning plan stages including `IXSCAN` with `usedIndex: true`.
  - `POST /api/products/bulk` inserted 2 products (`201`, `insertedCount: 2`); inserting a duplicate SKU returned HTTP `409`.
  - `PATCH /api/products/bulk-update` verified for **both** modes:
    - `adjust_price` on `Electronics` (`percent: 5`, `stockDelta: 1`) -> HTTP `200`, `bulkWrite(updateMany)`, `matchedCount: 4`, `modifiedCount: 4`.
    - `update_by_sku` (`stock: 77` on `UK9-107`) -> HTTP `200`, `bulkWrite(updateOne[])`, `matchedCount: 1`, `modifiedCount: 1`; a subsequent `GET /api/products` confirmed `stock === 77` persisted in MongoDB.
- **Browser verification & screenshots (headless Chrome on `http://localhost:5176` against Express `5003`):**
  - Category analytics cards and catalog rendered with badge `MongoDB: unikart_exp9 (local-mongodb)`.
  - Submitting bulk insert from the React textarea form (`UK9-201`, etc.) displayed banner `Bulk insert: Inserted 2 product(s) into unikart_exp9.` and updated the catalog/analytics.
  - Index panel listed `_id_, sku_1, product_text_search, category_price_idx, price_desc_idx` and execution stages `SORT -> TEXT_MATCH -> FETCH -> IXSCAN` with `Index Used: Yes` (`IXSCAN`).
  - Screenshots were validated programmatically via DOM assertions and clip bounding boxes (the assistant cannot visually view PNG files).

## Output Screenshots

Screenshots embedded in the practical record (fresh genuine captures from this verification run):

1. [exp9-aggregation-catalog-mongodb.png](Output/exp9-aggregation-catalog-mongodb.png) — Category aggregation cards and product catalog with `MongoDB: unikart_exp9 (local-mongodb)` badge (1204×841 px).
2. [exp9-bulk-insert-banner.png](Output/exp9-bulk-insert-banner.png) — Bulk insert confirmation banner `Bulk insert: Inserted 2 product(s) into unikart_exp9.` with updated statistics (1204×309 px).
3. [exp9-bulk-operations-forms.png](Output/exp9-bulk-operations-forms.png) — Bulk Operations Demo section showing `insertMany` JSON input and `bulkWrite` controls (1204×391 px).
4. [exp9-indexes-explain-plan.png](Output/exp9-indexes-explain-plan.png) — Live MongoDB indexes and `explain` execution plan with `IXSCAN` / `Index Used: Yes` (1204×792 px).

Earlier screenshots preserved unchanged in `Output/` (not embedded in the record): `advanced-mongodb-display.png`, `bulk-operations-output.png`, `mongodb-indexes-explain.png`, `exp9-bulk-operations-ui.png`, `exp9-bulk-update-result.png`, `exp9-indexes-explain-ui.png`, and `exp9-mongodb-local-overview.png`.

## Practical Record

- Faculty template (preserved unchanged, 18,628 bytes): `Advanced Data Operations with MongoDB.docx`
- Final record: [Advanced Data Operations with MongoDB - Final.docx](<Advanced Data Operations with MongoDB - Final.docx>)
- Final PDF: [Advanced Data Operations with MongoDB - Final.pdf](<Advanced Data Operations with MongoDB - Final.pdf>)

Both `- Final` files were generated together (DOCX via `python-docx`, PDF via Microsoft Word `ExportAsFixedFormat`, verified with `pymupdf`):

- **Format:** A4, 0.75 in margins, Cambria 12 pt everywhere (all PDF text spans size 12.0), no `Date of Submission`, `Experiment No. 9` in the first-page header only.
- **Sections (23 pages total):** Title, `Project Title`, `Aim`, `Algorithm`, `Software Required` on pages 1–2; `Program` heading on page 2; verbatim code spanning pages 2–20; `Output` on pages 21–22; `Rubrics` + `Result` on page 23.
- **Program section:** Complete verbatim source (verified 1:1 line-for-line with indentation preserved, zero duplicate or placeholder code) of `server/server.js` (~490 lines), `server/package.json`, `client/src/App.jsx` (~283 lines), `client/src/main.jsx`, `client/vite.config.js`, and `client/package.json` — occupying roughly 19 pages, well above the 2–3 page minimum.
- **Output:** Four fresh figures above, each with its centered `Figure N:` caption verified directly below the image on the same page.
- **Rubrics & Result:** Page 23 has the `Rubrics` heading and table (`S.No | Rubrics | Marks`, blank Marks cells for faculty) immediately followed by `Result` on the same page.

## Result

Advanced MongoDB operations (aggregation pipelines, text and compound indexing, `$text` search, filtering, sorting, pagination, `insertMany` bulk insert, and `bulkWrite` bulk update) were implemented in the UniKart MERN application and verified end-to-end against a real local MongoDB 7.0.24 instance (`unikart_exp9`, `engine: local-mongodb`). Query planner inspection confirmed `IXSCAN` index usage, duplicate-SKU bulk inserts were rejected with HTTP 409, both bulk-update modes persisted changes in MongoDB, and the React dashboard displayed live results accurately.
