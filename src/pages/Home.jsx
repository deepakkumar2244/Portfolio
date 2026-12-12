import { Suspense, lazy, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import '../components/story/particle-story.css';
import PortraitHero from '../components/story/PortraitHero';
import NorthlineMigration from './NorthlineMigration';
import WorkGallery from '../components/story/WorkGallery';
import { SOCIALS } from '../data/profile';

const ParticleField = lazy(() => import('../components/story/ParticleField'));

export default function Home() {
  const openingRef = useRef(null);

  useEffect(() => {
    document.body.classList.add('is-story');
    const hash = window.location.hash;
    const sectionId = hash === '#selected-work' ? 'selected-work' : hash === '#ai-automation' ? 'ai-automation' : 'northline-migration';
    const jump = ['#center-face', '#ai-automation', '#northline-migration', '#selected-work'].includes(hash)
      ? requestAnimationFrame(() => {
          const target = document.getElementById(sectionId);
          if (!target) return;
          // Chapter anchor lives after the sticky viewport in the scroll track.
          const stage = sectionId === 'ai-automation' ? document.querySelector('.migration__stage') : null;
          const top = window.scrollY + target.getBoundingClientRect().top - (stage?.offsetHeight ?? 0) - (sectionId === 'selected-work' ? 86 : 0);
          if (window.__lenis) window.__lenis.scrollTo(top, { immediate: true, force: true });
          else window.scrollTo({ top, behavior: 'instant' });
        })
      : 0;
    return () => {
      cancelAnimationFrame(jump);
      document.body.classList.remove('is-story');
    };
  }, []);

  return (
    <div className="story">
      <Suspense fallback={null}>
        <ParticleField />
      </Suspense>

      <div className="story-opening story-opening--avatar" ref={openingRef} data-shape="dust" data-particle-opacity="0">
        <PortraitHero openingRef={openingRef} />
        <div className="story-opening-content">
          <section className="story-section story-hero">
            <div className="story-hero-name">
              <h1>Deepak Kumar</h1>
              <p>Full Stack &amp; Blockchain Engineer</p>
            </div>
            <span className="story-scroll">Scroll to explore</span>
          </section>

        </div>
      </div>

      {/* 03 — reach */}
      <NorthlineMigration />

      {/* 04 — location */}
      {/* 05 — approach */}
      {/* 06 — work (pinned horizontal) */}
      <WorkGallery />

      {/* 07 — more */}
      {/* 08 — contact */}
      <section className="story-section story-contact" data-particle-wide data-shape="dust" data-particle-opacity="0.28">
        <div className="reveal">
          <span className="story-label">Get in touch</span>
          <a href="mailto:kumar041232@gmail.com" className="story-mail">kumar041232@gmail.com</a>
          <p className="story-text">
            or reach out on{' '}
            {SOCIALS.filter((s) => s.icon !== 'mail').map((s, i) => (
              <span key={s.label}>
                {i > 0 && ' · '}
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="story-inline">{s.label}</a>
              </span>
            ))}
            {' · '}
            <a href="https://wa.me/918273243959" target="_blank" rel="noopener noreferrer" className="story-inline">WhatsApp</a>
          </p>
          <Link to="/contact" className="story-cta">Start a project</Link>
        </div>
      </section>
    </div>
  );
}
