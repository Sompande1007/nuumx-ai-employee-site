/**
 * Nia's chat panel (components/nia/NiaCompanion.astro): type to Nia, or talk to her, through the ElevenLabs agent
 * (config/site.ts NIA). One conversation at a time: a typed chat is a "text only" session, a talk is a voice session.
 * Switching between them ends one session and starts the other, and the new one is told what was said so far
 * (sendContextualUpdate), so Nia carries on instead of starting again.
 *
 * Opened by any element with data-nia="chat" (the pill's Chat, the phone bar's orb) or data-nia="voice" (the mics).
 * The ElevenLabs client is loaded only when the panel is first used. Events: nx:nia-panel (detail: open?) for the pill,
 * nx:nia-voice when a talk starts (Meet your AI Employee pauses its recordings).
 */
import { NIA } from '../config/site';
import { NIA_CHAT as C } from '../data/nia';
import { PALETTES, sphere, glowSprite, drawGlow } from './nia-orb';

type Client = typeof import('@elevenlabs/client');
type Conv = Awaited<ReturnType<Client['Conversation']['startSession']>>;
type Who = 'nia' | 'you';
const loadClient = () => import('@elevenlabs/client');

export function startNiaChat() {
  const panel = document.querySelector<HTMLElement>('.nc');
  if (!panel) return;
  const q = <T extends HTMLElement = HTMLElement>(s: string) => panel.querySelector<T>(s)!;
  const log = q('.nc-log'), chips = q('.nc-chips'), form = q<HTMLFormElement>('.nc-comp'), input = q<HTMLInputElement>('#ncIn');
  const chatV = q('.nc-chat'), voiceV = q('.nc-voice'), blockV = q('.nc-block');
  const stt = q('.nc-stt'), vs = q('.nc-vs'), said = q('.nc-said'), you = q('.nc-you');
  const muteB = q<HTMLButtonElement>('.nc-voice [data-nia="mute"]'), orbCv = q<HTMLCanvasElement>('.nc-orb canvas');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const history: { who: Who; text: string }[] = [];
  let conv: Conv | null = null, kind: 'text' | 'voice' | null = null, connecting: Promise<void> | null = null, gen = 0;
  let isOpen = false, opener: HTMLElement | null = null, view: 'chat' | 'voice' | 'block' = 'chat';
  let wrapT = 0, wrapping = false;   // the time-limit wrap-up for the current session
  let typing: HTMLElement | null = null, typingT = 0, muted = false, speaking = false, t0 = 0, clock = 0;

  // ---- the chat log
  const scrollEnd = () => { log.scrollTop = log.scrollHeight; };
  const line = (cls: string, text: string) => {
    const p = document.createElement('p'); p.className = `nc-m nc-m--${cls}`; p.textContent = text;
    log.appendChild(p); scrollEnd();
  };
  const hideTyping = () => { clearTimeout(typingT); typing?.remove(); typing = null; };
  const showTyping = () => {
    if (typing) return;
    typing = document.createElement('span'); typing.className = 'nc-m nc-m--n nc-typing'; typing.style.order = '98';
    typing.setAttribute('aria-label', 'Nia is typing'); typing.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(typing); scrollEnd();
    typingT = window.setTimeout(hideTyping, 30000);
  };
  const remember = (who: Who, text: string) => { history.push({ who, text }); };
  const niaSays = (text: string) => {
    hideTyping(); line('n', text); remember('nia', text);
    if (view === 'voice') said.textContent = `“${text}”`;
  };
  const note = (text: string) => line('sys', text);
  const timeUpNote = () => {   // the session reached its time limit: a warm close and the way forward
    const p = document.createElement('p'); p.className = 'nc-m nc-m--sys nc-tu'; p.textContent = `${C.timeUp} `;
    const b = document.createElement('button'); b.type = 'button'; b.dataset.open = 'demo'; b.dataset.track = 'chat_timeup_demo'; b.textContent = C.timeUpCta;
    p.appendChild(b); log.appendChild(p); scrollEnd();
  };
  const setOffline = (off: boolean) => panel.classList.toggle('is-offline', off);

  // what the new session should know when Nia switches between typing and talking, or reconnects
  const context = () => 'Earlier in this same website conversation:\n'
    + history.slice(-24).map((l) => `${l.who === 'nia' ? 'Nia' : 'Visitor'}: ${l.text}`).join('\n')
    + '\nCarry on from here. Do not greet the visitor again or repeat your introduction.';

  // ---- sessions
  const endConv = async () => {
    gen++; const c = conv; conv = null; kind = null; connecting = null; speaking = false; clearTimeout(wrapT); wrapping = false;
    if (c) { try { await c.endSession(); } catch { /* already closed */ } }
  };
  const connect = (mode: 'text' | 'voice'): Promise<void> => {
    if (kind === mode && (conv || connecting)) return connecting ?? Promise.resolve();
    const my = ++gen, resumed = history.length > 0;
    let skipGreeting = resumed && mode === 'text';   // a typed chat that carries on never shows a second hello
    let quietGreeting = resumed && mode === 'voice';  // a talk that carries on: her opening line is a caption, not a new chat message
    const old = conv; conv = null; kind = mode;
    connecting = (async () => {
      if (old) { try { await old.endSession(); } catch { /* ignore */ } }
      const { Conversation, stripAudioTags } = await loadClient();
      const c = await Conversation.startSession({
        agentId: NIA.agentId,
        connectionType: 'websocket',
        textOnly: mode === 'text',
        ...(resumed && mode === 'voice' && NIA.resumeGreeting ? { overrides: { agent: { firstMessage: NIA.resumeGreeting } } } : {}),
        onMessage: ({ role, message }) => {
          if (my !== gen) return;
          if (role === 'agent') {
            const text = stripAudioTags(message).trim();   // voice cues like [cheerful] never reach the page
            if (!text) return;
            if (skipGreeting) { skipGreeting = false; return; }
            if (quietGreeting) { quietGreeting = false; said.textContent = `“${text}”`; return; }
            niaSays(text);
          } else if (mode === 'voice' && message.trim()) {
            line('u', message.trim()); remember('you', message.trim()); you.textContent = `You: “${message.trim()}”`;
          }
        },
        onModeChange: ({ mode: m }) => { if (my === gen) { speaking = m === 'speaking'; paintVoice(); } },
        onDisconnect: () => {
          if (my !== gen) return;
          const timedOut = wrapping;
          gen++; conv = null; kind = null; connecting = null; speaking = false; hideTyping(); clearTimeout(wrapT); wrapping = false;
          if (timedOut) { show('chat'); timeUpNote(); }
          else if (view !== 'chat') { note(C.ended); show('chat'); }
        },
        onError: (m: string) => console.warn('[nia]', m)
      });
      if (my !== gen) { c.endSession(); return; }
      conv = c; setOffline(false);
      if (resumed) c.sendContextualUpdate(context());
      // a minute before the agent's time limit, Nia is asked to wrap up warmly (she has no clock of her own)
      clearTimeout(wrapT); wrapping = false;
      // Sent as a turn of its own (a background note alone waits for the visitor's next turn), at a pause: never while she
      // is speaking or still writing a reply. It is never shown in the chat.
      const wrapUp = (tries = 0) => {
        if (my !== gen || !conv) return;
        if ((speaking || typing) && tries < 40) { wrapT = window.setTimeout(() => wrapUp(tries + 1), 500); return; }
        wrapping = true; conv.sendUserMessage(C.wrapNote);
      };
      wrapT = window.setTimeout(wrapUp, Math.max(10, NIA.maxSeconds - NIA.wrapSeconds) * 1000);
    })().catch((e) => { if (my === gen) { kind = null; conv = null; } throw e; }).finally(() => { if (my === gen) connecting = null; });
    return connecting;
  };

  // ---- typing
  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    chips.hidden = true; input.value = '';
    line('u', text); showTyping();
    try {
      await connect('text');
      remember('you', text);
      conv?.sendUserMessage(text);
    } catch {
      hideTyping(); note(C.offline); setOffline(true); remember('you', text);
    }
  };

  // ---- talking
  const micError = (e: unknown) => /notallowed|permission|denied|notfound|device/i.test(`${(e as Error)?.name} ${(e as Error)?.message}`);
  const paintVoice = () => {
    if (view !== 'voice') return;
    vs.textContent = !conv ? C.vConnecting : muted ? C.vMuted : speaking ? C.vSpeaking : C.vListening;
  };
  const talk = async () => {
    show('voice'); muted = false; muteB.setAttribute('aria-pressed', 'false'); muteB.querySelector('span')!.textContent = C.mute;
    said.textContent = ''; you.textContent = ''; paintVoice();
    dispatchEvent(new Event('nx:nia-voice'));
    try {
      await connect('voice');
      t0 = Date.now(); paintVoice(); orb();
    } catch (e) {
      console.warn('[nia] talk did not start', e);
      if (micError(e)) show('block');
      else { note(C.offline); setOffline(true); show('chat'); }
    }
  };
  const toTyping = async () => { await endConv(); show('chat'); input.focus(); };

  // her orb, moved by her voice: the clock runs steadily and speaking adds at most ~40% pace; loudness shows as size
  const pts = sphere(420), spr = glowSprite(PALETTES.nia);
  let ph = 0, lvl = 0, last = 0;
  const orb = () => {
    cancelAnimationFrame(clock);
    const frame = (now: number) => {
      if (view !== 'voice' || !isOpen) return;
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      const v = conv && kind === 'voice' ? (speaking ? (conv as { getOutputVolume(): number }).getOutputVolume() : (conv as { getInputVolume(): number }).getInputVolume() * .5) : 0;
      lvl += (Math.min(1, v * 1.6) - lvl) * .2;
      if (!reduce) ph += dt * (1 + lvl * .4);
      const S = Math.round(orbCv.getBoundingClientRect().width * Math.min(2, devicePixelRatio || 1));
      if (S) { if (orbCv.width !== S) orbCv.width = orbCv.height = S; drawGlow(orbCv.getContext('2d')!, S, ph, reduce ? .2 : .15 + lvl * .85, pts, spr, PALETTES.nia); }
      if (t0 && conv) { const s = Math.floor((Date.now() - t0) / 1000); stt.textContent = `${C.talking} · ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
      clock = requestAnimationFrame(frame);
    };
    clock = requestAnimationFrame(frame);
  };

  // ---- views and the panel
  const show = (v: typeof view) => {
    view = v;
    chatV.hidden = v !== 'chat'; voiceV.hidden = v !== 'voice'; blockV.hidden = v !== 'block';
    if (v !== 'voice') { stt.textContent = C.status; t0 = 0; }
    if (v === 'voice') { paintVoice(); orb(); }
    if (v === 'chat') scrollEnd();
  };
  const open = (mode: 'chat' | 'voice', from: HTMLElement | null) => {
    opener = from;
    if (!isOpen) {
      isOpen = true; panel.hidden = false;
      requestAnimationFrame(() => panel.classList.add('is-open'));
      dispatchEvent(new CustomEvent('nx:nia-panel', { detail: true }));
    }
    if (mode === 'voice') { talk(); return; }
    show('chat');
    if (!history.length && !conv && !connecting) {   // first open: Nia says hello
      showTyping();
      connect('text').catch(() => { hideTyping(); note(C.offline); setOffline(true); });
    }
    if (matchMedia('(hover: hover)').matches) input.focus();
  };
  const close = async () => {
    if (!isOpen) return;
    isOpen = false; panel.classList.remove('is-open'); hideTyping();
    dispatchEvent(new CustomEvent('nx:nia-panel', { detail: false }));
    await endConv();
    setTimeout(() => { if (!isOpen) { panel.hidden = true; show('chat'); } }, 260);
    opener?.focus();
  };

  // ---- wiring
  document.addEventListener('click', (e) => {
    const b = (e.target as Element | null)?.closest<HTMLElement>('[data-nia]');
    if (!b) return;
    const a = b.dataset.nia;
    if (a === 'chat') open('chat', b);
    else if (a === 'voice') open('voice', isOpen ? opener : b);
    else if (a === 'close') close();
    else if (a === 'type') toTyping();
    else if (a === 'end') { endConv().then(() => { note(C.ended); show('chat'); }); }
    else if (a === 'mute' && conv) {
      muted = !muted; conv.setMicMuted(muted);
      b.setAttribute('aria-pressed', String(muted)); b.querySelector('span')!.textContent = muted ? C.unmute : C.mute; paintVoice();
    }
  });
  chips.addEventListener('click', (e) => { const c = (e.target as Element).closest<HTMLElement>('.nc-chip'); if (c) send(c.dataset.q!); });
  form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } });
  addEventListener('pagehide', () => { endConv(); });
}
