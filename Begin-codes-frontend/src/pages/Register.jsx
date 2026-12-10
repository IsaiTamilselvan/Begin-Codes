import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Code2 } from 'lucide-react';
import * as authService from '../services/authService';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';

export default function Register() {
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  let token = null;
  try {
    token = localStorage.getItem('begincode.token');
  } catch {
    token = null;
  }
  if (token) return <Navigate to="/problems" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.username.trim()) {
      setError('Username is required.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      await authService.register(form.username.trim(), form.email.trim(), form.password);
      toast('Account created. Please sign in.', 'success');
      navigate('/login', { replace: true });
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
              <h1 className="h3 mb-1">Create your account</h1>
              <p className="mb-0 small" style={{ color: 'var(--bc-muted)' }}>
                Start solving problems in minutes.
              </p>
            </div>
            <div className="p-4 p-md-5">
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label" htmlFor="reg-username">Username</label>
                  <input id="reg-username" className="form-control" value={form.username} onChange={set('username')} required />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="reg-email">Email</label>
                  <input id="reg-email" type="email" className="form-control" value={form.email} onChange={set('email')} autoComplete="email" required />
                </div>
                <div className="mb-4">
                  <label className="form-label" htmlFor="reg-password">Password</label>
                  <div className="position-relative">
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      className="form-control pe-5"
                      value={form.password}
                      onChange={set('password')}
                      autoComplete="new-password"
                      minLength={8}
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
                  <div className="form-text">At least 8 characters.</div>
                </div>
                <button type="submit" className="btn btn-primary w-100" disabled={busy}>
                  {busy ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />
                      Creating account…
                    </>
                  ) : (
                    'Create account'
                  )}
                </button>
              </form>
              <p className="text-center mt-4 mb-0 small" style={{ color: 'var(--bc-muted)' }}>
                Already have an account? <Link to="/login">Sign in</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
