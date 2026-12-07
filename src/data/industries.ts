// Approved copy for "Industries" (source: ../../content/industries.md, v3: leads with real estate). Change the words here, not in the component.
// Generic on purpose (no Nia or Neo: the names belong to specific use cases).
// The sentence plays like one looping film: the AI Employee deletes and retypes the two phrases, beat by beat, then ends on
// "every enquiry into a customer" and starts again.

export const INDUSTRIES = {
  eyebrow: 'Built for your industry',
  lead: 'Turn every',
  joiner: 'into',
  beats: [
    { enquiry: 'property enquiry', outcome: 'a scheduled site visit' },
    { enquiry: 'admission enquiry', outcome: 'a counselling appointment' },
    { enquiry: 'patient enquiry', outcome: 'a confirmed appointment' },
    { enquiry: 'loan enquiry', outcome: 'a submitted application' },
    { enquiry: 'policy renewal', outcome: 'a renewal on time' },
    { enquiry: 'course enquiry', outcome: 'an enrolment conversation' },
    { enquiry: 'interior design enquiry', outcome: 'a scheduled design consultation' },
    { enquiry: 'enquiry', outcome: 'a customer' }
  ],
  // what screen readers hear once, instead of the moving phrases
  summary: 'Turn every enquiry into a customer: property enquiries into scheduled site visits, admission enquiries into counselling appointments, patient enquiries into confirmed appointments, loan enquiries into submitted applications, policy renewals into renewals on time, course enquiries into enrolment conversations, and interior design enquiries into scheduled design consultations.',
  supporting: 'Whatever you sell, your AI Employee learns your products, prices and scripts during onboarding, then works every lead the same way: chat, call, WhatsApp, email and CRM.',
  small: 'Don’t see your industry? Your AI Employee is trained on yours during onboarding.'
} as const;
