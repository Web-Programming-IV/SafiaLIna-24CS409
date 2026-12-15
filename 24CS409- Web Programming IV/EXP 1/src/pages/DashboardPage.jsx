import { useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  GraduationCap,
  LogOut,
  MapPin,
  Menu,
  ShoppingBasket,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo.jsx';

function DashboardPage({ user, onLogout }) {
  const [selectedMode, setSelectedMode] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const chooseMode = (mode) => {
    setSelectedMode(mode);
  };

  return (
    <main className="dashboard-page">
      <header className="site-header">
        <div className="site-header__inner">
          <a className="brand-link" href="#top" aria-label="UniKart home"><BrandLogo /></a>
          <button
            className="mobile-menu-button"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={`site-nav${menuOpen ? ' site-nav--open' : ''}`} aria-label="Main navigation">
            <a href="#top" onClick={() => setMenuOpen(false)}>Overview</a>
            <a href="#ordering-modes" onClick={() => setMenuOpen(false)}>Ordering modes</a>
            <div className="nav-profile">
              <span className="avatar">{user.fullName.charAt(0)}</span>
              <span className="profile-name">{user.fullName}</span>
            </div>
            <button className="logout-button" type="button" onClick={onLogout}>
              <LogOut size={16} /> Sign out
            </button>
          </nav>
        </div>
      </header>

      <section className="dashboard-hero" id="top">
        <div className="dashboard-hero__content">
          <div className="eyebrow"><Sparkles size={15} /> YOUR CAMPUS, YOUR COMMUNITY</div>
          <h1>A better way to<br />get <span>what you need.</span></h1>
          <p>
            From neighborhood favorites to your campus canteen, discover the
            essentials and treats you love — all in one place.
          </p>
          <a className="hero-link" href="#ordering-modes">
            Find your ordering mode <ArrowDownRight size={18} />
          </a>
          <div className="hero-trust">
            <span><span className="trust-icon"><ShoppingBag size={15} /></span>Local favorites</span>
            <span><span className="trust-icon"><Users size={15} /></span>Made for community</span>
          </div>
        </div>
        <div className="dashboard-hero__art">
          <img src="/shopping-illustration.svg" alt="" aria-hidden="true" />
          <div className="floating-label floating-label--top"><span>✦</span> Your everyday, together</div>
          <div className="floating-label floating-label--bottom"><MapPin size={15} /> Around you &amp; on campus</div>
        </div>
      </section>

      <section className="modes-section" id="ordering-modes">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> TWO WAYS TO ORDER</div>
            <h2>Where are you shopping today?</h2>
            <p>Choose the experience that fits you best.</p>
          </div>
          <span className="section-mark"><ShoppingBasket size={21} /> PICK YOUR MODE</span>
        </div>

        <div className="mode-grid">
          <article className={`mode-card mode-card--normal${selectedMode === 'normal' ? ' mode-card--selected' : ''}`}>
            <div className="mode-card__top">
              <div className="mode-icon mode-icon--normal"><Store size={23} /></div>
              <span className="mode-audience">FOR EVERYONE</span>
            </div>
            <h3>Normal Ordering</h3>
            <p className="mode-description">
              Your neighborhood shops and everyday essentials, right at your fingertips.
            </p>
            <div className="mode-details">
              <span><ShoppingBasket size={16} /> Shops, food &amp; daily needs</span>
              <span><MapPin size={16} /> Nearby local vendors</span>
            </div>
            <button className="mode-button mode-button--normal" onClick={() => chooseMode('normal')}>
              {selectedMode === 'normal' ? 'Normal mode selected' : 'Explore Normal Mode'}
              <ArrowRight size={17} />
            </button>
          </article>

          <article className={`mode-card mode-card--campus${selectedMode === 'campus' ? ' mode-card--selected' : ''}`}>
            <div className="mode-card__top">
              <div className="mode-icon mode-icon--campus"><GraduationCap size={24} /></div>
              <span className="mode-audience mode-audience--campus">FOR COLLEGE STUDENTS</span>
            </div>
            <h3>Campus Ordering</h3>
            <p className="mode-description">
              Campus canteens, student deals and group orders made simple for your college life.
            </p>
            <div className="mode-details">
              <span><Users size={16} /> Canteen &amp; campus vendors</span>
              <span><Sparkles size={16} /> Student-friendly offers</span>
            </div>
            <button className="mode-button mode-button--campus" onClick={() => chooseMode('campus')}>
              {selectedMode === 'campus' ? 'Campus mode selected' : 'Explore Campus Mode'}
              <ArrowRight size={17} />
            </button>
          </article>
        </div>
        {selectedMode && (
          <p className="mode-feedback" role="status">
            {selectedMode === 'campus'
              ? 'Campus Ordering is selected. Campus experiences are part of this demo landing page.'
              : 'Normal Ordering is selected. Local ordering experiences are part of this demo landing page.'}
          </p>
        )}
      </section>

      <footer className="site-footer">
        <a className="brand-link" href="#top"><BrandLogo /></a>
        <span>Smart Campus &amp; Community Ordering</span>
        <span className="footer-demo">Experiment 1 · Frontend demo</span>
      </footer>
    </main>
  );
}

export default DashboardPage;
