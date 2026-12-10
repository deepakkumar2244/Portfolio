/**
 * Point-cloud generators for the scroll story. Each returns a Float32Array of
 * N xyz positions in world units (camera sees roughly ±3.6 units vertically).
 */

const rand = (a, b) => a + Math.random() * (b - a);
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

/** Rasterise a drawing and scatter N points over its filled pixels. */
function sampleDrawing(n, w, h, draw, { height, depth = 0.25 }) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#fff';
  draw(ctx);
  const data = ctx.getImageData(0, 0, w, h).data;
  const filled = [];
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (data[(y * w + x) * 4 + 3] > 128) filled.push(x, y);
    }
  }
  const out = new Float32Array(n * 3);
  const count = filled.length / 2;
  const s = height / h;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(Math.random() * count) * 2;
    out[i * 3] = (filled[k] + Math.random() - w / 2) * s;
    out[i * 3 + 1] = -(filled[k + 1] + Math.random() - h / 2) * s;
    out[i * 3 + 2] = gauss() * depth;
  }
  return out;
}

export function dust(n) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    out[i * 3] = rand(-9, 9);
    out[i * 3 + 1] = rand(-5.5, 5.5);
    out[i * 3 + 2] = rand(-6, 2.5);
  }
  return out;
}

/**
 * Portrait from a pre-scanned map of the photo (public/story/portrait-map.png):
 * red = how many dots a pixel gets (lit skin, hair and shirt folds),
 * green = how close it sits to the camera. Every pixel is a candidate; brighter
 * pixels are picked more often, so the face reads through dot density alone.
 */
export async function portrait(n, url = '/story/portrait-map.png') {
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  await img.decode();
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;

  const cdf = new Float64Array(w * h);
  let sum = 0;
  for (let i = 0; i < w * h; i++) {
    sum += data[i * 4];
    cdf[i] = sum;
  }
  const out = new Float32Array(n * 3);
  const height = 6.6;
  const s = height / h;
  for (let i = 0; i < n; i++) {
    const target = Math.random() * sum;
    let lo = 0;
    let hi = cdf.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const x = lo % w;
    const y = (lo - x) / w;
    const near = data[lo * 4 + 1] / 255;
    const nx = (x / w - 0.5) * 2;
    out[i * 3] = (x + Math.random() - w / 2) * s;
    out[i * 3 + 1] = -(y + Math.random() - h / 2) * s;
    // relief from the lighting plus a gentle body curve, so it turns like a bust
    out[i * 3 + 2] = near * 0.9 + Math.cos(nx * 1.4) * 0.45 - 0.6 + gauss() * 0.04;
  }
  return out;
}

/** A tilted disc with a central bulge, paired arms and irregular stellar clusters. */
export function galaxy(n) {
  const out = new Float32Array(n * 3);
  // Fixed seed keeps star placement stable across themes, rerenders and sessions.
  let seed = 15333824;
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  const scatter = () => random() + random() + random() - 1.5;
  for (let i = 0; i < n; i++) {
    const layer = random();
    const bulge = layer < .16;
    const field = layer > .85;
    const arm = random() < .5 ? 0 : 1;
    const q = random();
    let r = bulge ? Math.min(.75, .32 * Math.sqrt(-Math.log(1 - q)))
      : field ? .24 + Math.sqrt(q) * 2.58 : .18 + Math.pow(q, .87) * 2.67;
    const curl = 5.65 * Math.log(1 + r * 1.1);
    const knot = Math.sin(r * 21 + arm * 2) * Math.sin(r * 9.3 + arm);
    // Offset the broader dust band from the thin string of younger stars.
    const lane = random() < .36 ? -.26 : .04;
    const acrossArm = scatter() * (.13 + r * .09) * (1 + .56 * knot) + lane;
    const a = bulge || field ? random() * Math.PI * 2 : curl + arm * Math.PI
      + acrossArm + .11 * Math.sin(r * 5.5 + arm * 2.6);
    r *= 1 + .025 * Math.sin(a * 3) + .018 * scatter();
    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = Math.sin(a) * r;
    out[i * 3 + 2] = scatter() * (bulge ? .35 : .075 + r * .065);
  }
  return out;
}

