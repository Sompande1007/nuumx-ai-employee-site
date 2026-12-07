// Approved copy for "How it works" (source: ../../content/how-it-works.md). Change the words here, not in the component.

export type HowStep = {
  n: string;
  key: string;
  channel: string;
  icon: string;
  /** The channel's colour: fills its icon in the journey row and the badge above the heading. */
  tint: string;
  /** Desktop, beside Nia's orb on the other side of the phone: what she is doing right now, and one detail she noted.
   * Kept different from the step's title and note so the two sides never repeat each other. */
  doing: string;
  noted: string;
  /** Minutes since midnight of the first day; 9:00 am the next day is 33 * 60. Drives the rolling clock. */
  minutes: number;
  title: string;
  body: string;
  remembers: string;
  viewer: string;
  /** Desktop callout: a one-line note, and the part of the phone screen its hairline points at. */
  note: string;
  target: string;
};

export const HOW = {
  title: 'One enquiry, five channels,',
  titleSoft: 'one booked site visit.',
  lede: 'One property enquiry, start to finish: a late-night chat on your website that becomes a booked site visit by morning. Nia carries every detail from one channel to the next, so your buyer never has to repeat herself.',
  steps: [
    {
      n: '01', key: 'Capture', channel: 'Website chat', icon: 'chat-outline', tint: '#475569', doing: 'Answering Priya', noted: '3BHK, Baner, Pune', minutes: 23 * 60 + 40,
      title: 'Answers in seconds.',
      body: 'Priya asks what a 3BHK at Skyline Residences costs. Nia answers from your own price list, then takes her name, number and what she is looking for.',
      remembers: '3BHK flat, Baner, Pune', viewer: 'What Priya sees',
      note: 'Answers from your own price list, then takes her name and number.', target: '.hw-mb--them'
    },
    {
      n: '02', key: 'Qualify', channel: 'Phone call', icon: 'call-outline', tint: '#16A34A', doing: 'On the call with Priya', noted: 'Needs a home loan', minutes: 23 * 60 + 42,
      title: 'Calls back in two minutes, already briefed.',
      body: 'No "how can I help you?". Nia opens with Priya\'s own question, then confirms budget, possession timeline and home loan in a natural voice, in any of 16+ languages. Hot leads can be transferred to your team mid-call.',
      remembers: '₹1.2-1.5 Cr, moving in by March', viewer: 'What Priya sees',
      note: 'Opens with her own question, then confirms budget, timeline and loan.', target: '.hw-cc'
    },
    {
      n: '03', key: 'Nurture', channel: 'WhatsApp', icon: 'sms-outline', tint: '#1FAF5A', doing: 'Booking her site visit', noted: 'Saturday, 11:00 am', minutes: 23 * 60 + 47,
      title: 'Sends what was promised.',
      body: 'The project brochure, the 3BHK floor plans and three slots for a site visit. Priya picks Saturday, 11 am.',
      remembers: 'Site visit, Sat 11:00 am', viewer: 'What Priya sees',
      note: 'The brochure, floor plans and three visit slots. She picks Saturday.', target: '.hw-slots'
    },
    {
      n: '04', key: 'Confirm', channel: 'Email', icon: 'mail-outline', tint: '#2563EB', doing: 'Sending the location pin', noted: 'Invite accepted', minutes: 23 * 60 + 48,
      title: 'Puts it in writing.',
      body: 'The price sheet and a calendar invite. On Friday evening, a reminder call and the location pin.',
      remembers: 'Price sheet sent, reminder set', viewer: 'What Priya sees',
      note: 'The price sheet and a calendar invite. A reminder call on Friday.', target: '.hw-inv'
    },
    {
      n: '05', key: 'Record', channel: 'CRM', icon: 'database-outline', tint: '#0E1013', doing: 'Updating your CRM', noted: 'Scored hot · owner Rahul', minutes: 23 * 60 + 49,
      title: 'Logs it all in your CRM.',
      body: 'Every message, the call recording and the booked visit go into your CRM, Google Sheets or CR-X. Nia scores the lead and assigns it to Rahul. Nobody types a thing.',
      remembers: 'Hot lead, assigned to Rahul', viewer: 'What your CRM shows',
      note: 'Logged, scored and assigned to Rahul at 11:49 pm, while your team sleeps.', target: '.hw-crm-tl'
    },
    {
      n: '06', key: 'Hand over', channel: 'Team alert', icon: 'notifications-outline', tint: '#0F766E', doing: 'Briefing Rahul', noted: 'Sat 11:00 am, sample flat', minutes: 33 * 60,
      title: 'Your team walks in to a booked visit.',
      body: 'At 9:00 am Rahul gets the booked site visit on his phone, with the whole story one tap away. He starts with Priya\'s budget and questions, not a name and a number.',
      remembers: 'Visit booked, Rahul notified', viewer: 'What Rahul sees at 9:00 am',
      note: 'The booked visit lands on Rahul\'s phone, the full story one tap away.', target: '.hw-note'
    }
  ] satisfies HowStep[],
  afterwards: 'After the visit, Nia sends the cost sheet and payment plan the same evening and follows up on day 2 and day 5, until Priya is ready to book.',
  stats: [
    { big: '2 min', label: 'First call back, at any hour' },
    { big: '0', label: 'Follow-ups your team has to remember' },
    { big: '24/7', label: 'Including the 11:40 pm enquiries' }
  ],
  closing: 'See this running on your own leads.'
};

/** "11:40" and "pm" for a minutes value; hours are not zero-padded. */
export function clockParts(minutes: number) {
  const h24 = Math.floor(minutes / 60) % 24, mm = minutes % 60, h12 = h24 % 12 || 12;
  return { time: `${h12}:${String(mm).padStart(2, '0')}`, ap: h24 >= 12 ? 'pm' : 'am' };
}
