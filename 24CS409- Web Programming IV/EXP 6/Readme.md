# Experiment 6: Connecting Frontend with Backend (Full-Stack Application)

## Aim

To connect a React frontend with an Express.js and MongoDB backend using RESTful APIs, enabling product listing, category filtering, search, product creation, and order placement in the UniKart application.

## Features

- Express.js REST API with `/api/health`, `/api/products`, and `/api/orders` endpoints.
- Mongoose schemas for `Product` and `Order` with automatic in-memory fallback when MongoDB is offline.
- React + Vite frontend with `/api` proxy configuration.
- Category filtering, keyword search, shopping cart management, and order checkout.
- Live API connection status indicator and form validation.

## Requirements

- Node.js 20+ and npm
- MongoDB Community Server (optional; falls back to in-memory store if unavailable)
- React, Vite, Express, Mongoose, CORS, dotenv

## Setup and Run

1. Start the backend server from `EXP 6/server`:

   ```powershell
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

   The API runs on `http://localhost:5000`.

2. Start the frontend from `EXP 6/client`:

   ```powershell
   npm install
   npm run dev
   ```

   Open `http://localhost:5173` in a browser.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Check API and storage status |
| `GET` | `/api/products` | Fetch products with optional `category` and `search` query params |
| `POST` | `/api/products` | Add a new product to the catalog |
| `GET` | `/api/orders` | Fetch placed orders |
| `POST` | `/api/orders` | Place a new order from cart items |
