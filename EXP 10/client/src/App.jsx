import { useCallback, useEffect, useState } from 'react';

const DEFAULT_BULK_JSON = JSON.stringify(
  [
    { sku: 'UK10-201', name: 'UniKart Study Planner', category: 'Accessories', price: 299, stock: 40, rating: 4.5 },
    { sku: 'UK10-202', name: 'Violet Campus Cap', category: 'Apparel', price: 399, stock: 25, rating: 4.4 }
  ],
  null,
  2
);

async function request(path, options) {
  const res = await fetch(path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export default function App() {
  const [health, setHealth] = useState(null);
  const [analytics, setAnalytics] = useState({ categories: [], source: '' });
  const [catalog, setCatalog] = useState({ items: [], pagination: { page: 1, limit: 6, total: 0, totalPages: 1 } });
  const [indexes, setIndexes] = useState({ indexes: [], source: '' });
  const [explain, setExplain] = useState(null);

  const [category, setCategory] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name_asc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);

  const [bulkJson, setBulkJson] = useState(DEFAULT_BULK_JSON);
  const [adjustCategory, setAdjustCategory] = useState('Lifestyle');
  const [adjustPercent, setAdjustPercent] = useState('10');
  const [stockDelta, setStockDelta] = useState('5');
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const isMongo = health?.database === 'mongodb';
  const categories = ['All', ...analytics.categories.map((c) => c._id)];

  const notify = (type, text) => setMessage({ type, text });

  const loadCatalog = useCallback(async () => {
    const params = new URLSearchParams({ category, search, sort, page: String(page), limit: String(limit) });
    const data = await request(`/api/products?${params.toString()}`);
    setCatalog(data);
    if (data.pagination.page !== page) setPage(data.pagination.page);
  }, [category, search, sort, page, limit]);

  const loadOperations = useCallback(async () => {
    const h = await request('/api/health');
    setHealth(h);
    if (h.database !== 'mongodb') {
      throw new Error(`MongoDB status: ${h.database}`);
    }
    const [a, i, e] = await Promise.all([
      request('/api/analytics/categories'),
      request('/api/indexes'),
      request(`/api/explain?search=${encodeURIComponent(search || 'earbuds')}&category=${encodeURIComponent(category)}`)
    ]);
    setAnalytics(a);
    setIndexes(i);
    setExplain(e);
  }, [search, category]);

  useEffect(() => {
    Promise.all([loadOperations(), loadCatalog()]).catch((err) => notify('error', err.message));
  }, [loadOperations, loadCatalog]);

  async function runAction(fn, successPrefix) {
    setBusy(true);
    setMessage(null);
    try {
      const result = await fn();
      notify('success', `${successPrefix}: ${result.message || 'completed.'}${result.modifiedCount !== undefined ? ` (matched ${result.matchedCount}, modified ${result.modifiedCount})` : ''}`);
      await Promise.all([loadOperations(), loadCatalog()]);
    } catch (err) {
      notify('error', err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleBulkInsert() {
    let products;
    try {
      products = JSON.parse(bulkJson);
    } catch {
      notify('error', 'Bulk insert JSON is invalid. Check commas and quotes.');
      return;
    }
    runAction(
      () => request('/api/products/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products })
      }),
      'Bulk insert'
    );
  }

  function handleBulkUpdate() {
    runAction(
      () => request('/api/products/bulk-update', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'adjust_price',
          category: adjustCategory,
          percent: Number(adjustPercent),
          stockDelta: Number(stockDelta)
        })
      }),
      'Bulk update'
    );
  }

  const { pagination } = catalog;
  const start = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const end = Math.min(pagination.total, pagination.page * pagination.limit);

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1>UniKart Cloud Storefront</h1>
          <p className="subtitle">EXPERIMENT 10 - MERN Application Deployed on Render with MongoDB Atlas</p>
          <p className="meta-line">
            Engine: {health?.engine || 'checking...'} | Database: {health?.databaseName || 'unikart_exp10'} | Service: {health?.service || 'local'} | Env: {health?.environment || 'development'}
          </p>
        </div>
        <span className={`badge ${isMongo ? 'mongo' : health ? 'fallback' : 'checking'}`}>
          {isMongo ? `MongoDB Connected: ${health.databaseName}` : health ? `MongoDB Status: ${health.database}` : 'Checking MongoDB...'}
        </span>
      </header>

      {message && <div className={`banner ${message.type}`}>{message.text}</div>}

      <section className="panel">
        <div className="panel-head">
          <h2>Category-wise Product Statistics (Aggregation Pipeline)</h2>
          <span className="source-tag">{analytics.source === 'mongodb-aggregation' ? 'MongoDB $group + $project' : 'Waiting for MongoDB'}</span>
        </div>
        <div className="stats-grid">
          {analytics.categories.map((c) => (
            <div className="stat-card" key={c._id}>
              <h3>{c._id}</h3>
              <div className="stat-row"><span>Products</span><strong>{c.count}</strong></div>
              <div className="stat-row"><span>Avg price</span><strong>&#8377;{c.avgPrice}</strong></div>
              <div className="stat-row"><span>Price range</span><strong>&#8377;{c.minPrice} - &#8377;{c.maxPrice}</strong></div>
              <div className="stat-row"><span>Total stock</span><strong>{c.totalStock}</strong></div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Product Catalog ({pagination.total} matching documents)</h2>
          <span className="source-tag">Filter + Text Index Search + Sort + Pagination</span>
        </div>
        <div className="toolbar">
          <div className="pills">
            {categories.map((cat) => (
              <button
                key={cat}
                className={cat === category ? 'pill active' : 'pill'}
                onClick={() => { setCategory(cat); setPage(1); }}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="filters">
            <input
              type="text"
              placeholder="Keyword search (text index)..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { setSearch(searchInput.trim()); setPage(1); } }}
            />
            <button className="primary" onClick={() => { setSearch(searchInput.trim()); setPage(1); }}>Search</button>
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
              <option value="name_asc">Name (A-Z)</option>
              <option value="name_desc">Name (Z-A)</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Rating: High to Low</option>
            </select>
            <select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}>
              <option value="6">6 / page</option>
              <option value="10">10 / page</option>
              <option value="20">20 / page</option>
            </select>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>SKU</th><th>Product Name</th><th>Category</th><th>Price (&#8377;)</th><th>Stock</th><th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {catalog.items.length === 0 ? (
              <tr><td colSpan="6" className="muted">No products match the current filter or search.</td></tr>
            ) : catalog.items.map((item) => (
              <tr key={item.sku || item._id}>
                <td>{item.sku}</td>
                <td>{item.name}</td>
                <td><span className="tag">{item.category}</span></td>
                <td>&#8377;{item.price}</td>
                <td>{item.stock}</td>
                <td>{item.rating} &#9733;</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pagination">
          <span>Showing {start}-{end} of {pagination.total} | Page {pagination.page} of {pagination.totalPages}</span>
          <div className="page-buttons">
            <button className="page-btn" disabled={!pagination.hasPrev} onClick={() => setPage((p) => p - 1)}>Prev</button>
            {Array.from({ length: pagination.totalPages }, (_, idx) => idx + 1).map((n) => (
              <button key={n} className={n === pagination.page ? 'page-btn active' : 'page-btn'} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button className="page-btn" disabled={!pagination.hasNext} onClick={() => setPage((p) => p + 1)}>Next</button>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Bulk Operations on Cloud Database</h2>
          <span className="source-tag">insertMany &amp; bulkWrite</span>
        </div>
        <div className="bulk-grid">
          <div className="bulk-card">
            <h3>Bulk Insert (insertMany)</h3>
            <p>Edit the JSON array of products and insert them in one MongoDB operation.</p>
            <textarea value={bulkJson} onChange={(e) => setBulkJson(e.target.value)} spellCheck="false" />
            <button className="primary" disabled={busy || !isMongo} onClick={handleBulkInsert}>Insert Products</button>
          </div>
          <div className="bulk-card">
            <h3>Bulk Update (bulkWrite / updateMany)</h3>
            <p>Apply a percentage price change and optional stock adjustment to all products in a category.</p>
            <div className="form-row">
              <label>Category
                <select value={adjustCategory} onChange={(e) => setAdjustCategory(e.target.value)}>
                  {categories.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label>Price change (%)
                <input type="number" value={adjustPercent} onChange={(e) => setAdjustPercent(e.target.value)} />
              </label>
              <label>Stock delta
                <input type="number" value={stockDelta} onChange={(e) => setStockDelta(e.target.value)} />
              </label>
            </div>
            <button className="primary" disabled={busy || !isMongo} onClick={handleBulkUpdate}>Apply Bulk Update</button>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>MongoDB Indexes &amp; Query Execution Plan</h2>
          <button className="secondary" onClick={() => loadOperations().catch((err) => notify('error', err.message))}>Refresh Plan</button>
        </div>
        <p className="muted">
          Indexes: {indexes.indexes.map((idx) => idx.name).join(', ') || 'none'}
        </p>
        {explain?.source === 'mongodb' ? (
          <>
            <div className="stats-grid">
              <div className="stat-card"><h3>Query Planner</h3><div className="stat-row"><span>Stages</span><strong>{explain.stages.join(' -> ')}</strong></div></div>
              <div className="stat-card"><h3>Index Used</h3><div className="stat-row"><span>IXSCAN</span><strong>{explain.usedIndex ? 'Yes' : 'No'}</strong></div></div>
              <div className="stat-card"><h3>Documents Returned</h3><div className="stat-row"><span>nReturned</span><strong>{explain.executionStats.nReturned}</strong></div></div>
              <div className="stat-card"><h3>Examined</h3><div className="stat-row"><span>Keys / Docs</span><strong>{explain.executionStats.totalKeysExamined} / {explain.executionStats.totalDocsExamined}</strong></div></div>
            </div>
            <pre className="code-box">{JSON.stringify({ filter: explain.filter, stages: explain.stages, executionStats: explain.executionStats }, null, 2)}</pre>
          </>
        ) : (
          <p className="muted">Query planner available once connected to MongoDB.</p>
        )}
      </section>

      <footer className="footer">
        UniKart EXP 10 | Render Web Service + MongoDB Atlas | Single origin serves React build and /api endpoints
      </footer>
    </div>
  );
}
