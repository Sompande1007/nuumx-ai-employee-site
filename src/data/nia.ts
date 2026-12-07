// Meet Nia (the "AI Employee" section, just after the hero): Nia introduces herself in a short recording.
// Change the words here, not in the component or script.
//
// The recording is src/assets/nia-intro.mp3: script "A", generated once in ElevenLabs Text to Speech with Nia's own voice
// (the voice of the nuumx agent). The site never calls ElevenLabs to play it. If the recording is replaced, re-time
// `lines` below: each phrase is [start, end, words] in seconds, where she starts and stops speaking it (found from the
// pauses in the audio, e.g. ffmpeg -af silencedetect=noise=-38dB:d=0.18). Each line is shown as one caption.
//
// The earlier live "Talk to Nia" conversation (ElevenLabs agent in the browser) is in git history, commit 74004ad.

export type Phrase = readonly [start: number, end: number, words: string];

export const NIA = {
  eyebrow: 'Meet your AI Employee',
  title: 'This is Nia.',
  titleSoft: 'Hear her introduce herself.',
  lede: "Thirty seconds on what she does for your business. When you want her on a real call, she'll ring you in two minutes.",
  play: 'Hear Nia',
  length: '0:30',
  fine: "Nia's own voice, recorded · no microphone needed",
  again: 'Play again',
  call: 'Get a call from Nia',
  demo: 'Book a free demo',

  lines: [
    [[0, 1.28, "Hi, I'm Nia."], [1.58, 2.97, 'Your AI Employee.']],
    [[3.34, 7.7, 'Every enquiry that reaches your business, at three in the afternoon or three in the morning,'], [7.9, 9.48, 'I answer in seconds.']],
    [[9.71, 13.13, 'And I call back within two minutes, in the language your customer speaks.']],
    [[13.49, 15.05, 'I remember every detail.'], [15.36, 18.44, 'I follow up on WhatsApp and email for as long as it takes.']],
    [[18.7, 22.16, "I book the visit, and I hand your team a lead that's ready to close."]],
    [[22.45, 23.67, 'No enquiry missed.'], [23.87, 25.08, 'No follow-up forgotten.'], [25.35, 26.52, 'Never a day off.']],
    [[26.88, 27.49, "I'm Nia."], [27.8, 29.73, "And I'd love to start working for you."]]
  ] as readonly (readonly Phrase[])[],

  facts: [
    { big: '16+', label: 'languages, natural voice' },
    { big: '2 min', label: 'to call back, any hour' },
    { big: '5', label: 'channels: chat, call, WhatsApp, email, CRM' },
    { big: '0', label: 'details forgotten between them' }
  ]
} as const;

/** The whole introduction as plain text (for screen readers and the transcript). */
export const niaTranscript = () => NIA.lines.map((l) => l.map((p) => p[2]).join(' ')).join(' ');
