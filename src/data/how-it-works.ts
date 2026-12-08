// Approved copy for "How it works", one story per AI Employee (sources: ../../content/how-it-works*.md). Change the words
// here, not in the component. Every story has the same shape: six steps, six phone screens, two notification banners.
// Businesses and people in the stories are fictional.

import type { Employee } from '../scripts/employee';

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

/** One phone screen per step, drawn by components/how/PhoneScreen.astro. `time` is the status bar clock. */
type Bubble = { text: string | string[]; time?: string };
export type WaItem = { sys: string } | { in: string; time?: string } | { out: string; time?: string }
  | { doc: [name: string, meta: string] } | { slots: string[] } | { photo: string; time: string };
export type SmsItem = { in: string | string[]; link?: string; tail?: string } | { out: string; time?: string }
  | { slots: string[] } | { photo: string; time: string };
export type Screen =
  | { kind: 'chat'; time: string; url: string; site: [string, string]; agent: string; biz: string; msgs: (Bubble & { me?: boolean })[] }
  | { kind: 'call'; time: string; av: string; who: string; timer: string; caption: string }
  | { kind: 'wa'; time: string; av: string; who: string; items: WaItem[] }
  | { kind: 'sms'; time: string; av: string; who: string; when: string; lang?: string; items: SmsItem[] }
  | { kind: 'mail'; time: string; subj: string; av: string; from: string; meta: string; body: string; att?: [tag: string, name: string];
      inv: { mon: string; day: string; title: string; meta: string } }
  | { kind: 'crm'; time: string; bar: string; av: string; name: string; sub: string; tag: string; tagNew?: boolean;
      fields: [string, string][]; tl: [string, string][] }
  | { kind: 'lock'; time: string; date: string; title: string; body: string };

export type HowStory = {
  title: string; titleSoft: string; lede: string; steps: HowStep[]; afterwards: string;
  stats: { big: string; label: string }[]; closing: string; banners: HowBanner[]; screens: Screen[];
};

