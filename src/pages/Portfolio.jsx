import { useState } from 'react';
import Icon from '../components/Icon';
import ProjectCard from '../components/ProjectCard';
import CtaBanner from '../components/CtaBanner';
import { PROJECTS, PROJECT_FILTERS, EARLIER_WORK } from '../data/projects';
import './about-work.css';

export default function Portfolio() {
  const [filter, setFilter] = useState('all');
  const visible = PROJECTS.filter((p) => filter === 'all' || p.category === filter);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow reveal">Work</span>
          <h1 className="reveal">Platforms I've built and shipped</h1>
          <p className="lead reveal">
            Production systems across blockchain, OTT streaming, commerce and real estate. Most come as a full set:
            Android app, website, admin panel and the backend behind them.
          </p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <div className="filters" role="tablist" aria-label="Filter projects">
            {PROJECT_FILTERS.map((f) => {
              const count = f.value === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.category === f.value).length;
              return (
                <button
                  key={f.value}
                  type="button"
                  role="tab"
                  aria-selected={filter === f.value}
                  className={`filter${filter === f.value ? ' is-active' : ''}`}
                  onClick={() => setFilter(f.value)}
                >
                  {f.label} <span>{count}</span>
                </button>
              );
            })}
          </div>

          <div className="project-grid project-grid--compact">
            {visible.map((p) => <ProjectCard project={p} key={p.id} />)}
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Earlier work</span>
              <h2>Client websites &amp; apps</h2>
            </div>
          </div>
          <div className="earlier glass reveal">
            {EARLIER_WORK.map((w) => {
              const Tag = w.href ? 'a' : 'div';
              return (
                <Tag
                  key={w.name}
                  className="earlier-row"
                  {...(w.href ? { href: w.href, target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <span className="earlier-name">{w.name}</span>
                  <span className="earlier-kind">{w.kind}</span>
                  {w.href ? <Icon name="arrow-up-right" size={16} /> : <span className="earlier-kind">Private</span>}
                </Tag>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
