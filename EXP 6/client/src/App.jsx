import { useEffect, useState } from 'react';

const CATEGORIES = ['All', 'Electronics', 'Accessories', 'Lifestyle'];

export default function App() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [health, setHealth] = useState({ status: 'checking', storage: '...' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Electronics',
    price: '',
    stock: '10',
    description: ''
  });

  const [checkout, setCheckout] = useState({
    customerName: '',
    customerEmail: ''
  });

  async function loadInitialData(selectedCategory = category, query = search) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'All') params.set('category', selectedCategory);
      if (query.trim()) params.set('search', query.trim());

      const [healthRes, prodRes, ordRes] = await Promise.all([
        fetch('/api/health'),
        fetch(`/api/products?${params.toString()}`),
        fetch('/api/orders')
      ]);

      if (healthRes.ok) setHealth(await healthRes.json());
      if (prodRes.ok) setProducts(await prodRes.json());
      if (ordRes.ok) setOrders(await ordRes.json());
    } catch {
      setHealth({ status: 'offline', storage: 'unavailable' });
      setMessage('Unable to reach the Express backend.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitialData();
  }, [category]);

  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product._id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { productId: product._id, name: product.name, price: product.price, quantity: 1 }];
    });
    setMessage(`Added "${product.name}" to cart.`);
  }

  async function handleCreateProduct(e) {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message || 'Could not create product.');
        return;
      }
      setNewProduct({ name: '', category: 'Electronics', price: '', stock: '10', description: '' });
      setMessage(`Created product "${data.name}".`);
      loadInitialData();
    } catch {
      setMessage('Network error while creating product. Please check backend connection.');
    }
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    if (cart.length === 0) {
      setMessage('Your cart is empty.');
      return;
    }
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...checkout, items: cart })
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message || 'Order failed.');
        return;
      }
      setCart([]);
      setCheckout({ customerName: '', customerEmail: '' });
      setMessage(`Order ${data._id} confirmed for ₹${data.totalAmount}.`);
      loadInitialData();
    } catch {
      setMessage('Network error while placing order. Please check backend connection.');
    }
  }

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1>UniKart Full-Stack Store</h1>
          <p className="subtitle">EXP 6 — Connecting React Frontend with Express &amp; MongoDB Backend</p>
        </div>
        <span className={`badge ${health.status === 'ok' ? 'ok' : 'err'}`}>
          API: {health.status} ({health.storage})
        </span>
      </header>

      {message && <div className="banner">{message}</div>}

      <section className="controls">
        <div className="pills">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={cat === category ? 'pill active' : 'pill'}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <form
          className="search-box"
          onSubmit={(e) => {
            e.preventDefault();
            loadInitialData(category, search);
          }}
        >
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </section>

      <main className="layout">
        <section className="catalog">
          <h2>Product Catalog ({products.length})</h2>
          {loading ? (
            <p>Loading products from API...</p>
          ) : (
            <div className="grid">
              {products.map((product) => (
                <article key={product._id} className="card">
                  <span className="tag">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p className="desc">{product.description}</p>
                  <div className="card-footer">
                    <strong>₹{product.price}</strong>
                    <button onClick={() => addToCart(product)}>Add to Cart</button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <form className="panel" onSubmit={handleCreateProduct}>
            <h3>Add New Product (POST /api/products)</h3>
            <div className="form-row">
              <input
                type="text"
                placeholder="Product name"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                required
              />
              <select
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
              >
                <option value="Electronics">Electronics</option>
                <option value="Accessories">Accessories</option>
                <option value="Lifestyle">Lifestyle</option>
              </select>
              <input
                type="number"
                placeholder="Price (₹)"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                required
              />
            </div>
            <input
              type="text"
              placeholder="Short description"
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
            />
            <button type="submit">Save Product</button>
          </form>
        </section>

        <aside className="sidebar">
          <div className="panel">
            <h2>Cart ({cart.reduce((s, i) => s + i.quantity, 0)})</h2>
            {cart.length === 0 ? (
              <p className="muted">No items in cart yet.</p>
            ) : (
              <ul className="cart-list">
                {cart.map((item) => (
                  <li key={item.productId}>
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <strong>₹{item.price * item.quantity}</strong>
                  </li>
                ))}
              </ul>
            )}
            <p className="total">Total: ₹{cartTotal}</p>

            <form className="checkout" onSubmit={handlePlaceOrder}>
              <input
                type="text"
                placeholder="Customer name"
                value={checkout.customerName}
                onChange={(e) => setCheckout({ ...checkout, customerName: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Customer email"
                value={checkout.customerEmail}
                onChange={(e) => setCheckout({ ...checkout, customerEmail: e.target.value })}
                required
              />
              <button type="submit">Place Order</button>
            </form>
          </div>

          <div className="panel">
            <h3>Recent Orders ({orders.length})</h3>
            {orders.length === 0 ? (
              <p className="muted">No orders placed yet.</p>
            ) : (
              <ul className="order-list">
                {orders.map((ord) => (
                  <li key={ord._id}>
                    <strong>{ord.customerName}</strong> — ₹{ord.totalAmount} ({ord.status})
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
