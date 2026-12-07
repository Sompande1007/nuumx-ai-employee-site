/**
 * Meet your AI Employee: Nia's and Neo's cards (see components/nia/MeetNia.astro).
 *
 * Front and back (laptops, fine pointer): hovering or focusing a card brings it forward (.emp-row.f-nia / .f-neo); the
 * other steps back. Leaving lets both settle again after a moment, unless the front one is speaking, which keeps it in
 * front until it finishes, is paused, or Esc is pressed. Clicking the back card brings it forward.
 *
 * Introductions: each card plays its own recording as plain audio (never Web Audio, which an iPhone on silent mutes).
 * Captions show one phrase at a time, each word lighting up as it is said (phrase timings in data/nia.ts, words spread
 * across each phrase by length); before playing, the first phrase waits unlit. Hear → Pause → Resume, and once finished,
 * Hear again. Only one plays at a time. The orb follows the loudness of the recording (a curve measured once from each
 * file); at rest it breathes, a little more in front. Nothing loads until Hear is pressed.
 *
 * Hire: sets the page's AI Employee (scripts/employee.ts), which switches its content. The hired card shows "Hired".
 * After an introduction ends, the call and demo buttons appear under the cards.
 *
 * Reduced motion: the cards don't move or zoom, the orbs don't turn; captions still follow the voice.
 */
import { gsap, prefersReducedMotion } from './motion/scroll';
import { INTROS, MEET, type Phrase } from '../data/nia';
import { NIA_LOUDNESS, NIA_LOUDNESS_STEP } from '../data/nia-loudness';
import { NEO_LOUDNESS, NEO_LOUDNESS_STEP } from '../data/neo-loudness';
import { drawGlow, glowSprite, sphere, PALETTES } from './nia-orb';
import { currentEmployee, setEmployee, type Employee } from './employee';
import { track } from './analytics';

type State = 'ready' | 'playing' | 'paused' | 'done';
type Word = { w: string; at: number };

const LOUD: Record<Employee, { curve: string; step: number }> = {
  nia: { curve: NIA_LOUDNESS, step: NIA_LOUDNESS_STEP },
  neo: { curve: NEO_LOUDNESS, step: NEO_LOUDNESS_STEP }
};

/** Each phrase as words with the time they start saying them. */
const timed = (phrases: readonly Phrase[]): Word[][] => phrases.map(([a, b, text]) => {
  const ws = text.split(' '), total = ws.reduce((n, w) => n + w.length + 1, 0);
  let acc = 0;
  return ws.map((w) => { const at = a + (b - a) * (acc / total); acc += w.length + 1; return { w, at }; });
});

