import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5003;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/unikart_exp9';
const DB_NAME = 'unikart_exp9';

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
  { sku: 'UK9-101', name: 'UniKart Wireless Earbuds', category: 'Electronics', price: 1899, stock: 24, rating: 4.6 },
  { sku: 'UK9-102', name: 'Mechanical Keyboard 75%', category: 'Electronics', price: 3299, stock: 9, rating: 4.9 },
  { sku: 'UK9-103', name: 'Portable Bluetooth Speaker', category: 'Electronics', price: 2199, stock: 14, rating: 4.4 },
  { sku: 'UK9-104', name: 'Smart Study Desk Lamp', category: 'Electronics', price: 1499, stock: 18, rating: 4.7 },
  { sku: 'UK9-105', name: 'Violet Campus Hoodie', category: 'Apparel', price: 1199, stock: 18, rating: 4.8 },
  { sku: 'UK9-106', name: 'Canvas Tote Bag', category: 'Apparel', price: 499, stock: 40, rating: 4.4 },
  { sku: 'UK9-107', name: 'Campus Cotton T-Shirt', category: 'Apparel', price: 649, stock: 35, rating: 4.3 },
  { sku: 'UK9-108', name: 'Ergonomic Laptop Stand', category: 'Accessories', price: 899, stock: 32, rating: 4.5 },
  { sku: 'UK9-109', name: 'Campus Everyday Backpack', category: 'Accessories', price: 1299, stock: 22, rating: 4.6 },
  { sku: 'UK9-110', name: 'Laptop Sleeve 15.6 inch', category: 'Accessories', price: 749, stock: 28, rating: 4.2 },
  { sku: 'UK9-111', name: 'Cold Brew Coffee', category: 'Campus Cafe', price: 90, stock: 60, rating: 4.7 },
  { sku: 'UK9-112', name: 'Masala Dosa Combo', category: 'Campus Cafe', price: 120, stock: 45, rating: 4.8 },
  { sku: 'UK9-113', name: 'Insulated Steel Bottle', category: 'Lifestyle', price: 599, stock: 30, rating: 4.5 },
  { sku: 'UK9-114', name: 'Minimalist Notebook Set', category: 'Lifestyle', price: 349, stock: 50, rating: 4.3 },
  { sku: 'UK9-115', name: 'Desk Organizer Tray', category: 'Lifestyle', price: 449, stock: 26, rating: 4.1 }
];

let storage = 'in-memory';
let mongoEngine = 'in-memory-fallback';
let memoryProducts = [];

const DECLARED_INDEXES = [
  { name: 'product_text_search', key: { name: 'text', category: 'text', sku: 'text' } },
  { name: 'category_price_idx', key: { category: 1, price: 1 } },
  { name: 'price_desc_idx', key: { price: -1 } }
];

function resetMemoryStore() {
  memoryProducts = seedProducts.map((item, index) => ({
    _id: `mem_${index + 1}`,
    ...item,
    orderingMode: 'Campus',
    createdAt: new Date().toISOString()
  }));
}

async function connectDatabase() {
  try {
    await mongoose.connect(MONGODB_URI, { dbName: DB_NAME, serverSelectionTimeoutMS: 1500 });
    storage = 'mongodb';
    mongoEngine = 'local-mongodb';
    console.log(`Connected to local MongoDB (${DB_NAME})`);
  } catch {
    // Prefer genuine MongoDB execution: start an ephemeral mongod instance when
    // no local MongoDB server is running. This is real MongoDB, not JS fallback.
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const embedded = await MongoMemoryServer.create({ instance: { dbName: DB_NAME } });
      await mongoose.connect(embedded.getUri(), { dbName: DB_NAME });
      storage = 'mongodb';
      mongoEngine = 'embedded-mongodb';
      console.log(`Connected to embedded MongoDB (${DB_NAME})`);
    } catch (err) {
      storage = 'in-memory';
      mongoEngine = 'in-memory-fallback';
      resetMemoryStore();
      console.log('MongoDB unavailable, using in-memory fallback for EXP9:', err.message);
      return;
    }
  }

  await Product.syncIndexes();
  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(seedProducts, { ordered: false });
  }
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

