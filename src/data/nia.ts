// Meet Nia (just before How it works): copy for the live "Talk to Nia" conversation. Change the words here, not in the
// component or script.
//
// Nia is the nuumx ElevenLabs agent (setup: integrations/nia-agent/SETUP.md). The agent ID is public by design; the
// agent only answers on the domains in its ElevenLabs allowlist. Nothing connects until a visitor presses "Talk to Nia".

export const NIA = {
  agentId: 'agent_2301m96c5k5pe9rt6nmf03tjhb6q',
  // Typing with no microphone at all needs "text-only conversations" switched on in the agent's ElevenLabs settings.
  // Until then this stays false and the "Or type to her" link is left out (visitors can still type during a voice call).
  typeOnly: false,

  eyebrow: 'Meet your AI Employee',
  title: 'This is Nia.',
  titleSoft: 'Talk to her now.',
  lede: "Ask her anything about the AI Employee, in English or Hindi. Tell her about your business and she'll show you how she'd handle your leads.",
  talk: 'Talk to Nia',
  typeInstead: 'Or type to her',
  fine: 'Uses your microphone · up to 5 minutes · Nia is an AI and the conversation is recorded.',
  connecting: 'Connecting… allow your microphone when your browser asks',

  saved: {
    title: 'Thanks.',
    titleSoft: 'Our team has your details.',
    lede: "Nia passed your notes to the nuumx team. They'll call or WhatsApp you within one business day to confirm your demo."
  },
  done: {
    title: 'Good talking.',
    titleSoft: 'Want Nia working for you?',
    lede: 'Book a free demo and the team will set her up for your business, in your languages and on your channels.'
  },
  dropped: 'The line dropped. You can pick up where you left off.',

  errors: {
    blocked: { title: "Nia can't hear you yet", text: 'Your browser blocked the microphone. Allow it from the icon in the address bar, then try again.' },
    nomic: { title: 'No microphone found', text: "We couldn't find a microphone on this device. Plug one in and try again, or ask for a call instead." },
    failed: { title: "Nia couldn't connect", text: 'Something went wrong on the line. Try again in a moment, or ask for a call instead.' }
  },

  facts: [
    { big: '16+', label: 'languages, natural voice' },
    { big: '2 min', label: 'to call back, any hour' },
    { big: '5', label: 'channels: chat, call, WhatsApp, email, CRM' },
    { big: '0', label: 'details forgotten between them' }
  ]
} as const;
