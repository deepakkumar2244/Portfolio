import { useEffect, useState } from 'react';
import Icon from './Icon';

export default function ScrollTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      className={`scroll-top glass${visible ? ' is-visible' : ''}`}
      aria-label="Back to top"
      onClick={() => (window.__lenis ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: 'smooth' }))}
    >
      <Icon name="arrow-up" size={18} />
    </button>
  );
}
