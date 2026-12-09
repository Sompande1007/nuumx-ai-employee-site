/**
 * Meet your AI Employee: the AI Employees' cards on a ring (see components/nia/MeetNia.astro).
 *
 * The ring: the same motion as the testimonials (scripts/testimonials.ts). One number, `pos` (the ring position in
 * cards), places every card on a concave curve each frame, with its depth and fade. Speed eases toward a target, so the
 * ring turns slowly by itself and glides to a stop when hovered, focused, paused or off screen. Drag or flick turns it
 * and it settles on the nearest card; the arrow keys move one card. Each employee is on the ring twice so it loops
 * smoothly (the two copies are never in view together). Phones: the cards sit flat in a row that drifts the same way.
 *
 * Opening (not on phones): when the front card is hovered, clicked, or reached with the keyboard, the ring settles
 * exactly on it and it opens to the right, a clip reveal of its captions and buttons, set here each frame from one value
 * per card (`o`, 0 to 1). As it opens, it leaves the curve to face you, centred, and the cards either side slide along
 * the curve by half its growth, so nothing overlaps. Clicking a side card brings it round and opens it. Leaving closes
 * it and the ring turns again; a card that is speaking stays open until it finishes, is paused or Esc is pressed.
 *
 * Introductions: each card plays its own recording as plain audio (never Web Audio, which an iPhone on silent mutes).
 * Captions show one phrase at a time, each word lighting up as it is said (phrase timings in data/nia.ts, words spread
 * across each phrase by length); before playing, the first phrase waits unlit. Hear → Pause → Resume, and once finished,
 * Hear again. Only one plays at a time. The orb follows the loudness of the recording (a curve measured once from each
 * file); at rest it breathes, a little more in front. Nothing loads until Hear is pressed. An employee without a
 * recording yet shows their first two lines, lit, and only the Show me button.
 *
 * Show me <industry> (or a chip under the ring): sets the page's AI Employee (scripts/employee.ts), which switches its
 * content; the chosen cards show "Showing" and a line under the ring confirms the change.
 * After an introduction ends, the call and demo buttons appear under the ring.
 *
 * Reduced motion: the ring doesn't turn by itself and the orbs don't turn; drag, keys and clicks still move it.
 */
import { gsap, prefersReducedMotion } from './motion/scroll';
import { INTROS, MEET, type Phrase } from '../data/nia';
import { NEL_LOUDNESS, NEL_LOUDNESS_STEP } from '../data/nel-loudness';
import { NEO_LOUDNESS, NEO_LOUDNESS_STEP } from '../data/neo-loudness';
import { NOA_LOUDNESS, NOA_LOUDNESS_STEP } from '../data/noa-loudness';
import { NAV_LOUDNESS, NAV_LOUDNESS_STEP } from '../data/nav-loudness';
import { NYA_LOUDNESS, NYA_LOUDNESS_STEP } from '../data/nya-loudness';
import { drawGlow, glowSprite, sphere, PALETTES } from './nia-orb';
import { currentEmployee, setEmployee, type Employee } from './employee';
import { track } from './analytics';

type State = 'ready' | 'playing' | 'paused' | 'done';
type Word = { w: string; at: number };

/** Loudness curves of the recorded introductions (one character per step; see data/nia-loudness.ts). */
const LOUD: Partial<Record<Employee, { curve: string; step: number }>> = {
  nia: { curve: NEL_LOUDNESS, step: NEL_LOUDNESS_STEP },   // the key 'nia' is Nel
  neo: { curve: NEO_LOUDNESS, step: NEO_LOUDNESS_STEP },
  noa: { curve: NOA_LOUDNESS, step: NOA_LOUDNESS_STEP },
  nav: { curve: NAV_LOUDNESS, step: NAV_LOUDNESS_STEP },
  nya: { curve: NYA_LOUDNESS, step: NYA_LOUDNESS_STEP }
};