/** Nel's story (property sales, Dubai): a late-night enquiry becomes a booked site visit. */
export const HOW: HowStory = {
  title: 'One enquiry, five channels,',
  titleSoft: 'one booked site visit.',
  lede: 'One property enquiry, start to finish: a late-night chat on your website that becomes a booked site visit by morning. Nel carries every detail from one channel to the next, so your buyer never has to repeat herself.',
  steps: [
    {
      n: '01', key: 'Capture', channel: 'Website chat', icon: 'chat-outline', tint: '#475569', doing: 'Answering Layla', noted: '2-bed, Dubai Marina', minutes: 23 * 60 + 40,
      title: 'Answers in seconds.',
      body: 'Layla asks what a 2-bedroom at nuumx Marina costs. Nel answers from your own price list, then takes her name, number and what she is looking for.',
      remembers: '2-bed apartment, Dubai Marina', viewer: 'What Layla sees',
      note: 'Answers from your own price list, then takes her name and number.', target: '.hw-mb--them'
    },
    {
      n: '02', key: 'Qualify', channel: 'Phone call', icon: 'call-outline', tint: '#16A34A', doing: 'On the call with Layla', noted: 'Needs a mortgage', minutes: 23 * 60 + 42,
      title: 'Calls back in two minutes, already briefed.',
      body: 'No "how can I help you?". Nel opens with Layla\'s own question, then confirms budget, handover timeline and mortgage in a natural voice, in any of 16+ languages. Hot leads can be transferred to your team mid-call.',
      remembers: 'AED 2.4-2.8M, moving in by March', viewer: 'What Layla sees',
      note: 'Opens with her own question, then confirms budget, timeline and mortgage.', target: '.hw-cc'
    },
    {
      n: '03', key: 'Nurture', channel: 'WhatsApp', icon: 'sms-outline', tint: '#1FAF5A', doing: 'Booking her site visit', noted: 'Saturday, 11:00 am', minutes: 23 * 60 + 47,
      title: 'Sends what was promised.',
      body: 'The project brochure, the 2-bedroom floor plans and three slots for a site visit. Layla picks Saturday, 11 am.',
      remembers: 'Site visit, Sat 11:00 am', viewer: 'What Layla sees',
      note: 'The brochure, floor plans and three visit slots. She picks Saturday.', target: '.hw-slots'
    },
    {
      n: '04', key: 'Confirm', channel: 'Email', icon: 'mail-outline', tint: '#2563EB', doing: 'Sending the location pin', noted: 'Invite accepted', minutes: 23 * 60 + 48,
      title: 'Puts it in writing.',
      body: 'The price sheet and a calendar invite. On Friday evening, a reminder call and the location pin.',
      remembers: 'Price sheet sent, reminder set', viewer: 'What Layla sees',
      note: 'The price sheet and a calendar invite. A reminder call on Friday.', target: '.hw-inv'
    },
    {
      n: '05', key: 'Record', channel: 'CRM', icon: 'database-outline', tint: '#0E1013', doing: 'Updating your CRM', noted: 'Scored hot · owner Omar', minutes: 23 * 60 + 49,
      title: 'Logs it all in your CRM.',
      body: 'Every message, the call recording and the booked visit go into your CRM, Google Sheets or CR-X. Nel scores the lead and assigns it to Omar. Nobody types a thing.',
      remembers: 'Hot lead, assigned to Omar', viewer: 'What your CRM shows',
      note: 'Logged, scored and assigned to Omar at 11:49 pm, while your team sleeps.', target: '.hw-crm-tl'
    },
    {
      n: '06', key: 'Hand over', channel: 'Team alert', icon: 'notifications-outline', tint: '#0F766E', doing: 'Briefing Omar', noted: 'Sat 11:00 am, show apartment', minutes: 33 * 60,
      title: 'Your team walks in to a booked visit.',
      body: 'At 9:00 am Omar gets the booked site visit on his phone, with the whole story one tap away. He starts with Layla\'s budget and questions, not a name and a number.',
      remembers: 'Visit booked, Omar notified', viewer: 'What Omar sees at 9:00 am',
      note: 'The booked visit lands on Omar\'s phone, the full story one tap away.', target: '.hw-note'
    }
  ] satisfies HowStep[],
  afterwards: 'After the visit, Nel sends the payment plan the same evening and follows up on day 2 and day 5, until Layla is ready to book.',
  stats: [
    { big: '2 min', label: 'First call back, at any hour' },
    { big: '0', label: 'Follow-ups your team has to remember' },
    { big: '24/7', label: 'Including the 11:40 pm enquiries' }
  ],
  closing: 'See this running on your own leads.',
  /** The notifications that bring in screens 3 and 4 (WhatsApp, then email). */
  banners: [
    { step: 2, app: 'wa', icon: 'sms-outline', from: 'nuumx Properties', text: 'nuumx Marina.pdf and 3 visit slots' },
    { step: 3, app: 'mail', icon: 'mail-outline', from: 'nuumx Properties', text: 'Your site visit, Saturday 11:00 am' }
  ],
  screens: [
    { kind: 'chat', time: '11:40', url: 'nuumxproperties.ae', site: ['nuumx Properties.', 'Waterfront homes in Dubai Marina.'], agent: 'Nel', biz: 'nuumx Properties · online',
      msgs: [{ me: true, text: 'What does a 2-bedroom cost here?' },
        { text: '2-bedrooms start at AED 2.4M, ready by March. Shall I call you in 2 minutes with the details?' },
        { me: true, text: 'Yes please. 050 123 4567' }] },
    { kind: 'call', time: '11:42', av: 'NP', who: 'nuumx Properties', timer: 'Nel · 00:42',
      caption: '"Hi Layla, it\'s Nel from nuumx Properties. You asked about a 2-bedroom apartment. What budget do you have in mind?"' },
    { kind: 'wa', time: '11:47', av: 'NP', who: 'nuumx Properties', items: [
      { doc: ['nuumx Marina.pdf', 'Brochure + 2-bed floor plans · 3.4 MB'] },
      { in: 'Here are three slots for your free site visit. Which suits you?' },
      { slots: ['Sat 11:00 am', 'Sat 4:00 pm', 'Sun 11:00 am'] },
      { out: 'Sat 11:00 works.', time: '11:47 pm' }] },
    { kind: 'mail', time: '11:48', subj: 'Your site visit, Saturday 11:00 am', av: 'NP', from: 'nuumx Properties', meta: 'to me · 11:48 pm',
      body: 'Hi Layla, the 2-bedroom price sheet is attached. Omar from our sales team will show you the show apartment.', att: ['PDF', 'Price sheet.pdf'],
      inv: { mon: 'OCT', day: '26', title: 'Site visit with Omar', meta: 'Sat, 11:00 am · nuumx Marina, Dubai Marina' } },
    { kind: 'crm', time: '11:49', bar: 'Leads', av: 'LH', name: 'Layla Hassan', sub: '+971 50 123 4567', tag: 'Hot',
      fields: [['Looking for', '2-bed, nuumx Marina'], ['Budget', 'AED 2.4-2.8M · mortgage'], ['Site visit', 'Sat, 11:00 am'], ['Owner', 'Omar']],
      tl: [['11:40 pm', 'Website chat · 2-bed price'], ['11:42 pm', 'Call · 3 min, recording saved'], ['11:47 pm', 'WhatsApp · visit booked'],
        ['11:48 pm', 'Email · invite accepted'], ['11:49 pm', 'Scored hot · assigned to Omar']] },
    { kind: 'lock', time: '9:00', date: 'Thursday, 24 October', title: 'Site visit booked: Layla Hassan',
      body: 'Sat 11:00 am · 2-bed, nuumx Marina · AED 2.4-2.8M. Full history inside.' }
  ]
};

/** Neo's story (healthcare concierge, Sydney): a son books his mother an orthopaedic appointment on a Saturday evening.
 * Source: ../../content/how-it-works-neo.md. */
