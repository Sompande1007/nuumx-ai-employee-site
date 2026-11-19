/**
 * Meet Nia: draws her voice orb and plays the sample call.
 *
 * The orb is a turning sphere of points in the nuumx colours, inside a dark glass lens. While someone speaks, each
 * point stretches out on a glowing line, longer and brighter for Nia than for Priya. The orb keeps its own steady
 * clock: the voice nudges the pace by at most ~30% and shows mainly as longer, brighter spikes, never as faster spin.
 * Pressing the orb plays or pauses the call; captions fill in word by word and the progress line moves with them.
 * Without a recording (NIA.audio empty) the call runs on a timer with no sound; with one, the audio's own time drives it.
 * The orb only redraws while the section is on screen. Reduced motion: a still orb; the captions still play.
 */
import { gsap, prefersReducedMotion } from './motion/scroll';
import { NIA } from '../data/nia';

type RGB = [number, number, number];
const C: RGB[] = [[11, 59, 85], [31, 95, 149], [23, 168, 143], [191, 240, 230]]; // nuumx: deep, blue, teal, mint
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB, al: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, al)).toFixed(3)})`;

/** Evenly spread points on a sphere: x, y, z, latitude, longitude. */
const sphere = (n: number) => Array.from({ length: n }, (_, i) => {
  const g = Math.PI * (3 - Math.sqrt(5)), y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i;
  return [Math.cos(th) * r, y, Math.sin(th) * r, Math.asin(y), Math.atan2(Math.sin(th), Math.cos(th))];
});

function glowSprite() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const x = cv.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, css(C[3], 1)); g.addColorStop(.25, css(C[3], .55)); g.addColorStop(1, css(C[3], 0));
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return cv;
}

/** One frame of the orb: the glass lens, then the glowing spikes inside it. `a` is the voice level, 0..1. */
function drawOrb(g: CanvasRenderingContext2D, S: number, t: number, a: number, pts: number[][], spr: HTMLCanvasElement) {
  const c = S / 2, rd = S * .43, R = S * .262;   // leaves room for the lens's soft shadow
  g.clearRect(0, 0, S, S);
  const lens = g.createRadialGradient(c - rd * .25, c - rd * .3, rd * .1, c, c, rd);
  lens.addColorStop(0, '#1A2431'); lens.addColorStop(.7, '#0E141C'); lens.addColorStop(1, '#0A0E13');
  g.save(); g.shadowColor = 'rgba(14,30,40,.3)'; g.shadowBlur = S * .05; g.shadowOffsetY = S * .015;
  g.fillStyle = lens; g.beginPath(); g.arc(c, c, rd, 0, 6.283); g.fill(); g.restore();

  g.save(); g.beginPath(); g.arc(c, c, rd, 0, 6.283); g.clip();
  const halo = g.createRadialGradient(c, c, R * .2, c, c, R * 1.55);
  halo.addColorStop(0, css(C[2], .32 + a * .25)); halo.addColorStop(.55, css(mix(C[2], C[1], .5), .14 + a * .12)); halo.addColorStop(1, css(C[1], 0));
  g.fillStyle = halo; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  const ry = t * .25, rx = .38, cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), tip = mix(C[3], [255, 255, 255], .35);
  for (const [x, y, z, lat, lon] of pts) {
    const X = x * cy + z * sy, Z0 = -x * sy + z * cy, Y = y * cx - Z0 * sx, Z = y * sx + Z0 * cx, dp = (Z + 1) / 2;
    const b = (.06 + a * .94) * Math.pow(Math.abs(Math.sin(lon * 4 + t * 2.4) * Math.cos(lat * 3 - t * 1.7)), 1.5), out = 1 + .48 * b;
    const x0 = c + X * R, y0 = c - Y * R, x1 = c + X * R * out, y1 = c - Y * R * out;
    const base = mix(C[2], C[3], Math.min(1, (Y + 1) / 2 * .7 + dp * .4)), al = .1 + .9 * dp;
    if (b > .03) {
      const lg = g.createLinearGradient(x0, y0, x1, y1); lg.addColorStop(0, css(base, al * .25)); lg.addColorStop(1, css(tip, al * (.55 + b * .45)));
      g.strokeStyle = lg; g.lineWidth = Math.max(.7, S / 360 * (.6 + dp)); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
    if (dp > .3) { const r = S / 300 * (2.2 + b * 7) * (.5 + dp); g.globalAlpha = Math.min(1, .45 + b * .7) * dp; g.drawImage(spr, x1 - r, y1 - r, r * 2, r * 2); g.globalAlpha = 1; }
    g.fillStyle = css(b > .15 ? tip : base, al); g.beginPath(); g.arc(x1, y1, Math.max(.5, S / 300 * (.55 + 1.3 * dp) * (1 + b * .6)), 0, 6.283); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  const sheen = g.createLinearGradient(0, c - rd, 0, c); sheen.addColorStop(0, 'rgba(255,255,255,.12)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sheen; g.fillRect(0, 0, S, S); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1, S / 260); g.beginPath(); g.arc(c, c, rd - .5, 0, 6.283); g.stroke();
}

export function startMeetNia() {
  const root = document.getElementById('nia');
  if (!root) return;
  const btn = root.querySelector<HTMLButtonElement>('.nia-orb')!, cv = btn.querySelector('canvas')!, g = cv.getContext('2d')!;
  const cap = root.querySelector<HTMLElement>('.nia-cap')!, bar = root.querySelector<HTMLElement>('.nia-tl i')!, t0El = root.querySelector<HTMLElement>('.nia-t0')!;
  const audio = root.querySelector<HTMLAudioElement>('audio');
  const pts = sphere(560), spr = glowSprite(), reduce = prefersReducedMotion();
  const lines = NIA.call.map((l) => ({ ...l, words: l.text.split(' ') }));
  const idleHTML = cap.innerHTML;

  // canvas backing size follows the button's size and the screen's pixel density
  let S = 0;
  const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1); S = Math.round(btn.getBoundingClientRect().width * dpr); cv.width = cv.height = S; };
  fit(); new ResizeObserver(fit).observe(btn);

  // the call's clock: the audio's time when there is a recording, otherwise a timer
  let playing = false, pos = 0, started = 0;
  const now = () => (audio ? audio.currentTime : playing ? pos + (performance.now() - started) / 1000 : pos);
  const level = (t: number) => {
    const l = NIA.call.find((x) => t >= x.t && t <= x.t + x.d);
    if (!l) return .04;
    const syl = Math.abs(Math.sin(t * 13.1)) * .55 + Math.abs(Math.sin(t * 5.3 + 1.7)) * .35 + Math.abs(Math.sin(t * 29.7)) * .1;
    return (l.who === 'Nia' ? 1 : .55) * Math.min(1, .25 + syl * .85);
  };
  let shownKey = '';
  const captions = (t: number) => {
    const done = lines.filter((l) => l.t <= t).slice(-2);
    const key = done.map((l) => `${l.t}:${Math.ceil(l.words.length * Math.min(1, (t - l.t) / l.d))}`).join('|');
    if (key !== shownKey) {
      shownKey = key;
      cap.innerHTML = done.map((l, k) => {
        const n = Math.ceil(l.words.length * Math.min(1, (t - l.t) / l.d));
        return `<p class="${k < done.length - 1 ? 'old' : ''}"><small>${l.who}</small>${l.words.map((w, j) => `<span class="w${j < n ? ' on' : ''}">${w}</span>`).join(' ')}</p>`;
      }).join('');
    }
    bar.style.setProperty('--p', `${Math.min(100, (t / NIA.length) * 100)}%`);
    t0El.textContent = `0:${String(Math.floor(Math.min(t, NIA.length))).padStart(2, '0')}`;
  };
  const setPlaying = (on: boolean) => {
    playing = on;
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Pause the sample call' : 'Play a sample call with Nia');
  };
  const play = () => {
    if (now() >= NIA.length - .05) { pos = 0; if (audio) audio.currentTime = 0; }
    started = performance.now(); setPlaying(true); audio?.play().catch(() => setPlaying(false));
  };
  const pause = () => { pos = now(); setPlaying(false); audio?.pause(); };
  btn.addEventListener('click', () => (playing ? pause() : play()));
  audio?.addEventListener('ended', () => { pos = NIA.length; setPlaying(false); });

  // one loop: the orb's own steady clock, the voice level, the captions
  let visible = false, phase = Math.random() * 5, amp = 0, last = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible && playing) pause(); }).observe(root);
  const frame = (ts: number) => {
    const dt = Math.min(.05, (ts - last) / 1000); last = ts;
    const t = now();
    if (playing && !audio && t >= NIA.length) { pos = NIA.length; setPlaying(false); }
    const target = playing ? level(t) : 0;
    amp += (target - amp) * (playing ? .3 : .08);
    if (visible || S === 0) {
      if (!reduce) phase += dt * (1 + amp * .3);
      if (S) drawOrb(g, S, phase, reduce ? .25 : amp, pts, spr);
    }
    if (playing || t > 0) captions(t);
    else if (cap.innerHTML !== idleHTML) { cap.innerHTML = idleHTML; shownKey = ''; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // entrance, once
  if (!reduce) {
    gsap.from(root.querySelectorAll('.nia-eyebrow, .nia h2, .nia-lede, .nia-orb, .nia-tl, .nia-cap, .nia-row, .nia-facts'), {
      autoAlpha: 0, y: 24, duration: .9, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: root, start: 'top 72%', once: true }
    });
  }
}