/** Each phrase as words with the time they start saying them. */
const timed = (phrases: readonly Phrase[]): Word[][] => phrases.map(([a, b, text]) => {
  const ws = text.split(' '), total = ws.reduce((n, w) => n + w.length + 1, 0);
  let acc = 0;
  return ws.map((w) => { const at = a + (b - a) * (acc / total); acc += w.length + 1; return { w, at }; });
});

const HEADER = 72;   // the site's fixed header
const STEP = 30;     // degrees between neighbouring cards: five employees fill 150°, so no one is on screen twice
const MAX_A = 75;    // cards further round than this (degrees) are hidden: past the section's edge, and before a copy comes round
const ROOM = .12;    // headroom above and below the ring, as a share of a card's height; the outer cards may spill past it

export function startMeetNia() {
  const root = document.getElementById('nia');
  const stage = root?.querySelector<HTMLElement>('.emp-stage');
  const rib = root?.querySelector<HTMLElement>('.emp-rib');
  if (!root || !stage || !rib) return;
  const after = root.querySelector<HTMLElement>('.nia-row');
  const head = root.querySelector<HTMLElement>('.nia-in')!;
  const hintRow = root.querySelector<HTMLElement>('.emp-under')!, pp = root.querySelector<HTMLButtonElement>('.emp-pp')!, hint = root.querySelector<HTMLElement>('.emp-hint-t')!;
  const reduce = prefersReducedMotion();
  const pts = sphere(560), ptsBack = sphere(300);   // fewer points for the cards not in front

  const cards = Array.from(rib.querySelectorAll<HTMLElement>('.emp')).map((el, i) => {
    const k = el.dataset.k as Employee, C = PALETTES[k], phrases = INTROS[k].phrases;
    return {
      k, i, el, C, spr: glowSprite(C),
      ob: el.querySelector<HTMLElement>('.emp-ob')!, frame: el.querySelector<HTMLElement>('.emp-frame')!,
      audio: el.querySelector('audio'), cap: el.querySelector<HTMLElement>('.emp-cap')!,
      fill: el.querySelector<HTMLElement>('.emp-prog i')!, hear: el.querySelector<HTMLButtonElement>('.emp-hear'),
      cv: el.querySelector('canvas')!,
      words: timed(phrases), end: phrases.length ? phrases[phrases.length - 1][1] : 0,
      state: 'ready' as State, shown: -1, S: 0, ph: i * 1.3, amp: .08,
      off: 0, o: 0, vis: false, lift: 0, lv: 0   // lift: the chosen card's spotlight (0 to 1, on a spring)
    };
  });
  type Card = (typeof cards)[number];
  const n = cards.length;
  const total = (c: Card) => (c.audio && Number.isFinite(c.audio.duration) && c.audio.duration > 0 ? c.audio.duration : c.end);

  // ---------------------------------------------------------------- captions
  const paint = (c: Card, t: number) => {
    if (!c.words.length) return;   // no recording yet: the first two lines stay as rendered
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

  // ---------------------------------------------------------------- the ring: sizes
  const geo = { phone: false, W: 240, EW: 600, r: 444, pitch: 258, eye: 1000 };
  const measure = () => {
    const phone = innerWidth < 768, vw = root.clientWidth || innerWidth;
    // the cards are as big as the screen's height allows; the ring is as wide as the section, so the outer cards
    // swing in from beyond its edges, larger, as if passing close by
    // the heading, the ring and what sits under it (chips, confirmation, hint) fit one screen; the facts may sit below
    const avail = innerHeight - HEADER - head.offsetHeight - (hintRow.offsetHeight + 28);
    const W = phone ? Math.min(300, innerWidth * .8)
      : Math.round(Math.max(180, Math.min(330, vw * .18, avail / (1.42 * (1 + 2 * ROOM)))));
    const EW = phone ? W : Math.round(W * 2.5), H = Math.round(W * 1.42);
    root.style.setProperty('--W', `${W}px`); root.style.setProperty('--EW', `${EW}px`); root.style.setProperty('--H', `${H}px`);
    const room = phone ? 16 : Math.round(H * ROOM);
    const ch = phone ? Math.ceil(Math.max(...cards.map((c) => c.el.offsetHeight))) : H;
    stage.style.setProperty('--sh', `${ch + room * 2}px`);
    stage.style.setProperty('--rt', `${room}px`);
    rib.style.transform = '';
    // a card 72° round the ring lands just past the section's edge: with the eye 2.4r away it is drawn
    // sin72·2.4/(2.4 − (1 − cos72)) ≈ 1.34r from the centre, 1.4 times the front card's size
    const r = (vw / 2 + W * .3) / 1.34;
    Object.assign(geo, { phone, W, EW, r, pitch: phone ? W + 12 : r * STEP * Math.PI / 180, eye: Math.round(r * 2.4) });
  };

  // ---------------------------------------------------------------- the ring: placing the cards
  const wrap = (v: number) => ((((v % n) + n + n / 2) % n) - n / 2);
  let front = 0;
  // Spotlight: the chosen card rises and grows a little (on the card itself, so nothing clips it)
  const lifted = (c: Card) => (c.lift > .001 ? ` translateY(${(-10 * c.lift).toFixed(2)}px) scale(${(1 + .04 * c.lift).toFixed(4)})` : '');
  const render = (pos: number) => {
    let best = Infinity, bi = 0;
    for (const c of cards) { c.off = wrap(c.i - pos); if (Math.abs(c.off) < best) { best = Math.abs(c.off); bi = c.i; } }
    if (bi !== front) { cards[front].el.classList.remove('is-front'); front = bi; }
    cards[front].el.classList.add('is-front');
    const D = geo.EW - geo.W, push = cards[front].o * D / 2;   // the open card grows by D; each side gives half
    for (const c of cards) {
      const el = c.el;
      if (geo.phone) {
        c.vis = Math.abs(c.off) <= 2;
        el.style.visibility = c.vis ? 'visible' : 'hidden';
        if (c.vis) { el.style.opacity = '1'; el.style.transform = `translateX(${(c.off * (geo.W + 12)).toFixed(1)}px)${lifted(c)}`; }
        continue;
      }
      // distance along the curve from the centre; the open card moves left by half its growth so it stays centred
      const arc = c.off * geo.pitch + (c.i === front ? -push : Math.sign(c.off) * push);
      const a = arc / geo.r * 180 / Math.PI;
      c.vis = Math.abs(a) <= MAX_A;
      el.style.visibility = c.vis ? 'visible' : 'hidden';
      if (!c.vis) continue;
      // the open card leaves the curve and faces you; it blends back onto the curve as it closes
      const rad = a * Math.PI / 180, flat = c.i === front ? c.o : 0;
      const tx = geo.r * Math.sin(rad) * (1 - flat) + arc * flat, tz = geo.r * (1 - Math.cos(rad)) * (1 - flat);
      // each card carries its own perspective(), rather than inheriting one through a preserve-3d parent: Safari draws
      // the inherited kind flat. Every card's transform-origin is the same point (the ring's centre), so the eye is shared
      el.style.transform = `perspective(${geo.eye}px) translateX(${tx.toFixed(1)}px) translateZ(${tz.toFixed(1)}px) rotateY(${(-a * (1 - flat)).toFixed(2)}deg)${lifted(c)}`;
      el.style.zIndex = String(Math.round(tz) + 1);   // nearer cards are drawn over farther ones
      el.style.opacity = Math.max(0, 1 - Math.pow(Math.abs(a) / MAX_A, 8)).toFixed(3);   // solid until it reaches the edge
      const inset = (1 - c.o) * D;
      c.ob.style.clipPath = `inset(0px ${inset.toFixed(1)}px 0px 0px round 24px)`;
      c.frame.style.width = `${(geo.EW - inset).toFixed(1)}px`;
    }
  };

  // ---------------------------------------------------------------- the ring: motion
  const s = { pos: 0, vel: 0, base: 1 / 3, hover: false, overFront: false, picked: false, paused: false, drag: false, onScreen: false, snap: null as number | null };
  const speaking = () => cards.find((c) => c.state === 'playing');
  const wantOpen = () => !geo.phone && (!!speaking() || s.picked || (s.hover && s.overFront));
  const want = () => (reduce || s.paused || s.hover || s.picked || !s.onScreen || speaking() || stage.matches(':focus-visible') ? 0 : s.base);
  const goTo = (c: Card) => { s.snap = Math.round(s.pos + c.off); s.vel = 0; };
  const tickRing = (dt: number) => {
    if (s.snap !== null) {
      s.pos += (s.snap - s.pos) * Math.min(1, dt * 7);
      if (Math.abs(s.snap - s.pos) < .002) { s.pos = s.snap; s.snap = null; }
    } else if (!s.drag) {
      const w = want();
      s.vel += (w - s.vel) * Math.min(1, dt * 4);
      if (w === 0 && Math.abs(s.vel) < .004) s.vel = 0;
      s.pos += s.vel * dt;
      // asked to open while coasting to a stop: settle exactly on the front card
      if (wantOpen() && Math.abs(s.vel) < .06 && Math.abs(s.pos - Math.round(s.pos)) > .002) { s.vel = 0; s.snap = Math.round(s.pos); }
    }
    // the front card opens only once the ring has settled; every other card closes
    const settled = s.snap === null && !s.drag && s.vel === 0, open = wantOpen();
    let anyOpen = false;
    for (const c of cards) {
      const t = c.i === front && settled && open ? 1 : 0;
      c.o += (t - c.o) * Math.min(1, dt * (t ? 5 : 7));
      if (Math.abs(t - c.o) < .001) c.o = t;
      c.el.classList.toggle('is-open', c.o > .5);
      if (c.o > .5) anyOpen = true;
      // the spotlight's spring: a quick rise with a slight overshoot
      const lt = c.el.classList.contains('is-hired') ? 1 : 0, h = Math.min(dt, 1 / 30);
      c.lv += ((lt - c.lift) * 170 - c.lv * 15) * h; c.lift += c.lv * h;
      if (Math.abs(lt - c.lift) < .001 && Math.abs(c.lv) < .01) { c.lift = lt; c.lv = 0; }
    }
    stage.classList.toggle('has-open', anyOpen);   // the spotlight: the other cards step back while one is open
    render(s.pos);
  };

  // ---------------------------------------------------------------- playing
  const setState = (c: Card, st: State) => {
    c.state = st; c.el.dataset.s = st;
    if (!c.hear) return;
    const mode = st === 'playing' ? 'pause' : st === 'done' ? 'replay' : 'play';
    c.hear.dataset.icon = mode;
    c.hear.querySelector('span')!.textContent = st === 'playing' ? MEET.pause : st === 'paused' ? MEET.resume : st === 'done' ? MEET.again : `Hear ${INTROS[c.k].name}`;
  };
  const stop = (c: Card) => { c.audio?.pause(); c.shown = -1; paint(c, -1); setState(c, 'ready'); };
  const stopAll = () => cards.forEach((c) => { if (c.state !== 'ready') stop(c); });
  const play = (c: Card) => {
    if (!c.audio) return;
    for (const o of cards) if (o !== c && o.state !== 'ready') stop(o);
    if (c.state !== 'paused') {
      // an ended recording is reloaded (from the browser's cache) rather than rewound: WebKit can misreport its length after
      // a seek to 0 and end it again at once
      if (c.audio.ended) c.audio.load(); else c.audio.currentTime = 0;
      c.shown = -1;
    }
    setState(c, 'playing');
    if (c.i !== front) goTo(c);
    c.audio.play().catch(() => stop(c));
  };
  const pause = (c: Card) => { c.audio?.pause(); setState(c, 'paused'); };
  const finish = (c: Card) => {
    setState(c, 'done'); paint(c, total(c) + 1);
    if (after) after.hidden = false;
    track(`${c.k}_heard`);
  };

  // ---------------------------------------------------------------- hiring
  // Choosing an employee switches the page's story (not a purchase): clicking or tapping their card does it, and so do
  // the chips under the ring. The chosen card is highlighted ("Showing") and a line under the ring confirms it.
  const chips = Array.from(root.querySelectorAll<HTMLButtonElement>('.emp-chip'));
  const done = root.querySelector<HTMLElement>('.emp-done')!;
  const showHired = (k: Employee) => {
    cards.forEach((c) => {
      const on = c.k === k;
      c.el.classList.toggle('is-hired', on);
    });
    chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
  };
  const confirm = (k: Employee) => {
    const e = INTROS[k];
    done.replaceChildren(`${MEET.doneLead} `, Object.assign(document.createElement('b'), { textContent: e.name }), ` through ${e.story}. `,
      Object.assign(document.createElement('a'), { href: '#how', textContent: `${MEET.doneLink} ↓` }));
    done.classList.remove('is-in'); void done.offsetWidth; done.classList.add('is-in');
  };
  showHired(currentEmployee());
  addEventListener('nx:employee', (e) => { const k = (e as CustomEvent<Employee>).detail; showHired(k); confirm(k); });
  // a chip turns the ring to that employee (the nearest copy), opens their card and chooses them
  for (const b of chips) b.addEventListener('click', () => {
    const k = b.dataset.k as Employee;
    const c = cards.filter((x) => x.k === k).sort((x, y) => Math.abs(x.off) - Math.abs(y.off))[0];
    if (c && c.i !== front) { stopAll(); goTo(c); }
    s.picked = true;   // hold it there (and open it, on laptops) until the visitor moves on
    if (currentEmployee() !== k) setEmployee(k);
  });

  for (const c of cards) {
    paint(c, -1); setState(c, 'ready');
    c.hear?.addEventListener('click', () => (c.state === 'playing' ? pause(c) : play(c)));
    c.audio?.addEventListener('ended', () => { if (c.audio!.currentTime > 1) finish(c); });   // ignore a false end right after a restart (WebKit)
    // Tab reaches a card's buttons: bring it round and open it
    c.el.addEventListener('focusin', () => { if (c.i !== front) { stopAll(); goTo(c); } s.picked = true; });
  }

  // ---------------------------------------------------------------- input
  const cardAt = (x: number, y: number) => {
    const el = document.elementsFromPoint(x, y).find((e) => e.closest('.emp'))?.closest('.emp');
    return cards.find((c) => c.el === el);
  };
  stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') s.hover = true; });
  stage.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; s.hover = false; s.overFront = false; s.picked = false; });
  // a tap anywhere else closes the card (touch screens have no leaving)
  document.addEventListener('pointerdown', (e) => { if (!stage.contains(e.target as Node)) s.picked = false; });

  let x0 = 0, pos0 = 0, lastX = 0, lastT = 0, flick = 0, moved = false, px = -1, py = -1;
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button')) return;
    s.drag = true; s.snap = null; moved = false; flick = 0;
    x0 = lastX = e.clientX; pos0 = s.pos; lastT = performance.now();
    try { stage.setPointerCapture(e.pointerId); } catch { /* keep dragging without capture */ }
  });
  stage.addEventListener('pointermove', (e) => {
    if (!s.drag) { if (e.pointerType === 'mouse') { px = e.clientX; py = e.clientY; } return; }
    if (!moved && Math.abs(e.clientX - x0) > 4) { moved = true; stage.classList.add('is-drag'); stopAll(); s.picked = false; }
    if (!moved) return;
    const pitch = geo.pitch, now = performance.now();
    s.pos = pos0 - (e.clientX - x0) / pitch;
    flick = -(e.clientX - lastX) / pitch / Math.max(.008, (now - lastT) / 1000);
    lastX = e.clientX; lastT = now;
  });
  const end = (e: PointerEvent) => {
    if (!s.drag) return;
    s.drag = false; stage.classList.remove('is-drag');
    if (moved) { s.snap = Math.round(s.pos + Math.max(-2, Math.min(2, flick * .25))); s.vel = 0; return; }
    // a click or tap on a card chooses it: the page switches to that employee, and a side card comes round and opens
    const c = cardAt(e.clientX, e.clientY);
    if (!c) return;
    if (c.i !== front) { stopAll(); goTo(c); }
    s.picked = true;
    if (currentEmployee() !== c.k) setEmployee(c.k);
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  // keyboard: focusing the ring stops it on a card and opens it; arrows move one card; Esc closes
  stage.addEventListener('focus', () => { if (!stage.matches(':focus-visible')) return; s.snap = Math.round(s.pos); s.picked = true; });
  stage.addEventListener('keydown', (e) => {
    // Enter or Space on the ring chooses the card in front
    if (e.target === stage && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); s.picked = true;
      const k = cards[front].k; if (currentEmployee() !== k) setEmployee(k);
      return;
    }
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault(); stopAll();
    s.snap = Math.round(s.snap ?? s.pos) + d;
  });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const c = speaking(); if (c) pause(c);
    s.picked = false;
  });
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget as Node)) s.picked = false; });

  pp.addEventListener('click', () => {
    s.paused = !s.paused;
    pp.textContent = s.paused ? MEET.ringPlay : MEET.ringPause;
    pp.setAttribute('aria-pressed', String(s.paused));
  });
  pp.hidden = reduce;
  const setHint = () => { hint.textContent = geo.phone ? MEET.hintPhone : matchMedia('(hover: none)').matches ? MEET.hintTouch : reduce ? MEET.hintStill : MEET.hint; };
  addEventListener('pagehide', () => cards.forEach((c) => c.audio?.pause()));
  addEventListener('nx:nia-voice', stopAll);   // a live talk with Nia (scripts/nia-chat.ts) silences the recordings

  // ---------------------------------------------------------------- the orbs, and one frame for everything
  const loud = (c: Card, t: number) => {
    const L = LOUD[c.k];
    if (!L) return 0;
    const x = t / L.step, i = Math.floor(x), f = x - i;
    const at = (j: number) => (j >= 0 && j < L.curve.length ? (L.curve.charCodeAt(j) - 48) / 74 : 0);
    return at(i) * (1 - f) + at(i + 1) * f;
  };
  new IntersectionObserver(([e]) => { s.onScreen = e.isIntersecting; }).observe(stage);
  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const t = now / 1000, dpr = Math.min(2, devicePixelRatio || 1);
    for (const c of cards) if (c.state === 'playing' && c.audio && !c.audio.paused) paint(c, c.audio.currentTime);
    if (s.hover && !s.drag) { const c = cardAt(px, py); s.overFront = !!c && c.i === front; }
    if (s.onScreen || s.vel || s.snap !== null) tickRing(dt);
    if (s.onScreen) {
      for (const c of cards) {
        if (!c.vis) continue;
        const talking = c.state === 'playing' && !!c.audio && !c.audio.paused;
        const target = talking ? Math.min(1, .08 + loud(c, c.audio!.currentTime) * 1.1)
          : c.i === front && c.o > .5 ? .18 + .06 * Math.sin(t * 1.3) : .06 + .03 * Math.sin(t * 1.1 + c.ph);
        c.amp += (target - c.amp) * (target > c.amp ? .3 : .1);
        const S = Math.round(c.cv.getBoundingClientRect().width * dpr);
        if (!S) continue;
        if (S !== c.S) c.S = c.cv.width = c.cv.height = S;
        if (!reduce) c.ph += dt * (1 + c.amp * .3);
        drawGlow(c.cv.getContext('2d')!, c.S, c.ph, c.amp, c.i === front || talking ? pts : ptsBack, c.spr, c.C);
      }
    }
    requestAnimationFrame(frame);
  };

  let rT = 0;
  addEventListener('resize', () => { clearTimeout(rT); rT = window.setTimeout(() => { measure(); render(s.pos); setHint(); }, 120); });
  measure(); render(0); setHint();
  document.fonts?.ready.then(() => { measure(); render(s.pos); });
  requestAnimationFrame(frame);

  // entrance, once
  if (!reduce) {
    gsap.from(root.querySelectorAll('.nia-eyebrow, .nia h2, .emp-fade, .emp-foot, .nia-facts'), {
      autoAlpha: 0, y: 24, duration: .9, ease: 'expo.out', stagger: .06, clearProps: 'transform',
      scrollTrigger: { trigger: root, start: 'top 72%', once: true }
    });
  }
}
