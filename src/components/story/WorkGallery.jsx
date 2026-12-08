import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../../data/projects';

/**
 * Pinned horizontal gallery: the section is as tall as the track is wide,
 * so vertical scrolling slides the project frames sideways.
 */
export default function WorkGallery({ shape = 'ribbon', y = 0.5 }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return undefined;
    let distance = 0;
    let raf = 0;

    const layout = () => {
      distance = Math.max(0, track.scrollWidth - window.innerWidth);
      section.style.height = `${distance + window.innerHeight * 1.15}px`;
    };
    const update = () => {
      const top = section.getBoundingClientRect().top;
      const p = distance ? Math.min(1, Math.max(0, -top / distance)) : 0;
      track.style.transform = `translate3d(${-p * distance}px, 0, 0)`;
      setActive(Math.min(PROJECTS.length - 1, Math.round(p * (PROJECTS.length - 1))));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    layout();
    update();
    const ro = new ResizeObserver(() => { layout(); update(); });
    ro.observe(track);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section className="story-work" ref={sectionRef} data-shape={shape} data-y={y}>
      <div className="story-work-pin">
        <div className="story-work-head">
          <span className="story-label">Selected work</span>
          <span className="story-label">
            {String(active + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}
          </span>
        </div>
        <div className="story-work-track" ref={trackRef}>
          {PROJECTS.map((p) => (
            <a
              key={p.id}
              className="story-card"
              href={p.links[0].href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ '--frame': p.accent }}
            >
              <div className="story-card-frame">
                <img src={p.cover} alt={`${p.name} website`} loading="lazy" />
              </div>
              <div className="story-card-meta">
                <span>{p.name}</span>
                <span>{p.kind}</span>
              </div>
            </a>
          ))}
          <div className="story-card-end">
            <p>Seven platforms live in production, with lakhs of users between them.</p>
            <Link to="/portfolio" className="story-link">Explore every project →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