export const HOW_NEO: HowStory = {
  title: 'One patient request, five channels,',
  titleSoft: 'one confirmed appointment.',
  lede: `One appointment, start to finish: a message on Saturday evening becomes a booked visit with the right specialist by Monday morning. Neo carries every detail from one channel to the next, so no one has to repeat themselves.`,
  steps: [
    {
      n: '01', key: 'Capture', channel: 'Website chat', icon: 'chat-outline', tint: '#475569', doing: 'Answering Mark', noted: 'Knee pain, for his mother', minutes: 17 * 60 + 20,
      title: 'Answers in seconds, even on a Saturday.',
      body: `Mark asks whether Dr. Lim sees knee patients. The clinic is closed for the weekend; Neo answers from its own schedule and offers to call him in two minutes.`,
      remembers: 'Knee pain, 6 weeks, for his mother', viewer: 'What Mark sees',
      note: `Answers from the clinic's own schedule, then offers a call.`, target: '.hw-mb--them'
    },
    {
      n: '02', key: 'Check', channel: 'Phone call', icon: 'call-outline', tint: '#16A34A', doing: 'On the call with Mark', noted: 'Not an emergency', minutes: 17 * 60 + 22,
      title: 'Calls back in two minutes, and asks the right questions.',
      body: `First, whether it is an emergency. Then what a good receptionist would ask: his mother's name and age, a GP referral, her private health cover and the language she prefers, in any of 16+ languages. Neo never diagnoses.`,
      remembers: 'Anna Rossi, 68, GP referral, Italian', viewer: 'What Mark sees',
      note: 'Checks it is not an emergency, then asks what your receptionist would.', target: '.hw-cc'
    },
    {
      n: '03', key: 'Book', channel: 'Text message', icon: 'chat-outline', tint: '#34C759', doing: 'Booking Dr. Lim', noted: 'Tuesday, 10:30 am', minutes: 17 * 60 + 28,
      title: 'Books the right specialist.',
      body: `Three slots with Dr. Lim. Mark picks Tuesday 10:30 am and sends a photo of his mother's GP referral, so Medicare covers part of the fee.`,
      remembers: 'Tue 10:30 am, Dr. Lim, A$290', viewer: 'What Mark sees',
      note: 'Three slots with Dr. Lim. Mark picks Tuesday, and sends her GP referral.', target: '.hw-slots'
    },
    {
      n: '04', key: 'Confirm', channel: 'SMS', icon: 'chat-outline', tint: '#475569', doing: 'Messaging Anna, in Italian', noted: 'Reminder set for Monday', minutes: 17 * 60 + 29,
      title: 'Tells the patient, in her language.',
      body: 'Anna gets the appointment, the address and what to bring, in Italian. Mark gets the same by email with a calendar invite. Both get a reminder on Monday evening.',
      remembers: 'Confirmed with Anna and Mark', viewer: 'What Anna sees',
      note: 'The appointment and what to bring, in Italian. A reminder on Monday.', target: '.hw-sms'
    },
    {
      n: '05', key: 'Record', channel: 'Clinic software', icon: 'database-outline', tint: '#0E1013', doing: 'Creating her record', noted: 'New patient, consent recorded', minutes: 17 * 60 + 30,
      title: 'Files it in your clinic software.',
      body: `A new patient record in your clinic software or Google Sheets: who booked, for whom, the concern in the family's own words, the specialist, the slot, the GP referral and her consent to store it. Nobody types a thing.`,
      remembers: 'New patient, consent recorded', viewer: 'What your clinic software shows',
      note: 'Filed at 5:30 pm on a Saturday, with her consent, while your clinic is closed.', target: '.hw-crm-tl'
    },
    {
      n: '06', key: 'Hand over', channel: 'Front desk alert', icon: 'notifications-outline', tint: '#0F766E', doing: 'Briefing the front desk', noted: 'Tue 10:30 am, Dr. Lim', minutes: 56 * 60,
      title: 'Your front desk walks in to a full calendar.',
      body: `At 8:00 am on Monday Chloe at the front desk sees Tuesday's new patient, GP referral already on file, with nothing left to chase.`,
      remembers: 'Booked, front desk notified', viewer: 'What Chloe sees at 8:00 am',
      note: `The new patient lands on Chloe's phone, GP referral already on file.`, target: '.hw-note'
    }
  ] satisfies HowStep[],
  afterwards: `After the visit, Neo books the follow-up Dr. Lim asks for, reminds Anna the day before in Italian, and lets Mark know it's done.`,
  stats: [
    { big: '2 min', label: 'First call back, at any hour' },
    { big: '0', label: 'Weekend calls sent to voicemail' },
    { big: '24/7', label: 'Including Saturday evenings' }
  ],
  closing: 'See this running with your own patients.',
  banners: [
    { step: 2, app: 'sms', icon: 'chat-outline', from: 'nuumx Ortho', text: `Dr. Lim's next 3 slots` },
    { step: 3, app: 'sms', icon: 'chat-outline', from: 'nuumx Ortho', text: 'Buongiorno Anna, il suo appuntamento…' }
  ],
  screens: [
    { kind: 'chat', time: '5:20', url: 'nuumxortho.com.au', site: ['nuumx Orthopaedics.', 'Knee, hip and shoulder care.'], agent: 'Neo', biz: 'nuumx Ortho · online',
      msgs: [{ me: true, text: `Hi, my mum has had knee pain for six weeks. Does Dr. Lim see knee patients?` },
        { text: 'Yes, Dr. Sarah Lim specialises in knees. Shall I call you in 2 minutes to book?' },
        { me: true, text: 'Yes please. 0412 345 678' }] },
    { kind: 'call', time: '5:22', av: 'NO', who: 'nuumx Ortho', timer: 'Neo · 00:18',
      caption: `"Hi Mark, it's Neo from nuumx Orthopaedics. Before I book Dr. Lim: is your mum in severe pain right now, or unable to walk?"` },
    { kind: 'sms', time: '5:28', av: 'NO', who: 'nuumx Ortho', when: 'Today 5:27 pm', items: [
      { in: `Here are Dr. Lim's next slots for your mum. Which suits her?` },
      { slots: ['Tue 10:30 am', 'Wed 2:00 pm', 'Thu 9:00 am'] },
      { out: `Tue 10:30. Here's her GP referral.`, time: '5:28 pm' },
      { photo: 'GP REFERRAL', time: '5:28 pm' },
      { in: `Got it, she's booked. Initial consult A$290; Medicare covers part of it with the referral.` }] },
    { kind: 'sms', time: '5:29', av: 'NO', who: 'nuumx Ortho', when: 'Today 5:29 pm', lang: 'it', items: [
      { in: `Buongiorno Anna, il suo appuntamento con la Dott.ssa Lim è martedì alle 10:30. Porti la lettera del suo medico di famiglia, le radiografie e la tessera Medicare.` },
      { in: 'Indirizzo della clinica: ', link: 'maps.app/nuumx-ortho', tail: `Le ricorderemo l'appuntamento lunedì sera. — nuumx Ortho` }] },
    { kind: 'crm', time: '5:30', bar: 'Appointments', av: 'AR', name: 'Anna Rossi, 68', sub: 'Booked by son, Mark', tag: 'New patient', tagNew: true,
      fields: [['Concern', 'Knee pain, 6 weeks'], ['Specialist', 'Dr. Lim · Tue 10:30 am'], ['Referral', 'GP referral on file'], ['Language', 'Italian · consent recorded']],
      tl: [['5:20 pm', 'Website chat · asks about Dr. Lim'], ['5:22 pm', 'Call · 4 min, recording saved'], ['5:28 pm', 'Text · booked, GP referral'],
        ['5:29 pm', 'SMS to Anna · email to Mark'], ['5:30 pm', 'Patient record created']] },
    { kind: 'lock', time: '8:00', date: 'Monday, 9 November', title: 'New patient Tuesday: Anna Rossi',
      body: '10:30 am with Dr. Lim · knee pain · GP referral on file · speaks Italian.' }
  ]
};

