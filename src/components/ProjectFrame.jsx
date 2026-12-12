import './project-frame.css';

import { FRAME_WIDTH, FRAME_HEIGHT, OUTER, SCREEN, RAILS, pointList } from './projectFrameGeometry';

export default function ProjectFrame({ showScreen = true }) {
  return (
    <svg className="project-frame-outline" viewBox={'0 0 ' + FRAME_WIDTH + ' ' + FRAME_HEIGHT} preserveAspectRatio="none" aria-hidden="true">
      <polygon className="project-frame-outline__outline" points={pointList(OUTER)} />
      {showScreen && <polygon className="project-frame-outline__inner" points={pointList(SCREEN)} />}
      {RAILS.map(([from, to]) => (
        <polyline key={from} className="project-frame-outline__rail" points={pointList(OUTER.slice(from, to + 1))} />
      ))}
    </svg>
  );
}

