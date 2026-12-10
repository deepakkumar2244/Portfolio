import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import FadeUp from './FadeUp';
import './automation-video.css';

const VIDEO = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260514_135830_bb6491d1-9b66-4aec-9722-13b4dfe3fb46.mp4';
const FONT = 'https://db.onlinewebfonts.com/c/e66905e07608167a84e6ad52f638c3c6?family=Helvetica+Now+Var';
const HEADING = 'WE BUILD END-TO-END AI AUTOMATION SYSTEMS.';

export default function AutomationVideoSection() {
  const section = useRef(null);
  const video = useRef(null);
  const reducedMotion = useReducedMotion();
  const [nearby, setNearby] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const target = section.current;
    const warmup = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearby(true);
      warmup.disconnect();
    }, { rootMargin: '240px 0px' });
    const playback = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    }, { threshold: 0.02 });
    warmup.observe(target);
    playback.observe(target);
    return () => { warmup.disconnect(); playback.disconnect(); };
  }, []);

  // The optional webfont loads without blocking the portfolio's initial render.
  useEffect(() => {
    if (!nearby) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = FONT;
    document.head.append(link);
    return () => link.remove();
  }, [nearby]);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    if (visible && !paused && !reducedMotion) {
      player.play().catch((error) => {
        if (error.name === 'NotAllowedError') setPaused(true);
      });
    } else {
      player.pause();
    }
  }, [nearby, visible, paused, reducedMotion]);

  return (
    <section
      className="automation-video"
      id="ai-automation"
      aria-labelledby="automation-heading"
      data-shape="dust"
      data-particle-opacity="0"
      ref={section}
    >
      <div className="automation-video__backdrop" aria-hidden="true">
        {nearby && !reducedMotion && !failed && (
          <video
            ref={video}
            src={VIDEO}
            autoPlay={visible && !paused}
            muted
            loop
            playsInline
            preload="auto"
            onError={() => setFailed(true)}
          />
        )}
        <div className="automation-video__shade" />
      </div>
      <div className="automation-video__copy">
        <h2 id="automation-heading" aria-label={HEADING}>
          {HEADING.split(' ').map((word, index) => (
            <FadeUp as="span" y={32} delay={0.15 + index * 0.08} key={word}>
              {word}
            </FadeUp>
          ))}
        </h2>
        <FadeUp as="p" delay={0.9}>
          We provide all-in-one AI automation services in one place.
        </FadeUp>
      </div>
      {nearby && !reducedMotion && !failed && (
        <button
          className="automation-video__toggle"
          type="button"
          onClick={() => setPaused(!paused)}
        >
          {paused ? 'Play background video' : 'Pause background video'}
        </button>
      )}
    </section>
  );
}
