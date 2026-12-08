import { Suspense, lazy, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import CurvedText from '../components/story/CurvedText';
import '../components/story/particle-story.css';
import PortraitHero from '../components/story/PortraitHero';
import WorkGallery from '../components/story/WorkGallery';
import { SOCIALS } from '../data/profile';

const ParticleField = lazy(() => import('../components/story/ParticleField'));

export default function Home() {
  const openingRef = useRef(null);

  useEffect(() => {
    document.body.classList.add('is-story');
    return () => document.body.classList.remove('is-story');
  }, []);

  return (
    <div className="story">
      <Suspense fallback={null}>
        <ParticleField />
      </Suspense>

      <div className="story-opening" ref={openingRef} data-shape="sphere" data-particle-opacity="0">
        <PortraitHero openingRef={openingRef} />
        <div className="story-opening-content">
          <section className="story-section story-hero">
            <div className="story-hero-name">
              <h1>Deepak Kumar</h1>
              <p>Full Stack &amp; Blockchain Engineer</p>
            </div>
            <span className="story-scroll">Scroll to explore</span>
          </section>

          <section className="story-section story-intro">
            <div className="story-intro-copy">
              <h2>I design and ship complete products.</h2>
              <p className="story-text">
                Smart contracts, backend systems, web and Android apps, admin panels and the cloud they run on.
                A technical partner for founders, agencies and product teams.
              </p>
              <Link className="story-intro-link" to="/portfolio">View work <span aria-hidden="true">→</span></Link>
            </div>
          </section>
        </div>
      </div>

      {/* 03 — reach */}
      <section className="story-section story-center" data-shape="sphere">
        <div className="particle-reach" data-particle-anchor>
          <p className="particle-reach-label">Shipping to lakhs of users. Working with teams worldwide.</p>
          <CurvedText top="Shipping to lakhs of users" bottom="Working with teams worldwide" />
        </div>
      </section>

      {/* 04 — location */}
      <section className="story-section particle-scene" data-shape="taj">
        <div className="particle-scene__copy reveal">
          <span className="story-label">Based in</span>
          <p className="story-big">Agra, India</p>
          <p className="story-text">Home of the Taj Mahal, and of the code behind seven live platforms.</p>
        </div>
        <div className="particle-scene__visual" data-particle-anchor aria-hidden="true" />
      </section>

      {/* 05 — approach */}
      <section className="story-section particle-scene particle-scene--ribbon" data-shape="ribbon">
        <div className="particle-scene__visual" data-particle-anchor aria-hidden="true" />
        <p className="story-text particle-scene__copy reveal">
          I don't just write code that's handed to me. I own the system: the data model, the contracts, the APIs,
          the deployment, and the details that make a product feel fast and trustworthy.
        </p>
      </section>

      {/* 06 — work (pinned horizontal) */}
      <WorkGallery />

      {/* 07 — more */}
      <section className="story-section particle-scene" data-shape="torus">
        <div className="particle-scene__copy reveal">
          <p className="story-big">And more on the way.</p>
          <p className="story-text">FinTech, OTT, commerce, real estate. Always building the next one.</p>
          <div className="story-links">
            <Link to="/portfolio" className="story-link">All work →</Link>
            <Link to="/services" className="story-link">How I work →</Link>
            <Link to="/about" className="story-link">About me →</Link>
          </div>
        </div>
        <div className="particle-scene__visual" data-particle-anchor aria-hidden="true" />
      </section>

      {/* 08 — contact */}
      <section className="story-section story-contact" data-shape="dust" data-particle-opacity="0.28">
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
