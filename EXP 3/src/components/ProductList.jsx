import ProductCard from './ProductCard.jsx';

function ProductList({ products, orderingMode, onAddToCart, selectedCategory }) {
  return (
    <section id="products" className="products-section">
      <div className="section-title-row">
        <h2>
          {selectedCategory === 'All'
            ? 'All Products'
            : `${selectedCategory} Products`}
        </h2>
        <span className="product-count">{products.length} item(s)</span>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <p>No products matched your search or category filter.</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              orderingMode={orderingMode}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default ProductList;

