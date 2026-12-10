
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../../data/projects';

export default function WorkGallery() {
  const track = useRef(null);
  const [active, setActive] = useState(0);
  const count = PROJECTS.length;
  const scrollToProject = (index) => {
    const element = track.current;
    const card = element?.children[index];
    if (!card) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollTo({ left: card.offsetLeft - element.firstElementChild.offsetLeft, behavior: reduce ? 'instant' : 'smooth' });
  };
  const syncProject = (event) => {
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

  return (
    <section id="selected-work" className="story-work" data-shape="ribbon" data-particle-opacity="0.15" aria-labelledby="selected-heading">
      <div className="story-work-head">
        <div>
          <h2 id="selected-heading">Selected work</h2>
        </div>
        <div className="story-work-controls">
          <button type="button" onClick={() => scrollToProject(active - 1)} disabled={active === 0} aria-label="Previous project">&larr;</button>
          <span className="story-label" aria-live="polite">{String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
          <button type="button" onClick={() => scrollToProject(active + 1)} disabled={active === count - 1} aria-label="Next project">&rarr;</button>
        </div>
      </div>
      <div className="story-work-track" ref={track} onScroll={syncProject}>
        {PROJECTS.map(p => (
          <a key={p.id} className="story-card" href={p.links[0].href} target="_blank" rel="noopener noreferrer" style={{ '--frame': p.accent }}>
            <div className="story-card-frame"><img src={p.cover} alt={p.name + ' website'} loading="lazy" /></div>
            <div className="story-card-meta"><span>{p.name}</span><span>{p.kind}</span></div>
          </a>
        ))}
      </div>
      <Link to="/portfolio" className="story-work-all tech-inline-link">Explore all projects &rarr;</Link>
    </section>
  );
}
