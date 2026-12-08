import './Logo.css';

const BRAND_BASE = import.meta.env.BASE_URL;

export default function Logo({ size = 34, className }) {
  const classes = ['portfolio-logo', className].filter(Boolean).join(' ');

  const pixelSize = typeof size === 'number' ? size : undefined;

  return (
    <span
      className={classes}
      role="img"
      aria-label="Deepak Kumar logo"
      style={{ width: size, height: size }}
    >
      <img src={BRAND_BASE + 'brand/logo-white.png'} alt="" width={pixelSize} height={pixelSize} className="portfolio-logo__dark" />
      <img src={BRAND_BASE + 'brand/logo-black.png'} alt="" width={pixelSize} height={pixelSize} className="portfolio-logo__light" />
    </span>
  );
}
