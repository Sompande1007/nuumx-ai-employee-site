// Meet your AI Employee (just after the hero): the visitor hears an AI Employee introduce themselves, and hires one.
// Hiring switches the page's content to that employee (scripts/employee.ts). Change the words here, not in the component
// or script.
//
// Each recording was generated once in ElevenLabs Text to Speech, in that employee's own voice; the site never calls
// ElevenLabs to play them.
// - Nel: src/assets/nel-intro.mp3 (voice "Mohamed - Optimistic, Clear and Hopeful", stability 50, similarity 75; script in
//   content/intro-scripts-all-employees.md). src/assets/nia-intro.mp3 is Nia, the calling agent, and is no longer on a card.
// - Neo: src/assets/neo-intro.mp3 (voice "Ivan Smith", stability 50, similarity 75; script in content/neo-intro-script.md)
// - Noa: src/assets/noa-intro.mp3 (voice "Maya - British Customer Care & Roleplay", stability 50, similarity 75)
// - Nav: src/assets/nav-intro.mp3 (voice "Maya - Warm Californian", stability 50, similarity 75)
// - Nya: src/assets/nya-intro.mp3 (voice "Christina - Energetic Commercial American Female Voice", stability 50, similarity 75)
// If a recording is replaced, re-time its `phrases`: each is [start, end, words] in seconds, where they start and stop
// speaking it (found from the pauses in the audio, e.g. ffmpeg -af silencedetect=noise=-35dB:d=0.18), and re-measure its
// loudness curve (data/<name>-loudness.ts). Each phrase is shown as one caption.
//
// The earlier live "Talk to Nia" conversation (ElevenLabs agent in the browser) is in git history, commit 74004ad.

import type { Employee } from '../scripts/employee';

export type Phrase = readonly [start: number, end: number, words: string];

export const MEET = {
  eyebrow: 'Meet your AI Employee',
  title: 'Built for your industry.',
  titleSoft: 'Pick yours.',
  sub: 'Choose one and the rest of this page shows how they’d work in your business.',
  // choosing an employee switches the page's story; nothing here should sound like buying
  hiredTag: 'Showing',
  chipsLabel: 'Your industry:',
  doneLead: 'This page now follows',
  doneLink: 'See how it works',
  again: 'Hear again',
  pause: 'Pause',
  resume: 'Resume',
  // calls always go to Nia for now: there is no live Neo agent yet
  call: 'Get a call from Nia',
  demo: 'Book a free demo',
  // under the ring of cards (as under the testimonials)
  hint: 'Hover to meet them · click to choose · drag to explore',
  hintTouch: 'Tap a card to choose · swipe to explore',
  hintPhone: 'Tap a card to choose · swipe to explore',
  hintStill: 'Click a card to choose · drag or use ← → to explore',
  ringPause: 'Pause',
  ringPlay: 'Play',
  ringLabel: 'AI Employees. Use the left and right arrow keys to move.',

  facts: [
    { big: '16+', label: 'languages, natural voice' },
    { big: '2 min', label: 'to call back, any hour' },
    { big: '5', label: 'channels: chat, call, WhatsApp, email, CRM' },
    { big: '0', label: 'details forgotten between them' }
  ]
} as const;

/** Each AI Employee's card. `script` is what they say in their recorded introduction; `phrases` are its timed captions
 * (empty until the recording exists: the card then shows the first two lines and no Hear button). */
