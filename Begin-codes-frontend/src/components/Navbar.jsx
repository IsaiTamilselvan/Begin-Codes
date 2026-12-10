import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Sun, Moon, Code2, Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

function initials(name) {
  if (!name) return '?';
  return name.trim().charAt(0).toUpperCase();
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  const close = () => setOpen(false);

  const linkClass = ({ isActive }) => `bc-nav-link d-inline-block${isActive ? ' active' : ''}`;

  return (
    <nav className="navbar navbar-expand-md bc-navbar sticky-top py-2">
      <div className="container">
        <Link to="/" className="navbar-brand bc-brand" onClick={close}>
          <span className="bc-brand-icon"><Code2 size={16} /></span>
          BeginCode
        </Link>

        {user ? (
          <>
            <div className="d-flex align-items-center gap-2 order-md-3">
              <button
                className="bc-icon-btn"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button
                className="navbar-toggler border-0 p-1 shadow-none"
                type="button"
                aria-label="Toggle navigation"
                aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
              >
                {open ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
            <div className={`collapse navbar-collapse order-md-2${open ? ' show' : ''}`}>
              <ul className="navbar-nav mx-auto d-flex align-items-md-center gap-md-3 py-2 py-md-0">
                <li className="nav-item"><NavLink to="/problems" className={linkClass} onClick={close}>Problems</NavLink></li>
                <li className="nav-item"><NavLink to="/profile" className={linkClass} onClick={close}>Profile</NavLink></li>
                {isAdmin && <li className="nav-item"><NavLink to="/admin" className={linkClass} onClick={close}>Admin</NavLink></li>}
              </ul>
              <div className="d-flex align-items-center gap-2 pb-2 pb-md-0">
                <span className="bc-user-chip">
                  <span className="bc-avatar">{initials(user.username)}</span>
                  <span className="text-truncate" style={{ maxWidth: '110px' }}>{user.username}</span>
                  <span className="bc-pill bc-pill-accent">{user.solvedProblems ?? 0} solved</span>
                </span>
                <button className="bc-icon-btn" onClick={handleLogout} aria-label="Log out" title="Log out">
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="d-flex align-items-center gap-2 ms-auto">
            <button
              className="bc-icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link to="/login" className="bc-nav-link d-inline-block">Sign in</Link>
            <Link to="/register" className="btn btn-primary btn-sm px-3">Get started</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
