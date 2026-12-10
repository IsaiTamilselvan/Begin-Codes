import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Code2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';

export default function Login() {
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

if (user) return <Navigate to={location.state?.from || '/problems'} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      await login(email.trim(), password);
      toast('Welcome back!', 'success');
      navigate(location.state?.from || '/problems', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-9 col-lg-6 col-xl-5">
          <div className="bc-card overflow-hidden">
            <div className="p-4 p-md-5" style={{ background: 'var(--bc-surface-2)' }}>
              <span className="bc-brand-icon mb-3"><Code2 size={18} /></span>
              <h1 className="h3 mb-1">Welcome back</h1>
              <p className="mb-0 small" style={{ color: 'var(--bc-muted)' }}>
                Sign in to continue solving problems.
              </p>
            </div>
            <div className="p-4 p-md-5">
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label" htmlFor="login-email">Email</label>
                  <input
                    id="login-email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label" htmlFor="login-password">Password</label>
                  <div className="position-relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      className="form-control pe-5"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      className="bc-icon-btn position-absolute border-0"
                      style={{ right: '6px', top: '50%', transform: 'translateY(-50%)', background: 'transparent' }}
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary w-100" disabled={busy}>
                  {busy ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />
                      Signing in…
                    </>
                  ) : (
                    'Sign in'
                  )}
                </button>
              </form>
              <p className="text-center mt-4 mb-0 small" style={{ color: 'var(--bc-muted)' }}>
                New here? <Link to="/register">Create an account</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
