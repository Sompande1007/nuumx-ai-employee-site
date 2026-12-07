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
  bookingUrl: 'https://www.nuumx.ai/calendar'
};
