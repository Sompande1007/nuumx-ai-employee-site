/**
 * Meet Nia: draws her voice orb and runs the live "Talk to Nia" conversation (the nuumx ElevenLabs agent).
 *
 * The orb is a turning sphere of points in the nuumx colours, inside a dark glass lens. While Nia speaks, each point
 * stretches out on a glowing line, driven by the loudness of her real voice; the visitor's own voice moves it a little.
 * The orb keeps its own steady clock: the voice nudges the pace by at most ~30% and shows mainly as longer, brighter
 * spikes, never as faster spin. At rest it breathes gently.
 *
 * Nothing connects until the visitor presses "Talk to Nia"; the ElevenLabs client is loaded only then. The microphone is
 * asked for first, so a blocked or missing mic gets its own message. Leaving the page ends the talk.
 *
 * Other parts of the page follow the talk through window events:
 *   'nx:nia'      detail { state, t, muted, speaking }   sent on every change and once a second while live
 *   'nx:nia-cmd'  detail 'mute' | 'end'                  the corner pill and the phone bar send these
 * and <html class="nia-talking"> while a talk is connecting or live.
 *
 * Reduced motion: the orb doesn't turn; its spikes still show who is speaking.
 */
import { gsap, prefersReducedMotion } from './motion/scroll';
import { NIA } from '../data/nia';
import { drawOrb, glowSprite, sphere } from './nia-orb';
import { track } from './analytics';

type State = 'ready' | 'connecting' | 'live' | 'ended' | 'error';
type Line = { who: 'Nia' | 'You'; words: string[]; at: number; shown: number };
type Session = {
  endSession(): Promise<void>; setMicMuted(m: boolean): void; sendUserMessage(t: string): void; sendUserActivity(): void;
  getOutputVolume(): number; getInputVolume(): number;
};

const WORD_SECS = .34;   // how fast Nia's caption fills in while she speaks (her words arrive as a whole line)
const loadClient = () => import('@elevenlabs/client');

