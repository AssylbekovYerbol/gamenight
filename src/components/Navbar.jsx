import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import OnlineBadge from './OnlineBadge';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { ids } = useFavorites();
  const { canInstall, install } = useInstallPrompt();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const close = () => setOpen(false);

  async function handleLogout() {
    close();
    await logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={close}>GameNight</Link>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="main-nav" className={`nav ${open ? 'is-open' : ''}`} aria-label="Main">
          <NavLink to="/games" onClick={close}>Games</NavLink>
          {user && <NavLink to="/nights" onClick={close}>My nights</NavLink>}
          {user && <NavLink to="/dashboard" onClick={close}>Dashboard</NavLink>}
          <NavLink to="/about" onClick={close}>About</NavLink>
          {user ? (
            <>
              <NavLink to="/profile" onClick={close}>♥ {ids.length} · {user.displayName || 'Profile'}</NavLink>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>Log in</NavLink>
              <Link to="/signup" className="btn" onClick={close}>Sign up</Link>
            </>
          )}
          {canInstall && <button type="button" className="btn btn-ghost" onClick={install}>Install app</button>}
          <OnlineBadge />
        </nav>
      </div>
    </header>
  );
}
