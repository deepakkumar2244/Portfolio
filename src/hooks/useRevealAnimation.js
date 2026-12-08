import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Reveal-on-scroll for `.reveal` elements and children of `[data-stagger]`.
 * Mounted once in Layout; a MutationObserver picks up elements rendered later
 * (route changes, portfolio filters).
 */
export default function useRevealAnimation() {
  const { pathname } = useLocation();

  useEffect(() => {
    const root = document.querySelector('main');
    if (!root) return undefined;

    const supportsIO = 'IntersectionObserver' in window;
    const io = supportsIO
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                io.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        )
      : null;

    const scan = () => {
      root.querySelectorAll('[data-stagger]').forEach((group) => {
        Array.from(group.children).forEach((child, i) => {
          if (child.classList.contains('reveal')) return;
          child.style.transitionDelay = `${Math.min(i, 8) * 70}ms`;
          child.classList.add('reveal');
        });
      });
      root.querySelectorAll('.reveal:not(.visible):not([data-observed])').forEach((el) => {
        el.setAttribute('data-observed', '');
        if (io) io.observe(el);
        else el.classList.add('visible');
      });
    };

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io?.disconnect();
      root.querySelectorAll('[data-observed]').forEach((el) => el.removeAttribute('data-observed'));
    };
  }, [pathname]);
}
