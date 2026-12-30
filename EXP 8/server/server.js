import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5002;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/unikart_exp8';

app.use(cors());
app.use(express.json());

const catalogSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 4.5 }
  },
  { timestamps: true }
);

const CatalogItem = mongoose.models.CatalogItem || mongoose.model('CatalogItem', catalogSchema);

const seedItems = [
  { sku: 'UK-101', name: 'UniKart Wireless Earbuds', category: 'Electronics', price: 1899, stock: 24, rating: 4.6 },
  { sku: 'UK-102', name: 'Violet Campus Hoodie', category: 'Apparel', price: 1199, stock: 18, rating: 4.8 },
  { sku: 'UK-103', name: 'Ergonomic Laptop Stand', category: 'Accessories', price: 899, stock: 32, rating: 4.5 },
  { sku: 'UK-104', name: 'Mechanical Keyboard 75%', category: 'Electronics', price: 3299, stock: 9, rating: 4.9 },
  { sku: 'UK-105', name: 'Canvas Tote Bag', category: 'Apparel', price: 499, stock: 40, rating: 4.4 }
];

let useMemory = true;
let memoryItems = structuredClone(seedItems);

async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 2000 });
    useMemory = false;
    const count = await CatalogItem.countDocuments();
    if (count === 0) {
      await CatalogItem.insertMany(seedItems);
    }
    console.log('Connected to MongoDB (unikart_exp8)');
  } catch {
    useMemory = true;
    console.log('MongoDB unavailable, using in-memory fallback for EXP8');
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: useMemory ? 'in-memory' : 'mongodb' });
});

app.get('/api/catalog', async (req, res) => {
  try {
    const { category = 'All', search = '', sort = 'name' } = req.query;
    const q = String(search).trim().toLowerCase();

    if (useMemory) {
      let result = memoryItems.filter((item) => {
        const matchCat = category === 'All' || item.category === category;
        const matchSearch = !q || item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q);
        return matchCat && matchSearch;
      });
      if (sort === 'price_asc') result.sort((a, b) => a.price - b.price);
      else if (sort === 'price_desc') result.sort((a, b) => b.price - a.price);
      else result.sort((a, b) => a.name.localeCompare(b.name));
      return res.json(result);
    }

    const filter = {};
    if (category !== 'All') filter.category = category;
    if (q) {
      const rx = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: rx, $options: 'i' } },
        { sku: { $regex: rx, $options: 'i' } }
      ];
    }

    const sortObj = sort === 'price_asc' ? { price: 1 } : sort === 'price_desc' ? { price: -1 } : { name: 1 };
    const items = await CatalogItem.find(filter).sort(sortObj);
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch catalog', error: err.message });
  }
});

app.use('/api', (_req, res) => res.status(404).json({ message: 'API endpoint not found.' }));

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }
  return res.status(500).json({ message: 'Internal server error.' });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`UniKart EXP8 API running on http://localhost:${PORT}`);
  });
});
