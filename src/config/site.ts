/**
 * Site-wide settings. Edit here, not in the components.
 *
 * leads.formEndpoint   URL that stores leads (Google Apps Script, CRM webhook, n8n, Zapier...).
 * leads.callMeEndpoint URL that makes Nia call the visitor (your voice platform's outbound-call hook).
 * While an endpoint is empty, that form hands the lead off to WhatsApp instead,
 * so no visitor is ever told something happened when it did not.
 */
import { SAMPLE } from '../data/testimonials';

export const SITE = {
  /** The site's real address. Every copy (Vercel, the GitHub Pages mirror) names it as canonical. */
  url: 'https://ai-employee.nuumx.ai',
  name: 'nuumx AI Employee',
  description:
    'Your chatbot, dialer, WhatsApp, inbox and CRM, rolled into one AI Employee that works every lead, day and night. Book a free demo.',
  ogTitle: 'Five lead tools. Replaced by one AI Employee.',
  ogDescription:
    'One AI Employee that chats, calls, follows up on WhatsApp and email, and updates your CRM. Book a free demo.',
  // Only sections that are shown, in page order. `also`: other sections that light up the same link (It frees them
  // continues What it replaces). Testimonials appears only once SAMPLE is false in src/data/testimonials.ts (real
  // clients). The final CTA has no link: the header's "Book a free demo" is its shortcut.
  nav: [
    { label: 'AI Employee', href: '#nia', track: 'nav_nia' },
    { label: 'How it works', href: '#how', track: 'nav_how' },
    { label: 'What it replaces', href: '#replaces', track: 'nav_replaces', also: ['frees'] },
    { label: 'Benefits', href: '#helps', track: 'nav_helps' },
    { label: 'Industries', href: '#industries', track: 'nav_industries' },
    { label: 'ROI', href: '#roi', track: 'nav_roi' },
    ...(SAMPLE ? [] : [{ label: 'Testimonials', href: '#testimonials', track: 'nav_testimonials' }]),
    { label: 'FAQ', href: '#faq', track: 'nav_faq' }
  ] as { label: string; href: string; track: string; also?: string[] }[]
} as const;

export const LEADS = {
  formEndpoint: 'https://script.google.com/macros/s/AKfycbwAG9ou5TKv-3d2UDnhgPmmQnQsi2HzE9gQNJGQ9EtbdBwFlTxB5SbN0TOvt0-lCQClWw/exec',
  callMeEndpoint: '',
  whatsapp: '918808102108',
  bookingUrl: 'https://cal.com/nuumx-ai-employee-strategic-call/30min',
  /** One-tap booking after the demo form (scripts/booking.ts): the Cal.com event "Introduction Call" (public, no key).
   *  Set eventTypeId to 0 to turn it off; the done screen then offers bookingUrl as a link. */
  cal: { eventTypeId: 8252046 }
};

/** Nia, the nuumx AI Employee, in ElevenLabs (setup: ../../../integrations/nia-agent/SETUP.md). Public agent: the browser
 * connects straight to it, and ElevenLabs only answers the domains on the agent's allowlist (ai-employee.nuumx.ai and the
 * GitHub Pages mirror). The agent allows the "text only" override, which typed chats use. */
export const NIA = {
  agentId: 'agent_2301m96c5k5pe9rt6nmf03tjhb6q',
  /** What Nia says when a typed chat turns into a talk. Every voice session opens with the agent's first message, so
   * without this she says her full hello again (the page keeps it out of the chat). Needs the "First message" override
   * allowed in the agent's Security tab; leave empty until it is, or the talk will not start. */
  /** Must match the agent's "Max conversation duration" in ElevenLabs (Advanced tab), in seconds. A minute before it,
   * the page tells Nia to wrap up warmly; if the session then closes, the panel offers "Book a free demo". */
  maxSeconds: 180,     // must match the agent's Max conversation duration
  paceSeconds: 70,     // if she has no number by then, a quiet nudge to ask for it
  wrapSeconds: 40      // she is asked to wrap up this long before the end
};
