import { useEffect, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'unikart_exp4_access_token';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function requestJson(path, { method = 'GET', token, body } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error('Cannot reach the authentication server. Check that the backend is running.');
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The authentication server returned an invalid response.');
  }

  if (!response.ok) {
    throw new Error(payload.message || 'The request could not be completed.');
  }
  return payload;
}

function App() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    const savedToken = sessionStorage.getItem(TOKEN_KEY);

    if (!savedToken) {
      setIsCheckingSession(false);
      return () => {
        active = false;
      };
    }

    requestJson('/auth/me', { token: savedToken })
      .then((payload) => {
        if (active) setUser(payload.user);
      })
      .catch((error) => {
        sessionStorage.removeItem(TOKEN_KEY);
        if (active) setFormError(`Your saved session could not be verified. ${error.message}`);
      })
      .finally(() => {
        if (active) setIsCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setFormError('');
    setNotice('');
  };

  const validate = () => {
    const nextErrors = {};
    if (mode === 'register' && name.trim().length < 2) {
      nextErrors.name = 'Enter your name (at least 2 characters).';
    } else if (mode === 'register' && name.trim().length > 80) {
      nextErrors.name = 'Name must be 80 characters or fewer.';
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (password.length < 8 || password.length > 128) {
      nextErrors.password = 'Password must be between 8 and 128 characters.';
    }
    if (mode === 'register' && confirmPassword !== password) {
      nextErrors.confirmPassword = 'The passwords do not match.';
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setNotice('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const path = mode === 'register' ? '/auth/register' : '/auth/login';
      const payload = await requestJson(path, {
        method: 'POST',
        body: {
          ...(mode === 'register' ? { name: name.trim() } : {}),
          email: email.trim(),
          password,
        },
      });
      sessionStorage.setItem(TOKEN_KEY, payload.token);
      setUser(payload.user);
      setPassword('');
      setConfirmPassword('');
      setNotice(mode === 'register' ? 'Your account is ready.' : 'You are signed in.');
    } catch (error) {
      setFormError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setFormError('');
    setNotice('You have signed out.');
    setMode('login');
  };

  if (isCheckingSession) {
    return (
      <main className="auth-page">
        <div className="loading-card" role="status">Verifying your session…</div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <section className="auth-shell" aria-label="UniKart account access">
        <aside className="brand-panel">
          <a className="brand-mark" href="/" aria-label="UniKart home">
            <span className="brand-symbol">U</span>
            <span>UniKart<span className="brand-dot">.</span></span>
          </a>
          <div className="brand-copy">
            <span className="eyebrow">ACCOUNT SECURITY</span>
            <h1>Your campus.<br />Your account.</h1>
            <p>Sign in securely to continue with your UniKart experience.</p>
          </div>
          <div className="security-card">
            <span className="security-icon" aria-hidden="true">✓</span>
            <div>
              <strong>Protected by JWT</strong>
              <span>Short-lived, signed access tokens</span>
            </div>
          </div>
          <span className="brand-footnote">WEB PROGRAMMING LAB · EXPERIMENT 4</span>
        </aside>

        <section className="form-panel" aria-labelledby="form-title">
          {user ? (
            <div className="account-view">
              <div className="status-icon" aria-hidden="true">✓</div>
              <span className="eyebrow">AUTHENTICATED SESSION</span>
              <h2 id="form-title">Welcome, {user.name}</h2>
              <p className="panel-intro">Your bearer token was verified by the protected profile endpoint.</p>
              {notice && <p className="success-message" role="status">{notice}</p>}
              <dl className="profile-details">
                <div><dt>Account name</dt><dd>{user.name}</dd></div>
                <div><dt>Email address</dt><dd>{user.email}</dd></div>
                <div><dt>Access control</dt><dd>JWT bearer token</dd></div>
              </dl>
              <p className="session-note">This lab keeps the token in session storage. The API token expires after one hour.</p>
              <button className="primary-button" type="button" onClick={handleSignOut}>Sign out</button>
            </div>
          ) : (
            <>
              <div className="form-heading">
                <span className="eyebrow">{mode === 'register' ? 'JOIN UNIKART' : 'WELCOME BACK'}</span>
                <h2 id="form-title">{mode === 'register' ? 'Create your account' : 'Sign in to UniKart'}</h2>
                <p className="panel-intro">
                  {mode === 'register'
                    ? 'Your password is hashed before it is saved.'
                    : 'Use your registered email and password.'}
                </p>
              </div>

              <div className="mode-tabs" role="tablist" aria-label="Account action">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={mode === 'login' ? 'mode-tab mode-tab--active' : 'mode-tab'}
                  onClick={() => changeMode('login')}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={mode === 'register' ? 'mode-tab mode-tab--active' : 'mode-tab'}
                  onClick={() => changeMode('register')}
                >
                  Create account
                </button>
              </div>

              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                {mode === 'register' && (
                  <div className="field">
                    <label htmlFor="name">Full name</label>
                    <input
                      id="name"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                      placeholder="Your name"
                    />
                    {errors.name && <span className="field-error" id="name-error">{errors.name}</span>}
                  </div>
                )}

                <div className="field">
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    placeholder="you@example.com"
                  />
                  {errors.email && <span className="field-error" id="email-error">{errors.email}</span>}
                </div>

                <div className="field">
                  <label htmlFor="password">Password</label>
                  <input
                    id="password"
                    type="password"
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'password-error' : 'password-hint'}
                    placeholder="At least 8 characters"
                  />
                  {errors.password
                    ? <span className="field-error" id="password-error">{errors.password}</span>
                    : <span className="field-hint" id="password-hint">Use 8–128 characters.</span>}
                </div>

                {mode === 'register' && (
                  <div className="field">
                    <label htmlFor="confirm-password">Confirm password</label>
                    <input
                      id="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      aria-invalid={Boolean(errors.confirmPassword)}
                      aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
                      placeholder="Re-enter your password"
                    />
                    {errors.confirmPassword && (
                      <span className="field-error" id="confirm-password-error">{errors.confirmPassword}</span>
                    )}
                  </div>
                )}

                {formError && <p className="form-error" role="alert">{formError}</p>}
                {notice && <p className="success-message" role="status">{notice}</p>}

                <button className="primary-button" type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? 'Please wait…'
                    : mode === 'register' ? 'Create secure account' : 'Sign in securely'}
                </button>
              </form>

              <p className="privacy-note">Passwords are hashed on the server. Never reuse a real password for a lab demo.</p>
            </>
          )}
        </section>
      </section>
      <footer className="page-footer">UniKart · Secure authentication demonstration</footer>
    </main>
  );
}

export default App;
