import { Plus } from 'lucide-react';

function ProductCard({ product, orderingMode, onAddToCart }) {
  const isCampus = orderingMode === 'campus';
  const finalPrice = isCampus ? Math.round(product.price * 0.9) : product.price;

  return (
    <article className="product-card">
      <div className="product-card__media">
        <img src={product.image} alt={product.name} />
      </div>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="product-card__category">{product.category}</span>
          {isCampus && <span className="product-card__campus-tag">10% Campus Off</span>}
        </div>

        <h3>{product.name}</h3>
        <p className="product-card__desc">{product.description}</p>

        <div className="product-card__footer">
          <div className="product-card__price">
            <strong>₹{finalPrice}</strong>
            {isCampus && <span className="price-strike">₹{product.price}</span>}
          </div>

          <button
            type="button"
            className="add-btn"
            onClick={() => onAddToCart(product)}
          >
            <Plus size={16} />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;

