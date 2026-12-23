import { ArrowDownRight, Sparkles } from 'lucide-react';

function HeroSection({ orderingMode }) {
  const isCampus = orderingMode === 'campus';

  return (
    <section id="home" className="hero">
      <div className="container hero__grid">
        <div className="hero__content">
          <span className="hero__badge">
            <Sparkles size={14} />
            <span>
              {isCampus
                ? 'Campus Mode – College-Focused Ordering (10% Student Discount)'
                : 'Normal Mode – General Public Ordering'}
            </span>
          </span>
          <h1>
            Welcome to <span>UniKart</span>
          </h1>
          <p>
            Smart Campus &amp; Community Ordering Platform connecting students and
            neighborhood shoppers with electronics, books, fashion, stationery,
            accessories, and daily essentials.
          </p>
          <a href="#products" className="hero__cta">
            <span>Explore Products</span>
            <ArrowDownRight size={18} />
          </a>
        </div>

        <div className="hero__visual">
          <img
            src="/shopping-illustration.svg"
            alt="UniKart shopping bags and essentials illustration"
          />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;

