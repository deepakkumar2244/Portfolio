
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../../data/projects';
import { PAGE_PREVIEWS } from '../../data/pagePreviews';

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
      <div className="story-card-frame">
        <div
          className="story-card-ambient"
          aria-hidden="true"
          style={{ backgroundImage: 'url(' + project.cover + ')' }}
        />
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


export default function WorkGallery() {
  const track = useRef(null);
  const lastScroll = useRef(0);
  const [galleryInView, setGalleryInView] = useState(false);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [active, setActive] = useState(0);
  const [liveId, setLiveId] = useState(null);
  const count = PROJECTS.length;
  const scrollToProject = useCallback((index, instant = false) => {
    const element = track.current;
    const card = element?.children[index];
    if (!card) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollTo({ left: card.offsetLeft - element.firstElementChild.offsetLeft, behavior: reduce || instant ? 'instant' : 'smooth' });
  }, []);
  const syncProject = (event) => {
    lastScroll.current = performance.now();
    const element = event.currentTarget;
    const start = element.firstElementChild.offsetLeft;
    const at = element.scrollLeft;
    let nearest = 0;
    for (let i = 1; i < element.children.length; i++) {
      if (Math.abs(element.children[i].offsetLeft - start - at) <
          Math.abs(element.children[nearest].offsetLeft - start - at)) nearest = i;
    }
    setActive(at >= element.scrollWidth - element.clientWidth - 2 ? element.children.length - 1 : nearest);
  };


  useEffect(() => {
    const element = track.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      setGalleryInView(entry.intersectionRatio >= .42);
    }, { threshold: .42 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!galleryInView || carouselPaused || liveId) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => {
      const gallery = track.current?.closest('.story-work');
      if (!gallery) return;
      if (motion.matches || document.hidden || gallery.matches(':hover, :focus-within') || performance.now() - lastScroll.current < 1000) return;
      scrollToProject((active + 1) % count, active + 1 === count);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [active, carouselPaused, count, galleryInView, liveId, scrollToProject]);

  return (
    <section id="selected-work" className="story-work" data-shape="ribbon" data-particle-opacity="0.15" aria-labelledby="selected-heading">
      <div className="story-work-head">
        <div>
          <h2 id="selected-heading">Selected work</h2>
        </div>
        <div className="story-work-controls">
          <button type="button" className="story-work-playback" onClick={() => setCarouselPaused(value => !value)} aria-label={carouselPaused ? "Resume carousel" : "Pause carousel"} title={carouselPaused ? "Resume carousel" : "Pause carousel"}>
            {carouselPaused ? <span aria-hidden="true">&#9654;</span> : <span aria-hidden="true">&#8545;</span>}
          </button>
          <button type="button" onClick={() => scrollToProject(active - 1)} disabled={active === 0} aria-label="Previous project">&larr;</button>
          <span className="story-label" aria-live="polite">{String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
          <button type="button" onClick={() => scrollToProject(active + 1)} disabled={active === count - 1} aria-label="Next project">&rarr;</button>
        </div>
      </div>
      <div className="story-work-track" ref={track} onScroll={syncProject}>
        {PROJECTS.map(p => (
          <GalleryCard
            key={p.id}
            project={p}
            live={liveId === p.id}
            onToggleLive={() => setLiveId(current => current === p.id ? null : p.id)}
          />
        ))}
      </div>
      <Link to="/portfolio" className="story-work-all tech-inline-link">Explore all projects &rarr;</Link>
    </section>
  );
}
