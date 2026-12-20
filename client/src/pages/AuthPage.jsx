import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mountain } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(searchParams.get('mode') === 'register' ? 'register' : 'login');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('Pune');
  const [experienceLevel, setExperienceLevel] = useState('beginner');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email, password });
      } else {
        await register({ name, email, password, city, experienceLevel });
      }
      navigate('/trails');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo() {
    setMode('login');
    setEmail('trekker@sahyadrix.in');
    setPassword('Trek@1234');
  }

  return (
    <div className="auth-wrap">
      <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
        <div className="brand-mark" style={{ margin: '0 auto 0.65rem', width: 44, height: 44 }}>
          <Mountain size={23} />
        </div>
        <h1>
          Welcome to SAHYADRI <span className="brand-accent">X</span>
        </h1>
        <p className="section-subtitle">
          Book verified weekend treks &amp; post live trail condition updates.
        </p>
      </div>

      <div className="auth-card">
        <div className="tab-switch">
          <button
            type="button"
            className={`tab-btn${mode === 'login' ? ' active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Log in
          </button>
          <button
            type="button"
            className={`tab-btn${mode === 'register' ? ' active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Create Account
          </button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                type="text"
                className="input"
                placeholder="Krishna Gadhave"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              className="input"
              placeholder="Minimum 6 characters"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {mode === 'register' && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="auth-city">City</label>
                <input
                  id="auth-city"
                  type="text"
                  className="input"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="auth-exp">Trek Experience</label>
                <select
                  id="auth-exp"
                  className="select"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '0.35rem' }} disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Log in to SAHYADRI X'
                : 'Create Trekker Account'}
          </button>
        </form>

        <div className="demo-box">
          <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Demo Reviewer Account</div>
          <div style={{ color: 'var(--ink-muted)', marginBottom: '0.5rem' }}>
            Email: <code>trekker@sahyadrix.in</code> · Password: <code>Trek@1234</code>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={fillDemo}>
            Fill demo credentials
          </button>
        </div>
      </div>
    </div>
  );
}
