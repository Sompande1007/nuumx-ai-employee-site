/**
 * Meet Nia: draws her voice orb and plays her recorded introduction (src/assets/nia-intro.mp3).
 *
 * The orb is a turning sphere of points in the nuumx colours, inside a dark glass lens. While she speaks, each point
 * stretches out on a glowing line, driven by the loudness of the recording (Web Audio analyser). The orb keeps its own
 * steady clock: the voice nudges the pace by at most ~30% and shows mainly as longer, brighter spikes. At rest it breathes.
 * If the browser gives no loudness (rare), the timed phrases in data/nia.ts drive a speech-like rhythm instead.
 *
 * Captions: one line at a time in a frosted glass card, filling in word by word, timed to the recording (phrase timings
 * in data/nia.ts, words spread across each phrase by length). The card's button pauses, resumes, and once she has
 * finished plays her again from the start (as does "Play again" and a tap on the orb). The full transcript is in the page for
 * screen readers. Nothing loads until the visitor presses play; sound only ever starts on that press.
 *
 * Reduced motion: the orb doesn't turn and captions appear a line at a time; the spikes still follow her voice.
 */
import { gsap, prefersReducedMotion } from './motion/scroll';
import { NIA, type Phrase } from '../data/nia';
import { drawOrb, glowSprite, sphere } from './nia-orb';
import { track } from './analytics';

type State = 'ready' | 'playing' | 'done';
type Word = { w: string; at: number };

/** Each caption line as words with the time she starts saying them. */
const timedLines = (lines: readonly (readonly Phrase[])[]) => lines.map((line) => line.flatMap(([a, b, text]) => {
  const ws = text.split(' '), total = ws.reduce((n, w) => n + w.length + 1, 0);
  let acc = 0;
  return ws.map((w) => { const at = a + (b - a) * (acc / total); acc += w.length + 1; return { w, at }; });
}));

