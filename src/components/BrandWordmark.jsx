import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function BrandWordmark() {
  return (
    <Link to="/" className="brand portfolio-wordmark" aria-label="Deepak Kumar, home">
      <Logo size="var(--portfolio-wordmark-initial)" className="brand-mark portfolio-wordmark__initial" />
      {/* <span className="brand-name" aria-hidden="true">eepak<span>.k</span></span> */}
    </Link>
  );
}
