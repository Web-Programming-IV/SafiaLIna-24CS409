import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';

function CartSummary({
  cartItems,
  orderingMode,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) {
  const isCampus = orderingMode === 'campus';
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => {
    const unitPrice = isCampus ? Math.round(item.price * 0.9) : item.price;
    return sum + unitPrice * item.quantity;
  }, 0);
  const discount = subtotal - totalPrice;

  return (
    <aside id="cart" className="cart-card" aria-label="Shopping cart summary">
      <div className="cart-card__header">
        <div className="cart-card__title">
          <ShoppingCart size={19} />
          <h2>Cart Summary</h2>
        </div>
        <span className="cart-card__badge">{totalItems} items</span>
      </div>

      <p className="cart-card__mode">
        Active Mode: <strong>{isCampus ? 'Campus Mode' : 'Normal Mode'}</strong>
      </p>

      {cartItems.length === 0 ? (
        <div className="cart-empty">
          <p>Your UniKart cart is empty.</p>
          <span>Click "Add to Cart" on any product to get started.</span>
        </div>
      ) : (
        <>
          <ul className="cart-list">
            {cartItems.map((item) => {
              const unitPrice = isCampus ? Math.round(item.price * 0.9) : item.price;
              return (
                <li key={item.id} className="cart-item">
                  <div className="cart-item__info">
                    <strong>{item.name}</strong>
                    <span>
                      ₹{unitPrice} × {item.quantity} = ₹{unitPrice * item.quantity}
                    </span>
                  </div>

                  <div className="cart-item__controls">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="cart-totals">
            <div className="cart-row">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            {isCampus && (
              <div className="cart-row cart-row--discount">
                <span>Campus Discount (10%)</span>
                <span>-₹{discount}</span>
              </div>
            )}
            <div className="cart-row cart-row--total">
              <span>Total Price</span>
              <span>₹{totalPrice}</span>
            </div>
            <button type="button" className="clear-cart-btn" onClick={onClearCart}>
              Clear Cart
            </button>
          </div>
        </>
      )}
    </aside>
  );
}

export default CartSummary;

