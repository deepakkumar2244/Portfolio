import { CARD_OUTLINE } from './workCardOutlineGeometry';
import './work-card-outline.css';

export default function WorkCardFrame() {
  return (
    <svg className="work-card-outline" viewBox="0 0 400 420" preserveAspectRatio="none" aria-hidden="true">
      <polygon className="work-card-outline__line" points={CARD_OUTLINE.map(p => p.join(",")).join(" ")} />
      <path className="work-card-outline__trim" d="M135 14l13-11h42l-12 11ZM235 405h165l-9 9H245ZM0 104l5 6v46l-5 9Z" />
      <path className="work-card-outline__hatch" d="M390 92l9-9m-9 17l9-9m-9 17l9-9m-9 17l9-9m-9 17l9-9m-9 17l9-9m-9 17l9-9m-9 17l9-9m-9 17l9-9" />
    </svg>
  );
}