/** Noa's story (school admissions, London): a parent registers her son for Year 7 on a Sunday afternoon.
 * Source: ../../content/how-it-works-noa.md. */
export const HOW_NOA: HowStory = {
  title: 'One family enquiry, five channels,',
  titleSoft: 'one booked open morning.',
  lede: 'One admission, start to finish: a question on a Sunday afternoon becomes a booked open morning by Monday. Noa carries every detail from one channel to the next, so no parent has to repeat themselves.',
  steps: [
    {
      n: '01', key: 'Capture', channel: 'Website chat', icon: 'chat-outline', tint: '#475569', doing: 'Answering Sophie', noted: 'Year 7, September 2027', minutes: 15 * 60 + 40,
      title: 'Answers in seconds, even on a Sunday.',
      body: `Sophie asks whether it is too late to register her son for Year 7. Noa answers from the school's own admissions calendar and offers to call her in two minutes.`,
      remembers: 'Year 7 entry, September 2027', viewer: 'What Sophie sees',
      note: `Answers from the school's own admissions calendar, then offers a call.`, target: '.hw-mb--them'
    },
    {
      n: '02', key: 'Understand', channel: 'Phone call', icon: 'call-outline', tint: '#16A34A', doing: 'On the call with Sophie', noted: 'Asked about bursaries', minutes: 15 * 60 + 42,
      title: 'Calls back in two minutes, and listens.',
      body: `Noa asks what a good registrar would: Oliver's current school, the entrance assessment, interest in bursaries and whether he needs any learning support, gently and in any of 16+ languages. She never promises a place.`,
      remembers: 'Oliver, 10, bursary interest', viewer: 'What Sophie sees',
      note: 'Asks what your registrar would, and never promises a place.', target: '.hw-cc'
    },
    {
      n: '03', key: 'Visit', channel: 'WhatsApp', icon: 'sms-outline', tint: '#1FAF5A', doing: 'Booking her open morning', noted: 'Saturday, 9:30 am', minutes: 15 * 60 + 48,
      title: 'Books the open morning.',
      body: 'The fees sheet with the bursary details, and the next open mornings. Sophie picks Saturday at 9:30 am.',
      remembers: 'Open morning, Sat 9:30 am', viewer: 'What Sophie sees',
      note: 'The fees sheet and the next open mornings. She picks Saturday.', target: '.hw-slots'
    },
    {
      n: '04', key: 'Confirm', channel: 'Email', icon: 'mail-outline', tint: '#2563EB', doing: 'Emailing both parents', noted: 'Invite accepted', minutes: 15 * 60 + 49,
      title: 'Puts it in writing, for both parents.',
      body: 'A calendar invite for both parents, the registration form and the £150 registration fee link. A reminder on Friday evening.',
      remembers: 'Invite sent to Sophie and Tom', viewer: 'What Sophie sees',
      note: 'An invite for both parents, and the registration form.', target: '.hw-inv'
    },
    {
      n: '05', key: 'Record', channel: 'Admissions system', icon: 'database-outline', tint: '#0E1013', doing: 'Filing the enquiry', noted: 'Parental consent recorded', minutes: 15 * 60 + 50,
      title: 'Files it in your admissions system.',
      body: `A new enquiry in your admissions system or Google Sheets: the family, the year group, the open morning, the bursary interest and the parents' consent to store Oliver's details. Nobody types a thing.`,
      remembers: 'Enquiry filed, consent recorded', viewer: 'What your admissions system shows',
      note: `Filed at 3:50 pm on a Sunday, with his parents' consent.`, target: '.hw-crm-tl'
    },
    {
      n: '06', key: 'Hand over', channel: 'Registrar alert', icon: 'notifications-outline', tint: '#0F766E', doing: 'Briefing the registrar', noted: 'Sat 9:30 am, open morning', minutes: 32 * 60 + 15,
      title: 'Your registrar starts the week with a full open morning.',
      body: `At 8:15 am on Monday Emma, the registrar, sees the Clarkes on Saturday's list, with the whole conversation one tap away. She starts with Oliver, not a form.`,
      remembers: 'Booked, registrar notified', viewer: 'What Emma sees at 8:15 am',
      note: `The new family lands on Emma's phone, the full story one tap away.`, target: '.hw-note'
    }
  ] satisfies HowStep[],
  afterwards: 'After the open morning, Noa sends the assessment date, reminds Sophie as the registration deadline nears, and follows up until the form is in.',
  stats: [
    { big: '2 min', label: 'First call back, any day of the week' },
    { big: '0', label: 'Weekend enquiries left until Monday' },
    { big: '24/7', label: 'Including Sunday afternoons' }
  ],
  closing: 'See this running with your own families.',
  banners: [
    { step: 2, app: 'wa', icon: 'sms-outline', from: 'nuumx School of Intelligence', text: 'Fees 2027.pdf and 3 open mornings' },
    { step: 3, app: 'mail', icon: 'mail-outline', from: 'nuumx School of Intelligence', text: 'Your open morning, Saturday 9:30 am' }
  ],
  screens: [
    { kind: 'chat', time: '3:40', url: 'nuumxschool.co.uk', site: ['nuumx School of Intelligence.', 'Independent day school, Richmond.'], agent: 'Noa', biz: 'nuumx Admissions · online',
      msgs: [{ me: true, text: 'Is it too late to register for Year 7 entry in September 2027?' },
        { text: 'Not at all, registration is open until 30 November. Shall I call you in 2 minutes to talk it through?' },
        { me: true, text: 'Yes please. 07700 900123' }] },
    { kind: 'call', time: '3:42', av: 'NS', who: 'nuumx School of Intelligence', timer: 'Noa · 00:21',
      caption: `"Hi Sophie, it's Noa from nuumx School of Intelligence. Tell me a little about Oliver: where is he at school now?"` },
    { kind: 'wa', time: '3:48', av: 'NS', who: 'nuumx School of Intelligence', items: [
      { doc: ['nuumx fees 2027.pdf', 'Fees, bursaries and entrance dates · 1.2 MB'] },
      { in: 'Here are our next open mornings. Which suits you?' },
      { slots: ['Sat 9:30 am', 'Wed 9:30 am', 'Sat 21 Nov'] },
      { out: 'Saturday 9:30 please.', time: '3:48 pm' }] },
    { kind: 'mail', time: '3:49', subj: 'Your open morning, Saturday 9:30 am', av: 'NS', from: 'nuumx School of Intelligence', meta: 'to me, Tom · 3:49 pm',
      body: 'Hi Sophie and Tom, we look forward to meeting you and Oliver. The registration form is attached; the registration fee is £150.', att: ['PDF', 'Registration form.pdf'],
      inv: { mon: 'NOV', day: '14', title: 'Open morning at nuumx', meta: 'Sat, 9:30 am · nuumx School of Intelligence, Richmond' } },
    { kind: 'crm', time: '3:50', bar: 'Admissions', av: 'OC', name: 'Oliver Clarke, 10', sub: 'Parents: Sophie and Tom', tag: 'Year 7 · 2027', tagNew: true,
      fields: [['Applying for', 'Year 7, September 2027'], ['Open morning', 'Sat 14 Nov, 9:30 am'], ['Interest', 'Bursary information'], ['Consent', 'Recorded, from Sophie']],
      tl: [['3:40 pm', 'Website chat · Year 7 entry'], ['3:42 pm', 'Call · 6 min, notes saved'], ['3:48 pm', 'WhatsApp · open morning booked'],
        ['3:49 pm', 'Email · invite to both parents'], ['3:50 pm', 'Registration started']] },
    { kind: 'lock', time: '8:15', date: 'Monday, 9 November', title: 'Open morning Saturday: the Clarke family',
      body: 'Oliver, Year 7 entry 2027 · bursary interest · registration form sent.' }
  ]
};

