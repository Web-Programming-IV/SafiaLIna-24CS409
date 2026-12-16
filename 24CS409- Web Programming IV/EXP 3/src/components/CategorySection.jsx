import { Search, X } from 'lucide-react';

function CategorySection({
  categories,
  selectedCategory,
  onSelectCategory,
  searchTerm,
  onSearchChange,
}) {
  return (
    <section id="categories" className="controls-section">
      <div className="controls-header">
        <div>
          <h2>Browse Categories &amp; Search</h2>
          <p>Filter UniKart products by category or search directly by name.</p>
        </div>

        <div className="search-box">
          <Search size={17} className="search-box__icon" aria-hidden="true" />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search products by name..."
            aria-label="Search products by name"
          />
          {searchTerm && (
            <button
              type="button"
              className="search-box__clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      <div className="category-list" role="group" aria-label="Product categories">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`category-chip${selectedCategory === category ? ' category-chip--active' : ''}`}
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </section>
  );
}

export default CategorySection;

