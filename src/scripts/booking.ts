/**
 * One-tap demo booking inside the lead dialog (components/LeadDialog.astro), after the demo form is saved.
 * The dialog widens into a calendar drawn by the site; free times come live from Cal.com and a tap books the
 * demo through Cal.com's public API with the details the visitor just gave (no second form, no API key: the
 * event is public). Cal.com sends the invite with the Google Meet link. Config: LEADS.cal in config/site.ts.
 * If Cal.com can't be reached, the visitor gets the calendar link and the promise of a call instead.
 */
import { LEADS } from '../config/site';
import { track } from './analytics';

export type BookingLead = { name: string; phone: string; email: string; company: string; message: string };
type Slot = { start: string };

const API = 'https://api.cal.com/v2';
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ICON_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromYmd = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

export function mountBooking(host: HTMLElement, panel: HTMLElement, lead: BookingLead, onClose: () => void) {
  const cal = LEADS.cal;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  const tzLabel = new Intl.DateTimeFormat('en-IN', { timeZone: tz, timeZoneName: 'short' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value || tz;
  const time = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: tz }).replace(/\s?([ap])\.?m\.?/i, (_, a) => a.toLowerCase() + 'm');
  const longDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', timeZone: tz });
  const first = lead.name.split(' ')[0];
  const phoneMq = matchMedia('(max-width: 640px)');

  const slots = new Map<string, Slot[]>();   // 'YYYY-MM-DD' (in the visitor's time zone) → free times
  const fetched = new Set<string>();         // months already asked for ('YYYY-MM')
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let month = new Date(today.getFullYear(), today.getMonth(), 1);
  const gone = new Set<string>();   // times Cal.com just refused as taken: never offered again in this visit
  let fixEmail: string | null = null;   // a time waiting on a corrected email (Cal.com said the address can't receive mail)
  let sel: string | null = null, taken: string | null = null, busy: string | null = null, state: 'loading' | 'ready' | 'error' = 'loading';

  const root = document.createElement('div');
  root.className = 'bk';
  host.appendChild(root);
  panel.classList.add('is-wide');

  const loadMonth = async (m: Date) => {
    const key = `${m.getFullYear()}-${m.getMonth()}`;
    if (fetched.has(key)) return;
    const start = m < today ? today : m, end = new Date(m.getFullYear(), m.getMonth() + 1, 0);
    const q = new URLSearchParams({ eventTypeId: String(cal.eventTypeId), start: ymd(start), end: ymd(end), timeZone: tz });
    const r = await fetch(`${API}/slots?${q}`, { headers: { 'cal-api-version': '2024-09-04' } });
    if (!r.ok) throw new Error(`slots ${r.status}`);
    const j = await r.json();
    for (const [d, list] of Object.entries((j?.data ?? {}) as Record<string, Slot[]>)) if (list.length) slots.set(d, list);
    fetched.add(key);
  };
  const days = () => [...slots.keys()].sort();

  const side = () => `<div class="bk-side"><span class="bk-ok">${ICON_OK}Request received</span>
    <h2 id="bkTitle" tabindex="-1">Thanks, ${esc(first)}. Pick a time for your demo.</h2>
    <p class="lede bk-lede">30 minutes on your own use case. Tap a time and it's booked; the invite goes to your email.</p>
    <dl class="bk-who"><div><dt>Name</dt><dd>${esc(lead.name)}</dd></div><div><dt>Phone</dt><dd>${esc(lead.phone)}</dd></div><div><dt>Email</dt><dd>${esc(lead.email)}</dd></div></dl>
    <p class="bk-skip">Not now? <button type="button" data-bk="skip">Our team will call you</button> within one business day.</p></div>`;

  const monthGrid = () => {
    const y = month.getFullYear(), m = month.getMonth(), lead0 = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate();
    let cells = '<span></span>'.repeat(lead0);
    for (let d = 1; d <= n; d++) {
      const k = ymd(new Date(y, m, d)), free = slots.has(k);
      cells += `<button type="button" class="bk-day${free ? ' is-free' : ''}${k === sel ? ' is-sel' : ''}${k === ymd(today) ? ' is-today' : ''}" ${free ? `data-day="${k}"` : 'disabled'} aria-label="${d} ${MN[m]}${free ? '' : ', no free times'}" aria-pressed="${k === sel}">${d}</button>`;
    }
    const atStart = y === today.getFullYear() && m === today.getMonth();
    return `<div class="bk-month"><div class="bk-mh"><strong>${MN[m]} <span>${y}</span></strong><span>
      <button type="button" data-bk="prev" aria-label="Previous month" ${atStart ? 'disabled' : ''}>‹</button><button type="button" data-bk="next" aria-label="Next month">›</button></span></div>
      <div class="bk-wk" aria-hidden="true">${WD.map((w) => `<span>${w}</span>`).join('')}</div><div class="bk-days">${cells}</div></div>`;
  };
  const strip = () => `<div class="bk-strip">${days().slice(0, 21).map((k) => { const d = fromYmd(k);
    return `<button type="button" class="bk-day is-free${k === sel ? ' is-sel' : ''}" data-day="${k}" aria-pressed="${k === sel}"><small>${WD[d.getDay()]}</small>${d.getDate()}<small>${MN[d.getMonth()].slice(0, 3)}</small></button>`; }).join('')}</div>`;
  const times = () => {
    if (fixEmail) return `<form class="bk-times bk-fix" data-fix><p class="bk-taken" role="alert">We couldn't send an invite to ${esc(lead.email)}. Check the email address.</p>
      <label for="bkEmail">Your email</label><input id="bkEmail" type="email" inputmode="email" autocomplete="email" spellcheck="false" value="${esc(lead.email)}" required />
      <button type="submit" class="btn-primary">Book ${time(fixEmail)}</button><button type="button" class="bk-back" data-bk="back">Pick another time</button></form>`;
    if (!sel) return `<div class="bk-times"><p class="bk-none">Pick a date to see free times.</p></div>`;
    const d = fromYmd(sel), list = (slots.get(sel) ?? []).filter((s) => !gone.has(s.start));
    return `<div class="bk-times"><div class="bk-th"><strong>${WD[d.getDay()]} <span>${d.getDate()} ${MN[d.getMonth()].slice(0, 3)}</span></strong><span>${esc(tzLabel)}</span></div>
      ${taken ? `<p class="bk-taken" role="alert">${esc(taken)} was just taken. Pick another time.</p>` : ''}
      ${list.length ? `<div class="bk-list">${list.map((s) => `<button type="button" class="bk-slot${busy === s.start ? ' is-busy' : ''}" data-slot="${s.start}" ${busy ? 'disabled' : ''}>${busy === s.start ? '<span class="bk-spin" aria-hidden="true"></span>Booking…' : time(s.start)}</button>`).join('')}</div>`
        : '<p class="bk-none">No free times left on this day. Pick another date.</p>'}</div>`;
  };
  const skeleton = () => `<div class="bk-cal" aria-busy="true"><div class="bk-in"><div class="bk-month"><div class="bk-sk" style="height:18px;width:40%;margin-bottom:16px"></div>
    <div class="bk-days">${'<div class="bk-sk bk-skd"></div>'.repeat(phoneMq.matches ? 7 : 35)}</div></div><div class="bk-times">${'<div class="bk-sk" style="height:42px;border-radius:999px"></div>'.repeat(phoneMq.matches ? 4 : 7)}</div></div>
    <p class="bk-foot">Finding free times…</p></div>`;
  const fallback = (why: string, retry = false) => `<div class="bk-cal"><div class="bk-msg"><p>${why}</p>
    ${retry ? '<button type="button" class="btn-ghost bk-retry" data-bk="retry">Try that time again</button>' : ''}
    ${LEADS.bookingUrl ? `<a class="btn-primary" href="${LEADS.bookingUrl}" target="_blank" rel="noopener">Open our calendar</a>` : ''}
    <p class="bk-none">Or close this: our team will call you within one business day.</p></div></div>`;

  const calendar = () => {
    if (state === 'loading') return skeleton();
    if (state === 'error') return fallback("We couldn't load the free times just now.");
    if (!slots.size) return fallback('No free times in the next few weeks.');
    return `<div class="bk-cal">${phoneMq.matches ? strip() + times() : `<div class="bk-in">${monthGrid()}${times()}</div>`}<p class="bk-foot">One tap books it · the invite comes by email</p></div>`;
  };
  const render = () => { root.innerHTML = side() + calendar(); };

  const booked = (start: string) => {
    panel.classList.remove('is-wide');
    root.className = 'bk-done';
    root.innerHTML = `<span class="bk-ok">${ICON_OK}Booked</span><h2 id="bkTitle" tabindex="-1">You're booked, ${esc(first)}</h2>
      <p class="lede">The invite with the Google Meet link is on its way to ${esc(lead.email)}.</p>
      <dl class="bk-who"><div><dt>When</dt><dd>${longDate(start)}, ${time(start)}</dd></div><div><dt>Length</dt><dd>30 minutes</dd></div><div><dt>Where</dt><dd>Google Meet</dd></div></dl>
      <div class="bk-acts"><button type="button" class="btn-primary" data-bk="done">Done</button></div>
      <p class="fine">Need a different time? Use the link in your invite.</p>`;
    setTimeout(() => root.querySelector<HTMLElement>('#bkTitle')?.focus(), 30);
  };

  const book = async (start: string) => {
    busy = start; taken = null; render();
    const notes = [`Phone: ${lead.phone}`, lead.company && `Company: ${lead.company}`, lead.message && `Message: ${lead.message}`, 'Booked on ai-employee.nuumx.ai'].filter(Boolean).join('\n');
    try {
      const r = await fetch(`${API}/bookings`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'cal-api-version': '2024-08-13' },
        body: JSON.stringify({ start: new Date(start).toISOString(), eventTypeId: cal.eventTypeId, attendee: { name: lead.name, email: lead.email, timeZone: tz, language: 'en' }, bookingFieldsResponses: { notes }, metadata: { source: 'website' } })
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j?.status === 'success') { track('demo_booked', { day: sel ?? '' }); booked(j.data?.start ?? start); return; }
      const msg = String(j?.error?.message ?? '');
      console.warn('[booking] not booked', r.status, msg);
      if (r.status >= 400 && r.status < 500 && /available|booked|taken|conflict|already/i.test(msg)) {
        // someone got there first: show what's still free on that day
        taken = time(start); busy = null; gone.add(start);
        fetched.delete(`${month.getFullYear()}-${month.getMonth()}`); slots.delete(sel!);
        try { await loadMonth(sel ? fromYmd(sel) : month); } catch { /* keep the rest */ }
        render(); return;
      }
      if (r.status === 400 && /mail|email/i.test(msg)) {
        // the address can't receive the invite: let them correct it here, then book the same time
        busy = null; fixEmail = start; render();
        setTimeout(() => { const i = root.querySelector<HTMLInputElement>('#bkEmail'); i?.focus(); i?.select(); }, 30);
        return;
      }
      throw new Error(msg || `booking ${r.status}`);
    } catch (e) {
      console.warn('[booking] failed', e);
      busy = null; root.innerHTML = side() + fallback("That didn't go through, so nothing is booked yet.", true);
    }
  };

  root.addEventListener('click', async (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b || b.disabled) return;
    if (b.dataset.day) { sel = b.dataset.day; taken = null; render(); root.querySelector<HTMLElement>(`[data-day="${sel}"]`)?.focus(); return; }
    if (b.dataset.slot) { book(b.dataset.slot); return; }
    const a = b.dataset.bk;
    if (a === 'skip' || a === 'done') onClose();
    else if (a === 'back') { fixEmail = null; render(); }
    else if (a === 'retry') { render(); root.querySelector<HTMLElement>('.bk-slot')?.focus(); }
    else if (a === 'prev' || a === 'next') {
      month = new Date(month.getFullYear(), month.getMonth() + (a === 'next' ? 1 : -1), 1);
      render();
      try { await loadMonth(month); } catch { /* the grid shows that month as empty */ }
      render(); root.querySelector<HTMLElement>(`[data-bk="${a}"]`)?.focus();
    }
  });
  root.addEventListener('submit', (e) => {
    e.preventDefault();
    const i = root.querySelector<HTMLInputElement>('#bkEmail'), v = i?.value.trim() ?? '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { i?.focus(); i?.setAttribute('aria-invalid', 'true'); return; }
    const start = fixEmail!; lead.email = v; fixEmail = null; book(start);
  });
  const onMq = () => { if (root.classList.contains('bk')) render(); };
  phoneMq.addEventListener('change', onMq);

  render();
  setTimeout(() => root.querySelector<HTMLElement>('#bkTitle')?.focus(), 60);   // the form just went: keep focus in the dialog
  (async () => {
    try {
      await loadMonth(month);
      if (days().length < 6) { const nx = new Date(month.getFullYear(), month.getMonth() + 1, 1); await loadMonth(nx); }
      state = 'ready';
      sel = days()[0] ?? null;
      if (sel) month = new Date(fromYmd(sel).getFullYear(), fromYmd(sel).getMonth(), 1);
    } catch (e) { console.warn('[booking] free times did not load', e); state = 'error'; }
    if (root.isConnected && root.classList.contains('bk')) render();
  })();
  track('booking_open', {});

  return () => { phoneMq.removeEventListener('change', onMq); panel.classList.remove('is-wide'); root.remove(); };
}
