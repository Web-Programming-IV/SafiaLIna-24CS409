import { useState } from 'react';
import { CATEGORIES, PRODUCTS } from './data/products.js';
import Navbar from './components/Navbar.jsx';
import HeroSection from './components/HeroSection.jsx';
import CategorySection from './components/CategorySection.jsx';
import ProductList from './components/ProductList.jsx';
import CartSummary from './components/CartSummary.jsx';
import './App.css';

function App() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [orderingMode, setOrderingMode] = useState('normal');
  const [cartItems, setCartItems] = useState([]);

  const filteredProducts = PRODUCTS.filter((product) => {
    const matchesCategory =
      selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (productId, nextQuantity) => {
    if (nextQuantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.id !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: nextQuantity } : item
      )
    );
  };

  const handleRemoveItem = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="app-shell">
      <Navbar
        orderingMode={orderingMode}
        onModeChange={setOrderingMode}
        cartCount={totalCartCount}
      />

      <HeroSection orderingMode={orderingMode} />

      <main className="container main-workspace">
        <div className="catalog-column">
          <CategorySection
            categories={CATEGORIES}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
          <ProductList
            products={filteredProducts}
            orderingMode={orderingMode}
            onAddToCart={handleAddToCart}
            selectedCategory={selectedCategory}
          />
        </div>

        <CartSummary
          cartItems={cartItems}
          orderingMode={orderingMode}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={() => setCartItems([])}
        />
      </main>

      <footer className="footer">
        <div className="container">
          <p>UniKart – Smart Campus &amp; Community Ordering Platform | Experiment 3</p>
        </div>
      </footer>
    </div>
  );
}

export default App;