/** Nav's story (mortgages, California): a first-time buyer is pre-qualified before work.
 * Source: ../../content/how-it-works-nav.md. */
export const HOW_NAV: HowStory = {
  title: 'One borrower, five channels,',
  titleSoft: 'one qualified loan file.',
  lede: `One mortgage enquiry, start to finish: a question at 7:05 am becomes a qualified file on your loan officer's desk by 9. Nav carries every detail from one channel to the next, so your borrower never has to repeat himself.`,
  steps: [
    {
      n: '01', key: 'Capture', channel: 'Website chat', icon: 'chat-outline', tint: '#475569', doing: 'Answering Daniel', noted: 'First home, San Jose', minutes: 7 * 60 + 5,
      title: 'Answers in seconds, before work.',
      body: `Daniel asks what he could borrow for his first home. Nav answers from the credit union's own loan programs and offers to call him in two minutes, before his commute.`,
      remembers: 'First home, about $1.2M, San Jose', viewer: 'What Daniel sees',
      note: 'Answers from your own loan programs, then offers a call.', target: '.hw-mb--them'
    },
    {
      n: '02', key: 'Qualify', channel: 'Phone call', icon: 'call-outline', tint: '#16A34A', doing: 'On the call with Daniel', noted: 'Pre-qualified, indicative', minutes: 7 * 60 + 8,
      title: 'Calls back in two minutes, already briefed.',
      body: 'Nav confirms income, employment, down payment, timeline and a self-reported credit range, then gives an indicative pre-qualification. He never asks for a Social Security number or a password.',
      remembers: '20% down, moving by spring', viewer: 'What Daniel sees',
      note: 'Confirms income, down payment and timeline. Never asks for an SSN.', target: '.hw-cc'
    },
    {
      n: '03', key: 'Estimate', channel: 'Text message', icon: 'chat-outline', tint: '#34C759', doing: 'Texting his estimate', noted: 'Documents listed', minutes: 7 * 60 + 14,
      title: 'Sends the numbers, clearly labelled.',
      body: 'An estimated monthly payment, clearly marked as an estimate, and the short list of documents for pre-approval.',
      remembers: 'About $5,910 a month, estimate', viewer: 'What Daniel sees',
      note: 'An estimated payment, clearly marked as an estimate, and the document list.', target: '.hw-sms'
    },
    {
      n: '04', key: 'Confirm', channel: 'Email', icon: 'mail-outline', tint: '#2563EB', doing: 'Booking his call with Maria', noted: 'Tuesday, 12:30 pm', minutes: 7 * 60 + 15,
      title: 'Puts it in writing, securely.',
      body: `A link to the credit union's own secure portal for his documents, never email or text, and a call with Maria, his loan officer, at 12:30 pm.`,
      remembers: 'Portal link sent, call booked', viewer: 'What Daniel sees',
      note: 'A secure upload link, and a call booked with his loan officer.', target: '.hw-inv'
    },
    {
      n: '05', key: 'Record', channel: 'Loan system', icon: 'database-outline', tint: '#0E1013', doing: 'Updating your loan system', noted: 'Owner Maria Chen', minutes: 7 * 60 + 16,
      title: 'Logs it in your loan system.',
      body: 'The conversation, the call recording, the estimate and his consent go into your loan system or CRM, with the file assigned to Maria. Nobody types a thing.',
      remembers: 'Pre-qualified, assigned to Maria', viewer: 'What your loan system shows',
      note: 'Logged and assigned to Maria at 7:16 am, before your branch opens.', target: '.hw-crm-tl'
    },
    {
      n: '06', key: 'Hand over', channel: 'Loan officer alert', icon: 'notifications-outline', tint: '#0F766E', doing: 'Briefing Maria', noted: 'Call at 12:30 pm', minutes: 9 * 60,
      title: 'Your loan officer starts with a qualified file.',
      body: `At 9:00 am Maria sees Daniel's file on her phone: the numbers, the documents still to come and the 12:30 pm call. She starts with advice, not a questionnaire.`,
      remembers: 'Qualified, loan officer notified', viewer: 'What Maria sees at 9:00 am',
      note: `The qualified file lands on Maria's phone, the full story one tap away.`, target: '.hw-note'
    }
  ] satisfies HowStep[],
  afterwards: 'After the call, Nav reminds Daniel about the documents still missing, checks them in as they arrive, and keeps Maria updated until the file is complete.',
  stats: [
    { big: '2 min', label: 'First call back, at any hour' },
    { big: '0', label: 'Sensitive details asked for in chat' },
    { big: '24/7', label: 'Including the 7:05 am enquiries' }
  ],
  closing: 'See this running with your own borrowers.',
  banners: [
    { step: 2, app: 'sms', icon: 'chat-outline', from: 'nuumx Credit Union', text: 'Your estimate: about $5,910 a month' },
    { step: 3, app: 'mail', icon: 'mail-outline', from: 'nuumx Credit Union', text: 'Your pre-approval: next steps' }
  ],
  screens: [
    { kind: 'chat', time: '7:05', url: 'nuumxcu.org', site: ['nuumx Credit Union.', 'Home loans for the Bay Area.'], agent: 'Nav', biz: 'nuumx Credit Union · online',
      msgs: [{ me: true, text: `I'm buying my first home in San Jose, about $1.2M. What could I borrow?` },
        { text: `Happy to help. With 20% down that's a $960,000 loan. Shall I call you in 2 minutes to run the numbers?` },
        { me: true, text: 'Sure. (408) 555-0142' }] },
    { kind: 'call', time: '7:08', av: 'NC', who: 'nuumx Credit Union', timer: 'Nav · 00:34',
      caption: `"Hi Daniel, it's Nav from nuumx Credit Union. Let's see where you stand. Roughly what's your household income, and when do you want to move?"` },
    { kind: 'sms', time: '7:14', av: 'NC', who: 'nuumx Credit Union', when: 'Today 7:14 AM', items: [
      { in: `Here's your estimate, Daniel: $960,000 over 30 years at about 6.25% fixed is roughly $5,910 a month, principal and interest. An estimate only, not a loan offer.` },
      { in: ['For pre-approval we need:', '· 2 years of W-2s', '· 30 days of pay stubs', '· 2 months of bank statements'] },
      { out: 'Great, thanks!', time: '7:15 AM' }] },
    { kind: 'mail', time: '7:15', subj: 'Your pre-approval: next steps', av: 'NC', from: 'nuumx Credit Union', meta: 'to me · 7:15 AM',
      body: 'Hi Daniel, please upload your documents through our secure portal, never by email or text. Maria Chen, your loan officer, will call you today.', att: ['LINK', 'Secure document upload'],
      inv: { mon: 'NOV', day: '10', title: 'Call with Maria Chen', meta: 'Tue, 12:30 PM · Phone · Loan officer' } },
    { kind: 'crm', time: '7:16', bar: 'Loan pipeline', av: 'DR', name: 'Daniel Reyes', sub: '(408) 555-0142', tag: 'Pre-qualified', tagNew: true,
      fields: [['Loan', '$960,000 · 30-yr fixed'], ['Property', 'About $1.2M, San Jose'], ['Documents', 'Pending · portal link sent'], ['Owner', 'Maria Chen']],
      tl: [['7:05 am', 'Website chat · first home'], ['7:08 am', 'Call · 7 min, recording saved'], ['7:14 am', 'Text · estimate and checklist'],
        ['7:15 am', 'Email · portal link, call booked'], ['7:16 am', 'Pre-qualified · assigned to Maria']] },
    { kind: 'lock', time: '9:00', date: 'Tuesday, November 10', title: 'Pre-qualified: Daniel Reyes',
      body: '$960,000 · first home, San Jose · call at 12:30 pm. Full history inside.' }
  ]
};

