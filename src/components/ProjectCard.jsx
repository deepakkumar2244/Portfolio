import Icon from './Icon';

export function ProjectCover({ project }) {
  const metric = project.metrics?.[0];
  return (
    <div className="cover" style={{ '--brand': project.accent }}>
      <div className="cover-window">
        <div className="cover-bar">
          <i /><i /><i />
          <span>{project.domain}</span>
        </div>
        <img src={project.cover} alt={`${project.name} website`} loading="lazy" />
      </div>
      <img className="cover-icon" src={project.icon} alt="" loading="lazy" />
      {metric && (
        <span className="cover-metric">
          <Icon name="arrow-up-right" size={13} /> {metric.value} {metric.label.toLowerCase()}
        </span>
      )}
    </div>
  );
}

export default function ProjectCard({ project, compact = false }) {
  return (
    <article className="project-card glass spot reveal">
      <ProjectCover project={project} />
      <div className="project-body">
        <span className="eyebrow">{project.kind}</span>
        <h3>{project.name}</h3>
        <p>{project.summary}</p>

        {!compact && (
          <ul className="project-highlights">
            {project.highlights.map((h) => (
              <li key={h}><Icon name="check" size={14} />{h}</li>
            ))}
          </ul>
        )}

        {project.metrics && (
          <div className="project-metrics">
            {project.metrics.map((m) => (
              <div key={m.label}>
                <strong>{m.value}</strong>
                <span>{m.label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="chip-row">
          {project.platforms.map((p) => <span className="chip" key={p}>{p}</span>)}
        </div>

        {!compact && <p className="project-stack">{project.stack.join(' · ')}</p>}

        <div className="project-links">
          {project.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
              <Icon name={l.type === 'app' ? 'smartphone' : 'globe'} size={15} />
              {l.label}
              <Icon name="arrow-up-right" size={13} />
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
