import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import useTheme from '../hooks/useTheme';
import Icon from './Icon';
import BrandWordmark from './BrandWordmark';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/portfolio', label: 'Work' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [openPath, setOpenPath] = useState(null);
  const { pathname } = useLocation();
  // The menu closes itself on navigation: it is only open for the path it was opened on.
  const menuOpen = openPath === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <header className={`nav-wrap${scrolled ? ' is-scrolled' : ''}`}>
      <nav className="nav glass" aria-label="Main">
        <BrandWordmark />

        <ul className="nav-links">
          {LINKS.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end}>{l.label}</NavLink>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <button type="button" className="icon-btn" aria-label={themeLabel} title={themeLabel} onClick={toggleTheme}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
          </button>
          <Link to="/contact" className="btn btn-primary btn-sm nav-cta">Let's talk</Link>
          <button
            type="button"
            className="icon-btn nav-toggle"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setOpenPath(menuOpen ? null : pathname)}
          >
            <Icon name={menuOpen ? 'x' : 'menu'} size={18} />
          </button>
        </div>
      </nav>

      <div className={`mobile-menu glass${menuOpen ? ' is-open' : ''}`}>
        {LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
        ))}
        <Link to="/contact" className="btn btn-primary">Let's talk</Link>
      </div>
    </header>
  );
}
