
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../../data/projects';
import { PAGE_PREVIEWS } from '../../data/pagePreviews';
import WorkDna from './WorkDna';
import WorkCardFrame from '../WorkCardFrame';
import { CARD_FRAME_STYLE } from '../workCardOutlineGeometry';
import './work-gallery.css';

// Only full public pages that can be scrolled inside a sandboxed frame.
const LIVE_PROJECTS = new Set(['horizoncapworld', 'samagran', 'gharmb', 'playonsports']);

function GalleryCard({ project, live, onToggleLive }) {
  const viewport = useRef(null);
  const [paused, setPaused] = useState(false);
  const [useCover, setUseCover] = useState(false);
  const href = project.links.find(link => link.type === 'web')?.href;
  const preview = (!useCover && PAGE_PREVIEWS[project.id]?.src) || project.cover;

  useEffect(() => {
    const element = viewport.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute('data-playing', entry.intersectionRatio >= 0.45);
    }, { threshold: 0.45 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <article className="story-card">
      <div className="story-card-frame" style={CARD_FRAME_STYLE}>
        <div
          className="story-card-ambient"
          aria-hidden="true"
          style={{ backgroundImage: 'url(' + project.cover + ')' }}
        />
        <WorkCardFrame />
        <div className="story-card-viewport" ref={viewport} data-paused={paused || undefined}>
          {live ? (
            <iframe
              className="story-card-live"
              title={project.name + ' live website preview'}
              src={href}
              sandbox="allow-scripts allow-same-origin"
              referrerPolicy="no-referrer"
              data-lenis-prevent
            />
          ) : (
            <a className="story-card-capture" href={href} target="_blank" rel="noopener noreferrer" aria-label={'Open ' + project.name + ' website'}>
              <img
                src={preview}
                alt=""
                width="960"
                height="600"
                loading="lazy"
                decoding="async"
                onError={preview === project.cover ? undefined : () => setUseCover(true)}
              />
            </a>
          )}
        </div>
      </div>
      <div className="story-card-meta"><span>{project.name}</span><span>{project.kind}</span></div>
      <div className="story-card-actions">
        <button type="button" className="story-card-playback" disabled={live} onClick={() => setPaused(value => !value)}>
          {paused ? 'Resume preview' : 'Pause preview'}
        </button>
        {href && LIVE_PROJECTS.has(project.id) && (
          <button
            type="button"
            aria-pressed={live}
            onClick={onToggleLive}
          >
            {live ? 'Back to preview' : 'Live preview'}
          </button>
        )}
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={project.name + ' website'}>Visit site &#8599;</a>
      </div>
    </article>
  );
}


const SCROLL_MODE = '(min-height: 660px) and (prefers-reduced-motion: no-preference)';

export default function WorkGallery() {
  const gallery = useRef(null);
  const stage = useRef(null);
  const track = useRef(null);
  const scrollRun = useRef(0);
  const [active, setActive] = useState(0);
  const [liveId, setLiveId] = useState(null);
  const count = PROJECTS.length;

  useEffect(() => {
    const root = gallery.current, pin = stage.current, rail = track.current;
    if (!root || !pin || !rail) return;
    const mode = window.matchMedia(SCROLL_MODE);
    let frame = 0;
    const insets = () => parseFloat(getComputedStyle(pin).top) || 0;
    const render = () => {
      frame = 0;
      if (!scrollRun.current) return;
      const p = Math.min(1, Math.max(0, (insets() - root.getBoundingClientRect().top) / scrollRun.current));
      const left = p * (rail.scrollWidth - rail.clientWidth);
      if (Math.abs(rail.scrollLeft - left) > .75) rail.scrollLeft = left;
    };
    const update = () => { if (!frame) frame = requestAnimationFrame(render); };
    const measure = () => {
      const travel = rail.scrollWidth - rail.clientWidth;
      const fits = window.innerHeight - 100 >= pin.offsetHeight;
      const run = mode.matches && fits && travel > 1 ? Math.min(2700, Math.max(1040, travel * .69)) : 0;
      scrollRun.current = run;
      root.toggleAttribute('data-scroll-linked', !!run);
      root.style.setProperty('--work-run', run + 'px');
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    observer.observe(pin);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    mode.addEventListener('change', measure);
    measure();
    return () => {
      observer.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', measure);
      mode.removeEventListener('change', measure);
    };
  }, []);

  const scrollToProject = (index) => {
    const rail = track.current, root = gallery.current, pin = stage.current;
    const card = rail?.children[index];
    if (!card || !root || !pin) return;
    const left = card.offsetLeft - rail.firstElementChild.offsetLeft;
    if (!scrollRun.current) {
      rail.scrollTo({ left, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      return;
    }
    const progress = Math.min(1, left / Math.max(1, rail.scrollWidth - rail.clientWidth));
    const inset = parseFloat(getComputedStyle(pin).top) || 0;
    const top = root.getBoundingClientRect().top + window.scrollY - inset + progress * scrollRun.current;
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: .55, force: true });
    else window.scrollTo({ top, behavior: 'smooth' });
  };
  const syncProject = ({ currentTarget: rail }) => {
    const start = rail.firstElementChild.offsetLeft;
    let nearest = 0;
    for (let i = 1; i < rail.children.length; i++) {
      if (Math.abs(rail.children[i].offsetLeft - start - rail.scrollLeft) <
          Math.abs(rail.children[nearest].offsetLeft - start - rail.scrollLeft)) nearest = i;
    }
    setActive(nearest);
  };

  return (
    <section id="selected-work" className="story-work" ref={gallery} aria-labelledby="selected-heading">
      <div className="story-work-stage" ref={stage}>
        <WorkDna />
        <div className="story-work-head">
          <h2 id="selected-heading">Selected work</h2>
          <div className="story-work-controls">
            <button type="button" onClick={() => scrollToProject(active - 1)} disabled={active === 0} aria-label="Previous project">&larr;</button>
            <span className="story-label">{String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
            <button type="button" onClick={() => scrollToProject(active + 1)} disabled={active === count - 1} aria-label="Next project">&rarr;</button>
          </div>
        </div>
        <div className="story-work-track" ref={track} onScroll={syncProject}>
          {PROJECTS.map(p => (
            <GalleryCard key={p.id} project={p} live={liveId === p.id}
              onToggleLive={() => setLiveId(current => current === p.id ? null : p.id)} />
          ))}
        </div>
        <div className="story-work-all">
          <Link to="/portfolio" className="tech-inline-link">Explore all projects &rarr;</Link>
          <span className="story-work-hint">Scroll to explore <span aria-hidden="true">&darr;</span></span>
        </div>
      </div>
    </section>
  );
}
