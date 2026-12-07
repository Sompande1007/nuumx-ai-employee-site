// Approved copy for "How it works" (source: ../../content/how-it-works.md). Change the words here, not in the component.

export type HowStep = {
  n: string;
  key: string;
  channel: string;
  icon: string;
  /** The channel's colour: fills its icon in the journey row and the badge above the heading. */
  tint: string;
  /** Desktop, beside the AI Employee's orb on the other side of the phone: what she is doing right now, and one detail she noted.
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

export type HowBanner = { step: number; app: 'wa' | 'mail' | 'sms'; icon: string; from: string; text: string };
export type HowStory = {
  title: string; titleSoft: string; lede: string; steps: HowStep[]; afterwards: string;
  stats: { big: string; label: string }[]; closing: string; banners: HowBanner[];
};

/** Nia's story: a property enquiry becomes a booked site visit. */
export const HOW: HowStory = {
  title: 'One enquiry, five channels,',
  titleSoft: 'one booked site visit.',
  lede: 'One property enquiry, start to finish: a late-night chat on your website that becomes a booked site visit by morning. Nia carries every detail from one channel to the next, so your buyer never has to repeat herself.',
  steps: [
    {
      n: '01', key: 'Capture', channel: 'Website chat', icon: 'chat-outline', tint: '#475569', doing: 'Answering Priya', noted: '3BHK, Sector 62, Gurgaon', minutes: 23 * 60 + 40,
      title: 'Answers in seconds.',
      body: 'Priya asks what a 3BHK at Skyline Residences costs. Nia answers from your own price list, then takes her name, number and what she is looking for.',
      remembers: '3BHK flat, Sector 62, Gurgaon', viewer: 'What Priya sees',
      note: 'Answers from your own price list, then takes her name and number.', target: '.hw-mb--them'
    },
    {
      n: '02', key: 'Qualify', channel: 'Phone call', icon: 'call-outline', tint: '#16A34A', doing: 'On the call with Priya', noted: 'Needs a home loan', minutes: 23 * 60 + 42,
      title: 'Calls back in two minutes, already briefed.',
      body: 'No "how can I help you?". Nia opens with Priya\'s own question, then confirms budget, possession timeline and home loan in a natural voice, in any of 16+ languages. Hot leads can be transferred to your team mid-call.',
      remembers: '₹2.9-3.4 Cr, moving in by March', viewer: 'What Priya sees',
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
  closing: 'See this running on your own leads.',
  /** The notifications that bring in screens 3 and 4 (WhatsApp, then email). */
  banners: [
    { step: 2, app: 'wa', icon: 'sms-outline', from: 'Skyline Homes', text: 'Skyline Residences.pdf and 3 visit slots' },
    { step: 3, app: 'mail', icon: 'mail-outline', from: 'Skyline Homes', text: 'Your site visit, Saturday 11:00 am' }
  ]
};

/** Neo's story (healthcare concierge): a son books his mother an orthopaedic appointment. Same section, same design;
 * only the content differs (source: ../../content/how-it-works-neo.md). Clinic, doctor and family are fictional. */
export const HOW_NEO: HowStory = {
  title: 'One patient request, five channels,',
  titleSoft: 'one confirmed appointment.',
  lede: 'One appointment, start to finish: a WhatsApp at 11:20 pm becomes a booked visit with the right doctor by morning. Neo carries every detail from one channel to the next, so no one has to repeat themselves.',
  steps: [
    {
      n: '01', key: 'Capture', channel: 'WhatsApp', icon: 'sms-outline', tint: '#1FAF5A', doing: 'Answering Rohan', noted: 'Knee pain, for his mother', minutes: 23 * 60 + 20,
      title: 'Answers in seconds.',
      body: 'Rohan asks whether Dr. Mehra sees knee pain on Saturdays. Neo answers from the clinic\'s own doctor schedule and offers to call him in two minutes.',
      remembers: 'Knee pain, 6 weeks, for his mother', viewer: 'What Rohan sees',
      note: 'Answers from the clinic\'s own doctor schedule, then offers a call.', target: '.hw-wm--in'
    },
    {
      n: '02', key: 'Check', channel: 'Phone call', icon: 'call-outline', tint: '#16A34A', doing: 'On the call with Rohan', noted: 'Not an emergency', minutes: 23 * 60 + 22,
      title: 'Calls back in two minutes, and asks the right questions.',
      body: 'First, whether it is an emergency. Then what a good receptionist would ask: his mother\'s name and age, old X-rays, insurance and the language she prefers, in any of 16+ languages. Neo never diagnoses.',
      remembers: 'Sunita Verma, 61, cashless, Hindi', viewer: 'What Rohan sees',
      note: 'Checks it is not an emergency, then asks what your receptionist would.', target: '.hw-cc'
    },
    {
      n: '03', key: 'Book', channel: 'WhatsApp', icon: 'sms-outline', tint: '#1FAF5A', doing: 'Booking Dr. Mehra', noted: 'Saturday, 10:30 am', minutes: 23 * 60 + 27,
      title: 'Books the right doctor.',
      body: 'Three slots with Dr. Mehra. Rohan picks Saturday 10:30 am and sends a photo of his mother\'s insurance card.',
      remembers: 'Sat 10:30 am, Dr. Mehra, ₹1,200', viewer: 'What Rohan sees',
      note: 'Three slots with Dr. Mehra. Rohan picks Saturday, and sends her insurance card.', target: '.hw-slots'
    },
    {
      n: '04', key: 'Confirm', channel: 'SMS', icon: 'chat-outline', tint: '#475569', doing: 'Messaging Sunita, in Hindi', noted: 'Reminder set for Friday', minutes: 23 * 60 + 28,
      title: 'Tells the patient, in her language.',
      body: 'Sunita gets the appointment, the location and what to bring, in Hindi. Rohan gets the same by email with a calendar invite. Both get a reminder on Friday evening.',
      remembers: 'Confirmed with Sunita and Rohan', viewer: 'What Sunita sees',
      note: 'The appointment and what to bring, in Hindi. A reminder on Friday.', target: '.hw-sms'
    },
    {
      n: '05', key: 'Record', channel: 'Clinic software', icon: 'database-outline', tint: '#0E1013', doing: 'Creating her record', noted: 'New patient, consent recorded', minutes: 23 * 60 + 29,
      title: 'Files it in your clinic software.',
      body: 'A new patient record in your clinic software or Google Sheets: who booked, for whom, the concern in the family\'s own words, the doctor, the slot, the insurance card and her consent to store it. Nobody types a thing.',
      remembers: 'New patient, consent recorded', viewer: 'What your clinic software shows',
      note: 'Filed at 11:29 pm, with her consent, while your clinic is closed.', target: '.hw-crm-tl'
    },
    {
      n: '06', key: 'Hand over', channel: 'Front desk alert', icon: 'notifications-outline', tint: '#0F766E', doing: 'Briefing the front desk', noted: 'Sat 10:30 am, Dr. Mehra', minutes: 32 * 60 + 30,
      title: 'Your front desk walks in to a full calendar.',
      body: 'At 8:30 am Meera at the front desk sees Saturday\'s new patient, insurance card already on file, and can start the cashless approval before Sunita arrives.',
      remembers: 'Booked, front desk notified', viewer: 'What Meera sees at 8:30 am',
      note: 'The new patient lands on Meera\'s phone, insurance card already on file.', target: '.hw-note'
    }
  ] satisfies HowStep[],
  afterwards: 'After the visit, Neo books the follow-up Dr. Mehra asks for, reminds Sunita the day before in Hindi, and lets Rohan know it\'s done.',
  stats: [
    { big: '2 min', label: 'First call back, at any hour' },
    { big: '0', label: 'After-hours calls sent to voicemail' },
    { big: '24/7', label: 'Including the 11:20 pm messages' }
  ],
  closing: 'See this running with your own patients.',
  /** The notifications that bring in screens 3 and 4 (WhatsApp, then an SMS to Sunita in Hindi). */
  banners: [
    { step: 2, app: 'wa', icon: 'sms-outline', from: 'CareWell Orthopaedics', text: "Dr. Mehra's next 3 slots" },
    { step: 3, app: 'sms', icon: 'chat-outline', from: 'CareWell Ortho', text: 'नमस्ते सुनीता जी, आपका अपॉइंटमेंट…' }
  ]
};

/** "11:40" and "pm" for a minutes value; hours are not zero-padded. */
export function clockParts(minutes: number) {
  const h24 = Math.floor(minutes / 60) % 24, mm = minutes % 60, h12 = h24 % 12 || 12;
  return { time: `${h12}:${String(mm).padStart(2, '0')}`, ap: h24 >= 12 ? 'pm' : 'am' };
}
