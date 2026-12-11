/**
 * Lead capture for "Book a free demo" and "Get a call from Nia".
 * Any element with data-open="demo" or data-open="call" opens the dialog.
 * With an endpoint set in src/config/site.ts the lead is posted there; without one, the visitor
 * continues on WhatsApp with their details pre-filled, so they are never told something happened when it did not.
 */
import { LEADS } from '../config/site';
import { COUNTRIES } from '../data/countries';
import { track, campaignSource } from './analytics';
import { mountBooking } from './booking';

type Mode = 'demo' | 'call';
const COPY: Record<Mode, { title: string; lede: string; btn: string; fine: string; company: boolean }> = {
  demo: { title: 'Book your free demo', lede: '30 minutes on your own use case. No obligation.', btn: 'Book my demo', fine: 'We only use your details to arrange your demo.', company: true },
  call: { title: 'Get a call from Nia', lede: "Leave your number and we'll set up a call with Nia, so you hear her the way your customers would.", btn: 'Call me', fine: 'One demo call. We will not add you to any list.', company: false }
};

export const waNumber = String(LEADS.whatsapp || '').replace(/\D/g, '');
export const waLink = (text: string) => `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
const prettyNumber = () => '+' + waNumber.replace(/^(\d{2})(\d{5})(\d+)$/, '$1 $2 $3');

export function initLeadDialog() {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  const dlg = $('dlg'), form = $<HTMLFormElement>('leadForm'), done = $('doneState'), btn = $<HTMLButtonElement>('submitBtn');
  if (!dlg || !form) return;
  const source = campaignSource();
  let mode: Mode = 'demo';
  let lastFocus: HTMLElement | null = null;
  let unmountBooking: (() => void) | null = null;   // the calendar step after a saved demo request

  type Field = 'name' | 'phone' | 'email';
  const clearErrors = () => (['name', 'phone', 'email'] as const).forEach((k) => { $('e-' + k).hidden = true; $('f-' + k).removeAttribute('aria-invalid'); });
  const showError = (k: Field, text?: string) => {
    if (text) $('e-' + k).textContent = text;
    $('e-' + k).hidden = false; $('f-' + k).setAttribute('aria-invalid', 'true'); $('f-' + k).focus();
  };

  // country code: the select sits invisibly over a short "+91" label
  const cc = $<HTMLSelectElement>('f-cc'), ccShow = $('ccShow');
  const country = () => COUNTRIES.find((c) => c.iso === cc.value) || COUNTRIES[0];
  const syncCc = () => { ccShow.textContent = '+' + country().dial; };
  cc.addEventListener('change', () => { syncCc(); $('f-phone').focus(); });
  syncCc();

  /** The full number, or an error message. A number typed with +code (or 00code) picks its own country. */
  const readPhone = (raw: string): { ok: true; full: string; region: string } | { ok: false; msg: string } => {
    let c = country(), d = raw.replace(/\D/g, '');
    if (/^\s*(\+|00)/.test(raw)) {
      d = d.replace(/^00/, '');
      const hit = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length).find((x) => d.startsWith(x.dial));
      if (!hit) return { ok: false, msg: 'Pick your country code and enter the number without it.' };
      if (hit.dial !== c.dial) { c = hit; cc.value = hit.iso; syncCc(); }
      d = d.slice(hit.dial.length);
    }
    d = d.replace(/^0+/, '');   // a trunk 0 (098765…) is not part of the international number
    if (c.len ? d.length !== c.len : d.length < 6 || d.length > 14)
      return { ok: false, msg: c.len ? `Enter a ${c.len}-digit ${c.name === 'India' ? 'mobile ' : ''}number for ${c.name}.` : `Enter the full number for ${c.name}, without the country code.` };
    return { ok: true, full: `+${c.dial} ${d}`, region: c.name };
  };

  const open = (m: Mode) => {
    mode = m; lastFocus = document.activeElement as HTMLElement;
    const c = COPY[m];
    $('dlgTitle').textContent = c.title; $('dlgLede').textContent = c.lede; btn.textContent = c.btn; $('dlgFine').textContent = c.fine;
    dlg.querySelectorAll<HTMLElement>('[data-demo]').forEach((f) => (f.hidden = !c.company));
    unmountBooking?.(); unmountBooking = null; done.querySelectorAll<HTMLElement>(':scope > [data-std]').forEach((n) => (n.hidden = false));
    form.hidden = false; done.hidden = true; clearErrors();
    dlg.hidden = false; document.body.style.overflow = 'hidden'; dispatchEvent(new Event('nx:scroll-lock'));
    setTimeout(() => $('f-name').focus(), 30);
    track('lead_form_open', { mode: m });
  };
  const close = () => { dlg.hidden = true; document.body.style.overflow = ''; dispatchEvent(new Event('nx:scroll-unlock')); lastFocus?.focus(); };

  document.addEventListener('click', (e) => {
    const t = (e.target as Element | null)?.closest?.('[data-open]');
    if (t) { e.preventDefault(); open(t.getAttribute('data-open') as Mode); }
  });
  $('dlgClose').addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  document.addEventListener('keydown', (e) => {
    if (dlg.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = [...dlg.querySelectorAll<HTMLElement>('button, input:not([tabindex="-1"]), a[href]')].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  (['f-name', 'f-phone', 'f-email'] as const).forEach((id) => $(id).addEventListener('input', () => { const k = id.slice(2); $('e-' + k).hidden = true; $(id).removeAttribute('aria-invalid'); }));

  const addButton = (cls: string, text: string, href?: string, onClick?: () => void) => {
    const el = document.createElement(href ? 'a' : 'button');
    el.className = cls; el.textContent = text;
    if (href && el instanceof HTMLAnchorElement) { el.href = href; el.target = '_blank'; el.rel = 'noopener'; }
    if (el instanceof HTMLButtonElement) el.type = 'button';
    if (onClick) el.addEventListener('click', onClick);
    $('doneActs').appendChild(el);
  };

  const finish = (sent: boolean, lead: Record<string, string>) => {
    btn.disabled = false; btn.textContent = COPY[mode].btn;
    form.hidden = true; done.hidden = false; $('doneActs').innerHTML = '';
    if (sent) { form.reset(); syncCc(); }   // saved: the next visitor (or a second request) starts with a clean form
    setTimeout(() => $('doneTitle').focus(), 30);   // the form just disappeared; keep keyboard and screen-reader users in the dialog
    const first = lead.name.split(' ')[0];
    if (sent && mode === 'call' && LEADS.callMeEndpoint) {
      $('doneTitle').textContent = 'Nia is calling you';
      $('doneText').textContent = `Thanks, ${first}. Keep your phone close; the call comes in within a minute.`;
    } else if (sent && mode === 'call') {
      // saved, but no calling system connected yet: a person calls back
      $('doneTitle').textContent = 'Request received';
      $('doneText').textContent = `Thanks, ${first}. Our team will call you back shortly to set up your call with Nia.`;
    } else if (sent && LEADS.cal?.eventTypeId && lead.email) {
      // saved: the dialog widens into the calendar; a tap on a time books the demo
      done.querySelectorAll<HTMLElement>(':scope > [data-std]').forEach((n) => (n.hidden = true));
      unmountBooking = mountBooking(done, dlg.querySelector<HTMLElement>('.panel')!, { name: lead.name, phone: lead.phone, email: lead.email, company: lead.company, message: lead.message }, close);
      track('generate_lead', { mode, connected: sent });
      return;
    } else if (sent) {
      $('doneTitle').textContent = 'Request received';
      $('doneText').textContent = `Thanks, ${first}. Our team will call you within one business day to confirm your demo. You can also pick an exact time now.`;
      if (LEADS.bookingUrl) addButton('btn-primary', 'Pick a time on our calendar', LEADS.bookingUrl);
    } else {
      $('doneTitle').textContent = 'One last step';
      $('doneText').textContent = `Send these details to our team on WhatsApp and we will confirm ${mode === 'demo' ? 'your demo slot' : 'a call from Nia'} there.`;
      if (waNumber) {
        const intro = mode === 'demo' ? 'Hi, I would like to book a free nuumx AI Employee demo.' : 'Hi, I would like a call from Nia, the nuumx AI Employee.';
        const extra = [lead.email && `Email: ${lead.email}`, lead.company && `Company: ${lead.company}`, lead.message && `Note: ${lead.message}`].filter(Boolean).join('\n');
        addButton('btn-wa', 'Continue on WhatsApp', waLink(`${intro}\n\nName: ${lead.name}\nPhone: ${lead.phone}${extra ? '\n' + extra : ''}`));
        const p = document.createElement('p'); p.className = 'fine';
        p.innerHTML = `Or message us directly: <span class="num">${prettyNumber()}</span>`;
        $('doneActs').appendChild(p);
      }
    }
    addButton('btn-ghost', 'Close', undefined, close);
    track('generate_lead', { mode, connected: sent });
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault(); clearErrors();
    if (($('f-website') as HTMLInputElement).value) return;
    const val = (id: string) => ($(id) as HTMLInputElement).value.trim();
    const name = val('f-name');
    if (!name) return showError('name');
    const ph = readPhone(val('f-phone'));
    if (!ph.ok) return showError('phone', ph.msg);
    const demo = mode === 'demo';
    const email = demo ? val('f-email') : '';
    // the demo needs an email: the calendar invite goes there
    if (demo && !email) return showError('email', 'Enter your email so we can send your demo invite.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return showError('email', 'Check the email address.');
    const lead = {
      type: demo ? 'Demo request' : 'Call me request', name, phone: ph.full, region: ph.region, email,
      company: demo ? val('f-company') : '', message: demo ? val('f-msg') : '',
      source, page: location.href.split('#')[0], submitted: new Date().toISOString()
    };
    const endpoint = mode === 'call' ? LEADS.callMeEndpoint || LEADS.formEndpoint : LEADS.formEndpoint;
    if (!endpoint) return finish(false, lead);
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch(endpoint, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(lead) })
      .then(() => finish(true, lead))
      .catch(() => finish(false, lead));
  });
}