/** Taj Mahal silhouette: plinth, main hall with pishtaq arch, onion dome, chhatris, minarets. */
export function taj(n) {
  return sampleDrawing(
    n,
    600,
    420,
    (ctx) => {
      const dome = (cx, base, rx, ry) => {
        ctx.beginPath();
        ctx.moveTo(cx, base - ry * 1.25);
        ctx.bezierCurveTo(cx + rx * 0.35, base - ry, cx + rx * 1.15, base - ry * 0.75, cx + rx * 0.95, base - ry * 0.2);
        ctx.bezierCurveTo(cx + rx * 0.85, base, cx + rx * 0.6, base, cx + rx * 0.5, base);
        ctx.lineTo(cx - rx * 0.5, base);
        ctx.bezierCurveTo(cx - rx * 0.6, base, cx - rx * 0.85, base, cx - rx * 0.95, base - ry * 0.2);
        ctx.bezierCurveTo(cx - rx * 1.15, base - ry * 0.75, cx - rx * 0.35, base - ry, cx, base - ry * 1.25);
        ctx.fill();
        ctx.fillRect(cx - 1.5, base - ry * 1.25 - 22, 3, 24); // finial
      };
      // plinth & terrace
      ctx.fillRect(40, 352, 520, 22);
      ctx.fillRect(70, 336, 460, 18);
      // main hall
      ctx.fillRect(170, 214, 260, 124);
      // chamfered wings
      ctx.fillRect(150, 238, 22, 100);
      ctx.fillRect(428, 238, 22, 100);
      // drum + main dome
      ctx.fillRect(244, 182, 112, 34);
      dome(300, 186, 74, 96);
      // chhatris
      [208, 392].forEach((x) => {
        ctx.fillRect(x - 17, 190, 34, 26);
        dome(x, 192, 22, 26);
      });
      // minarets
      [92, 508].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(x - 10, 338);
        ctx.lineTo(x - 7, 150);
        ctx.lineTo(x + 7, 150);
        ctx.lineTo(x + 10, 338);
        ctx.fill();
        [300, 250, 200, 152].forEach((y) => ctx.fillRect(x - 13, y, 26, 6));
        dome(x, 150, 13, 16);
      });
      // cut the arches out of the hall
      ctx.globalCompositeOperation = 'destination-out';
      const arch = (x, y, w, h) => {
        ctx.beginPath();
        ctx.moveTo(x, y + h);
        ctx.lineTo(x, y + w * 0.5);
        ctx.quadraticCurveTo(x, y, x + w / 2, y - w * 0.25);
        ctx.quadraticCurveTo(x + w, y, x + w, y + w * 0.5);
        ctx.lineTo(x + w, y + h);
        ctx.fill();
      };
      arch(268, 246, 64, 90);
      [190, 370].forEach((x) => { arch(x, 236, 34, 40); arch(x, 290, 34, 44); });
    },
    { height: 4.6, depth: 0.3 }
  );
}

/** Twisting ribbon that spans the viewport; particles cluster at its edges. */
export function ribbon(n) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1;
    const raw = Math.random() * 2 - 1;
    const v = Math.sign(raw) * Math.sqrt(Math.abs(raw));
    const a = u * 2.4 + 0.6;
    const w = 0.95 * (0.55 + 0.45 * Math.cos(u * 1.4));
    const cy = Math.sin(u * 1.7 + 0.4) * 0.85;
    out[i * 3] = u * 8 + gauss() * 0.05;
    out[i * 3 + 1] = cy + v * w * Math.cos(a) + gauss() * 0.06;
    out[i * 3 + 2] = v * w * Math.sin(a) + gauss() * 0.06;
  }
  return out;
}

/** Flattened, tilted torus — reads like an orbit / an eye. */
export function torus(n) {
  const out = new Float32Array(n * 3);
  const R = 2.3;
  const tilt = 0.55;
  for (let i = 0; i < n; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = Math.random() * Math.PI * 2;
    const r = 0.8 * Math.sqrt(Math.random()) + 0.15;
    const x = (R + r * Math.cos(ph)) * Math.cos(th);
    const y = (R + r * Math.cos(ph)) * Math.sin(th) * 0.62;
    const z = r * Math.sin(ph);
    out[i * 3] = x;
    out[i * 3 + 1] = y * Math.cos(tilt) - z * Math.sin(tilt);
    out[i * 3 + 2] = y * Math.sin(tilt) + z * Math.cos(tilt);
  }
  return out;
}

export const SHAPES = { dust, galaxy, taj, ribbon, torus };
export const ASYNC_SHAPES = { portrait };
