// Meet Nia (just before How it works): copy and the sample call. Change the words here, not in the component or script.
//
// PLACEHOLDER VOICE. There is no recording yet: the call below plays as timed captions with no sound, and the section
// says so. When Nia's real recording exists, put the file in public/, set audio to its path (for example
// '/audio/nia-sample.mp3'), and replace `call` with the recording's own lines and timings (seconds from the start).

export const NIA = {
  eyebrow: 'Meet your AI Employee',
  title: 'This is Nia.',
  titleSoft: 'Hear her work a lead.',
  lede: 'An enquiry comes in at 11:40 pm. Nia calls back in two minutes, already knows what Priya asked, and books the site visit.',
  idle: 'Press the orb to hear Nia call Priya back at 11:42 pm.',
  placeholder: 'Placeholder voice · real sample coming',
  demo: 'Book a free demo',
  callMe: 'Get a call from Nia',
  facts: [
    { big: '16+', label: 'languages, natural voice' },
    { big: '2 min', label: 'to call back, any hour' },
    { big: '5', label: 'channels: chat, call, WhatsApp, email, CRM' },
    { big: '0', label: 'details forgotten between them' }
  ],
  audio: '', // empty = placeholder (captions on a timer, no sound)
  length: 24,
  call: [
    { who: 'Nia', t: 0, d: 5.6, text: "Hi Priya, it's Nia from Interior Studio. You asked about a 3BHK in Pune. Shall we plan it together?" },
    { who: 'Priya', t: 6.2, d: 2.6, text: "Yes, I'm hoping to move in by March." },
    { who: 'Nia', t: 9.2, d: 6.2, text: "Lovely. Most 3BHKs come to six to eight lakh. I'll send three slots for a free site visit on WhatsApp." },
    { who: 'Priya', t: 15.8, d: 1.6, text: 'Saturday works.' },
    { who: 'Nia', t: 17.8, d: 5.6, text: "Done. You'll get the invite by email, and I'll remind you on Friday evening." }
  ]
} as const;