export function startMeetNia() {
  const root = document.getElementById('nia');
  if (!root) return;
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s) as T;
  const orbBtn = $<HTMLButtonElement>('.nia-orb'), cv = orbBtn.querySelector('canvas')!, g = cv.getContext('2d')!;
  const box = $('.nia-live'), cap = $('.nia-cap'), status = $('.nia-status'), bar = $<HTMLFormElement>('.nia-bar');
  const input = $<HTMLInputElement>('.nia-in-text'), muteBtn = $<HTMLButtonElement>('.nia-mute');
  const t1 = $('.nia-t1'), t2 = $('.nia-t2'), lede = $('.nia-lede'), log = $('.nia-log ol'), sr = $('.nia-sr');
  const pts = sphere(560), spr = glowSprite(), reduce = prefersReducedMotion();
  const intro = { t1: t1.textContent, t2: t2.textContent, lede: lede.textContent };

  // canvas backing size follows the orb's size and the screen's pixel density
  let S = 0;
  const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1); S = Math.round(orbBtn.getBoundingClientRect().width * dpr); cv.width = cv.height = S; };
  fit(); new ResizeObserver(fit).observe(orbBtn);

  // ---------------------------------------------------------------- state
  let state: State = 'ready', conv: Session | null = null, attempt = 0;
  let startedAt = 0, muted = false, speaking = false, saved = false, dropped = false, heardVoice = false;
  let lines: Line[] = [];

  const secs = () => (startedAt ? Math.floor((performance.now() - startedAt) / 1000) : 0);
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const announce = () => dispatchEvent(new CustomEvent('nx:nia', { detail: { state, t: secs(), muted, speaking } }));
  const head = (a: string, b: string, l: string) => { t1.textContent = a; t2.textContent = b; lede.textContent = l; };

  const setState = (s: State) => {
    state = s; box.dataset.state = s;
    box.querySelectorAll<HTMLElement>('[data-in]').forEach((el) => { el.hidden = !el.dataset.in!.split(' ').includes(s); });
    document.documentElement.classList.toggle('nia-talking', s === 'connecting' || s === 'live');
    if (s === 'ended') {
      const c = saved ? NIA.saved : NIA.done;
      head(c.title, c.titleSoft, dropped && !saved ? NIA.dropped : c.lede);
      $<HTMLElement>('[data-ended-demo]').hidden = saved;
      $<HTMLElement>('.nia-log').hidden = !lines.length;
    } else if (s !== 'error') head(intro.t1!, intro.t2!, intro.lede!);
    paintStatus(); announce();
  };
  const paintStatus = () => { status.textContent = `Live · ${mmss(secs())} · ${muted ? 'Muted' : speaking ? 'Nia is speaking' : 'Listening'}`; };

  // ---------------------------------------------------------------- captions (last two lines, Nia's filling in)
  const renderCaptions = () => {
    cap.replaceChildren(...lines.slice(-2).map((l, k, arr) => {
      const p = document.createElement('p'); if (k < arr.length - 1) p.className = 'old';
      const who = document.createElement('small'); who.textContent = l.who; p.append(who);
      l.words.forEach((w, j) => { const s = document.createElement('span'); s.className = j < l.shown ? 'w on' : 'w'; s.textContent = w; p.append(s, ' '); });
      return p;
    }));
  };
  const addLine = (who: Line['who'], text: string) => {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const words = clean.split(' ');
    lines.forEach((l) => (l.shown = l.words.length));   // anything earlier is finished
    lines.push({ who, words, at: performance.now(), shown: who === 'You' || reduce ? words.length : 0 });
    renderCaptions();
    for (const list of [log, sr]) { const li = document.createElement('li'); li.textContent = `${who}: ${clean}`; list.append(li); }
  };
  const tickCaptions = () => {
    const l = lines[lines.length - 1];
    if (!l || l.shown >= l.words.length) return;
    const n = speaking || state !== 'live' ? Math.min(l.words.length, 1 + Math.floor((performance.now() - l.at) / 1000 / WORD_SECS)) : l.words.length;
    if (n !== l.shown) { l.shown = n; renderCaptions(); }
  };

  // ---------------------------------------------------------------- the conversation
  const micError = (e: unknown): keyof typeof NIA.errors => {
    const n = (e as DOMException)?.name || '';
    return n === 'NotAllowedError' || n === 'SecurityError' ? 'blocked' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'nomic' : 'failed';
  };
  const fail = (kind: keyof typeof NIA.errors) => {
    const e = NIA.errors[kind];
    $('.nia-err b').textContent = e.title; $('.nia-err span').textContent = e.text;
    setState('error'); track('nia_talk_error', { kind });
  };

  const start = async () => {
    if (state === 'connecting' || state === 'live') return;
    const my = ++attempt;
    lines = []; cap.replaceChildren(); log.replaceChildren(); sr.replaceChildren();
    saved = dropped = heardVoice = muted = speaking = false; startedAt = 0;
    muteBtn.setAttribute('aria-pressed', 'false');
    setState('connecting'); track('nia_talk_start');

    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('no media'), { name: 'NotFoundError' });
      const probe = await navigator.mediaDevices.getUserMedia({ audio: true });   // ask once, so the error is clear
      probe.getTracks().forEach((t) => t.stop());
    } catch (e) { if (my === attempt) fail(micError(e)); return; }
    if (my !== attempt) return;   // cancelled while the browser was asking

    try {
      const { Conversation, stripAudioTags } = await loadClient();   // stripAudioTags: drops voice cues like [cheerful]
      const c = await Conversation.startSession({
        agentId: NIA.agentId,
        connectionType: 'websocket',
        onConnect: () => { if (my !== attempt) return; startedAt = performance.now(); setState('live'); track('nia_talk_live'); },
        onModeChange: ({ mode }) => { speaking = mode === 'speaking'; paintStatus(); announce(); },
        onMessage: ({ role, message }) => addLine(role === 'agent' ? 'Nia' : 'You', role === 'agent' ? stripAudioTags(message) : message),
        onAgentToolResponse: (r) => { if ('tool_name' in r && r.tool_name === 'save_lead' && !r.is_error) saved = true; },
        onDisconnect: (d) => {
          if (my !== attempt) return;
          conv = null; speaking = false;
          if (state === 'connecting') return fail('failed');
          dropped = d.reason === 'error';
          setState('ended'); track('nia_talk_end', { secs: secs(), saved, reason: d.reason });
        },
        onError: (m) => console.warn('Nia:', m)
      });
      if (my !== attempt) { c.endSession(); return; }   // cancelled while connecting
      conv = c as unknown as Session;
    } catch (e) {
      if (my === attempt) { console.warn('Nia:', e); fail(micError(e)); }
    }
  };

  const end = () => {
    if (state === 'connecting') { attempt++; conv?.endSession(); conv = null; setState('ready'); return; }
    if (state === 'live') conv?.endSession();   // onDisconnect moves to "ended"
  };
  const mute = () => {
    if (state !== 'live' || !conv) return;
    muted = !muted; conv.setMicMuted(muted);
    muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.setAttribute('aria-label', muted ? 'Turn your microphone back on' : 'Mute your microphone');
    paintStatus(); announce();
  };

  // ---------------------------------------------------------------- controls
  const talkBtn = $<HTMLButtonElement>('.nia-talk');
  ['pointerenter', 'focus', 'touchstart'].forEach((ev) => talkBtn.addEventListener(ev, () => { loadClient().catch(() => {}); }, { once: true, passive: true }));
  talkBtn.addEventListener('click', start);
  orbBtn.addEventListener('click', () => { if (state === 'ready') start(); });
  box.addEventListener('click', (e) => {
    const act = (e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act;
    if (act === 'cancel' || act === 'end') end();
    else if (act === 'again') start();
    else if (act === 'mute') mute();
  });
  bar.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || !conv || state !== 'live') return;
    conv.sendUserMessage(text); addLine('You', text); input.value = '';
    track('nia_talk_typed');
  });
  input.addEventListener('input', () => conv?.sendUserActivity());   // so she doesn't talk over someone typing
  addEventListener('nx:nia-cmd', (e) => { const d = (e as CustomEvent).detail; if (d === 'mute') mute(); else if (d === 'end') end(); });
  addEventListener('pagehide', () => { conv?.endSession(); });
  setInterval(() => { if (state === 'live') { paintStatus(); announce(); } }, 1000);

  // ---------------------------------------------------------------- one loop: the orb and the captions
  let onScreen = false, phase = Math.random() * 5, amp = 0, last = performance.now();
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(root);
  const level = (ts: number) => {
    if (state === 'connecting') return .08 + Math.sin(ts / 260) * .05;
    if (state !== 'live' || !conv) return .04 + Math.sin(ts / 900) * .03;   // breathing at rest
    if (speaking) {
      const out = conv.getOutputVolume();
      if (out > .02) heardVoice = true;
      if (heardVoice) return Math.min(1, .15 + out * 2.2);
      // some browsers report no output level: fall back to a speech-like rhythm so she still visibly talks
      const t = ts / 1000;
      return Math.min(1, .3 + (Math.abs(Math.sin(t * 13.1)) * .55 + Math.abs(Math.sin(t * 5.3 + 1.7)) * .35) * .7);
    }
    return muted ? .03 : Math.min(.55, conv.getInputVolume() * 1.6);   // the visitor's voice moves it a little
  };
  const frame = (ts: number) => {
    const dt = Math.min(.05, (ts - last) / 1000); last = ts;
    const target = level(ts);
    amp += (target - amp) * (target > amp ? .3 : .1);
    if (onScreen || !S) {
      if (!reduce) phase += dt * (1 + amp * .3);
      if (S) drawOrb(g, S, phase, amp, pts, spr);
    }
    tickCaptions();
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
