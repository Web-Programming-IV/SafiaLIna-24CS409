# Experiment 2: Development of RESTful APIs using Express.js and MongoDB

## Overview

This experiment uses the UniKart Express.js backend and Mongoose to expose REST
endpoints for creating, reading, updating, and deleting product documents in
MongoDB. It is a standalone backend exercise; no React frontend files are
included in this folder.

## Practical Record

The final practical record follows the existing EXP 1 Word format and includes
the complete source for each API file:
[Building REST APIs with Express.js , MongoDB - Final.docx](<Building REST APIs with Express.js , MongoDB - Final.docx>).

## Requirements

- Node.js 18.11 or later and npm
- MongoDB Community Server running locally, or another MongoDB deployment
- A REST client such as Postman or `curl`

## Project structure

```text
EXP 2/
|-- config/
|   `-- db.js
|-- models/
|   `-- Product.js
|-- routes/
|   `-- productRoutes.js
|-- .env.example
|-- package.json
|-- package-lock.json
`-- server.js
```

## Setup and run

1. Open a terminal in the EXP 2 folder and install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set `MONGO_URI` to the MongoDB connection
   string for your own local or hosted database. Do not commit `.env`.
3. Ensure MongoDB is running, then start the API:

   ```bash
   npm start
   ```

   The development command is `npm run dev`. By default the API listens on
   `http://localhost:5000`.

The server connects to MongoDB before it starts listening. The database and
`products` collection are created by MongoDB when the first product is saved.
This folder does not include or require a seed script.

## Configuration

`.env.example` contains safe local placeholders for:

- `PORT` - Express port (defaults to `5000`).
- `MONGO_URI` - MongoDB URI; replace the example database name as needed.
- `CLIENT_ORIGIN` - comma-separated browser origins permitted by CORS.

## Product fields

| Field | Type | Requirement and validation |
|---|---|---|
| `name` | String | Required, trimmed, maximum 120 characters |
| `description` | String | Optional, maximum 1000 characters |
| `category` | String | Required, trimmed, maximum 80 characters |
| `price` | Number | Required and must be zero or greater |
| `imageUrl` | String | Optional; when supplied, must use HTTP or HTTPS |
| `orderingMode` | String | `Normal` or `Campus`; defaults to `Normal` |
| `availability` | Boolean | Defaults to `true` |

Mongoose also adds `_id`, `createdAt`, and `updatedAt`.

## REST API endpoints

Base URL: `http://localhost:5000`

All request bodies must be JSON with the `Content-Type: application/json`
header.

### GET `/api/products`

Returns all products, ordered by creation time.

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "665f1a2b3c4d5e6f7890abcd",
      "name": "Cold Brew Coffee",
      "description": "Chilled coffee",
      "category": "Campus Cafe",
      "price": 90,
      "imageUrl": "https://example.com/cold-brew.jpg",
      "orderingMode": "Campus",
      "availability": true
    }
  ]
}
```

### GET `/api/products/:id`

Returns one product. A malformed ID returns HTTP 400; an ID with no matching
product returns HTTP 404.

### POST `/api/products`

Creates a product and returns HTTP 201. `name`, `category`, and `price` are
required.

```json
{
  "name": "Masala Dosa",
  "description": "Crispy dosa served with chutney.",
  "price": 120,
  "category": "Campus Cafe",
  "imageUrl": "https://example.com/masala-dosa.jpg",
  "orderingMode": "Campus",
  "availability": true
}
```

### PUT `/api/products/:id`

Updates an existing product and returns HTTP 200. This implementation accepts
one or more supported fields in the request body and updates only those fields.
For example:

```json
{
  "price": 130,
  "availability": false
}
```

### DELETE `/api/products/:id`

Deletes an existing product and returns HTTP 200 with a success message.

## Validation and error responses

- HTTP 400: invalid JSON body shape, unsupported fields, incorrect field types,
  Mongoose validation errors, or an invalid product ID.
- HTTP 404: product or route not found.
- HTTP 500: unexpected server or database error.

Responses use a JSON object with `success: false` and a descriptive `message`.
Mongoose validation responses also include an `errors` array.

## Notes

- This project demonstrates CRUD API development and does not include
  authentication, authorization, or payment processing.
- CORS allows the Vite origins configured in `CLIENT_ORIGIN`; CORS is not an
  authentication mechanism.
- Do not run any database seed operation unless you have separately reviewed
  and authorized it.