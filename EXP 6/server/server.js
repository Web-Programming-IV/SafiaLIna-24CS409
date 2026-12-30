import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/unikart_exp6';

app.use(cors());
app.use(express.json());

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 10 },
    description: { type: String, default: '' }
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true },
    items: [
      {
        productId: String,
        name: String,
        price: Number,
        quantity: Number
      }
    ],
    totalAmount: { type: Number, required: true, min: 0 },
    status: { type: String, default: 'Confirmed' }
  },
  { timestamps: true }
);

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

const seedProducts = [
  {
    _id: 'p1',
    name: 'UniKart Wireless Headphones',
    category: 'Electronics',
    price: 2499,
    stock: 15,
    description: 'Active noise-cancelling over-ear Bluetooth headphones.'
  },
  {
    _id: 'p2',
    name: 'Campus Everyday Backpack',
    category: 'Accessories',
    price: 1299,
    stock: 22,
    description: 'Water-resistant 15.6-inch laptop backpack with USB port.'
  },
  {
    _id: 'p3',
    name: 'Mechanical Study Keyboard',
    category: 'Electronics',
    price: 3199,
    stock: 8,
    description: 'Compact 75% tactile mechanical keyboard with white backlight.'
  },
  {
    _id: 'p4',
    name: 'Insulated Steel Bottle',
    category: 'Lifestyle',
    price: 599,
    stock: 30,
    description: 'Double-wall vacuum insulated 750ml bottle.'
  }
];

let useMemoryStore = true;
let memoryProducts = structuredClone(seedProducts);
let memoryOrders = [];

async function connectDatabase() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 2000 });
    useMemoryStore = false;
    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany(seedProducts.map(({ _id, ...rest }) => rest));
    }
    console.log('Connected to MongoDB');
  } catch {
    useMemoryStore = true;
    console.log('MongoDB unavailable, using in-memory store for EXP6');
  }
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    storage: useMemoryStore ? 'in-memory' : 'mongodb',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/products', async (req, res) => {
  try {
    const { category = '', search = '' } = req.query;
    const q = String(search).trim().toLowerCase();
    const cat = String(category).trim();

    if (useMemoryStore) {
      const filtered = memoryProducts.filter((p) => {
        const matchesCat = !cat || cat === 'All' || p.category === cat;
        const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
        return matchesCat && matchesSearch;
      });
      return res.json(filtered);
    }

    const filter = {};
    if (cat && cat !== 'All') filter.category = cat;
    if (q) {
      const rx = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: rx, $options: 'i' } },
        { description: { $regex: rx, $options: 'i' } }
      ];
    }
    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.json(products);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load products', error: error.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { name, category, price, stock = 10, description = '' } = req.body;
    const numericPrice = Number(price);
    const numericStock = Number(stock);
    if (!String(name || '').trim() || !String(category || '').trim() || !Number.isFinite(numericPrice) || numericPrice <= 0 || !Number.isFinite(numericStock) || numericStock < 0) {
      return res.status(400).json({ message: 'Name, category, positive price, and non-negative stock are required.' });
    }

    if (useMemoryStore) {
      const created = {
        _id: `p${Date.now()}`,
        name: String(name).trim(),
        category: String(category).trim(),
        price: Number(price),
        stock: Number(stock),
        description: String(description).trim()
      };
      memoryProducts.unshift(created);
      return res.status(201).json(created);
    }

    const created = await Product.create({ name, category, price: Number(price), stock: Number(stock), description });
    return res.status(201).json(created);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create product', error: error.message });
  }
});

app.get('/api/orders', async (_req, res) => {
  try {
    if (useMemoryStore) {
      return res.json(memoryOrders);
    }
    const orders = await Order.find().sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load orders', error: error.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { customerName, customerEmail, items } = req.body;
    if (!String(customerName || '').trim() || !String(customerEmail || '').includes('@') || !Array.isArray(items) || items.length === 0 || items.some((item) => !(Number(item.price) > 0) || !(Number(item.quantity) > 0))) {
      return res.status(400).json({ message: 'Valid customer details and cart items with positive price and quantity are required.' });
    }

    const totalAmount = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);

    if (useMemoryStore) {
      const order = {
        _id: `ord_${Date.now()}`,
        customerName: String(customerName).trim(),
        customerEmail: String(customerEmail).trim(),
        items,
        totalAmount,
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      };
      memoryOrders.unshift(order);
      return res.status(201).json(order);
    }

    const order = await Order.create({ customerName, customerEmail, items, totalAmount });
    return res.status(201).json(order);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to place order', error: error.message });
  }
});

app.use('/api', (_req, res) => res.status(404).json({ message: 'API endpoint not found.' }));

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }
  console.error(error);
  return res.status(500).json({ message: 'Internal server error.', error: error.message });
});

connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`UniKart EXP6 API running on http://localhost:${PORT}`);
  });
});
