require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to a secret containing at least 32 characters.');
}

const app = express();
const allowedOrigins = new Set(
  (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }
    return callback(new Error('This origin is not allowed by the API CORS configuration.'));
  },
}));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Authentication API is ready.' });
});
app.use('/api/auth', authRoutes);
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'API route not found.' });
});
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Request body must contain valid JSON.' });
  }
  console.error('Authentication API error:', error.message);
  return res.status(500).json({ success: false, message: 'An unexpected server error occurred.' });
});

async function startServer() {
  await connectDB();
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => {
    console.log(`UniKart authentication API listening on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start authentication API:', error.message);
  process.exitCode = 1;
});
