import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import createPortraitGlass from './portraitGlass';

function easeBetween(value, start, end) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function subscribeTheme(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

const themeSnapshot = () => document.body.dataset.theme;
const initialTheme = () => 'dark';
const base = import.meta.env.BASE_URL + 'story/';
const photo = [
  { theme: 'dark', normal: 'hero-portrait.jpg', future: 'cifi.webp', thumb: 'hero-portrait-thumb.webp' },
  { theme: 'light', normal: 'hero-portrait-light.webp', future: 'cifi-light.webp', thumb: 'hero-portrait-light-thumb.webp' },
];
const anime = [
  { theme: 'dark', normal: 'anim2dark.webp', future: 'anim1dark.webp', thumb: 'anim2dark-thumb.webp' },
  { theme: 'light', normal: 'anim1.webp', future: 'anim2.webp', thumb: 'anim1-thumb.webp' },
];
const masked = [
  { theme: 'dark', normal: 'anim1dark.webp', future: 'anim2dark.webp', thumb: 'anim1dark-thumb.webp' },
  { theme: 'light', normal: 'anim2.webp', future: 'anim1.webp', thumb: 'anim2-thumb.webp' },
];
const avatars = [
  { id: 'photo', label: 'Original', effect: 'the futuristic portrait', portraits: photo },
  { id: 'anime', label: 'Anime', effect: 'the masked anime portrait', portraits: anime },
  { id: 'masked', label: 'Masked', effect: 'the anime portrait with headphones', portraits: masked },
];
const restingPoint = { x: 64, y: 45 };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function pointerPoint(rect, x, y) {
  return { x: clamp(x - rect.left, 0, rect.width), y: clamp(y - rect.top, 0, rect.height) };
}

function setScanCenter(element, x, y) {
  element.style.setProperty('--scan-x', x + '%');
  element.style.setProperty('--scan-y', y + '%');
}

export default function PortraitHero({ openingRef }) {
  const stageRef = useRef(null);
  const baseImages = useRef([]);
  const alternateImages = useRef([]);
  const canvasRef = useRef(null);
  const mediaRef = useRef(null);
  const size = useRef(100);
  const [lensSize, setLensSize] = useState(100);
  const renderer = useRef(undefined);
  const pointer = useRef({
    sample: null, previous: null, frame: 0, lastFrame: 0, movedAt: 0,
    targetX: 0, targetY: 0, vx: 0, vy: 0, axis: { x: 1, y: 0 }, anchor: restingPoint,
  });
  const [scanPinned, setScanPinned] = useState(false);
  const light = useSyncExternalStore(subscribeTheme, themeSnapshot, initialTheme) === 'light';
  const [avatar, setAvatar] = useState(avatars[0]);
  const [pending, setPending] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const loads = useRef(new Map());
  const selection = useRef(0);
  const portraits = avatar.portraits;

  const warmAvatar = (choice) => {
    // The two anime choices use the same four images, just in reverse.
    const key = choice.id === 'photo' ? 'photo' : 'anime';
    const cache = loads.current;
    if (cache.has(key)) return cache.get(key);
    const files = new Set(choice.portraits.flatMap(pair => [pair.normal, pair.future]));
    const images = [...files].map(file => {
      const img = new Image();
      img.fetchPriority = 'low';
      img.src = base + file;
      return img;
    });
    const ready = Promise.all(images.map(img => img.decode())).then(() => images);
    cache.set(key, ready);
    ready.catch(() => cache.delete(key));
    return ready;
  };

  const chooseAvatar = async (choice) => {
    const request = ++selection.current;
    setLoadFailed(false);
    setPending(choice === avatar ? null : choice.id);
    if (choice === avatar) return;
    try {
      await warmAvatar(choice);
      if (request !== selection.current) return;
      setScanPinned(false);
      setAvatar(choice);
    } catch {
      if (request === selection.current) setLoadFailed(true);
    } finally {
      if (request === selection.current) setPending(null);
    }
  };

  const queueGlass = () => {
    const state = pointer.current;
    if (!state.sample || state.frame) return;
    const paint = (time) => {
      state.frame = 0;
      const sample = state.sample;
      if (!sample) return;
      const { element, x, y, preview } = sample;
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const point = preview ? { x: x * rect.width / 100, y: y * rect.height / 100 } : pointerPoint(rect, x, y);
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches;

      // Track the pointer immediately; only the stretch and refraction ease.
      const dt = state.lastFrame ? clamp(time - state.lastFrame, 1, 42) : 16;
      state.lastFrame = time;
      if (!preview && sample !== state.previous) {
        const last = state.previous;
        state.anchor = { x: point.x / rect.width * 100, y: point.y / rect.height * 100 };
        if (last && !last.preview) {
          const dx = x - last.x, dy = y - last.y;
          const distance = Math.hypot(dx, dy);
          if (distance >= 1) {
            const speed = clamp(distance / Math.max(8, sample.stamp - last.stamp) / 1.4, 0, 1);
            state.targetX = dx / distance * speed;
            state.targetY = dy / distance * speed;
            state.movedAt = time;
          }
        }
        state.previous = sample;
      }
      const moving = !preview && !reduce && time - state.movedAt < 48;
      const blend = 1 - Math.exp(-dt / (moving ? 105 : 205));
      state.vx += ((moving ? state.targetX : 0) - state.vx) * blend;
      state.vy += ((moving ? state.targetY : 0) - state.vy) * blend;
      const motion = preview || reduce ? 0 : Math.min(.76, Math.hypot(state.vx, state.vy));
      if (motion > .016) {
        const velocity = Math.hypot(state.vx, state.vy);
        state.axis = { x: state.vx / velocity, y: state.vy / velocity };
      }
      setScanCenter(element, point.x / rect.width * 100, point.y / rect.height * 100);
      if (!reduce && canvasRef.current && renderer.current === undefined) {
        renderer.current = createPortraitGlass(canvasRef.current);
      }
      const active = themeSnapshot() === 'light' ? 1 : 0;
      const drawn = !reduce && renderer.current?.draw(
        [baseImages.current[active], alternateImages.current[active]], rect, point, motion, state.axis, size.current / 100,
      );
      if (drawn) {
        if (!element.hasAttribute('data-glass')) element.dataset.glass = 'true';
        if (!preview && (moving || motion > .018)) state.frame = requestAnimationFrame(paint);
      } else {
        delete element.dataset.glass;
      }
    };
    state.frame = requestAnimationFrame(paint);
  };

  // Decode the small alternate assets after the first visible portrait is ready.
  useEffect(() => {
    let cancelled = false;
    const active = themeSnapshot() === 'light' ? 1 : 0;
    baseImages.current[active]?.decode().catch(() => {}).then(() => {
      if (cancelled) return;
      for (const img of [...baseImages.current, ...alternateImages.current]) {
        img?.decode().catch(() => {});
      }
    });
    return () => { cancelled = true; };
  }, []);

  // Keep both optimized pairs mounted and warm. Invalidate the old glass frame
  // even if the user changes theme with the keyboard while hovering.
  useLayoutEffect(() => {
    const media = mediaRef.current;
    if (!media) return;
    delete media.dataset.glass;
    const state = pointer.current;
    cancelAnimationFrame(state.frame);
    state.frame = 0;
    queueGlass();
  }, [light, avatar]);

  const moveScan = (event) => {
    if (event.pointerType === 'touch') return;
    const { currentTarget: element, clientX: x, clientY: y, timeStamp: stamp } = event;
    pointer.current.sample = { element, x, y, stamp };
    if (!element.hasAttribute('data-scan-hover')) element.dataset.scanHover = 'true';
    queueGlass();
  };

  const stopGlass = (element) => {
    const state = pointer.current;
    cancelAnimationFrame(state.frame);
    state.frame = state.lastFrame = state.movedAt = 0;
    state.sample = state.previous = null;
    state.vx = state.vy = state.targetX = state.targetY = 0;
    delete element.dataset.glass;
  };

  const clearHover = (event) => {
    stopGlass(event.currentTarget);
    delete event.currentTarget.dataset.scanHover;
  };

  const previewSize = () => {
    const element = mediaRef.current;
    if (!element) return;
    const { anchor } = pointer.current;
    const x = clamp(anchor.x, 31, 75), y = clamp(anchor.y, 26, 63);
    pointer.current.sample = { element, x, y, preview: true };
    element.dataset.sizePreview = 'true';
    queueGlass();
  };

  const finishSize = () => {
    const element = mediaRef.current;
    if (!element) return;
    delete element.dataset.sizePreview;
    if (pointer.current.sample?.preview) stopGlass(element);
  };

  const changeSize = (event) => {
    const next = event.currentTarget.valueAsNumber;
    size.current = next;
    setLensSize(next);
    previewSize();
  };

  const toggleScan = (event) => {
    if (event.detail !== 0 && event.nativeEvent.pointerType === 'mouse') return;
    if (!scanPinned) {
      const element = event.currentTarget;
      const rect = element.getBoundingClientRect();
      const point = pointerPoint(rect, event.clientX, event.clientY);
      setScanCenter(element, event.detail === 0 ? restingPoint.x : point.x / rect.width * 100,
        event.detail === 0 ? restingPoint.y : point.y / rect.height * 100);
    }
    setScanPinned(!scanPinned);
  };

  useEffect(() => {
    const state = pointer.current;
    return () => {
      cancelAnimationFrame(state.frame);
      selection.current += 1;
      renderer.current?.destroy();
      renderer.current = undefined;
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const opening = openingRef.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!stage || !opening) return undefined;

    let raf = null;
    let lastProgress = -1;

    const update = () => {
      raf = null;
      if (motion.matches) return;

      const { top, bottom } = opening.getBoundingClientRect();
      const start = Math.max(0, top + window.scrollY);
      const stickyTravel = bottom + window.scrollY - stage.offsetHeight - start;
      const travel = Math.max(1, stickyTravel > 1 ? stickyTravel : stage.offsetHeight);
      const progress = Math.max(0, Math.min(1, (window.scrollY - start) / (travel * 0.9)));
      if (progress === lastProgress) return;

      opening.style.setProperty('--portrait-blur', easeBetween(progress, 0.03, 0.58));
      opening.style.setProperty('--portrait-opacity', 1 - easeBetween(progress, 0.15, 0.64));
      opening.style.setProperty('--portrait-controls-visibility', progress < 0.42 ? 'visible' : 'hidden');
      opening.style.setProperty('--opening-title-opacity', 1 - easeBetween(progress, 0.08, 0.45));
      opening.style.setProperty('--opening-intro-opacity', easeBetween(progress, 0.57, 0.88));
      opening.style.setProperty('--opening-intro-visibility', progress > 0.57 ? 'visible' : 'hidden');
      lastProgress = progress;
    };

    const scheduleUpdate = () => {
      if (raf === null && !motion.matches) raf = requestAnimationFrame(update);
    };

    const resize = new ResizeObserver(scheduleUpdate);
    resize.observe(opening);
    resize.observe(stage);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    motion.addEventListener('change', scheduleUpdate);
    scheduleUpdate();

    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      resize.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      motion.removeEventListener('change', scheduleUpdate);
      for (const property of ['--portrait-blur', '--portrait-opacity', '--portrait-controls-visibility', '--opening-title-opacity', '--opening-intro-opacity', '--opening-intro-visibility']) {
        opening.style.removeProperty(property);
      }
    };
  }, [openingRef]);

  return (
    <div className="story-portrait-stage" ref={stageRef}>
      <button
        ref={mediaRef}
        className="story-portrait-media"
        style={{ '--lens-scale': lensSize / 100 }}
        type="button"
        data-avatar={avatar.id}
        aria-label={'Reveal ' + avatar.effect + ' of Deepak Kumar'}
        aria-pressed={scanPinned}
        onPointerEnter={moveScan}
        onPointerMove={moveScan}
        onPointerLeave={clearHover}
        onPointerCancel={clearHover}
        onClick={toggleScan}
        onBlur={() => setScanPinned(false)}
      >
        {portraits.map(({ theme, normal }, i) => (
          <img key={theme} ref={img => { baseImages.current[i] = img; }} onLoad={queueGlass}
            data-portrait-theme={theme} className="story-portrait-base" src={base + normal}
            width={896} height={1152} fetchPriority={(light ? 1 : 0) === i ? 'high' : 'low'}
            decoding="async" draggable={false}
            alt={avatar.label + ' portrait of Deepak Kumar in profile'} />
        ))}
        <span className="story-portrait-scan" aria-hidden="true">
          <span className="story-portrait-water">
            {portraits.map(({ theme, future }, i) => (
              <img key={theme} ref={img => { alternateImages.current[i] = img; }} onLoad={queueGlass}
                data-portrait-theme={theme} src={base + future} width={896} height={1152}
                fetchPriority="low" decoding="async" draggable={false} alt="" />
            ))}
          </span>
        </span>
        <canvas ref={canvasRef} className="story-portrait-glass" aria-hidden="true" />
      </button>
      <div className="story-avatar-picker" role="group" aria-label="Choose an avatar">
        <span className="story-avatar-picker__label" aria-hidden="true">AVATAR</span>
        <div className="story-avatar-picker__options">
          {avatars.map(choice => (
            <button key={choice.id} type="button" className="story-avatar-picker__choice"
              aria-label={choice.label} title={choice.label} aria-pressed={avatar === choice}
              data-loading={pending === choice.id || undefined}
              onPointerEnter={() => void warmAvatar(choice).catch(() => {})}
              onFocus={() => void warmAvatar(choice).catch(() => {})}
              onClick={() => void chooseAvatar(choice)}>
              {choice.portraits.map(({ theme, thumb }) => (
                <img key={theme} src={base + thumb} data-portrait-theme={theme}
                  width={112} height={112} fetchPriority="low" decoding="async" alt="" />
              ))}
            </button>
          ))}
        </div>
        {loadFailed && <span className="story-avatar-picker__error" role="status">Couldn't load. Try again.</span>}
      </div>
      <label className="story-lens-meter" style={{ '--lens-fill': (lensSize - 60) + '%' }}>
        <span className="story-lens-meter__channel">
          <svg className="story-lens-meter__hud" viewBox="0 0 48 173" aria-hidden="true">
            <path className="hud-frame" d="M8 134.9V27L20 6h15l5 5v123.9" />
            <path className="hud-secondary" d="M5 126V26L17 5M43 16v29m0 55v25M12 29V113m23-68v48M19 10h13" />
            <path className="hud-emphasis" d="M8 46V27L20 6h10M40 106v19" />
            <path className="hud-secondary" d="M30 56h4m-4 9h4m-4 9h4m-4 9h4m-4 9h4" />
            <circle className="hud-outer" cx="24" cy="150" r="22" />
            <circle className="hud-halo" cx="24" cy="150" r="20.5" pathLength="100" strokeDasharray="13 14 11 18 7 16 7 14" />
            <circle className="hud-ticks" cx="24" cy="150" r="18" />
            <circle className="hud-inner" cx="24" cy="150" r="15" />
            <circle className="hud-progress" cx="24" cy="150" r="15" pathLength="100"
              strokeDasharray={(lensSize - 60) + ' 100'} transform="rotate(-90 24 150)" />
            <text className="hud-number" x="24" y="151">{lensSize}%</text>
            <text className="hud-label" x="24" y="158">LENS</text>
          </svg>
          <span className="story-lens-meter__blocks" aria-hidden="true">
            {Array.from({ length: 10 }, (_, index) => (
              <span key={index} className="story-lens-meter__block"
                data-filled={index < Math.round((lensSize - 60) / 10)} />
            ))}
          </span>
          <span className="story-lens-meter__rail" aria-hidden="true" />
          <input type="range" min="60" max="160" step="5" value={lensSize}
            aria-label="Glass lens size" aria-orientation="vertical" aria-valuetext={lensSize + '%'}
            onFocus={previewSize} onBlur={finishSize} onChange={changeSize}
            onPointerDown={previewSize} onPointerCancel={finishSize} />
        </span>
      </label>
    </div>
  );
}
