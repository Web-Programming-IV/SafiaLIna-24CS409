import ErrorBoundary from './components/ErrorBoundary.jsx';
import RequestForm from './components/RequestForm.jsx';

function App() {
  return (
    <main className="help-page">
      <header className="site-header">
        <a className="brand" href="/" aria-label="UniKart home">
          <span className="brand-symbol">U</span>
          <span>UniKart<span className="brand-dot">.</span></span>
        </a>
        <span className="header-label">HELP CENTRE</span>
      </header>

      <section className="page-intro" aria-labelledby="page-title">
        <div className="intro-copy">
          <p className="eyebrow">WE’RE HERE TO HELP</p>
          <h1 id="page-title">How can we help<br />you today?</h1>
          <p>Send our support team a note. We’ll make sure your message has everything it needs before you submit.</p>
          <div className="trust-note">
            <span className="trust-icon" aria-hidden="true">✓</span>
            <span>Clear guidance, one step at a time</span>
          </div>
        </div>
        <div className="intro-graphic" aria-hidden="true">
          <div className="graphic-orbit graphic-orbit--outer" />
          <div className="graphic-orbit graphic-orbit--inner" />
          <div className="graphic-card">
            <span className="graphic-line graphic-line--short" />
            <span className="graphic-line" />
            <span className="graphic-line graphic-line--medium" />
            <span className="graphic-check">✓</span>
          </div>
          <span className="graphic-star graphic-star--one">✦</span>
          <span className="graphic-star graphic-star--two">✦</span>
        </div>
      </section>

      <section className="form-card" aria-labelledby="form-title">
        <div className="form-card-heading">
          <div>
            <p className="eyebrow">SUPPORT REQUEST</p>
            <h2 id="form-title">Tell us what’s on your mind</h2>
          </div>
          <span className="step-pill">FORM VALIDATION</span>
        </div>
        <ErrorBoundary>
          <RequestForm />
        </ErrorBoundary>
      </section>

      <footer className="page-footer">
        <span>UniKart Help Centre</span>
        <span>Experiment 5 · React validation and error handling</span>
      </footer>
    </main>
  );
}

export default App;