export function startMeetNia() {
  const root = document.getElementById('nia');
  const row = root?.querySelector<HTMLElement>('.emp-row');
  if (!root || !row) return;
  const after = root.querySelector<HTMLElement>('.nia-row');
  const reduce = prefersReducedMotion();
  const pts = sphere(560);

  const cards = (['nia', 'neo'] as Employee[]).map((k) => {
    const el = row.querySelector<HTMLElement>(`.emp[data-k="${k}"]`)!;
    const C = PALETTES[k];
    return {
      k, el, C, spr: glowSprite(C),
      audio: el.querySelector('audio')!, cap: el.querySelector<HTMLElement>('.emp-cap')!,
      fill: el.querySelector<HTMLElement>('.emp-prog i')!, hear: el.querySelector<HTMLButtonElement>('.emp-hear')!,
      hire: el.querySelector<HTMLButtonElement>('.emp-hire')!, cv: el.querySelector('canvas')!,
      words: timed(INTROS[k].phrases), end: INTROS[k].phrases[INTROS[k].phrases.length - 1][1],
      state: 'ready' as State, shown: -1, S: 0, ph: k === 'neo' ? 2 : 0, amp: .08
    };
  });
  type Card = (typeof cards)[number];
  const byK = (k: Employee) => cards.find((c) => c.k === k)!;
  const total = (c: Card) => (Number.isFinite(c.audio.duration) && c.audio.duration > 0 ? c.audio.duration : c.end);

  // ---------------------------------------------------------------- captions
  const paint = (c: Card, t: number) => {
    const last = c.words.length - 1;
    let i = 0;
    while (i < last && t >= c.words[i + 1][0].at - .1) i++;
    if (i !== c.shown) {
      c.shown = i;
      c.cap.innerHTML = '<span>' + c.words[i].map((x) => `<span class="w">${x.w}</span>`).join(' ') + '</span>';
    }
    c.cap.querySelectorAll('.w').forEach((el, j) => el.classList.toggle('on', t >= c.words[i][j].at));
    c.fill.style.transform = `scaleX(${Math.max(0, Math.min(1, t / total(c)))})`;
  };

  // ---------------------------------------------------------------- front and back
  const fine = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 981px)');
  let front: Employee | null = null, pinned = false, tLeave = 0;
  const focus = (k: Employee) => { front = k; row.classList.toggle('f-nia', k === 'nia'); row.classList.toggle('f-neo', k === 'neo'); };
  const release = () => { if (pinned) return; front = null; row.classList.remove('f-nia', 'f-neo'); };

  // ---------------------------------------------------------------- playing
  const setState = (c: Card, s: State) => {
    c.state = s; c.el.dataset.s = s;
    const name = INTROS[c.k].name;
    const mode = s === 'playing' ? 'pause' : s === 'done' ? 'replay' : 'play';
    c.hear.dataset.icon = mode;
    c.hear.querySelector('span')!.textContent = s === 'playing' ? MEET.pause : s === 'paused' ? MEET.resume : s === 'done' ? MEET.again : `Hear ${name}`;
  };
  const stop = (c: Card) => { c.audio.pause(); c.shown = -1; paint(c, -1); setState(c, 'ready'); };
  const play = (c: Card) => {
    for (const o of cards) if (o !== c && o.state !== 'ready') stop(o);
    if (c.state !== 'paused') {
      // an ended recording is reloaded (from the browser's cache) rather than rewound: WebKit can misreport its length after
      // a seek to 0 and end it again at once
      if (c.audio.ended) c.audio.load(); else c.audio.currentTime = 0;
      c.shown = -1;
    }
    setState(c, 'playing'); pinned = true; focus(c.k);
    c.audio.play().catch(() => { stop(c); pinned = false; });
  };
  const pause = (c: Card) => { c.audio.pause(); setState(c, 'paused'); pinned = false; };
  const finish = (c: Card) => {
    setState(c, 'done'); paint(c, total(c) + 1); pinned = false;
    if (after) after.hidden = false;
    track(`${c.k}_heard`);
  };

  // ---------------------------------------------------------------- hiring
  const showHired = (k: Employee) => cards.forEach((c) => {
    const on = c.k === k, name = INTROS[c.k].name;
    c.el.classList.toggle('is-hired', on);
    c.hire.textContent = on ? `${name} ${MEET.hired}` : `${MEET.hire} ${name}`;
    c.hire.setAttribute('aria-pressed', String(on));
  });
  showHired(currentEmployee());
  addEventListener('nx:employee', (e) => showHired((e as CustomEvent<Employee>).detail));

  for (const c of cards) {
    paint(c, -1); setState(c, 'ready');
    c.el.addEventListener('pointerenter', () => { if (!fine.matches) return; clearTimeout(tLeave); if (pinned && front !== c.k) return; focus(c.k); });
    c.el.addEventListener('pointerleave', () => { if (!fine.matches) return; tLeave = window.setTimeout(release, 180); });
    c.el.addEventListener('focusin', () => { if (!fine.matches || (pinned && front !== c.k)) return; clearTimeout(tLeave); focus(c.k); });
    c.el.addEventListener('click', (ev) => {
      if ((ev.target as Element).closest('button') || !fine.matches || front === c.k) return;
      if (pinned && front) { stop(byK(front)); pinned = false; }
      focus(c.k);
    });
    c.hear.addEventListener('click', () => (c.state === 'playing' ? pause(c) : play(c)));
    c.hire.addEventListener('click', () => { if (currentEmployee() !== c.k) setEmployee(c.k); });
    c.audio.addEventListener('ended', () => { if (c.audio.currentTime > 1) finish(c); });   // ignore a false end right after a restart (WebKit)
  }
  root.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || !front) return;
    const c = byK(front);
    if (c.state === 'playing') pause(c);
    pinned = false; release();
  });
  row.addEventListener('focusout', (ev) => { if (fine.matches && !row.contains(ev.relatedTarget as Node)) tLeave = window.setTimeout(release, 180); });
  addEventListener('pagehide', () => cards.forEach((c) => c.audio.pause()));

  // ---------------------------------------------------------------- the orbs
  const loud = (c: Card, t: number) => {
    const { curve, step } = LOUD[c.k], x = t / step, i = Math.floor(x), f = x - i;
    const at = (j: number) => (j >= 0 && j < curve.length ? (curve.charCodeAt(j) - 48) / 74 : 0);
    return at(i) * (1 - f) + at(i + 1) * f;
  };
  let onScreen = false, last = performance.now();
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(root);
  const frame = (now: number) => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const s = now / 1000, dpr = Math.min(2, devicePixelRatio || 1);
    for (const c of cards) {
      const talking = c.state === 'playing' && !c.audio.paused;
      if (talking) paint(c, c.audio.currentTime);
      if (!onScreen) continue;
      const target = talking ? Math.min(1, .08 + loud(c, c.audio.currentTime) * 1.1)
        : front === c.k ? .18 + .06 * Math.sin(s * 1.3) : .06 + .03 * Math.sin(s * 1.1 + c.ph);
      c.amp += (target - c.amp) * (target > c.amp ? .3 : .1);
      const S = Math.round(c.cv.getBoundingClientRect().width * dpr);
      if (!S) continue;
      if (S !== c.S) c.S = c.cv.width = c.cv.height = S;
      if (!reduce) c.ph += dt * (1 + c.amp * .3);
      drawGlow(c.cv.getContext('2d')!, c.S, c.ph, c.amp, pts, c.spr, c.C);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // entrance, once
  if (!reduce) {
    gsap.from(root.querySelectorAll('.nia-eyebrow, .nia h2, .emp, .nia-facts'), {
      autoAlpha: 0, y: 24, duration: .9, ease: 'expo.out', stagger: .07, clearProps: 'transform',   // the cards' own transforms take over after
      scrollTrigger: { trigger: root, start: 'top 72%', once: true }
    });
  }
}
