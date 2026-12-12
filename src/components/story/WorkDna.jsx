import { useEffect, useRef } from 'react';

export default function WorkDna() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext('2d');
    if (!context) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;
    let width = 0, height = 0, last = 0, phase = .35;
    let lightTheme = false;
    const draw = () => {
      if (!width || !height) return;
      const g = context;
      g.clearRect(0, 0, width, height);
      g.lineCap = 'round';
      // Yaw the helix 40 degrees into the screen, then fit its diagonal to the stage.
      const yaw = 40 * Math.PI / 180;
      const roll = -Math.min(18 * Math.PI / 180, Math.atan2(height * .46, width));
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const cosR = Math.cos(roll), sinR = Math.sin(roll);
      const radius = Math.min(height * .18, width * .14);
      const camera = Math.max(width * 1.5, radius * 7);
      const point = (p, side) => {
        const angle = p * Math.PI * (width < 600 ? 5 : 7) + phase;
        const axial = width * (p * 1.58 - 1.02);
        const y = Math.cos(angle) * radius * side;
        const radialZ = Math.sin(angle) * radius * side;
        const x = axial * cosY - radialZ * sinY;
        const z = axial * sinY + radialZ * cosY;
        const scale = camera / (camera - z);
        return {
          x: width * .51 + (x * cosR - y * sinR) * scale,
          y: height * .5 + (x * sinR + y * cosR) * scale,
          z, scale,
          face: (radialZ / radius + 1) * .5,
        };
      };
      const marks = [];
      for (let i = 0; i <= 44; i++) {
        const a = point(i / 44, 1), b = point(i / 44, -1);
        marks.push({ kind: 'rung', a, b, z: (a.z + b.z) * .5 });
        marks.push({ kind: 'bead', a, z: a.z }, { kind: 'bead', a: b, z: b.z });
      }
      for (const side of [-1, 1]) {
        let a = point(0, side);
        for (let i = 1; i <= 124; i++) {
          const b = point(i / 124, side);
          marks.push({ kind: 'strand', a, b, z: (a.z + b.z) * .5 });
          a = b;
        }
      }
      // Paint far to near so the foreground strand crosses over the back strand.
      marks.sort((a, b) => a.z - b.z);
      for (const { kind, a, b } of marks) {
        const lit = b ? (a.face + b.face) * .5 : a.face;
        const gray = lightTheme ? Math.round(90 + lit * 39) : Math.round(157 + lit * 71);
        const silver = 'rgb(' + gray + ', ' + gray + ', ' + gray + ')';
        g.beginPath();
        if (kind === 'bead') {
          g.globalAlpha = .28 + lit * .35;
          g.fillStyle = silver;
          g.arc(a.x, a.y, (1.45 + lit * 1.5) * a.scale, 0, 2 * Math.PI);
          g.fill();
        } else {
          g.globalAlpha = kind === 'strand' ? .24 + lit * .43 : .19 + lit * .24;
          g.lineWidth = (kind === 'strand' ? 2.4 + lit * 3.3 : 1.45) * a.scale;
          g.strokeStyle = silver;
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.stroke();
        }
      }
      g.globalAlpha = 1;
    };
    const run = (now) => {
      if (!visible || motion.matches || document.hidden) { frame = 0; last = 0; return; }
      if (!last || now - last >= 31) {
        phase += last ? Math.min(now - last, 70) * .001 : 0;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(run);
    };
    const sync = () => {
      if (visible && !motion.matches && !document.hidden && !frame) frame = requestAnimationFrame(run);
    };
    const resize = () => {
      const size = canvas.getBoundingClientRect();
      width = size.width; height = size.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      lightTheme = document.body.dataset.theme === 'light';
      draw();
    };
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const ro = new ResizeObserver(resize);
    const theme = new MutationObserver(resize);
    io.observe(canvas); ro.observe(canvas);
    theme.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    resize();
    return () => {
      cancelAnimationFrame(frame); io.disconnect(); ro.disconnect(); theme.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  return <canvas className="story-work-dna" ref={ref} aria-hidden="true" />;
}
