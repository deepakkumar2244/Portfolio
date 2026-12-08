import { Link } from 'react-router-dom';
import Icon from './Icon';
import BrandWordmark from './BrandWordmark';
import { SOCIALS } from '../data/profile';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-inner glass">
          <div className="footer-brand">
            <BrandWordmark />
            <p>
              Full Stack &amp; Blockchain Engineer building production platforms, from smart contracts and APIs to
              apps, admin panels and cloud.
            </p>
            <div className="social-row">
              {SOCIALS.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label={s.label} title={s.label}>
                  <Icon name={s.icon} size={17} />
                </a>
              ))}
            </div>
          </div>
          <div className="footer-col">
            <span className="mono-label">Navigate</span>
            <Link to="/portfolio">Work</Link>
            <Link to="/services">Services</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <div className="footer-col">
            <span className="mono-label">Contact</span>
            <a href="mailto:kumar041232@gmail.com">kumar041232@gmail.com</a>
            <a href="tel:+918273243959">+91 82732 43959</a>
            <a href="https://wa.me/918273243959" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <span className="footer-muted">Agra, India · IST</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Deepak Kumar</span>
          <span className="status"><span className="status-dot" /> Open to select projects</span>
        </div>
      </div>
    </footer>
  );
}
