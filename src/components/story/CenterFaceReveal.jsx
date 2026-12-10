import { useEffect, useRef, useState } from 'react';
import createPortraitGlass from './portraitGlass';

const root = import.meta.env.BASE_URL + 'story/';
const themes = ['dark', 'light'];
const clamp = (n, max) => Math.max(0, Math.min(n, max));

export default function CenterFaceReveal() {
  const portrait = useRef(null);
  const canvas = useRef(null);
  const originals = useRef([]);
  const cyborgs = useRef([]);
  const engine = useRef(undefined);
  const sample = useRef(null);
  const frame = useRef(0);
  const [pinned, setPinned] = useState(false);

  function draw() {
    frame.current = 0;
    const button = portrait.current;
    if (!button || !sample.current) return;
    const { x, y, axis, motion } = sample.current;
    const rect = button.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const point = { x: clamp(x - rect.left, rect.width), y: clamp(y - rect.top, rect.height) };
    button.style.setProperty('--face-x', (point.x / rect.width * 100) + '%');
    button.style.setProperty('--face-y', (point.y / rect.height * 100) + '%');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches;
    if (!reduced && engine.current === undefined) engine.current = createPortraitGlass(canvas.current);
    const active = Number(document.body.dataset.theme === 'light');
    const success = !reduced && engine.current?.draw(
      [originals.current[active], cyborgs.current[active]], rect, point, motion, axis, 1.15,
    );
    button.toggleAttribute('data-glass', Boolean(success));
  }

  function queue() {
    if (sample.current && !frame.current) frame.current = requestAnimationFrame(draw);
  }

  function move(event) {
    if (event.pointerType === 'touch') return;
    const last = sample.current;
    const x = event.clientX, y = event.clientY;
    const dx = last ? x - last.x : 0, dy = last ? y - last.y : 0;
    const distance = Math.hypot(dx, dy);
    const dt = last ? Math.max(12, event.timeStamp - last.time) : 16;
    sample.current = {
      x, y, time: event.timeStamp,
      axis: distance > .5 ? { x: dx / distance, y: dy / distance } : (last?.axis ?? { x: 1, y: 0 }),
      motion: Math.min(.85, distance / dt / 1.55),
    };
    event.currentTarget.setAttribute('data-hovering', '');
    queue();
  }

  function clear(event) {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    sample.current = null;
    event.currentTarget.removeAttribute('data-glass');
    event.currentTarget.removeAttribute('data-hovering');
  }

  function toggle(event) {
    if (event.detail !== 0 && event.nativeEvent.pointerType === 'mouse') return;
    const button = event.currentTarget;
    // The resting lens sits over the cybernetic cheek; tap anywhere to toggle.
    button.style.setProperty('--face-x', '62%');
    button.style.setProperty('--face-y', '51%');
    setPinned(value => !value);
  }

  useEffect(() => {
    const button = portrait.current;
    const syncTheme = new MutationObserver(() => {
      // Remove the old-theme shader frame; CSS retains the same local reveal.
      button.removeAttribute('data-glass');
    });
    syncTheme.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      syncTheme.disconnect();
      cancelAnimationFrame(frame.current);
      engine.current?.destroy();
      engine.current = undefined;
    };
  }, []);

  return (
    <button type="button" className="center-face-reveal" ref={portrait}
      aria-label="Reveal Deepak Kumar’s half-cyborg portrait" aria-pressed={pinned}
      onPointerEnter={move} onPointerMove={move} onPointerLeave={clear}
      onPointerCancel={clear} onClick={toggle} onBlur={() => setPinned(false)}>
      {themes.map((theme, index) => (
        <img key={theme} className="center-face-reveal__original" data-face-theme={theme}
          src={root + 'center-reach-normal-' + theme + '.webp'} ref={image => { originals.current[index] = image; }}
          alt="Front-facing portrait of Deepak Kumar" width="896" height="720" loading="lazy" decoding="async"
          draggable={false} onLoad={queue} />
      ))}
      <span className="center-face-reveal__alternate" aria-hidden="true">
        {themes.map((theme, index) => (
          <img key={theme} data-face-theme={theme}
            src={root + 'center-reach-cyborg-' + theme + '.webp'} ref={image => { cyborgs.current[index] = image; }}
            alt="" width="896" height="720" loading="lazy" decoding="async" draggable={false} onLoad={queue} />
        ))}
      </span>
      <canvas className="center-face-reveal__water" ref={canvas} aria-hidden="true" />
    </button>
  );
}
