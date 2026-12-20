// Footer (source: the reference site's footer). Links go to the main nuumx.ai site.

export const FOOTER = {
  tagline: 'A new-age AI partner for next-gen enterprises. AI Employees that work 24×7.',
  columns: [
    { title: 'AI Employee', links: [
      { label: 'AI Employee', href: '#nia' },
      { label: 'How it works', href: '#how' },
      { label: 'What it replaces', href: '#replaces' },
      { label: 'Benefits', href: '#helps' },
      { label: 'Industries', href: '#industries' },
      { label: 'ROI', href: '#roi' },
      { label: 'FAQ', href: '#faq' }
    ] },
    { title: 'Products', links: [
      { label: 'X-Agents', href: 'https://www.nuumx.ai/products#x-agents' },
      { label: 'X-Flow', href: 'https://www.nuumx.ai/products#x-flow' },
      { label: 'CR-X', href: 'https://www.nuumx.ai/products#crx' },
      { label: 'HR-X', href: 'https://www.nuumx.ai/products#hrx' }
    ] },
    { title: 'nuumx.ai', links: [
      { label: 'Services', href: 'https://www.nuumx.ai/services' },
      { label: 'Solutions', href: 'https://www.nuumx.ai/solutions' },
      { label: 'About us', href: 'https://www.nuumx.ai/about-us' },
      { label: 'Contact us', href: 'https://www.nuumx.ai/contact-us' }
    ] }
  ],
  social: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/nuumxindia/' },
    { label: 'Instagram', href: 'https://www.instagram.com/nuumx.ai_official/' },
    { label: 'X', href: 'https://x.com/nuumxai' },
    { label: 'YouTube', href: 'https://www.youtube.com/@nuumxai' },
    { label: 'Facebook', href: 'https://www.facebook.com/people/Nuumx/61590339181947/' }
  ],
  legal: '© 2026 Nuum X Ventures Pvt. Ltd. All rights reserved.',
  note: 'Prices in ₹, GST extra at 18%.',
  policies: [ // this site's own pages (src/data/policies.ts)
    { label: 'Privacy Policy', href: '/privacy-policy/' },
    { label: 'Terms of Service', href: '/terms-of-service/' }
  ]
};