function sortMemory(items, sort) {
  const copy = [...items];
  if (sort === 'price_asc') return copy.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
  if (sort === 'price_desc') return copy.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
  if (sort === 'rating_desc') return copy.sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));
  if (sort === 'name_desc') return copy.sort((a, b) => b.name.localeCompare(a.name));
  return copy.sort((a, b) => a.name.localeCompare(b.name));
}

function filterMemory(category, search) {
  const q = search.trim().toLowerCase();
  return memoryProducts.filter((item) => {
    const matchesCategory = !category || category === 'All' || item.category === category;
    const matchesSearch = !q ||
      item.name.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });
}

function aggregateMemory() {
  const groups = new Map();
  for (const item of memoryProducts) {
    const entry = groups.get(item.category) || {
      category: item.category, count: 0, avgPrice: 0, minPrice: Infinity, maxPrice: 0, totalStock: 0, totalValue: 0
    };
    entry.count += 1;
    entry.minPrice = Math.min(entry.minPrice, item.price);
    entry.maxPrice = Math.max(entry.maxPrice, item.price);
    entry.totalStock += item.stock;
    entry.totalValue += item.price * item.stock;
    groups.set(item.category, entry);
  }
  return [...groups.values()]
    .map((e) => ({ ...e, avgPrice: Math.round((e.totalValue / e.count) * 100) / 100, _id: e.category }))
    .sort((a, b) => b.count - a.count || a._id.localeCompare(b._id));
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: storage,
    engine: mongoEngine,
    databaseName: DB_NAME,
    isActualMongoDB: storage === 'mongodb',
    indexCount: storage === 'mongodb' ? DECLARED_INDEXES.length : 0,
    timestamp: new Date().toISOString()
  });
});

