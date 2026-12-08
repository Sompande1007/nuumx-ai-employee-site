/**
 * Nia's voice orb: a turning sphere of points in the nuumx colours, inside a dark glass lens. While she speaks, each
 * point stretches out on a glowing line. drawOrb paints one frame; `a` is the voice level (0..1) and `t` the orb's own
 * clock, which callers advance steadily (the voice may nudge the pace a little, never jump it).
 * Used by Meet Nia (the large orb), How it works (beside each step) and, through startNiaMarks, every small orb on the page.
 */
import { currentEmployee, EMPLOYEE_ORDER, type Employee } from './employee';

type RGB = [number, number, number];
/** Each AI Employee's colours: deep, mid, glow, highlight. Nia is the nuumx teal; Neo is ice blue. */
export type OrbPalette = RGB[];
export const PALETTES: Record<Employee, OrbPalette> = {
  nia: [[11, 59, 85], [31, 95, 149], [23, 168, 143], [191, 240, 230]],     // teal
  neo: [[18, 28, 64], [64, 86, 170], [128, 152, 236], [226, 233, 255]],    // ice blue
  noa: [[46, 16, 58], [124, 54, 150], [214, 138, 238], [248, 228, 255]],   // orchid
  nav: [[24, 28, 36], [84, 96, 118], [172, 186, 206], [240, 244, 250]],    // platinum
  nya: [[60, 18, 36], [150, 54, 88], [238, 124, 156], [255, 230, 238]]     // rose
};
const NIA_C: OrbPalette = PALETTES.nia;
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB, al: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, al)).toFixed(3)})`;

/** Evenly spread points on a sphere: x, y, z, latitude, longitude. */
export const sphere = (n: number) => Array.from({ length: n }, (_, i) => {
  const g = Math.PI * (3 - Math.sqrt(5)), y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i;
  return [Math.cos(th) * r, y, Math.sin(th) * r, Math.asin(y), Math.atan2(Math.sin(th), Math.cos(th))];
});

export function glowSprite(C: OrbPalette = NIA_C) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const x = cv.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, css(C[3], 1)); g.addColorStop(.25, css(C[3], .55)); g.addColorStop(1, css(C[3], 0));
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return cv;
}

/** The glowing spikes, centred at c with radius R. Shared by the glass-lens orb and the bare (dark-section) orb. */
function spikes(g: CanvasRenderingContext2D, S: number, c: number, R: number, t: number, a: number, pts: number[][], spr: HTMLCanvasElement, C: OrbPalette) {
  const halo = g.createRadialGradient(c, c, R * .2, c, c, Math.min(R * 1.55, S * .5));
  halo.addColorStop(0, css(C[2], .32 + a * .25)); halo.addColorStop(.55, css(mix(C[2], C[1], .5), .14 + a * .12)); halo.addColorStop(1, css(C[1], 0));
  g.fillStyle = halo; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  const ry = t * .25, rx = .38, cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), tip = mix(C[3], [255, 255, 255], .35);
  const small = S < 70;
  for (const [x, y, z, lat, lon] of pts) {
    const X = x * cy + z * sy, Z0 = -x * sy + z * cy, Y = y * cx - Z0 * sx, Z = y * sx + Z0 * cx, dp = (Z + 1) / 2;
    const b = (.06 + a * .94) * Math.pow(Math.abs(Math.sin(lon * 4 + t * 2.4) * Math.cos(lat * 3 - t * 1.7)), 1.5), out = 1 + .48 * b;
    const x0 = c + X * R, y0 = c - Y * R, x1 = c + X * R * out, y1 = c - Y * R * out;
    const base = mix(C[2], C[3], Math.min(1, (Y + 1) / 2 * .7 + dp * .4)), al = .1 + .9 * dp;
    if (b > .03) {
      const lg = g.createLinearGradient(x0, y0, x1, y1); lg.addColorStop(0, css(base, al * .25)); lg.addColorStop(1, css(tip, al * (.55 + b * .45)));
      g.strokeStyle = lg; g.lineWidth = Math.max(.7, S / 360 * (.6 + dp)); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
    if (!small && dp > .3) { const r = S / 300 * (2.2 + b * 7) * (.5 + dp); g.globalAlpha = Math.min(1, .45 + b * .7) * dp; g.drawImage(spr, x1 - r, y1 - r, r * 2, r * 2); g.globalAlpha = 1; }
    g.fillStyle = css(b > .15 ? tip : base, al); g.beginPath(); g.arc(x1, y1, Math.max(.5, (small ? 1.6 : 1) * S / 300 * (.55 + 1.3 * dp) * (1 + b * .6)), 0, 6.283); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}

/** One frame of the orb: the glass lens, then the glowing spikes inside it. `a` is the voice level, 0..1. */
export function drawOrb(g: CanvasRenderingContext2D, S: number, t: number, a: number, pts: number[][], spr: HTMLCanvasElement, C: OrbPalette = NIA_C) {
  const c = S / 2, rd = S * .43, R = S * .262;   // leaves room for the lens's soft shadow
  g.clearRect(0, 0, S, S);
  const lens = g.createRadialGradient(c - rd * .25, c - rd * .3, rd * .1, c, c, rd);
  lens.addColorStop(0, '#1A2431'); lens.addColorStop(.7, '#0E141C'); lens.addColorStop(1, '#0A0E13');
  g.save(); g.shadowColor = 'rgba(14,30,40,.3)'; g.shadowBlur = S * .05; g.shadowOffsetY = S * .015;
  g.fillStyle = lens; g.beginPath(); g.arc(c, c, rd, 0, 6.283); g.fill(); g.restore();
  g.save(); g.beginPath(); g.arc(c, c, rd, 0, 6.283); g.clip();
  spikes(g, S, c, R, t, a, pts, spr, C);
  const sheen = g.createLinearGradient(0, c - rd, 0, c); sheen.addColorStop(0, 'rgba(255,255,255,.12)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sheen; g.fillRect(0, 0, S, S); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1, S / 260); g.beginPath(); g.arc(c, c, rd - .5, 0, 6.283); g.stroke();
}

/** The bare orb for dark sections: the glow without the lens. */
export function drawGlow(g: CanvasRenderingContext2D, S: number, t: number, a: number, pts: number[][], spr: HTMLCanvasElement, C: OrbPalette = NIA_C) {
  g.clearRect(0, 0, S, S);
  spikes(g, S, S / 2, S * .36, t, a, pts, spr, C);
}

/**
 * Every small orb on the page: any `.nia-mark` (see NiaMark.astro) holding a canvas. Each keeps its own steady clock
 * and a gentle "working" level; only marks on screen are drawn. `data-dark` draws the bare glow (dark sections).
 * Marks follow the hired AI Employee's colours (scripts/employee.ts), except those marked `data-fixed` (Nia's own: the
 * hero and the call companion, since calls always go to Nia). Reduced motion: each is drawn once, still.
 */
export function startNiaMarks() {
  const marks = Array.from(document.querySelectorAll<HTMLElement>('.nia-mark'));
  if (!marks.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sprs = Object.fromEntries(EMPLOYEE_ORDER.map((k) => [k, glowSprite(PALETTES[k])])) as Record<Employee, HTMLCanvasElement>, sets = new Map<number, number[][]>();
  const pts = (S: number) => { const n = S < 70 ? 120 : S < 160 ? 320 : 560; if (!sets.has(n)) sets.set(n, sphere(n)); return sets.get(n)!; };
  const items = marks.map((el) => ({ el, cv: el.querySelector('canvas')!, dark: el.hasAttribute('data-dark'), fixed: el.hasAttribute('data-fixed'), ph: Math.random() * 6, S: 0, on: false, drawn: false, k: '' }));
  const io = new IntersectionObserver((es) => es.forEach((e) => { const it = items.find((i) => i.el === e.target); if (it) it.on = e.isIntersecting; }), { rootMargin: '100px' });
  items.forEach((it) => io.observe(it.el));
  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    for (const it of items) {
      const k = it.fixed ? 'nia' : currentEmployee();
      if (k !== it.k) { it.k = k; it.drawn = false; }
      if (!it.on || (reduce && it.drawn)) continue;
      const dpr = Math.min(2, devicePixelRatio || 1), S = Math.round(it.cv.getBoundingClientRect().width * dpr);
      if (!S) continue;
      if (S !== it.S) { it.S = it.cv.width = it.cv.height = S; }
      const a = reduce ? .25 : .22 + .2 * Math.abs(Math.sin(now / 1000 * 1.9 + it.ph) * Math.sin(now / 1000 * 3.3 + it.ph * 2));
      if (!reduce) it.ph += dt * (1 + a * .3);
      (it.dark ? drawGlow : drawOrb)(it.cv.getContext('2d')!, S, it.ph, a, pts(S), sprs[k], PALETTES[k]);
      it.drawn = true;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