export function startMeetNia() {
  const root = document.getElementById('nia');
  if (!root) return;
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s) as T;
  const orbBtn = $<HTMLButtonElement>('.nia-orb'), cv = orbBtn.querySelector('canvas')!, g = cv.getContext('2d')!;
  const box = $('.nia-live'), cap = $('.nia-cap'), audio = $<HTMLAudioElement>('.nia-audio');
  const pp = $<HTMLButtonElement>('.nia-pp'), fill = $('.nia-tr i'), time = $('.nia-time'), status = $('.nia-st');
  const pts = sphere(560), spr = glowSprite(), reduce = prefersReducedMotion();
  const lines = timedLines(NIA.lines), phrases = NIA.lines.flat();
  const lastLine = lines.length - 1;

  // canvas backing size follows the orb's size and the screen's pixel density
  let S = 0;
  const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1); S = Math.round(orbBtn.getBoundingClientRect().width * dpr); cv.width = cv.height = S; };
  fit(); new ResizeObserver(fit).observe(orbBtn);

  // ---------------------------------------------------------------- state
  let state: State = 'ready', shownLine = -1;
  const setState = (s: State) => {
    state = s; box.dataset.state = s;
    root.classList.toggle('is-on', s !== 'ready');
    box.querySelectorAll<HTMLElement>('[data-in]').forEach((el) => { el.hidden = !el.dataset.in!.split(' ').includes(s); });
  };
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const total = () => (Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : phrases[phrases.length - 1][1]);

  const showLine = (i: number) => {
    shownLine = i;
    cap.innerHTML = lines[i].map((x) => `<span class="w">${x.w}</span>`).join(' ');
  };
  const paintCaptions = (t: number) => {
    let i = 0;
    while (i < lastLine && t >= lines[i + 1][0].at - .15) i++;
    if (i !== shownLine) showLine(i);
    cap.querySelectorAll('.w').forEach((el, k) => el.classList.toggle('on', reduce || t >= lines[i][k].at));
  };
  const paintPlayer = (t: number) => {
    fill.style.transform = `scaleX(${Math.min(1, t / total())})`;
    time.textContent = `${mmss(t)} / ${mmss(Math.round(total()))}`;
    const mode = state === 'done' ? 'replay' : audio.paused ? 'play' : 'pause';
    pp.dataset.icon = mode;
    pp.setAttribute('aria-label', mode === 'replay' ? 'Play again' : mode === 'play' ? 'Play' : 'Pause');
    status.textContent = mode === 'replay' ? 'finished' : mode === 'play' ? 'paused' : 'speaking';
  };
  // from the very start. Once a recording has ended, WebKit can misreport its length after a seek to 0 and end it again at
  // once, so an ended recording is reloaded (from the browser's cache) rather than rewound.
  const fromStart = () => { if (audio.ended) audio.load(); else audio.currentTime = 0; shownLine = -1; play(); };

  // ---------------------------------------------------------------- audio and its loudness
  let analyser: AnalyserNode | null = null, buf: Uint8Array<ArrayBuffer> | null = null, heard = false;
  const connect = () => {
    if (analyser) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx(), src = ctx.createMediaElementSource(audio);
      analyser = ctx.createAnalyser(); analyser.fftSize = 512;
      src.connect(analyser); analyser.connect(ctx.destination);
      buf = new Uint8Array(analyser.fftSize);
      if (ctx.state === 'suspended') ctx.resume();
    } catch { analyser = null; }
  };
  const loudness = () => {
    if (!analyser || !buf) return 0;
    analyser.getByteTimeDomainData(buf);
    let sum = 0;
    for (const v of buf) { const d = (v - 128) / 128; sum += d * d; }
    return Math.sqrt(sum / buf.length);
  };
  const inPhrase = (t: number) => phrases.some(([a, b]) => t >= a && t <= b);

  const play = () => {
    connect();
    if (state !== 'playing') { setState('playing'); if (audio.currentTime < .05) showLine(0); }
    audio.play().catch(() => { setState('ready'); });
  };
  $('.nia-play').addEventListener('click', play);   // the click itself is tracked by data-track
  $('.nia-again').addEventListener('click', fromStart);
  pp.addEventListener('click', () => { if (state === 'done') { fromStart(); track('nia_again'); } else if (audio.paused) play(); else audio.pause(); });
  orbBtn.addEventListener('click', () => { if (state === 'done') fromStart(); else if (state === 'playing' && !audio.paused) audio.pause(); else play(); });
  audio.addEventListener('pause', () => paintPlayer(audio.currentTime));
  audio.addEventListener('play', () => paintPlayer(audio.currentTime));
  audio.addEventListener('ended', () => {
    if (audio.currentTime < 1) return;   // a false end straight after a restart (WebKit)
    setState('done'); showLine(lastLine); paintCaptions(total()); paintPlayer(Math.round(total())); track('nia_heard');
  });
  addEventListener('pagehide', () => audio.pause());

  // ---------------------------------------------------------------- one loop: the orb, the captions, the player
  let onScreen = false, phase = Math.random() * 5, amp = 0, last = performance.now();
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(root);
  const level = (ts: number) => {
    if (state !== 'playing' || audio.paused) return .04 + Math.sin(ts / 900) * .03;   // breathing at rest
    const v = loudness();
    if (v > .01) heard = true;
    if (heard) return Math.min(1, .1 + v * 4.2);
    // no loudness from the browser: a speech-like rhythm while she is mid-phrase
    const t = audio.currentTime;
    if (!inPhrase(t)) return .08;
    return Math.min(1, .3 + (Math.abs(Math.sin(t * 13.1)) * .55 + Math.abs(Math.sin(t * 5.3 + 1.7)) * .35) * .7);
  };
  const frame = (ts: number) => {
    const dt = Math.min(.05, (ts - last) / 1000); last = ts;
    const target = level(ts);
    amp += (target - amp) * (target > amp ? .3 : .1);
    if (onScreen || !S) {
      if (!reduce) phase += dt * (1 + amp * .3);
      if (S) drawOrb(g, S, phase, amp, pts, spr);
    }
    if (state === 'playing') { paintCaptions(audio.currentTime); paintPlayer(audio.currentTime); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  setState('ready');

  // entrance, once
  if (!reduce) {
    gsap.from(root.querySelectorAll('.nia-eyebrow, .nia h2, .nia-lede, .nia-orb, .nia-live, .nia-facts'), {
      autoAlpha: 0, y: 24, duration: .9, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: root, start: 'top 72%', once: true }
    });
  }
}
