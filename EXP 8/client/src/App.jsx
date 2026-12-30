import { useEffect, useState } from 'react';

const CATEGORIES = ['All', 'Electronics', 'Apparel', 'Accessories'];

export default function App() {
  const [items, setItems] = useState([]);
  const [dbStatus, setDbStatus] = useState('checking...');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name');
  const [loading, setLoading] = useState(true);

  async function fetchCatalog() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ category, search, sort });
      const [healthRes, catRes] = await Promise.all([
        fetch('/api/health'),
        fetch(`/api/catalog?${params.toString()}`)
      ]);
      if (healthRes.ok) {
        const h = await healthRes.json();
        setDbStatus(h.database);
      }
      if (catRes.ok) {
        setItems(await catRes.json());
      } else {
        setItems([]);
      }
    } catch {
      setDbStatus('offline');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCatalog();
  }, [category, sort]);

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1>UniKart MongoDB Catalog</h1>
          <p className="subtitle">EXP 8 — Integrating MongoDB with React for Data Display</p>
        </div>
        <span className="badge">Source: {dbStatus}</span>
      </header>

      <section className="toolbar">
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

        <div className="filters">
          <input
            type="text"
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') fetchCatalog(); }}
          />
          <button onClick={fetchCatalog}>Search</button>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </section>

      <section className="panel">
        <h2>Catalog Documents ({items.length})</h2>
        {loading ? (
          <p>Loading MongoDB documents...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price (₹)</th>
                <th>Stock</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.sku}>
                  <td>{item.sku}</td>
                  <td>{item.name}</td>
                  <td>
                    <span className="tag">{item.category}</span>
                  </td>
                  <td>₹{item.price}</td>
                  <td>{item.stock}</td>
                  <td>{item.rating} ★</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
