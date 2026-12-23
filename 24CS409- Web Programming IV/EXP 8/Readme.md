# Experiment 8: Integrating MongoDB with React for Data Display

## Aim

To integrate MongoDB with a React frontend via an Express.js and Mongoose REST API to fetch, filter, sort, and display UniKart catalog documents.

## Requirements

- Node.js 20+ and npm
- MongoDB Community Server (optional; automatic in-memory fallback if offline)
- Express, Mongoose, CORS, dotenv, React, Vite

## Setup and Run

1. Start the backend from `EXP 8/server`:

   ```powershell
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

2. Start the frontend from `EXP 8/client`:

   ```powershell
   npm install
   npm run dev
   ```

   Open `http://localhost:5175` in a browser.
