# Experiment 9: Advanced Data Operations with MongoDB

## Aim

To perform advanced MongoDB operations on the UniKart product catalog using Express.js, Mongoose, and React: category aggregation, index-backed text search, filtering, sorting, pagination, bulk inserts, and bulk updates.

## Features

- **Aggregation pipeline:** `GET /api/analytics/categories` groups products with `$group`, `$project`, and `$sort` to report product count, average/min/max price, total stock, and inventory value per category.
- **Indexing & query plan:** text index on `name`, `category`, `sku`; compound index on `{ category: 1, price: 1 }`; descending price index. `GET /api/indexes` lists live indexes and `GET /api/explain` reports `IXSCAN` / `TEXT_MATCH` stages and execution statistics.
- **Filtering, keyword search, sorting, pagination:** `GET /api/products` supports `category`, `search` (MongoDB `$text`), `sort` (`name_asc`, `name_desc`, `price_asc`, `price_desc`, `rating_desc`), `page`, and `limit`, returning items plus pagination metadata.
- **Bulk insert:** `POST /api/products/bulk` uses `insertMany` with per-document validation and duplicate-SKU (409) handling.
- **Bulk update:** `PATCH /api/products/bulk-update` uses `bulkWrite` with `updateMany` (category price/stock adjustment) or `updateOne` batches by SKU.
- **Validation & error handling:** strict payload checks, Mongoose validation/cast error mapping, duplicate-key 409, 404 for unknown API routes, and JSON parse error handling.
- **Storage transparency:** `/api/health` reports `database: mongodb` with `engine: local-mongodb` or `embedded-mongodb` (a genuine `mongod` process started via `mongodb-memory-server` when no local MongoDB is running). If MongoDB cannot start, `database: in-memory`, `engine: in-memory-fallback` is reported and the UI displays a red "IN-MEMORY FALLBACK (NOT MongoDB)" badge; fallback data is never presented as MongoDB data.

## Requirements

- Node.js 20+ and npm
- MongoDB Community Server for `unikart_exp9` (optional: embedded real `mongod` starts automatically if unavailable)
- Express, Mongoose, CORS, dotenv, React, Vite

## Project structure

```text
EXP 9/
|-- client/
|   |-- src/ (App.jsx, main.jsx, styles.css)
|   |-- index.html, package.json, package-lock.json, vite.config.js
|-- server/
|   |-- .env.example, package.json, package-lock.json, server.js
|-- Output/ (genuine application screenshots)
|-- Readme.md
|-- Advanced Data Operations with MongoDB.docx
|-- Advanced Data Operations with MongoDB - Final.docx
`-- Advanced Data Operations with MongoDB - Final.pdf
```

## Setup and run

Ports: API `5003`, Vite `5176` (no conflict with EXP1-EXP8). Database: `unikart_exp9`.

1. Start the backend from `EXP 9/server`:

   ```powershell
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

2. Start the frontend from `EXP 9/client`:

   ```powershell
   npm install
   npm run dev
   ```

   Open `http://localhost:5176`. The Vite dev server proxies `/api` to `http://localhost:5003`.

3. Build check: `npm run build` inside `EXP 9/client`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | API status, storage mode, engine, database name |
| `GET` | `/api/products` | Filter, `$text` search, sort, paginate products |
| `GET` | `/api/analytics/categories` | Aggregation statistics by category |
| `GET` | `/api/indexes` | Active MongoDB indexes |
| `GET` | `/api/explain` | Query execution plan and index usage |
| `POST` | `/api/products/bulk` | Bulk insert via `insertMany` |
| `PATCH` | `/api/products/bulk-update` | Bulk update via `bulkWrite` (`adjust_price` or `update_by_sku`) |

Example requests:

```text
GET  /api/products?category=Electronics&sort=price_desc&page=1&limit=2
GET  /api/products?search=hoodie
POST /api/products/bulk          {"products":[{"sku":"UK9-201","name":"UniKart Study Planner","category":"Accessories","price":299,"stock":40,"rating":4.5}]}
PATCH /api/products/bulk-update {"action":"adjust_price","category":"Lifestyle","percent":10,"stockDelta":5}
```

## Output screenshots

- [advanced-mongodb-display.png](Output/advanced-mongodb-display.png) - category aggregation cards and paginated catalog from MongoDB.
- [bulk-operations-output.png](Output/bulk-operations-output.png) - success feedback after `insertMany` and `bulkWrite` with updated statistics.
- [mongodb-indexes-explain.png](Output/mongodb-indexes-explain.png) - live index list and `IXSCAN` / `TEXT_MATCH` execution plan.

## Practical record

- [Advanced Data Operations with MongoDB - Final.docx](<Advanced Data Operations with MongoDB - Final.docx>)
- [Advanced Data Operations with MongoDB - Final.pdf](<Advanced Data Operations with MongoDB - Final.pdf>)

## Result

Advanced MongoDB operations (aggregation, indexing, index-backed search, filtering, sorting, pagination, bulk insert, and bulk update) were implemented in the UniKart MERN application and verified against a real MongoDB instance (`unikart_exp9`).
