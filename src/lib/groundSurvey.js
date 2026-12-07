// Ground Survey: contour lines of a seeded, invisible terrain that slowly reshapes itself
// (see art/ground-survey.md). Plain Canvas 2D, no dependencies. Same seed + same time = same frame.
// art/ground-survey.html embeds a copy of this file for exploring seeds; keep the two in step.

export const SURVEY_DEFAULTS = {
  seed: 265346,
  scale: 1.5, // broad swells across the sheet (lower = larger landforms)
  detail: 0.32, // weight of the finer octaves against the swell
  tilt: 0.9, // how strongly the ground falls away toward one corner
  levels: 38, // contour count across the full height range
  alpha: 0.085, // ink opacity of an ordinary contour; index contours are 2x
  drift: 1, // speed of the terrain's change over time (0 = still)
  step: 6, // sample grid in CSS px; larger is cheaper and slightly softer
  fadeBottom: 0.65, // the drawing fades out from this fraction of the height down
  ink: '10, 10, 11',
  accent: '43, 63, 214',
};

// mulberry32: tiny, fast, well-distributed seeded PRNG.
function prng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Classic 2D gradient noise on a seeded permutation table. Range roughly [-1, 1].
function gradientNoise(rand) {
  const perm = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const p = new Uint8Array(512);
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const grad = (h, x, y) => ((h & 1 ? -x : x) + (h & 2 ? -y : y)) * (h & 4 ? 0.7071 : 1);
  return (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const X = xi & 255;
    const Y = yi & 255;
    x -= xi;
    y -= yi;
    const u = fade(x);
    const v = fade(y);
    const aa = p[p[X] + Y];
    const ab = p[p[X] + Y + 1];
    const ba = p[p[X + 1] + Y];
    const bb = p[p[X + 1] + Y + 1];
    const x1 = grad(aa, x, y) + u * (grad(ba, x - 1, y) - grad(aa, x, y));
    const x2 = grad(ab, x, y - 1) + u * (grad(bb, x - 1, y - 1) - grad(ab, x, y - 1));
    return x1 + v * (x2 - x1);
  };
}

// Marching-squares edge pairs per case (corner bits: top-left 8, top-right 4, bottom-right 2, bottom-left 1;
// edges: 0 top, 1 right, 2 bottom, 3 left). Saddles (5, 10) are split so the lone corners are isolated.
const SEGMENTS = [[], [3, 2], [2, 1], [3, 1], [0, 1], [0, 1, 3, 2], [0, 2], [0, 3], [0, 3], [0, 2], [0, 3, 2, 1], [0, 1], [3, 1], [1, 2], [3, 2], []];

