const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const productRoutes = require('./routes/productRoutes');

// Load environment variables from .env file
dotenv.config();

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, !origin || allowedOrigins.includes(origin));
    },
  })
);
app.use(express.json());

// Basic Welcome API
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to UniKart – Smart Campus & Community Ordering Platform API',
    endpoints: {
      welcome: 'GET /',
      products: 'GET /api/products',
    },
  });
});

// Product API routes
app.use('/api/products', productRoutes);

// 404 Handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// Global error-handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  const statusCode =
    err.name === 'ValidationError' || err.name === 'CastError'
      ? 400
      : err.status || err.statusCode || 500;
  const response = {
    success: false,
    message:
      err.name === 'ValidationError'
        ? 'Product validation failed'
        : err.message || 'Internal Server Error',
  };

  if (err.name === 'ValidationError') {
    response.errors = Object.values(err.errors).map((fieldError) => fieldError.message);
  }

  res.status(statusCode).json(response);
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB and then start the Express server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`UniKart Express server running at http://localhost:${PORT}`);
  });
});