/** Nya's story (life cover, Gurugram): a new father asks about a term life policy on his lunch break.
 * Source: ../../content/how-it-works-nya.md (moved from Toronto to Gurugram on 2026-12-08). */
export const HOW_NYA: HowStory = {
  title: 'One life cover enquiry, five channels,',
  titleSoft: 'one booked advisor call.',
  lede: 'One new policy, start to finish: a question on a lunch break becomes a booked call with a licensed advisor within minutes. Nya carries every detail from one channel to the next, so your client never has to repeat himself.',
  steps: [
    {
      n: '01', key: 'Capture', channel: 'Website chat', icon: 'chat-outline', tint: '#475569', doing: 'Answering Arjun', noted: 'New dad, ₹1 Cr cover', minutes: 13 * 60 + 15,
      title: 'Answers in seconds, on his lunch break.',
      body: `Arjun asks what ₹1 crore of life cover costs. Nya answers from the insurers' own rates, says she's an AI, and offers to call him in two minutes.`,
      remembers: 'New baby, ₹1 Cr term life', viewer: 'What Arjun sees',
      note: `Answers from your own rates, says she's an AI, then offers a call.`, target: '.hw-mb--them'
    },
    {
      n: '02', key: 'Understand', channel: 'Phone call', icon: 'call-outline', tint: '#16A34A', doing: 'On the call with Arjun', noted: 'Cover for his family', minutes: 13 * 60 + 17,
      title: 'Calls back in two minutes, and asks the right questions.',
      body: 'Nya collects what a quote needs: age, smoking, general health, the term and who the cover is for, in any of 16+ languages. She gathers it for a quote; she never underwrites or recommends a policy.',
      remembers: '34, non-smoker, cover to 60', viewer: 'What Arjun sees',
      note: 'Collects what a quote needs. She never recommends a policy.', target: '.hw-cc'
    },
    {
      n: '03', key: 'Quote', channel: 'WhatsApp', icon: 'sms-outline', tint: '#1FAF5A', doing: 'Sending his quotes', noted: 'Three options sent', minutes: 13 * 60 + 24,
      title: 'Sends three clear options.',
      body: 'Three indicative quotes: 20 years, cover to age 60, and 30 years, clearly marked as estimates. The final premium comes from a licensed advisor.',
      remembers: 'Leaning to age 60, ₹1,050 a month', viewer: 'What Arjun sees',
      note: 'Three indicative quotes, clearly marked as estimates.', target: '.hw-doc'
    },
    {
      n: '04', key: 'Book', channel: 'Email', icon: 'mail-outline', tint: '#2563EB', doing: 'Booking his advisor call', noted: 'Friday, 6:00 pm', minutes: 13 * 60 + 25,
      title: 'Books a licensed advisor.',
      body: 'A plain-English comparison, and a call with Kavya, a licensed advisor, on Friday at 6 pm. Only a licensed advisor can recommend and sell the policy, so Nya books one.',
      remembers: 'Advisor call, Fri 6:00 pm', viewer: 'What Arjun sees',
      note: 'A plain-English comparison, and a call with a licensed advisor.', target: '.hw-inv'
    },
    {
      n: '05', key: 'Record', channel: 'CRM', icon: 'database-outline', tint: '#0E1013', doing: 'Updating your CRM', noted: 'Owner Kavya Iyer', minutes: 13 * 60 + 26,
      title: 'Logs it all in your CRM.',
      body: 'The quotes, the call recording, the advisor booking and his consent to store health details go into your CRM. Nya assigns the lead to Kavya. Nobody types a thing.',
      remembers: 'Warm lead, assigned to Kavya', viewer: 'What your CRM shows',
      note: 'Logged and assigned to Kavya at 1:26 pm, with his consent.', target: '.hw-crm-tl'
    },
    {
      n: '06', key: 'Hand over', channel: 'Advisor alert', icon: 'notifications-outline', tint: '#0F766E', doing: 'Briefing Kavya', noted: 'Friday, 6:00 pm call', minutes: 14 * 60,
      title: 'Your advisor starts with a prepared client.',
      body: `At 2:00 pm Kavya sees Arjun's file on her phone: his family, the option he is leaning to and Friday's call. She starts with advice, not a fact-find.`,
      remembers: 'Prepared, advisor notified', viewer: 'What Kavya sees at 2:00 pm',
      note: `The prepared client lands on Kavya's phone, the full story one tap away.`, target: '.hw-note'
    }
  ] satisfies HowStep[],
  afterwards: 'After the advisor call, Nya sends the proposal form Kavya asks for, reminds Arjun about the medical check-up, and follows up until the policy is issued.',
  stats: [
    { big: '2 min', label: 'First call back, at any hour' },
    { big: '3', label: 'Clear options, in plain English' },
    { big: '24/7', label: 'Including lunch-break enquiries' }
  ],
  closing: 'See this running with your own clients.',
  banners: [
    { step: 2, app: 'wa', icon: 'sms-outline', from: 'nuumx Insurance', text: 'Your 3 term life quotes' },
    { step: 3, app: 'mail', icon: 'mail-outline', from: 'nuumx Insurance', text: 'Your call with a licensed advisor' }
  ],
  screens: [
    { kind: 'chat', time: '1:15', url: 'nuumxinsurance.in', site: ['nuumx Insurance.', 'Term life advisors, Gurugram.'], agent: 'Nya', biz: 'nuumx Insurance · online',
      msgs: [{ me: true, text: 'We just had a baby. How much is ₹1 crore of life cover?' },
        { text: `Congratulations! For someone healthy in their thirties it's often ₹900-1,200 a month. Shall I call you in 2 minutes for a proper quote?` },
        { me: true, text: `Sure, I'm on lunch. 98110 45672` }] },
    { kind: 'call', time: '1:17', av: 'NI', who: 'nuumx Insurance', timer: 'Nya · 00:12',
      caption: `"Hi Arjun, it's Nya, nuumx Insurance's AI assistant. To get your quote right: how old are you, and do you smoke?"` },
    { kind: 'wa', time: '1:24', av: 'NI', who: 'nuumx Insurance', items: [
      { doc: ['Term life quotes.pdf', '₹1 Cr cover · 3 options · 180 KB'] },
      { in: '20 years: ₹890 a month. To age 60: ₹1,050. 30 years: ₹1,190. Estimates only; a licensed advisor confirms the final premium.' },
      { out: 'To 60 sounds right.', time: '1:24 pm' }] },
    { kind: 'mail', time: '1:25', subj: 'Your call with a licensed advisor', av: 'NI', from: 'nuumx Insurance', meta: 'to me · 1:25 pm',
      body: 'Hi Arjun, a plain-English comparison of your three options is attached. Kavya Iyer, a licensed advisor, will go through them with you on Friday.', att: ['PDF', 'Term life comparison.pdf'],
      inv: { mon: 'NOV', day: '13', title: 'Call with Kavya Iyer', meta: 'Fri, 6:00 pm · Phone · Licensed advisor' } },
    { kind: 'crm', time: '1:26', bar: 'Leads', av: 'AM', name: 'Arjun Malhotra', sub: '+91 98110 45672', tag: 'Warm',
      fields: [['Looking for', '₹1 Cr term life'], ['Leaning to', 'To age 60 · ₹1,050 a month'], ['Advisor call', 'Fri, 6:00 pm'], ['Consent', 'Health details, recorded']],
      tl: [['1:15 pm', 'Website chat · ₹1 Cr cover'], ['1:17 pm', 'Call · 5 min, recording saved'], ['1:24 pm', 'WhatsApp · 3 quotes'],
        ['1:25 pm', 'Email · advisor call booked'], ['1:26 pm', 'Warm lead · assigned to Kavya']] },
    { kind: 'lock', time: '2:00', date: 'Thursday, 12 November', title: 'New client Friday: Arjun Malhotra',
      body: '₹1 Cr term life · leaning to age 60 · call Fri 6:00 pm. Full history inside.' }
  ]
};

/** Every AI Employee's story. */
export const STORIES: Record<Employee, HowStory> = { nia: HOW, neo: HOW_NEO, noa: HOW_NOA, nav: HOW_NAV, nya: HOW_NYA };

/** "11:40" and "pm" for a minutes value; hours are not zero-padded. */
export function clockParts(minutes: number) {
  const h24 = Math.floor(minutes / 60) % 24, mm = minutes % 60, h12 = h24 % 12 || 12;
  return { time: `${h12}:${String(mm).padStart(2, '0')}`, ap: h24 >= 12 ? 'pm' : 'am' };
}
