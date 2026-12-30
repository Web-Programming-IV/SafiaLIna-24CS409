import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env from server/ and/or project root (never overrides real environment variables).
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5004;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/unikart_exp10';
const DB_NAME = process.env.DB_NAME || 'unikart_exp10';
const clientDist = path.resolve(__dirname, '../client/dist');
const clientIndexHtml = path.join(clientDist, 'index.html');

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const productSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 4.5 },
    orderingMode: { type: String, enum: ['Normal', 'Campus'], default: 'Campus' }
  },
  { timestamps: true }
);

// Indexes for efficient text search, category analytics, and price sorting.
productSchema.index({ name: 'text', category: 'text', sku: 'text' }, { name: 'product_text_search' });
productSchema.index({ category: 1, price: 1 }, { name: 'category_price_idx' });
productSchema.index({ price: -1 }, { name: 'price_desc_idx' });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

const seedProducts = [
  { sku: 'UK10-101', name: 'UniKart Wireless Earbuds', category: 'Electronics', price: 1899, stock: 24, rating: 4.6 },
  { sku: 'UK10-102', name: 'Mechanical Keyboard 75%', category: 'Electronics', price: 3299, stock: 9, rating: 4.9 },
  { sku: 'UK10-103', name: 'Portable Bluetooth Speaker', category: 'Electronics', price: 2199, stock: 14, rating: 4.4 },
  { sku: 'UK10-104', name: 'Smart Study Desk Lamp', category: 'Electronics', price: 1499, stock: 18, rating: 4.7 },
  { sku: 'UK10-105', name: 'Violet Campus Hoodie', category: 'Apparel', price: 1199, stock: 18, rating: 4.8 },
  { sku: 'UK10-106', name: 'Canvas Tote Bag', category: 'Apparel', price: 499, stock: 40, rating: 4.4 },
  { sku: 'UK10-107', name: 'Campus Cotton T-Shirt', category: 'Apparel', price: 649, stock: 35, rating: 4.3 },
  { sku: 'UK10-108', name: 'Ergonomic Laptop Stand', category: 'Accessories', price: 899, stock: 32, rating: 4.5 },
  { sku: 'UK10-109', name: 'Campus Everyday Backpack', category: 'Accessories', price: 1299, stock: 22, rating: 4.6 },
  { sku: 'UK10-110', name: 'Laptop Sleeve 15.6 inch', category: 'Accessories', price: 749, stock: 28, rating: 4.2 },
  { sku: 'UK10-111', name: 'Cold Brew Coffee', category: 'Campus Cafe', price: 90, stock: 60, rating: 4.7 },
  { sku: 'UK10-112', name: 'Masala Dosa Combo', category: 'Campus Cafe', price: 120, stock: 45, rating: 4.8 },
  { sku: 'UK10-113', name: 'Insulated Steel Bottle', category: 'Lifestyle', price: 599, stock: 30, rating: 4.5 },
  { sku: 'UK10-114', name: 'Minimalist Notebook Set', category: 'Lifestyle', price: 349, stock: 50, rating: 4.3 },
  { sku: 'UK10-115', name: 'Desk Organizer Tray', category: 'Lifestyle', price: 449, stock: 26, rating: 4.1 }
];

const DECLARED_INDEXES = [
  { name: 'product_text_search', key: { name: 'text', category: 'text', sku: 'text' } },
  { name: 'category_price_idx', key: { category: 1, price: 1 } },
  { name: 'price_desc_idx', key: { price: -1 } }
];

let storage = 'connecting';
let mongoEngine = 'unknown';

function detectEngine(uri) {
  if (/mongodb\.net|mongodb\+srv/i.test(uri)) return 'mongodb-atlas';
  return 'local-mongodb';
}

async function connectDatabase() {
  storage = 'connecting';
  await mongoose.connect(MONGODB_URI, {
    dbName: DB_NAME,
    serverSelectionTimeoutMS: Number(process.env.MONGO_TIMEOUT_MS) || 10000
  });
  storage = 'mongodb';
  mongoEngine = detectEngine(MONGODB_URI);

  await Product.syncIndexes();
  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(seedProducts, { ordered: false });
  }
  console.log(`Connected to MongoDB (${mongoEngine}, database=${mongoose.connection.name})`);
}

mongoose.connection.on('disconnected', () => {
  if (storage === 'mongodb') {
    storage = 'disconnected';
    console.error('MongoDB connection lost; data endpoints will return 503 until reconnected.');
  }
});

mongoose.connection.on('reconnected', () => {
  storage = 'mongodb';
  console.log('MongoDB connection re-established.');
});

function requireDatabase(req, res, next) {
  if (storage !== 'mongodb') {
    return res.status(503).json({
      message: 'MongoDB is not connected. Check MONGODB_URI and Atlas Network Access settings.',
      database: DB_NAME,
      storage
    });
  }
  return next();
}

