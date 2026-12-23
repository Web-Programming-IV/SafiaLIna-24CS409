import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo.jsx';

const DEMO_EMAIL = 'demo@unikart.edu';
const DEMO_USERNAME = 'unikart_demo';
const DEMO_PASSWORD = 'Demo@1234';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,24}$/;

function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');

  const fillDemoCredentials = () => {
    setIdentifier(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setErrors({});
    setLoginError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setLoginError('');

    const cleanIdentifier = identifier.trim();
    const nextErrors = {};

    if (!cleanIdentifier) {
      nextErrors.identifier = 'Enter your email address or username.';
    } else if (cleanIdentifier.includes('@') && !EMAIL_PATTERN.test(cleanIdentifier)) {
      nextErrors.identifier = 'Enter a valid email address.';
    } else if (!cleanIdentifier.includes('@') && !USERNAME_PATTERN.test(cleanIdentifier)) {
      nextErrors.identifier =
        'Username must be 3–24 characters (letters, numbers, dot, underscore or hyphen).';
    }

    if (!password) {
      nextErrors.password = 'Enter your password.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const isDemoUser =
      [DEMO_EMAIL, DEMO_USERNAME].includes(cleanIdentifier.toLowerCase()) &&
      password === DEMO_PASSWORD;

    if (!isDemoUser) {
      setLoginError('Those details do not match. Use the demo credentials shown below.');
      return;
    }

    onLogin({
      fullName: 'Alex Morgan',
      email: DEMO_EMAIL,
    });
    navigate('/dashboard', { replace: true });
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-panel">
          <header className="login-header">
            <BrandLogo />
            <span className="login-step">STUDENT &amp; COMMUNITY ACCESS</span>
          </header>

          <div className="login-intro">
            <div className="eyebrow"><Sparkles size={15} /> YOUR EVERYDAY, SIMPLIFIED</div>
            <h1 id="login-title">Good things are<br />just a <span>click away.</span></h1>
            <p>Sign in to discover a smarter way to shop around your campus and community.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="identifier">Email or username</label>
              <div className={`input-wrap${errors.identifier ? ' input-wrap--error' : ''}`}>
                <Mail size={18} aria-hidden="true" />
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  value={identifier}
                  onChange={(event) => {
                    setIdentifier(event.target.value);
                    setErrors((previous) => ({ ...previous, identifier: '' }));
                  }}
                  placeholder="you@example.com"
                  autoComplete="username"
                  aria-invalid={Boolean(errors.identifier)}
                  aria-describedby={errors.identifier ? 'identifier-error' : undefined}
                />
              </div>
              {errors.identifier && (
                <p className="field-error" id="identifier-error" role="alert">
                  {errors.identifier}
                </p>
              )}
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="password">Password</label>
                <span className="secure-label"><ShieldCheck size={14} /> Demo sign-in</span>
              </div>
              <div className={`input-wrap${errors.password ? ' input-wrap--error' : ''}`}>
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((previous) => ({ ...previous, password: '' }));
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="field-error" id="password-error" role="alert">
                  {errors.password}
                </p>
              )}
            </div>

            {loginError && <p className="form-error" role="alert">{loginError}</p>}

            <button className="login-button" type="submit">
              Sign in to UniKart <ArrowRight size={18} />
            </button>
          </form>

          <aside className="demo-note" aria-label="Demo login credentials">
            <div className="demo-note__heading">
              <span className="demo-dot" />
              <strong>Experiment demo account</strong>
              <button type="button" onClick={fillDemoCredentials}>Fill details</button>
            </div>
            <p><span>Email / username</span><code>{DEMO_EMAIL}</code></p>
            <p><span>Password</span><code>{DEMO_PASSWORD}</code></p>
          </aside>

          <p className="security-note">
            Frontend-only demo authentication. Do not use a real password.
          </p>
        </div>

        <aside className="visual-panel" aria-label="UniKart shopping illustration">
          <div className="visual-topline">
            <span>THE CAMPUS MARKETPLACE</span>
            <span className="availability"><i /> OPEN FOR YOU</span>
          </div>
          <div className="visual-copy">
            <p>One little hub.<br /><strong>A whole lot of convenience.</strong></p>
            <span>Your campus and neighborhood, connected.</span>
          </div>
          <img
            className="shopping-illustration"
            src="/shopping-illustration.svg"
            alt="Illustration of shopping bags, groceries and a delivery box"
          />
          <div className="visual-caption">
            <div className="caption-icon"><Sparkles size={18} /></div>
            <div>
              <strong>Made for your kind of day</strong>
              <span>Food, essentials &amp; campus finds in one place.</span>
            </div>
          </div>
          <div className="visual-decoration visual-decoration--one" />
          <div className="visual-decoration visual-decoration--two" />
        </aside>
      </section>
      <footer className="login-footer">© 2026 UniKart <span>·</span> Campus &amp; Community Ordering</footer>
    </main>
  );
}

export default LoginPage;
