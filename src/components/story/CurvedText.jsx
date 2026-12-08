import { useId } from 'react';

/** Two labels set on a circle (top and bottom arcs) that slowly rotate. */
export default function CurvedText({ top, bottom, className = '' }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`curved-text ${className}`} viewBox="0 0 500 500" aria-hidden="true">
      <defs>
        <path id={`${id}-c`} d="M250,250 m-232,0 a232,232 0 1,1 464,0 a232,232 0 1,1 -464,0" />
      </defs>
      <text>
        <textPath href={`#${id}-c`} startOffset="31%">{top}</textPath>
      </text>
      <text>
        <textPath href={`#${id}-c`} startOffset="81%">{bottom}</textPath>
      </text>
    </svg>
  );
}
