import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

// Local, public-homepage captures. Sites that only load a splash/login
// screen still use the original project screenshot as a smaller pan.
const PAGE_PREVIEWS = {
  horizoncapworld: { src: '/projects/horizon-scroll.webp', height: 1470 },
  samagran: { src: '/projects/samagran-scroll.webp', height: 1470 },
  gharmb: { src: '/projects/gharmb-scroll.webp', height: 588 },
  playonsports: { src: '/projects/playon-scroll.webp', height: 1470 },
};

function WorkPreview({ project }) {
  const coverRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [useCover, setUseCover] = useState(false);
  const preview = useCover ? null : PAGE_PREVIEWS[project.id];

  useEffect(() => {
    const cover = coverRef.current;
    if (!cover || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      cover.toggleAttribute('data-in-view', entry.intersectionRatio >= 0.2);
    }, { threshold: 0.2 });
    observer.observe(cover);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="work-card__cover" ref={coverRef} data-paused={paused || undefined} data-ready={ready || undefined} data-long-preview={preview?.height > 1000 || undefined}>
      <img
        className="work-card__preview"
        src={preview?.src ?? project.cover}
        alt={project.name + ' website preview'}
        width={preview ? 840 : 960}
        height={preview?.height ?? 600}
        loading="lazy"
        decoding="async"
        onLoad={() => setReady(true)}
        onError={preview ? () => setUseCover(true) : undefined}
      />
      <button
        className="work-card__playback"
        type="button"
        aria-label={(paused ? 'Resume' : 'Pause') + ' ' + project.name + ' preview'}
        title={paused ? 'Resume preview' : 'Pause preview'}
        onClick={() => setPaused(value => !value)}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={paused ? 'M5 3v10l8-5z' : 'M4 3h3v10H4zm5 0h3v10H9z'} />
        </svg>
      </button>
    </div>
  );
}

export default function ProjectCard({ project }) {
  return (
    <article className="work-card reveal">
      <WorkPreview project={project} />
      <div className="work-card__body">
        <header className="work-card__header">
          <img src={project.icon} alt="" width={32} height={32} loading="lazy" />
          <div>
            <span className="work-card__category">{project.kind}</span>
            <h3>{project.name}</h3>
          </div>
        </header>
        <p className="work-card__summary">{project.summary}</p>
        <details className="work-card__details">
          <summary><span>Project details<span className="work-card__sr"> for {project.name}</span></span><span aria-hidden="true" /></summary>
          <ul className="project-highlights">
            {project.highlights.map(h => <li key={h}><Icon name="check" size={13} />{h}</li>)}
          </ul>
          {project.metrics && (
            <p className="work-card__meta">{project.metrics.map(m => m.value + ' ' + m.label.toLowerCase()).join(' · ')}</p>
          )}
          <p className="work-card__meta">{project.platforms.join(' · ')}</p>
          <p className="work-card__meta">{project.stack.join(' · ')}</p>
        </details>
        <div className="work-card__links">
          {project.links.map(l => (
            <a key={l.href} href={l.href} aria-label={project.name + ' ' + l.label} target="_blank" rel="noopener noreferrer">
              {l.label} <Icon name="arrow-up-right" size={13} />
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
