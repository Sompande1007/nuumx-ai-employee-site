/**
 * Meet Nia: draws her voice orb and plays the sample call.
 *
 * The orb is a turning sphere of points in the nuumx colours, inside a dark glass lens. While someone speaks, each
 * point stretches out on a glowing line, longer and brighter for Nia than for Priya. The orb keeps its own steady
 * clock: the voice nudges the pace by at most ~30% and shows mainly as longer, brighter spikes, never as faster spin.
 *
 * The call plays by itself once the orb is mostly on screen and pauses when the section leaves it; a finished call
 * starts again from the top on the next visit. A small button beside the progress line pauses, plays or replays it
 * (tapping the orb does the same); once a visitor pauses it, it stays paused until they leave the section and come back.
 * Without a recording (NIA.audio empty) the call runs on a timer with no sound. With one, the browser will not start
 * sound by itself, so the call starts silent and the button offers "Turn on sound".
 * Reduced motion: no autoplay and a still orb; the button plays the call and the captions still run.
 */
import { gsap, prefersReducedMotion } from './motion/scroll';
import { NIA } from '../data/nia';
import { drawOrb, glowSprite, sphere } from './nia-orb';

export function startMeetNia() {
  const root = document.getElementById('nia');
  if (!root) return;
  const orbBtn = root.querySelector<HTMLButtonElement>('.nia-orb')!, cv = orbBtn.querySelector('canvas')!, g = cv.getContext('2d')!;
  const ctl = root.querySelector<HTMLButtonElement>('.nia-ctl')!, ctlLbl = ctl.querySelector<HTMLElement>('.nia-lbl')!;
  const cap = root.querySelector<HTMLElement>('.nia-cap')!, bar = root.querySelector<HTMLElement>('.nia-tl i')!, t0El = root.querySelector<HTMLElement>('.nia-t0')!;
  const audio = root.querySelector<HTMLAudioElement>('audio');
  const pts = sphere(560), spr = glowSprite(), reduce = prefersReducedMotion();
  const lines = NIA.call.map((l) => ({ ...l, words: l.text.split(' ') }));
  const idleHTML = cap.innerHTML;

  // canvas backing size follows the orb's size and the screen's pixel density
  let S = 0;
  const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1); S = Math.round(orbBtn.getBoundingClientRect().width * dpr); cv.width = cv.height = S; };
  fit(); new ResizeObserver(fit).observe(orbBtn);

  // the call's clock: the recording's time when there is one, otherwise a timer
  let playing = false, pos = 0, started = 0, heldByVisitor = false, silent = true;
  const now = () => (audio && !silent ? audio.currentTime : playing ? pos + (performance.now() - started) / 1000 : pos);
  const ended = () => now() >= NIA.length - .05;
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

  // the small button: Pause while playing, Play when paused, Replay when finished, Turn on sound for a silent recording
  const label = () => {
    const state = playing ? (audio && silent ? 'sound' : 'pause') : ended() ? 'replay' : 'play';
    ctl.dataset.state = state;
    ctlLbl.textContent = { pause: 'Pause', play: 'Play', replay: 'Replay', sound: 'Turn on sound' }[state];
    ctl.setAttribute('aria-label', { pause: 'Pause the sample call', play: 'Play a sample call with Nia', replay: 'Replay the sample call', sound: 'Turn on sound for the sample call' }[state]);
  };
  const play = (bySelf: boolean) => {
    if (ended()) { pos = 0; if (audio) audio.currentTime = 0; }
    started = performance.now(); playing = true; heldByVisitor = false;
    if (audio && !bySelf) { silent = false; audio.muted = false; audio.play().catch(() => { silent = true; }); }
    label();
  };
  const pause = (byVisitor: boolean) => { pos = now(); playing = false; audio?.pause(); if (byVisitor) heldByVisitor = true; label(); };
  const press = () => {
    if (playing && audio && silent) { pos = now(); audio.currentTime = pos; play(false); return; }   // "Turn on sound"
    playing ? pause(true) : play(false);
  };
  ctl.addEventListener('click', press);
  orbBtn.addEventListener('click', press);
  audio?.addEventListener('ended', () => { pos = NIA.length; playing = false; label(); });
  label();

  // plays by itself once the orb is mostly on screen; pauses only when the whole section has left it
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !reduce && !heldByVisitor && !playing) play(true);
  }, { threshold: .6 }).observe(orbBtn);
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) { if (playing) pause(false); heldByVisitor = false; }
  }).observe(root);

  // one loop: the orb's own steady clock, the voice level, the captions
  let onScreen = false, phase = Math.random() * 5, amp = 0, last = performance.now();
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(root);
  const frame = (ts: number) => {
    const dt = Math.min(.05, (ts - last) / 1000); last = ts;
    const t = now();
    if (playing && (!audio || silent) && t >= NIA.length) { pos = NIA.length; playing = false; label(); }
    amp += ((playing ? level(t) : 0) - amp) * (playing ? .3 : .08);
    if (onScreen || !S) {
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
