import { useCallback, useState } from 'react';

const preference = '(prefers-reduced-motion: reduce), (forced-colors: active)';
let blurAnimation;

function switchTheme(next) {
  const body = document.body;
  blurAnimation?.cancel();

  if (!window.matchMedia(preference).matches && window.CSS?.supports('backdrop-filter', 'blur(3px)') && typeof body.animate === 'function') {
    const veil = document.createElement('div');
    veil.className = 'theme-blur';
    veil.setAttribute('aria-hidden', 'true');
    body.append(veil);
    blurAnimation = veil.animate([
      { backdropFilter: 'blur(3.5px)', opacity: .94 },
      { backdropFilter: 'blur(0px)', opacity: 0 },
    ], { duration: 200, easing: 'cubic-bezier(.2,.6,.35,1)', fill: 'both' });
    const remove = () => veil.remove();
    blurAnimation.onfinish = remove;
    blurAnimation.oncancel = remove;
    blurAnimation.finished.then(remove, remove);
  }

  body.dataset.theme = next;
  const favicon = document.getElementById('portfolio-favicon');
  if (favicon) favicon.href = import.meta.env.BASE_URL + 'brand/logo-' + (next === 'light' ? 'black' : 'white') + '.png';
  try {
    localStorage.setItem('dk-theme', next);
  } catch {
    // The theme still changes when persistent storage is blocked.
  }
}

export default function useTheme() {
  const [theme, setTheme] = useState(() => (document.body.dataset.theme === 'light' ? 'light' : 'dark'));
  const toggleTheme = useCallback(() => {
    const next = document.body.dataset.theme === 'light' ? 'dark' : 'light';
    switchTheme(next);
    setTheme(next);
  }, []);

  return { theme, toggleTheme };
}
