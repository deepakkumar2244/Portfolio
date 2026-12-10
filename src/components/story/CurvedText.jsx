
import { useId } from 'react';

export default function CurvedText({ top, bottom, className = '' }) {
  const id = useId();
  return (
    <svg className={'curved-text ' + className} viewBox="0 0 500 500" aria-hidden="true">
      <defs>
        <path id={id + '-upper'} d="M22 250 A228 228 0 0 1 478 250" />
        <path id={id + '-lower'} d="M22 250 A228 228 0 0 0 478 250" />
      </defs>
      <text textAnchor="middle"><textPath href={'#' + id + '-upper'} startOffset="50%">{top}</textPath></text>
      <text textAnchor="middle"><textPath href={'#' + id + '-lower'} startOffset="50%">{bottom}</textPath></text>
    </svg>
  );
}
