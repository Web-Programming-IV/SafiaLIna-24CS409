import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('EXP 5 form rendering error:', error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-screen">
          <section className="error-card" role="alert">
            <span className="error-mark" aria-hidden="true">!</span>
            <p className="eyebrow">UNIKART HELP CENTRE</p>
            <h1>We could not load this form.</h1>
            <p>Something unexpected happened. Reload the page to try again.</p>
            <button type="button" className="primary-button" onClick={() => window.location.reload()}>
              Reload the form
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