// Builds a survey for one seed. Returns render(ctx, w, h, time): draws the frame at `time` seconds into a
// context sized w×h CSS pixels (apply any devicePixelRatio transform first).
export function createSurvey(options = {}) {
  const o = { ...SURVEY_DEFAULTS, ...options };
  const rand = prng(o.seed);
  const noise = gradientNoise(rand);
  const ox = rand() * 100;
  const oy = rand() * 100;
  const angle = rand() * Math.PI * 2;
  const tx = Math.cos(angle);
  const ty = Math.sin(angle);
  const datum = Math.floor(o.levels * (0.42 + rand() * 0.2));
  // Each octave drifts along its own heading at its own pace, so the ground reshapes rather than slides.
  const heading = [rand(), rand(), rand()].map((r) => r * Math.PI * 2);
  const pace = [0.011, 0.023, 0.041];
  let field = new Float32Array(0);

  // Crossing point of level t along edge e of the cell at (x0, y0), written into out[k], out[k + 1].
  const crossing = (e, t, x0, y0, s, a, b, c, d, out, k) => {
    if (e === 0) (out[k] = x0 + (s * (t - a)) / (b - a)), (out[k + 1] = y0);
    else if (e === 1) (out[k] = x0 + s), (out[k + 1] = y0 + (s * (t - b)) / (c - b));
    else if (e === 2) (out[k] = x0 + (s * (t - d)) / (c - d)), (out[k + 1] = y0 + s);
    else (out[k] = x0), (out[k + 1] = y0 + (s * (t - a)) / (d - a));
  };
  const pts = new Float32Array(4);

  return function render(ctx, w, h, time = 0) {
    // Features scale with the longer side so the ground keeps its character from phone to wide desktop.
    const step = o.step;
    const cols = Math.ceil(w / step) + 1;
    const rows = Math.ceil(h / step) + 1;
    const stride = cols + 1;
    const span = Math.max(w, h);
    const size = stride * (rows + 1);
    if (field.length !== size) field = new Float32Array(size);

    const s = o.scale;
    const t = time * o.drift;
    const d0x = Math.cos(heading[0]) * pace[0] * t;
    const d0y = Math.sin(heading[0]) * pace[0] * t;
    const d1x = Math.cos(heading[1]) * pace[1] * t;
    const d1y = Math.sin(heading[1]) * pace[1] * t;
    const d2x = Math.cos(heading[2]) * pace[2] * t;
    const d2y = Math.sin(heading[2]) * pace[2] * t;
    let min = Infinity;
    let max = -Infinity;
    for (let j = 0; j <= rows; j++) {
      const v = (j * step) / span;
      for (let i = 0; i <= cols; i++) {
        const u = (i * step) / span;
        const value =
          noise(u * s + ox + d0x, v * s + oy + d0y) +
          o.detail * noise(u * s * 2.3 + oy + d1x, v * s * 2.3 - ox + d1y) +
          o.detail * 0.36 * noise(u * s * 5.1 - ox + d2x, v * s * 5.1 + oy + d2y) +
          o.tilt * (u * tx + v * ty);
        field[j * stride + i] = value;
        if (value < min) min = value;
        if (value > max) max = value;
      }
    }

    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let k = 0; k < o.levels; k++) {
      const level = min + ((k + 0.5) * (max - min)) / o.levels;
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        const y0 = j * step;
        for (let i = 0; i < cols; i++) {
          const a = field[j * stride + i];
          const b = field[j * stride + i + 1];
          const c = field[(j + 1) * stride + i + 1];
          const d = field[(j + 1) * stride + i];
          const segs = SEGMENTS[((a > level) << 3) | ((b > level) << 2) | ((c > level) << 1) | (d > level)];
          if (!segs.length) continue;
          const x0 = i * step;
          // Linear interpolation of the crossing along each edge keeps the line smooth at any grid size.
          for (let n = 0; n < segs.length; n += 2) {
            crossing(segs[n], level, x0, y0, step, a, b, c, d, pts, 0);
            crossing(segs[n + 1], level, x0, y0, step, a, b, c, d, pts, 2);
            ctx.moveTo(pts[0], pts[1]);
            ctx.lineTo(pts[2], pts[3]);
          }
        }
      }
      if (k === datum) {
        ctx.strokeStyle = `rgba(${o.accent}, 0.5)`;
        ctx.lineWidth = 1.25;
      } else {
        // Every fifth level is an index contour, drawn heavier, as on a printed survey sheet.
        ctx.strokeStyle = `rgba(${o.ink}, ${k % 5 === 0 ? o.alpha * 2 : o.alpha})`;
        ctx.lineWidth = k % 5 === 0 ? 1 : 0.75;
      }
      ctx.stroke();
    }

    // The sheet is drawn edge to edge and only dissolves toward the bottom, into the next section.
    if (o.fadeBottom < 1) {
      ctx.globalCompositeOperation = 'destination-in';
      const down = ctx.createLinearGradient(0, h * o.fadeBottom, 0, h);
      down.addColorStop(0, 'rgba(0,0,0,1)');
      down.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = down;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
  };
}
