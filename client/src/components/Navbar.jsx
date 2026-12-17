import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import Logo from './Logo.jsx';
import { IconGrid, IconList, IconPlus, IconSun, IconMoon, IconLogout } from './Icons.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const initial = (user?.name || '?').trim().charAt(0).toUpperCase();

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/dashboard" className="brand" aria-label="Dosewise home">
          <Logo />
          <span>Dosewise</span>
        </Link>

        <nav className="nav-links" aria-label="Main">
          <NavLink to="/dashboard" className="nav-link"><IconGrid size={18} /><span>Today</span></NavLink>
          <NavLink to="/medicines" end className="nav-link"><IconList size={18} /><span>All medicines</span></NavLink>
          <NavLink to="/medicines/new" className="nav-link"><IconPlus size={18} /><span>Add</span></NavLink>
        </nav>

        <div className="nav-right">
          <button className="icon-btn" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title="Switch theme">
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
          <Link to="/profile" className="user-chip" title="Your profile">
            <span className="avatar">{initial}</span>
            <span className="user-name">{user?.name}</span>
          </Link>
          <button className="icon-btn" onClick={logout} aria-label="Log out" title="Log out">
            <IconLogout />
          </button>
        </div>
      </div>
    </header>
  );
}