// Advanced operation 1: filtering, text-index search, sorting, and pagination.
app.get('/api/products', async (req, res, next) => {
  try {
    const category = String(req.query.category || 'All').trim();
    const search = String(req.query.search || '').trim();
    const sort = SORTS[req.query.sort] ? String(req.query.sort) : 'name_asc';
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 6));

    let total, items;
    if (storage === 'mongodb') {
      const filter = buildFilter(category, search);
      total = await Product.countDocuments(filter);
      items = await Product.find(filter).sort(SORTS[sort]).skip((page - 1) * limit).limit(limit).lean();
    } else {
      const filtered = sortMemory(filterMemory(category, search), sort);
      total = filtered.length;
      items = filtered.slice((page - 1) * limit, page * limit);
    }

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

// Advanced operation 2: aggregation pipeline by category.
app.get('/api/analytics/categories', async (_req, res, next) => {
  try {
    if (storage === 'mongodb') {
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
      return res.json({ source: 'mongodb-aggregation', categories });
    }
    return res.json({ source: 'in-memory-fallback', categories: aggregateMemory() });
  } catch (error) {
    next(error);
  }
});

// Advanced operation 3: index listing and query-plan explanation.
app.get('/api/indexes', async (_req, res, next) => {
  try {
    if (storage === 'mongodb') {
      const indexes = await Product.collection.indexes();
      return res.json({ source: 'mongodb', databaseName: DB_NAME, indexes });
    }
    return res.json({ source: 'in-memory-fallback', databaseName: DB_NAME, indexes: DECLARED_INDEXES });
  } catch (error) {
    next(error);
  }
});

app.get('/api/explain', async (req, res, next) => {
  try {
    const category = String(req.query.category || 'All').trim();
    const search = String(req.query.search || 'earbuds').trim();
    if (storage !== 'mongodb') {
      return res.json({
        source: 'in-memory-fallback',
        message: 'Query planner unavailable in fallback mode; connect MongoDB to inspect index usage.'
      });
    }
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
    return res.json({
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

// Advanced operation 4: bulk insert with insertMany.
app.post('/api/products/bulk', async (req, res, next) => {
  try {
    const docs = req.body?.products;
    if (!Array.isArray(docs) || docs.length === 0 || docs.length > 100) {
      return res.status(400).json({ message: 'products must be an array of 1 to 100 items.' });
    }
    const validated = docs.map(validateProduct);
    const invalid = validated.find((v) => v.errors.length > 0);
    if (invalid) return res.status(400).json({ message: 'Validation failed', errors: invalid.errors });

    if (storage === 'mongodb') {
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
        if (error.code === 11000) {
          return res.status(409).json({ message: 'Bulk insert aborted: duplicate SKU.', error: error.message, storage });
        }
        throw error;
      }
    }

    const skus = new Set(memoryProducts.map((p) => p.sku));
    const inserted = [];
    for (const v of validated) {
      if (skus.has(v.value.sku)) {
        return res.status(409).json({ message: `Bulk insert aborted: duplicate SKU ${v.value.sku}.`, storage });
      }
      skus.add(v.value.sku);
      memoryProducts.push({ _id: `mem_${Date.now()}_${inserted.length}`, ...v.value });
      inserted.push(v.value.sku);
    }
    return res.status(201).json({
      message: `Inserted ${inserted.length} product(s) in in-memory fallback (NOT MongoDB).`,
      insertedCount: inserted.length,
      insertedSkus: inserted,
      operation: 'insertMany',
      storage
    });
  } catch (error) {
    next(error);
  }
});

// Advanced operation 5: bulk update with bulkWrite / updateMany.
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
      const update = [{ $set: setFields }];

      if (storage === 'mongodb') {
        const result = await Product.bulkWrite([
          {
            updateMany: {
              filter,
              update
            }
          }
        ]);
        return res.json({
          message: `Bulk price adjustment applied to ${category}.`,
          operation: 'bulkWrite(updateMany)',
          matchedCount: result.matchedCount,
          modifiedCount: result.modifiedCount,
          storage
        });
      }
      let modified = 0;
      for (const item of memoryProducts) {
        if (category !== 'All' && item.category !== category) continue;
        item.price = Math.round(item.price * (1 + factor / 100) * 100) / 100;
        if (delta !== undefined) item.stock = Math.max(0, item.stock + delta);
        modified += 1;
      }
      return res.json({
        message: `Bulk price adjustment applied in in-memory fallback (NOT MongoDB).`,
        operation: 'bulkWrite(updateMany)',
        matchedCount: modified,
        modifiedCount: modified,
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

      if (storage === 'mongodb') {
        const result = await Product.bulkWrite(operations, { ordered: false });
        return res.json({
          message: 'Bulk SKU updates applied.',
          operation: 'bulkWrite(updateOne[])',
          matchedCount: result.matchedCount,
          modifiedCount: result.modifiedCount,
          storage
        });
      }
      let matched = 0;
      for (const op of operations) {
        const item = memoryProducts.find((p) => p.sku === op.updateOne.filter.sku);
        if (item) {
          Object.assign(item, op.updateOne.update.$set);
          matched += 1;
        }
      }
      return res.json({
        message: 'Bulk SKU updates applied in in-memory fallback (NOT MongoDB).',
        operation: 'bulkWrite(updateOne[])',
        matchedCount: matched,
        modifiedCount: matched,
        storage
      });
    }

    return res.status(400).json({ message: 'action must be "adjust_price" or "update_by_sku" with updates array.' });
  } catch (error) {
    next(error);
  }
});

app.use('/api', (_req, res) => res.status(404).json({ message: 'API endpoint not found.' }));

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
  return res.status(500).json({ message: 'Internal server error.', error: error.message });
});

connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`UniKart EXP9 API running on http://localhost:${PORT} (${storage})`);
  });
});