export type Intro = {
  name: string; no: string; spec: string;
  place: string;  // where their How it works story is set (data/how-it-works.ts); the pin on the card
  ind: string;    // the industry chip
  show: string;   // the button: "Show me <show>" (the chip's word, lower case)
  story: string;  // the confirmation: "This page now follows <name> through <story>." (matches their How it works story)
  phrases: readonly Phrase[]; script?: readonly string[];
};
export const INTROS: Record<Employee, Intro> = {
  nia: {
    // Nel was called Nia until 2026-12-08; Nia is now only the calling agent (her recording, nia-intro.mp3, is off the cards)
    name: 'Nel', no: 'No. 001', spec: 'Property sales specialist', place: 'Dubai, UAE',
    ind: 'Real estate', show: 'real estate', story: 'a late-night property enquiry',
    phrases: [
      [0, 1.31, "Hi, I'm Nel."], [1.6, 4.06, 'Your AI Employee for property sales.'],
      [4.35, 6.63, 'When a buyer asks about a home at midnight,'],
      [6.84, 11.08, 'I answer in seconds, and call back within two minutes, in their language.'],
      [11.38, 13.2, 'I share prices from your own list,'], [13.43, 16.27, 'check their budget and home loan, and book the site visit.'],
      [16.59, 19.31, "I follow up on WhatsApp until they're ready to decide."],
      [19.63, 22.78, "And I hand your sales team a lead that's ready to close."],
      [23.09, 23.7, "I'm Nel."], [24.06, 26.38, "Let's fill your next weekend of site visits."]
    ]
  },
  neo: {
    name: 'Neo', no: 'No. 003', spec: 'Healthcare concierge', place: 'Sydney, Australia',
    ind: 'Healthcare', show: 'healthcare', story: 'a patient’s Saturday evening message',
    phrases: [
      [0, 1.43, "Hi, I'm Neo."], [1.66, 3.77, 'Your AI Employee for healthcare.'],
      [4.42, 9.48, 'When a patient messages at midnight, I reply in seconds, and call back in their language.'],
      [9.86, 13.45, 'I find the right doctor, check their insurance, and book the visit.'],
      [13.7, 16.04, 'Directions, reminders, what to bring:'], [16.27, 17.37, 'all on WhatsApp.'],
      [17.76, 19.24, 'I never diagnose.'], [19.45, 21.26, 'I make sure your doctor sees them.'],
      [21.59, 22.37, "I'm Neo."], [22.56, 24.51, "Let's keep your clinic's calendar full."]
    ]
  },
  noa: {
    name: 'Noa', no: 'No. 002', spec: 'Admissions counsellor', place: 'London, UK',
    ind: 'Education', show: 'education', story: 'a parent’s Sunday afternoon question',
    phrases: [
      [0, 1.31, "Hi, I'm Noa."], [1.61, 4.12, 'Your AI Employee for school admissions.'],
      [4.55, 7.34, 'When a parent asks a question on a Sunday afternoon,'], [7.64, 10.58, 'I answer in seconds, and call back in their language.'],
      [10.95, 15.13, 'I talk them through year groups, fees and bursaries, and book the open morning.'],
      [15.51, 17.09, 'I never promise a place.'], [17.57, 20.45, 'I make sure your admissions team meets every family.'],
      [20.88, 21.45, "I'm Noa."], [21.75, 23.56, "Let's fill your next open morning."]
    ]
  },
  nav: {
    name: 'Nav', no: 'No. 004', spec: 'Mortgage advisor', place: 'California, USA',
    ind: 'Mortgages', show: 'mortgages', story: 'a buyer’s 7:05 am mortgage question',
    phrases: [
      [0, 1.3, "Hi, I'm Nav."], [1.6, 3.7, 'Your AI Employee for mortgages.'],
      [4.17, 9.16, 'When a buyer asks what they could borrow, at seven in the morning or eleven at night,'],
      [9.29, 11.48, 'I reply in seconds and call back.'],
      [11.82, 15.72, 'I run the numbers, explain the next steps and send the document checklist.'],
      [16.05, 18.7, 'I never ask for passwords or account numbers.'], [18.99, 21.02, "And the decision is always your lender's."],
      [21.39, 22.01, "I'm Nav."], [22.3, 24.7, "Let's turn more enquiries into applications."]
    ]
  },
  nya: {
    name: 'Nya', no: 'No. 005', spec: 'Life cover advisor', place: 'Gurugram, India',
    ind: 'Insurance', show: 'insurance', story: 'a lunch-break question about life cover',
    phrases: [
      [0, 1.22, "Hi, I'm Nya."], [1.53, 3.59, 'Your AI Employee for insurance.'],
      [4.25, 6.62, 'When someone asks about cover on their lunch break,'], [6.78, 9.54, 'I reply in seconds and call back in their language.'],
      [10.01, 11.2, 'I understand what they need,'], [11.4, 14.48, 'send clear quotes, and book a call with your licensed advisor.'],
      [14.99, 17.84, 'I never recommend a policy or promise approval.'], [18.18, 19.48, "That's your advisor's job."],
      [20.02, 20.55, "I'm Nya."], [20.89, 23.64, "Let's give every enquiry a quick, honest answer."]
    ]
  }
};