function validateProduct(input) {
  const errors = [];
  const sku = typeof input.sku === 'string' ? input.sku.trim().toUpperCase() : '';
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const category = typeof input.category === 'string' ? input.category.trim() : '';
  const price = Number(input.price);
  const stock = Number(input.stock ?? 0);
  const rating = Number(input.rating ?? 4.5);

  if (!/^[A-Z0-9-]{3,24}$/.test(sku)) errors.push('sku must be 3-24 uppercase letters, digits or hyphens');
  if (!name || name.length > 120) errors.push('name is required (max 120 characters)');
  if (!category || category.length > 80) errors.push('category is required (max 80 characters)');
  if (!Number.isFinite(price) || price < 0) errors.push('price must be a non-negative number');
  if (!Number.isInteger(stock) || stock < 0) errors.push('stock must be a non-negative integer');
  if (!Number.isFinite(rating) || rating < 0 || rating > 5) errors.push('rating must be between 0 and 5');

  return {
    errors,
    value: { sku, name, category, price, stock, rating, orderingMode: input.orderingMode === 'Normal' ? 'Normal' : 'Campus' }
  };
}

function buildFilter(category, search) {
  const filter = {};
  if (category && category !== 'All') filter.category = category;
  if (search) filter.$text = { $search: search };
  return filter;
}

const SORTS = {
  name_asc: { name: 1 },
  name_desc: { name: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating_desc: { rating: -1, name: 1 }
};

app.get('/api/health', (_req, res) => {
  const isMongo = storage === 'mongodb';
  res.status(isMongo ? 200 : 503).json({
    status: isMongo ? 'ok' : 'degraded',
    database: storage,
    engine: mongoEngine,
    databaseName: mongoose.connection.name || DB_NAME,
    isActualMongoDB: isMongo,
    indexCount: isMongo ? DECLARED_INDEXES.length : 0,
    environment: process.env.NODE_ENV || 'development',
    service: process.env.RENDER_SERVICE_NAME || 'local',
    commit: process.env.RENDER_GIT_COMMIT ? process.env.RENDER_GIT_COMMIT.slice(0, 7) : null,
    timestamp: new Date().toISOString()
  });
});

app.use(['/api/products', '/api/analytics', '/api/indexes', '/api/explain'], requireDatabase);

// Filtering, text-index search, sorting, and pagination.
app.get('/api/products', async (req, res, next) => {
  try {
    const category = String(req.query.category || 'All').trim();
    const search = String(req.query.search || '').trim();
    const sort = SORTS[req.query.sort] ? String(req.query.sort) : 'name_asc';
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 6));

    const filter = buildFilter(category, search);
    const total = await Product.countDocuments(filter);
    const items = await Product.find(filter).sort(SORTS[sort]).skip((page - 1) * limit).limit(limit).lean();
    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.json({
      items,
      pagination: {
        page: Math.min(page, totalPages),
        limit,
        total,
        totalPages,
        hasPrev: page > 1,
        hasNext: page < totalPages
      },
      query: { category, search, sort },
      storage
    });
  } catch (error) {
    next(error);
  }
});

// Aggregation pipeline by category ($group + $sort + $project).
app.get('/api/analytics/categories', async (_req, res, next) => {
  try {
    const categories = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          totalStock: { $sum: '$stock' },
          totalValue: { $sum: { $multiply: ['$price', '$stock'] } }
        }
      },
      { $sort: { count: -1, _id: 1 } },
      {
        $project: {
          _id: 1,
          count: 1,
          avgPrice: { $round: ['$avgPrice', 2] },
          minPrice: 1,
          maxPrice: 1,
          totalStock: 1,
          totalValue: 1
        }
      }
    ]);
    res.json({ source: 'mongodb-aggregation', categories });
  } catch (error) {
    next(error);
  }
});

// Index listing and query-plan explanation (executionStats).
app.get('/api/indexes', async (_req, res, next) => {
  try {
    const indexes = await Product.collection.indexes();
    res.json({ source: 'mongodb', databaseName: DB_NAME, indexes });
  } catch (error) {
    next(error);
  }
});

app.get('/api/explain', async (req, res, next) => {
  try {
    const category = String(req.query.category || 'All').trim();
    const search = String(req.query.search || 'earbuds').trim();
    const filter = buildFilter(category, search);
    const plan = await Product.find(filter).sort({ price: 1 }).explain('executionStats');
    const stages = [];
    const walk = (node) => {
      if (!node) return;
      if (node.stage) stages.push(node.stage);
      (node.inputStage ? [node.inputStage] : node.shards || []).forEach(walk);
      (node.innerStage ? [node.innerStage] : []).forEach(walk);
    };
    walk(plan.queryPlanner?.winningPlan);
    res.json({
      source: 'mongodb',
      filter,
      stages,
      usedIndex: stages.some((s) => s.includes('IXSCAN')),
      executionStats: {
        nReturned: plan.executionStats?.nReturned,
        totalKeysExamined: plan.executionStats?.totalKeysExamined,
        totalDocsExamined: plan.executionStats?.totalDocsExamined,
        executionTimeMillis: plan.executionStats?.executionTimeMillis
      }
    });
  } catch (error) {
    next(error);
  }
});

