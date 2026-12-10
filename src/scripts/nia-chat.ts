/**
 * Nia's chat panel (components/nia/NiaCompanion.astro): type to Nia, or talk to her, through the ElevenLabs agent
 * (config/site.ts NIA). One conversation at a time: a typed chat is a "text only" session, a talk is a voice session.
 * Switching between them ends one session and starts the other, and the new one is told what was said so far
 * (sendContextualUpdate), so Nia carries on instead of starting again. The new session opens with no greeting (an empty
 * "first message" override; the agent must allow that override in ElevenLabs Security). If the agent refuses it, the
 * page reconnects without it and her automatic greeting is silenced and hidden instead.
 *
 * Opened by any element with data-nia="chat" (the pill's Chat, the phone bar's orb) or data-nia="voice" (the mics).
 * The ElevenLabs client is loaded only when the panel is first used. Events: nx:nia-panel (detail: open?) for the pill,
 * nx:nia-voice when a talk starts (Meet your AI Employee pauses its recordings).
 */
import { NIA, LEADS } from '../config/site';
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
  const setSaid = (t: string) => { said.textContent = `“${t}”`; said.classList.toggle('is-long', t.length > 140); said.scrollTop = 0; };
  const muteB = q<HTMLButtonElement>('.nc-voice [data-nia="mute"]'), orbCv = q<HTMLCanvasElement>('.nc-orb canvas');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const history: { who: Who; text: string }[] = [];
  let conv: Conv | null = null, kind: 'text' | 'voice' | null = null, connecting: Promise<void> | null = null, gen = 0;
  let isOpen = false, opener: HTMLElement | null = null, view: 'chat' | 'voice' | 'block' = 'chat';
  let wrapT = 0, paceT = 0, wrapping = false, overrideOk = true;   // the time-limit wrap-up for the current session
  // The page ends a finished conversation itself, in case Nia says goodbye without hanging up:
  // after her goodbye (or the time-limit wrap-up) and a short quiet spell, or after a long silence in a voice chat.
  let idleT = 0, closing = false, asked = false, theyLeft = false;
  // her closing words (only when the reply doesn't end with a question, so a mid-chat "the team will call you" is not an end)
  const BYE = /\b(good ?bye|bye|take care|talk soon|speak soon|all the best|have a (?:wonderful|great|lovely|good|nice|fantastic|productive|brilliant) (?:day|evening|night|week|weekend|one)|enjoy (?:your|the rest of your) (?:day|evening|week|weekend)|(?:great|nice|lovely|wonderful|a pleasure) (?:chatting|talking|speaking) (?:with|to) you|(?:it was|it's been) (?:great|lovely|nice|a pleasure)|thank(?:s| you) (?:so much )?for (?:your time|chatting|talking|stopping by|visiting|reaching out|your interest))\b/i;
  // the visitor signing off
  const LEAVING = /\b(good ?bye|bye|that'?s all|that is all|nothing else|no,? (?:that'?s it|thanks|thank you)|i'?m done|i have to go|gotta go|got to go|talk later|speak later|i'?ll (?:book|think about it|get back))\b/i;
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

  // ---- the lead safety net
  // Nia is meant to save a visitor who shares their number (her save_lead tool). If she doesn't, the page does it
  // when the conversation ends, from what the visitor said, so a shared number never gets lost. Once per number.
  let niaSaved = false, leadSent = '';
  const chatLead = () => {
    const mine = history.filter((h) => h.who === 'you').map((h) => h.text);
    let phone = '';
    for (const m of mine.join('\n').match(/\+?\d[\d\s().-]{6,}\d/g) ?? []) {
      const d = m.replace(/\D/g, '');
      if (d.length >= 10 && d.length <= 15) phone = m.trim().startsWith('+') ? '+' + d : d.length === 11 && d[0] === '0' ? d.slice(1) : d;
    }
    if (!phone) return null;
    const words = history.map((h) => h.text).join('\n');
    const name = mine.join('\n').match(/\b(?:[Mm]y name is|[Ii] am|[Ii]'m|[Ii]’m|[Tt]his is|[Ii]t's)\s+([A-Z][A-Za-z'-]{1,30})\b/)?.[1]
      ?? history.filter((h) => h.who === 'nia').map((h) => h.text).join('\n')
        .match(/\b(?:[Nn]ice to meet you|[Tt]hank you|[Tt]hanks|[Gg]reat|[Pp]erfect|[Nn]o worries|[Ll]ovely),?\s+([A-Z][a-z'-]{1,30})\b(?![\s,]+(?:I|we|the)\b)/)?.[1]
      ?? 'Website visitor';
    const email = words.match(/[^\s@]+@[^\s@]+\.[^\s@.]{2,}/)?.[0]?.replace(/[.,;:!?]+$/, '') ?? '';
    let said = mine.join(' / ');
    if (said.length > 420) said = '…' + said.slice(-420);
    return {
      type: 'Nia conversation', name, phone, region: '', email, company: '',
      message: `Chat with Nia (saved by the website). Visitor said: ${said}`,
      source: 'Nia chat on website', page: location.href.split('#')[0], submitted: new Date().toISOString()
    };
  };
  const saveChatLead = () => {
    if (niaSaved || !LEADS.formEndpoint) return;
    const lead = chatLead();
    if (!lead || lead.phone === leadSent) return;
    leadSent = lead.phone;
    const body = new URLSearchParams(lead as Record<string, string>);
    if (!navigator.sendBeacon?.(LEADS.formEndpoint, body)) fetch(LEADS.formEndpoint, { method: 'POST', mode: 'no-cors', body, keepalive: true }).catch(() => {});
  };
  const niaSays = (text: string) => {
    hideTyping(); line('n', text); remember('nia', text);
    if (view === 'voice') setSaid(text);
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
    + '\nCarry on from here. Do not greet the visitor again, repeat your introduction or ask for anything they already told you.'
    + ' If this session opened with your standard greeting, the visitor did not see or hear it: ignore it.';

  // ---- sessions
  const clearIdle = () => { clearTimeout(idleT); idleT = 0; };
  const finish = async () => {   // the conversation is over: close it the way a timed-out or ended call would
    if (!conv) return;
    const timedOut = wrapping, wasVoice = view === 'voice';
    await endConv(); hideTyping(); saveChatLead();
    if (timedOut) { show('chat'); timeUpNote(); }
    else if (wasVoice) { note(C.ended); show('chat'); }
  };
  // called when Nia has finished a reply (typed: when it arrives; voice: when she stops speaking)
  const armIdle = () => {
    clearIdle();
    if (!conv) return;
    const ms = closing && !asked ? 7000      // she said goodbye: a moment to read it, then close
      : closing ? 30000                     // her last word was a question (the WhatsApp offer): time to answer
      : kind === 'voice' ? 75000 : 0;       // a voice chat nobody is speaking in
    if (ms) idleT = window.setTimeout(finish, ms);
  };
  const endConv = async () => {
    clearIdle(); closing = false; asked = false; theyLeft = false;
    gen++; const c = conv; conv = null; kind = null; connecting = null; speaking = false; clearTimeout(wrapT); clearTimeout(paceT); wrapping = false;
    if (c) { try { await c.endSession(); } catch { /* already closed */ } }
  };
  // switched: the visitor moved between typing and talking mid-conversation, so Nia is told and says so in her own words
  const connect = (mode: 'text' | 'voice', switched = false): Promise<void> => {
    if (kind === mode && (conv || connecting)) return connecting ?? Promise.resolve();
    let my = ++gen;
    const resumed = history.length > 0;
    const old = conv; conv = null; kind = mode;
    let unmuted: (() => void) | null = null;   // runs once a silenced greeting has finished
    connecting = (async () => {
      if (old) { try { await old.endSession(); } catch { /* ignore */ } }
      const { Conversation, stripAudioTags } = await loadClient();
      // A session that carries on a conversation opens without a greeting (empty first-message override). If the agent
      // doesn't allow that override, it closes at once; the page then opens a plain session and hides her greeting
      // (silenced in a voice session), so the visitor never sees or hears her start again.
      let muting = () => false;
      const open = async (noGreeting: boolean) => {
        let refused = false, hideGreeting = resumed && !noGreeting, muteGreeting = hideGreeting && mode === 'voice';
        // her standard greeting is recognised by its words (the first thing she said in this conversation)
        const greeting = history.find((h) => h.who === 'nia')?.text ?? '';
        let self: Conv | null = null;   // this session, once it has started (callbacks can fire before that)
        const c = await Conversation.startSession({
        agentId: NIA.agentId,
        connectionType: 'websocket',
        textOnly: mode === 'text',
        ...(noGreeting ? { overrides: { agent: { firstMessage: '' } } } : {}),
        onMessage: ({ role, message }) => {
          if (my !== gen) return;
          if (role === 'agent') {
            const text = stripAudioTags(message).trim();   // voice cues like [cheerful] never reach the page
            if (!text) return;
            if (hideGreeting && greeting && text === greeting) { hideGreeting = false; return; }
            niaSays(text);
            asked = /\?["”']?\s*$/.test(text);
            closing = wrapping || (!asked && (BYE.test(text) || theyLeft));
            if (mode === 'text') armIdle();
          } else if (mode === 'voice' && message.trim()) {
            clearIdle(); closing = false; theyLeft = LEAVING.test(message);
            line('u', message.trim()); remember('you', message.trim()); you.textContent = `You: “${message.trim()}”`;
          }
        },
        onModeChange: ({ mode: m }) => {
          if (my !== gen) return;
          // the silenced greeting has finished: her voice comes back for the real conversation
          if (muteGreeting && m !== 'speaking' && !hideGreeting) { muteGreeting = false; self?.setVolume({ volume: 1 }); unmuted?.(); unmuted = null; }
          speaking = m === 'speaking' && !muteGreeting; paintVoice();
          if (speaking) clearIdle(); else if (mode === 'voice') armIdle();
        },
        onDisconnect: (d: { reason: string; message?: string; closeReason?: string }) => {
          if (my !== gen) return;
          if (noGreeting && /override|first_message/i.test(`${d?.closeReason ?? ''} ${d?.message ?? ''}`)) { refused = true; return; }
          const timedOut = wrapping;
          gen++; conv = null; kind = null; connecting = null; speaking = false; hideTyping(); clearTimeout(wrapT); clearTimeout(paceT); wrapping = false; clearIdle(); closing = false;
          saveChatLead();
          if (timedOut) { show('chat'); timeUpNote(); }
          else if (view !== 'chat') { note(C.ended); show('chat'); }
        },
        onAgentToolResponse: (r: { tool_name?: string; is_error?: boolean }) => { if (r?.tool_name === 'save_lead' && !r.is_error) niaSaved = true; },
        onError: (m: string) => { if (!/override|first_message/i.test(String(m))) console.warn('[nia]', m); }
        });
        self = c;
        if (muteGreeting) c.setVolume({ volume: 0 });
        muting = () => muteGreeting;
        // a refusal arrives right after the connection opens: give it a moment before the session is used
        if (noGreeting) await new Promise((r) => setTimeout(r, 700));
        if (refused) { try { await c.endSession(); } catch { /* already closed */ } return null; }
        return c;
      };
      let c = await open(resumed && overrideOk);
      if (!c && my === gen) {
        overrideOk = false;   // this agent doesn't allow it: don't ask again on this page
        my = ++gen;
        c = await open(false);
      }
      if (!c) { if (my !== gen) return; throw new Error('nia: could not open a session'); }
      if (my !== gen) { c.endSession(); return; }
      conv = c; setOffline(false);
      if (resumed) c.sendContextualUpdate(context());
      if (resumed && switched) {
        // a hidden turn: only her reply shows. After a silenced greeting, it waits for the greeting to end (at most 8s)
        const cc = c, note = () => { if (my === gen && conv === cc) cc.sendUserMessage(mode === 'voice' ? C.toVoiceNote : C.toTextNote); };
        if (muting()) {
          unmuted = note;
          setTimeout(() => { if (unmuted) { unmuted = null; cc.setVolume({ volume: 1 }); note(); } }, 8000);
        } else note();
      }
      // a minute before the agent's time limit, Nia is asked to wrap up warmly (she has no clock of her own)
      clearTimeout(wrapT); clearTimeout(paceT); wrapping = false;
      // Sent as a turn of its own (a background note alone waits for the visitor's next turn), at a pause: never while she
      // is speaking or still writing a reply. It is never shown in the chat.
      const wrapUp = (tries = 0) => {
        if (my !== gen || !conv) return;
        if ((speaking || typing) && tries < 40) { wrapT = window.setTimeout(() => wrapUp(tries + 1), 500); return; }
        wrapping = true; conv.sendUserMessage(C.wrapNote);
      };
      wrapT = window.setTimeout(wrapUp, Math.max(10, NIA.maxSeconds - NIA.wrapSeconds) * 1000);
      // partway in, if the visitor hasn't shared a number yet, Nia gets a quiet nudge (a background note: she acts on it
      // at her next reply and never reads it out)
      paceT = window.setTimeout(() => {
        if (my === gen && conv && !niaSaved && !chatLead()) conv.sendContextualUpdate(C.paceNote);
      }, NIA.paceSeconds * 1000);
    })().catch((e) => { if (my === gen) { kind = null; conv = null; } throw e; }).finally(() => { if (my === gen) connecting = null; });
    return connecting;
  };

  // ---- typing
  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    chips.hidden = true; input.value = '';
    line('u', text); showTyping(); clearIdle(); closing = false; theyLeft = LEAVING.test(text);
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
    const lastNia = [...history].reverse().find((h) => h.who === 'nia');
    said.textContent = ''; you.textContent = ''; if (lastNia) setSaid(lastNia.text);   // carrying on: show where we left off
    paintVoice();
    dispatchEvent(new Event('nx:nia-voice'));
    try {
      await connect('voice', history.length > 0);
      t0 = Date.now(); paintVoice(); orb();
    } catch (e) {
      console.warn('[nia] talk did not start', e);
      if (micError(e)) show('block');
      else { note(C.offline); setOffline(true); show('chat'); }
    }
  };
  const toTyping = async () => {
    const fromTalk = kind === 'voice' && history.length > 0;
    await endConv(); show('chat'); input.focus();
    if (!fromTalk) return;
    // carrying on in writing: Nia acknowledges the switch straight away
    showTyping();
    try { await connect('text', true); } catch { hideTyping(); note(C.offline); setOffline(true); }
  };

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
    await endConv(); saveChatLead();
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
    else if (a === 'end') { endConv().then(() => { saveChatLead(); note(C.ended); show('chat'); }); }
    else if (a === 'mute' && conv) {
      muted = !muted; conv.setMicMuted(muted);
      b.setAttribute('aria-pressed', String(muted)); b.querySelector('span')!.textContent = muted ? C.unmute : C.mute; paintVoice();
    }
  });
  chips.addEventListener('click', (e) => { const c = (e.target as Element).closest<HTMLElement>('.nc-chip'); if (c) send(c.dataset.q!); });
  form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } });
  addEventListener('pagehide', () => { saveChatLead(); endConv(); });
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveChatLead(); });
}
