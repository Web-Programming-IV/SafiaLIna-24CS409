import { GraduationCap, ShoppingBag, ShoppingCart, Store } from 'lucide-react';

function Navbar({ orderingMode, onModeChange, cartCount }) {
  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <a href="#home" className="brand">
          <span className="brand__icon" aria-hidden="true">
            <ShoppingBag size={20} strokeWidth={2.2} />
          </span>
          <span className="brand__text">
            UniKart<span className="brand__dot">.</span>
          </span>
        </a>

        <nav className="navbar__links" aria-label="Main navigation">
          <a href="#home">Home</a>
          <a href="#categories">Categories</a>
          <a href="#products">Products</a>
        </nav>

        <div className="navbar__actions">
          <div className="mode-switch" role="group" aria-label="Ordering mode">
            <button
              type="button"
              className={`mode-btn${orderingMode === 'normal' ? ' mode-btn--active' : ''}`}
              onClick={() => onModeChange('normal')}
            >
              <Store size={15} />
              <span>Normal Mode</span>
            </button>
            <button
              type="button"
              className={`mode-btn${orderingMode === 'campus' ? ' mode-btn--active' : ''}`}
              onClick={() => onModeChange('campus')}
            >
              <GraduationCap size={15} />
              <span>Campus Mode</span>
            </button>
          </div>

          <a href="#cart" className="cart-pill" aria-label="View shopping cart">
            <ShoppingCart size={16} />
            <span>Cart</span>
            <span className="cart-pill__count">{cartCount}</span>
          </a>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