// Bulk insert with insertMany.
app.post('/api/products/bulk', async (req, res, next) => {
  try {
    const docs = req.body?.products;
    if (!Array.isArray(docs) || docs.length === 0 || docs.length > 100) {
      return res.status(400).json({ message: 'products must be an array of 1 to 100 items.' });
    }
    const validated = docs.map(validateProduct);
    const invalid = validated.find((v) => v.errors.length > 0);
    if (invalid) return res.status(400).json({ message: 'Validation failed', errors: invalid.errors });

    try {
      const inserted = await Product.insertMany(validated.map((v) => v.value), { ordered: false });
      return res.status(201).json({
        message: `Inserted ${inserted.length} product(s) into ${DB_NAME}.`,
        insertedCount: inserted.length,
        insertedSkus: inserted.map((p) => p.sku),
        operation: 'insertMany',
        storage
      });
    } catch (error) {
      if (error.code === 11000 || error.writeErrors?.some((w) => w.code === 11000)) {
        return res.status(409).json({ message: 'Bulk insert aborted: duplicate SKU.' });
      }
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

// Bulk update with bulkWrite (updateMany by category or updateOne by SKU).
app.patch('/api/products/bulk-update', async (req, res, next) => {
  try {
    const { action, category = 'All', percent, stockDelta, updates } = req.body || {};
    if (action === 'adjust_price') {
      const factor = Number(percent);
      if (!Number.isFinite(factor) || factor < -90 || factor > 100) {
        return res.status(400).json({ message: 'percent must be between -90 and 100.' });
      }
      const delta = stockDelta === undefined ? undefined : Number(stockDelta);
      if (delta !== undefined && (!Number.isInteger(delta) || delta < -1000)) {
        return res.status(400).json({ message: 'stockDelta must be an integer >= -1000.' });
      }
      const filter = category === 'All' ? {} : { category };
      const setFields = { price: { $round: [{ $multiply: ['$price', 1 + factor / 100] }, 2] } };
      if (delta !== undefined) setFields.stock = { $max: [0, { $add: ['$stock', delta] }] };
      const result = await Product.bulkWrite([{ updateMany: { filter, update: [{ $set: setFields }] } }]);
      return res.json({
        message: `Bulk price adjustment applied to ${category}.`,
        operation: 'bulkWrite(updateMany)',
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
        storage
      });
    }

    if (action === 'update_by_sku' && Array.isArray(updates) && updates.length > 0) {
      const operations = updates.map((u) => {
        const set = {};
        if (u.price !== undefined) {
          const price = Number(u.price);
          if (!Number.isFinite(price) || price < 0) throw Object.assign(new Error('Invalid price'), { status: 400 });
          set.price = price;
        }
        if (u.stock !== undefined) {
          const stock = Number(u.stock);
          if (!Number.isInteger(stock) || stock < 0) throw Object.assign(new Error('Invalid stock'), { status: 400 });
          set.stock = stock;
        }
        if (Object.keys(set).length === 0) throw Object.assign(new Error('Each update needs price or stock'), { status: 400 });
        return { updateOne: { filter: { sku: String(u.sku || '').trim().toUpperCase() }, update: { $set: set } } };
      });
      const result = await Product.bulkWrite(operations, { ordered: false });
      return res.json({
        message: 'Bulk SKU updates applied.',
        operation: 'bulkWrite(updateOne[])',
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
        storage
      });
    }

    return res.status(400).json({ message: 'action must be "adjust_price" or "update_by_sku" with updates array.' });
  } catch (error) {
    next(error);
  }
});

// JSON 404 for unknown API routes.
app.use('/api', (_req, res) => res.status(404).json({ message: 'API endpoint not found.' }));

// Error-handling middleware for API and body-parsing errors.
app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError' || error.status === 400) {
    return res.status(400).json({ message: error.message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: 'Duplicate SKU; product already exists.', keyValue: error.keyValue });
  }
  console.error(error);
  return res.status(500).json({ message: 'Internal server error.' });
});

// Serve the React production build (single-service deployment: UI + /api on one origin).
app.use(
  express.static(clientDist, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (/assets[\\/]/.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    }
  })
);

app.get('*', (req, res) => {
  if (fs.existsSync(clientIndexHtml)) {
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(clientIndexHtml);
  }
  return res.status(503).json({
    message: 'Frontend build not found. Run "npm run build" inside EXP 10 before starting the server.',
    expectedBuildPath: clientDist
  });
});

async function bootstrap() {
  try {
    await connectDatabase();
  } catch (error) {
    storage = 'disconnected';
    mongoEngine = 'unavailable';
    console.error(`Failed to connect to MongoDB database "${DB_NAME}": ${error.message}`);
    console.error('Verify MONGODB_URI and allow Render outbound IPs (or 0.0.0.0/0) in Atlas Network Access.');
    if (process.env.ALLOW_SERVER_WITHOUT_DB !== 'true') {
      process.exit(1);
    }
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`UniKart EXP10 server listening on port ${PORT} (${storage}, serving ${clientDist})`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received; shutting down gracefully...`);
    server.close(async () => {
      await mongoose.connection.close().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 8000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap();
