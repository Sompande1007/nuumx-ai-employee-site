// Approved copy for "What it replaces" (source: ../../content/what-it-replaces.md). Change the words here, not in the component.
// A calm spec comparison: each row has one figure and a short caption for Today and for With Nel.

export const REPLACES = {
  title: 'Same leads.',
  titleSoft: 'Very different results.',
  lede: 'Your team spends its day dialling, chasing and typing. Here is the same work, compared.',
  // the sign-off line, in each AI Employee's words (their How it works story)
  says: {
    nia: "Five tools each kept part of Priya's story. I keep all of it, from her first chat to the booked visit.",
    neo: "Five tools each kept part of Mark's story. I keep all of it, from his first message to the booked appointment.",
    noa: "Five tools each kept part of Sophie's story. I keep all of it, from her first question to the open morning.",
    nav: "Five tools each kept part of Daniel's story. I keep all of it, from his first question to a qualified loan file.",
    nya: "Five tools each kept part of Marcus's story. I keep all of it, from his first question to the advisor call."
  },
  today: 'Today',
  riya: 'With Nel',
  rows: [
    { label: 'Hours', today: ['9 h', 'One shift, 10 to 7'], riya: ['24 h', 'Every day of the year'] },
    { label: 'Calls at once', today: ['1', 'One at a time'], riya: ['30', 'Together'] },
    { label: 'Follow-ups', today: ['Some', 'When someone remembers'], riya: ['Every one', 'On schedule'] },
    { label: 'CRM', today: ['Day’s end', 'Typed late, if at all'], riya: ['Instant', 'After every conversation'] },
    { label: 'Tools', today: ['5', 'Vendors, logins, bills'], riya: ['1', 'Partner, dashboard, invoice'] },
    { label: 'Hiring', today: ['Again', 'Hire and retrain'], riya: ['Once', 'Trained once, keeps improving'] }
  ]
} as const;
