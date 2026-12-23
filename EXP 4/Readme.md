# Experiment 4: User Authentication with JWT

## Aim

To implement user registration, password hashing, login, signed JSON Web
Tokens, and a protected profile endpoint with an Express, MongoDB, and React
application.

## Features

- Register an account with name, email, password, and confirmation validation.
- Hash passwords with bcrypt before storing them in MongoDB.
- Sign in with normalized email and password; return a one-hour JWT.
- Verify bearer tokens at the protected `GET /api/auth/me` endpoint.
- Keep the token in browser session storage, restore valid sessions, and sign
  out by removing the token.
- Show field-level validation, API errors, and a responsive authenticated
  profile view.

## Requirements

- Node.js 20.19 or later and npm
- MongoDB Community Server or a MongoDB-compatible deployment
- React, Vite, Express, Mongoose, bcryptjs, and jsonwebtoken
- A modern web browser

## Setup and run

1. In `server/`, install dependencies and create a local environment file:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

2. Edit `server/.env` with a MongoDB URI and a private `JWT_SECRET` containing
   at least 32 characters. Do not commit `.env`.
3. Start MongoDB, then run the API from `server/`:

   ```powershell
   npm run dev
   ```

   The API listens on `http://localhost:5000`.
4. In a second terminal, install and start the React app from `client/`:

   ```powershell
   npm install
   npm run dev
   ```

   Open the Vite URL (normally `http://localhost:5173`). The Vite development
   server proxies `/api` requests to the Express API.
5. To verify the frontend production bundle, run `npm run build` in `client/`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Validate input, hash the password, create an account, and return a JWT |
| `POST` | `/api/auth/login` | Verify credentials and return a JWT |
| `GET` | `/api/auth/me` | Return the current profile when a valid bearer token is supplied |
| `GET` | `/api/health` | Check API availability |

Protected requests use `Authorization: Bearer <token>`. Invalid or expired
tokens receive HTTP 401. Registration rejects duplicate email addresses with
HTTP 409.

## Configuration and security notes

`server/.env.example` documents `PORT`, `MONGO_URI`, `JWT_SECRET`, and
`CLIENT_ORIGIN`. The API refuses to start without a sufficiently long
`JWT_SECRET`. Password hashes are excluded from normal user queries and API
responses. This is a lab demonstration; use HTTPS, a managed secret store, and
production-grade abuse controls before deploying an authentication service.

## Output screenshots

![Registration form](Output/register-output.png)

![Verified account profile](Output/authenticated-output.png)

## Practical record

The final record follows the existing EXP 1 Word format and includes the
complete client and server source:
[User Authentication with JWT - Final.docx](<User Authentication with JWT - Final.docx>).

## Result

JWT registration, login, password hashing, bearer-token verification, invalid
credential handling, and session sign-out were implemented and tested against
an isolated MongoDB instance.