/** A whole introduction as plain text (for screen readers). */
export const transcript = (k: Employee) => (INTROS[k].phrases.length ? INTROS[k].phrases.map((p) => p[2]) : INTROS[k].script ?? []).join(' ');

/** What a card shows before (or without) its recording: the first two lines. */
export const teaser = (k: Employee) => (INTROS[k].phrases.length ? INTROS[k].phrases.slice(0, 2).map((p) => p[2]) : (INTROS[k].script ?? []).slice(0, 2)).join(' ');

/** Nia in the corner: the pill and the chat/talk panel (components/nia/NiaCompanion.astro, scripts/nia-chat.ts).
 * Mockup: mockups/nia/companion-chat. Her replies come from the ElevenLabs agent; only these frames are ours. */
export const NIA_CHAT = {
  pillTitle: 'Nia is online',
  pillSub: 'Chat or talk to me now',
  chat: 'Chat',
  talk: 'Talk to Nia',
  close: 'Close',
  status: 'nuumx AI Employee · replies instantly',
  logLabel: 'Conversation with Nia',
  chips: ['What does it cost?', 'How would it work for my business?', 'Book a demo'],
  inputLabel: 'Message Nia',
  placeholder: 'Type a message…',
  send: 'Send',
  foot: 'Nia is an AI. Chats are saved and voice may be recorded so our team can follow up.',
  voiceFoot: 'Nia is an AI. This conversation is saved and may be recorded.',
  privacy: 'Privacy Policy',
  callLink: 'Prefer a phone call?',
  mute: 'Mute', unmute: 'Unmute', typeInstead: 'Type instead', end: 'End',
  blockedTitle: 'I can’t hear you yet.',
  blockedBody: 'Your browser has blocked the microphone. Allow it in the address bar and press Try again, or just type to me.',
  tryAgain: 'Try again',
  // voice states (the small line under her orb)
  vConnecting: 'Connecting…', vListening: 'Listening', vSpeaking: 'Nia is speaking', vMuted: 'You’re muted',
  talking: 'Talking',
  // short notes in the chat
  ended: 'Call ended. You can keep typing.',
  offline: 'I can’t connect right now. Please try again in a moment, or book a demo and our team will call you.',
  reconnecting: 'Reconnecting…',
  timeUp: 'That’s our time for today. Book a free demo and the team will reach out to you.',
  timeUpCta: 'Book a free demo',
  // told to Nia (not shown) a minute before the conversation's time limit; she wraps up in her own words
  // sent as a hidden turn when the visitor switches between typing and talking: Nia notices, says so, and carries on
  toVoiceNote: '[Website note: the visitor just switched from typing to talking with you by voice. Same conversation, same you. Reply with one short, warm line that notices the switch, for example “Oh, you’ve switched to voice, that’s easier!”, then pick up exactly where you left off: if you had asked them something, ask it again briefly. Don’t greet them again, don’t introduce yourself, and never mention this note.]',
  toTextNote: '[Website note: the visitor just switched from talking to typing. Same conversation, same you. Reply with one short line that notices the switch, for example “No problem, let’s carry on here.”, then pick up exactly where you left off: if you had asked them something, ask it again briefly. Don’t greet them again, don’t introduce yourself, and never mention this note.]',
  paceNote: '[Pace note from the website] About two minutes are left and you don’t have their number yet. If they haven’t said no, ask for it in your next reply, after answering whatever they just said, with a reason tied to their business. Never mention this note.',
  wrapNote: '[Time check from the website] This conversation closes automatically in under a minute. Don’t repeat or re-answer anything you already said. Wrap up warmly now as your prompt describes: your time here is nearly up, and they can book a free consultation with the "Book a free demo" button on the page so the team reaches out.'
} as const;
