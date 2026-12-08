import { Suspense, lazy, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import CurvedText from '../components/story/CurvedText';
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

      <div className="story-opening" ref={openingRef} data-shape="sphere">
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
        <CurvedText top="Shipping to lakhs of users" bottom="Working with teams worldwide" />
      </section>

      {/* 04 — location */}
      <section className="story-section" data-shape="taj" data-x="2.3" data-scale="0.92">
        <div className="story-pos-ml reveal">
          <span className="story-label">Based in</span>
          <p className="story-big">Agra, India</p>
          <p className="story-text">Home of the Taj Mahal, and of the code behind seven live platforms.</p>
        </div>
      </section>

      {/* 05 — approach */}
      <section className="story-section" data-shape="ribbon" data-y="-0.4">
        <p className="story-text story-pos-mr reveal">
          I don't just write code that's handed to me. I own the system: the data model, the contracts, the APIs,
          the deployment, and the details that make a product feel fast and trustworthy.
        </p>
      </section>

      {/* 06 — work (pinned horizontal) */}
      <WorkGallery shape="ribbon" y={0.9} />

      {/* 07 — more */}
      <section className="story-section" data-shape="torus" data-x="2.5" data-scale="0.9">
        <div className="story-pos-ml reveal">
          <p className="story-big">And more on the way.</p>
          <p className="story-text">FinTech, OTT, commerce, real estate. Always building the next one.</p>
          <div className="story-links">
            <Link to="/portfolio" className="story-link">All work →</Link>
            <Link to="/services" className="story-link">How I work →</Link>
            <Link to="/about" className="story-link">About me →</Link>
          </div>
        </div>
      </section>

      {/* 08 — contact */}
      <section className="story-section story-contact" data-shape="dust">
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
