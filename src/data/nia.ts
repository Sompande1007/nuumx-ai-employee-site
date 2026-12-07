// Meet your AI Employee (just after the hero): the visitor hears Nia or Neo introduce themselves, and hires one.
// Hiring switches the page's content to that employee (scripts/employee.ts). Change the words here, not in the component
// or script.
//
// Each recording was generated once in ElevenLabs Text to Speech, in that employee's own voice; the site never calls
// ElevenLabs to play them.
// - Nia: src/assets/nia-intro.mp3 (script "A", the voice of the nuumx agent)
// - Neo: src/assets/neo-intro.mp3 (voice "Ivan Smith", stability 50, similarity 75; script in content/neo-intro-script.md)
// If a recording is replaced, re-time its `phrases`: each is [start, end, words] in seconds, where they start and stop
// speaking it (found from the pauses in the audio, e.g. ffmpeg -af silencedetect=noise=-35dB:d=0.18), and re-measure its
// loudness curve (data/nia-loudness.ts, data/neo-loudness.ts). Each phrase is shown as one caption.
//
// The earlier live "Talk to Nia" conversation (ElevenLabs agent in the browser) is in git history, commit 74004ad.

import type { Employee } from '../scripts/employee';

export type Phrase = readonly [start: number, end: number, words: string];

export const MEET = {
  eyebrow: 'Meet your AI Employee',
  title: 'Two specialists.',
  titleSoft: 'Hire the one for your business.',
  hire: 'Hire',
  hired: 'hired',
  hiredTag: 'Hired',
  again: 'Hear again',
  pause: 'Pause',
  resume: 'Resume',
  // calls always go to Nia for now: there is no live Neo agent yet
  call: 'Get a call from Nia',
  demo: 'Book a free demo',

  facts: [
    { big: '16+', label: 'languages, natural voice' },
    { big: '2 min', label: 'to call back, any hour' },
    { big: '5', label: 'channels: chat, call, WhatsApp, email, CRM' },
    { big: '0', label: 'details forgotten between them' }
  ]
} as const;

export const INTROS: Record<Employee, { name: string; no: string; spec: string; phrases: readonly Phrase[] }> = {
  nia: {
    name: 'Nia', no: 'No. 001', spec: 'Property sales specialist',
    phrases: [
      [0, 1.28, "Hi, I'm Nia."], [1.58, 2.97, 'Your AI Employee.'],
      [3.34, 7.7, 'Every enquiry that reaches your business, at three in the afternoon or three in the morning,'], [7.9, 9.48, 'I answer in seconds.'],
      [9.71, 13.13, 'And I call back within two minutes, in the language your customer speaks.'],
      [13.49, 15.05, 'I remember every detail.'], [15.36, 18.44, 'I follow up on WhatsApp and email for as long as it takes.'],
      [18.7, 22.16, "I book the visit, and I hand your team a lead that's ready to close."],
      [22.45, 23.67, 'No enquiry missed.'], [23.87, 25.08, 'No follow-up forgotten.'], [25.35, 26.52, 'Never a day off.'],
      [26.88, 27.49, "I'm Nia."], [27.8, 29.73, "And I'd love to start working for you."]
    ]
  },
  neo: {
    name: 'Neo', no: 'No. 002', spec: 'Healthcare concierge',
    phrases: [
      [0, 1.43, "Hi, I'm Neo."], [1.66, 3.77, 'Your AI Employee for healthcare.'],
      [4.42, 9.48, 'When a patient messages at midnight, I reply in seconds, and call back in their language.'],
      [9.86, 13.45, 'I find the right doctor, check their insurance, and book the visit.'],
      [13.7, 16.04, 'Directions, reminders, what to bring:'], [16.27, 17.37, 'all on WhatsApp.'],
      [17.76, 19.24, 'I never diagnose.'], [19.45, 21.26, 'I make sure your doctor sees them.'],
      [21.59, 22.37, "I'm Neo."], [22.56, 24.51, "Let's keep your clinic's calendar full."]
    ]
  }
};

/** A whole introduction as plain text (for screen readers). */
export const transcript = (k: Employee) => INTROS[k].phrases.map((p) => p[2]).join(' ');
