import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Mountain, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  const links = [
    { to: '/', label: 'Home', end: true },
    { to: '/trails', label: 'Trails & GPS' },
    { to: '/feed', label: 'Live Feed' },
    { to: '/alerts', label: 'Safety Alerts' },
    ...(user ? [{ to: '/bookings', label: 'My Bookings' }] : []),
  ];

  return (
    <header className="navbar">
      <div className="container">
        <div className="navbar-inner">
          <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark">
              <Mountain size={19} strokeWidth={2.2} />
            </span>
            <span>
              SAHYADRI <span className="brand-accent">X</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            {user ? (
              <>
                <span className="nav-user-pill">
                  <User size={14} />
                  {user.name.split(' ')[0]}
                </span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                  <LogOut size={15} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/auth" className="btn btn-outline btn-sm">
                  Log in
                </Link>
                <Link to="/auth?mode=register" className="btn btn-primary btn-sm">
                  Sign up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="mobile-drawer">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            {user ? (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ marginTop: '0.4rem' }}
                onClick={handleLogout}
              >
                <LogOut size={15} />
                Logout ({user.name.split(' ')[0]})
              </button>
            ) : (
              <Link
                to="/auth"
                className="btn btn-primary btn-sm"
                style={{ marginTop: '0.4rem' }}
                onClick={() => setMenuOpen(false)}
              >
                Log in / Sign up
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
