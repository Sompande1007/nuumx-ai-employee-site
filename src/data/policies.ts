// Privacy Policy and Terms, copied word for word from https://www.nuumx.ai/policies (20 Dec 2026). That page prints the
// Terms sections out of order; here they follow their own numbers. Text may hold <a>, <strong> and <br>.
// Changed from the source: PIN code 122002 on both; Terms 12.1 names India and the courts at Gurugram.
// When a policy changes, change the text here and its "Last Updated" date.

export type Block = { p?: string; ul?: string[]; h?: string };
export interface Policy { title: string; dates: string[]; sections: { id: string; title: string; blocks: Block[] }[] }

export const PRIVACY: Policy = {
  "title": "Privacy Policy",
  "dates": [
    "Effective Date: 23/05/2025",
    "Last Updated: 23/05/2025"
  ],
  "sections": [
    {
      "id": "introduction",
      "title": "Introduction",
      "blocks": [
        {
          "p": "Nuum X (\"we,\" \"our,\" or \"us\") is committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services."
        }
      ]
    },
    {
      "id": "information-we-collect",
      "title": "Information We Collect",
      "blocks": [
        {
          "h": "Information You Provide Directly"
        },
        {
          "ul": [
            "<strong>Account Information:</strong> Name, email address, username, and password when you create an account",
            "<strong>Profile Information:</strong> Additional details you choose to provide in your user profile",
            "<strong>Communication Data:</strong> Messages, feedback, and correspondence you send to us",
            "<strong>Payment Information:</strong> Billing details and payment card information (processed securely through third-party payment processors)"
          ]
        },
        {
          "h": "Information Collected Automatically"
        },
        {
          "ul": [
            "<strong>Usage Data:</strong> How you interact with our website and services, including pages visited, features used, and time spent",
            "<strong>Device Information:</strong> IP address, browser type, operating system, device identifiers, and technical specifications",
            "<strong>Cookies and Tracking Technologies:</strong> Information collected through cookies, web beacons, and similar technologies",
            "<strong>Log Data:</strong> Server logs, error reports, and system activity records"
          ]
        },
        {
          "h": "Information from Third Parties"
        },
        {
          "ul": [
            "<strong>Social Media:</strong> Information from social media platforms if you choose to connect your accounts",
            "<strong>Service Providers:</strong> Data from third-party services we use to provide our platform",
            "<strong>Public Sources:</strong> Publicly available information that may be relevant to our services"
          ]
        }
      ]
    },
    {
      "id": "how-we-use-your-information",
      "title": "How We Use Your Information",
      "blocks": [
        {
          "ul": [
            "<strong>Service Provision:</strong> To provide, maintain, and improve our AI services and platform",
            "<strong>Account Management:</strong> To create and manage your account, authenticate users, and provide customer support",
            "<strong>Personalization:</strong> To customize your experience and provide relevant content and recommendations",
            "<strong>Communication:</strong> To send you updates, notifications, and respond to your inquiries",
            "<strong>Analytics:</strong> To analyze usage patterns, improve our services, and develop new features",
            "<strong>Security:</strong> To protect against fraud, unauthorized access, and other security threats",
            "<strong>Legal Compliance:</strong> To comply with applicable laws, regulations, and legal processes"
          ]
        }
      ]
    },
    {
      "id": "information-sharing-and-disclosure",
      "title": "Information Sharing and Disclosure",
      "blocks": [
        {
          "h": "With Your Consent"
        },
        {
          "p": "We will share personal information with third parties when you explicitly consent to such sharing."
        },
        {
          "h": "Service Providers"
        },
        {
          "p": "We work with trusted third-party service providers who assist us in operating our platform, including:"
        },
        {
          "ul": [
            "Cloud hosting and infrastructure providers",
            "Payment processing services",
            "Analytics and monitoring tools",
            "Customer support platforms"
          ]
        },
        {
          "h": "Legal Requirements"
        },
        {
          "p": "We may disclose information when required by law, court order, or government request, or to:"
        },
        {
          "ul": [
            "Protect our rights, property, or safety",
            "Investigate potential violations of our terms of service",
            "Respond to claims of illegal activity or infringement"
          ]
        },
        {
          "h": "Business Transfers"
        },
        {
          "p": "In the event of a merger, acquisition, or sale of assets, your information may be transferred as part of the transaction."
        }
      ]
    },
    {
      "id": "data-security",
      "title": "Data Security",
      "blocks": [
        {
          "p": "We implement appropriate technical and organizational measures to protect your personal information, including:"
        },
        {
          "ul": [
            "<strong>Encryption:</strong> Data encryption in transit and at rest",
            "<strong>Access Controls:</strong> Limited access to personal information on a need-to-know basis",
            "<strong>Security Monitoring:</strong> Regular security assessments and monitoring for threats",
            "<strong>Employee Training:</strong> Staff training on data protection and security practices"
          ]
        },
        {
          "p": "Despite our efforts, no method of transmission over the internet or electronic storage is 100% secure"
        }
      ]
    },
    {
      "id": "your-rights-and-choices",
      "title": "Your Rights and Choices",
      "blocks": [
        {
          "ul": [
            "<strong>Access and Portability:</strong> Request access to your data or receive a copy in a portable format",
            "<strong>Correction and Updates:</strong> Correct inaccuracies or update your preferences",
            "<strong>Deletion:</strong> Request deletion of your personal information or delete your account",
            "<strong>Opt-Out Rights:</strong> Unsubscribe from marketing, opt out of processing, or disable cookies"
          ]
        },
        {
          "p": "To exercise these rights, please contact us using the details in the \"Contact Us\" section."
        }
      ]
    },
    {
      "id": "cookies-and-tracking-technologies",
      "title": "Cookies and Tracking Technologies",
      "blocks": [
        {
          "p": "We use cookies to remember preferences, analyze usage, provide personalized content, and enhance security."
        },
        {
          "p": "You can control cookies through your browser, but some features may not work correctly if disabled"
        }
      ]
    },
    {
      "id": "third-party-links-and-services",
      "title": "Third-Party Links and Services",
      "blocks": [
        {
          "p": "Our site may include links or integrations with third-party services. Please review their privacy policies separately."
        }
      ]
    },
    {
      "id": "international-data-transfers",
      "title": "International Data Transfers",
      "blocks": [
        {
          "p": "Your data may be transferred internationally. We implement safeguards to ensure compliance with applicable laws."
        }
      ]
    },
    {
      "id": "childrens-privacy",
      "title": "Children's Privacy",
      "blocks": [
        {
          "p": "We do not knowingly collect personal information from children under 13 (or minimum age per local law)."
        }
      ]
    },
    {
      "id": "data-retention",
      "title": "Data Retention",
      "blocks": [
        {
          "p": "We retain data only as long as needed for service provision, legal compliance, and legitimate business needs."
        }
      ]
    },
    {
      "id": "changes-to-this-privacy-policy",
      "title": "Changes to This Privacy Policy",
      "blocks": [
        {
          "p": "We may update this policy. We will notify you via website updates, email, or in-app messages where applicable."
        }
      ]
    },
    {
      "id": "contact-us",
      "title": "Contact Us",
      "blocks": [
        {
          "p": "If you have questions or requests, contact us:<br>Email: <a href=\"mailto:privacy@nuumx.ai\">privacy@nuumx.ai</a><br>Address: Nuum X Ventures Pvt. Ltd. DLF Forum, Cybercity, Phase 3, Sector 24, Gurugram, Haryana, India – 122002<br>Phone: <a href=\"tel:+918808102108\">+91 8808-102-108</a><br>EU Data Protection Officer: <a href=\"mailto:dpo@nuumx.ai\">dpo@nuumx.ai</a>"
        }
      ]
    }
  ]
};

export const TERMS: Policy = {
  "title": "Terms of Use",
  "dates": [
    "Effective Date: 23/05/2025",
    "Last Updated: 20/12/2026"
  ],
  "sections": [
    {
      "id": "acceptance-of-terms",
      "title": "1. Acceptance of Terms",
      "blocks": [
        {
          "p": "By accessing or using the Nuum X website and services (the \"Service\"), you agree to be bound by these Terms of Use (\"Terms\"). If you do not agree to these Terms, please do not use our Service."
        }
      ]
    },
    {
      "id": "description-of-service",
      "title": "2. Description of Service",
      "blocks": [
        {
          "p": "Nuum X provides artificial intelligence and machine learning services, tools, and related technologies (collectively, the \"Service\"). We reserve the right to modify, suspend, or discontinue the Service at any time without notice"
        }
      ]
    },
    {
      "id": "user-accounts-and-registration",
      "title": "3. User Accounts and Registration",
      "blocks": [
        {
          "h": "3.1 Account Creation"
        },
        {
          "ul": [
            "You must provide accurate and complete information when creating an account",
            "You are responsible for maintaining the confidentiality of your account credentials",
            "You must notify us immediately of any unauthorized use of your account"
          ]
        },
        {
          "h": "3.2 Account Responsibility"
        },
        {
          "ul": [
            "You are solely responsible for all activities under your account",
            "You must be at least 18 years old to create an account",
            "One person may not maintain multiple accounts"
          ]
        }
      ]
    },
    {
      "id": "acceptable-use-policy",
      "title": "4. Acceptable Use Policy",
      "blocks": [
        {
          "h": "4.1 Permitted Uses"
        },
        {
          "p": "You may use our Service for lawful business and personal purposes in accordance with these Terms."
        },
        {
          "h": "4.2 Prohibited Uses"
        },
        {
          "ul": [
            "Violate any applicable laws or regulations",
            "Infringe upon intellectual property rights of others",
            "Transmit harmful, threatening, or offensive content",
            "Attempt to gain unauthorized access to our systems",
            "Use automated tools to access the Service without permission",
            "Generate content that is discriminatory, hateful, or promotes violence",
            "Create deepfakes or other deceptive AI-generated content without proper disclosure",
            "Reverse engineer or attempt to extract underlying AI models",
            "Use the Service for spam or unsolicited communications"
          ]
        }
      ]
    },
    {
      "id": "intellectual-property-rights",
      "title": "5. Intellectual Property Rights",
      "blocks": [
        {
          "h": "5.1 Our Rights"
        },
        {
          "ul": [
            "Nuum X retains all rights, title, and interest in the Service",
            "Our trademarks, logos, and brand elements are protected intellectual property",
            "The underlying AI models and algorithms remain our proprietary technology"
          ]
        },
        {
          "h": "5.2 User Content"
        },
        {
          "ul": [
            "You retain ownership of content you input into our Service",
            "By using our Service, you grant us a limited license to process your content to provide the Service",
            "You represent that you have the right to use and share any content you provide"
          ]
        },
        {
          "h": "5.3 AI-Generated Content"
        },
        {
          "ul": [
            "Content generated by our AI tools may be used by you in accordance with these Terms",
            "We make no claims of ownership over AI-generated outputs",
            "You are responsible for ensuring appropriate use and disclosure of AI-generated content"
          ]
        }
      ]
    },
    {
      "id": "privacy-and-data-protection",
      "title": "6. Privacy and Data Protection",
      "blocks": [
        {
          "p": "Your privacy is important to us. Our collection and use of personal information is governed by our Privacy Policy, which is incorporated by reference into these Terms."
        }
      ]
    },
    {
      "id": "payment-terms",
      "title": "7. Payment Terms",
      "blocks": [
        {
          "h": "7.1 Fees"
        },
        {
          "ul": [
            "Certain features of our Service may require payment",
            "All fees are non-refundable unless otherwise specified",
            "We reserve the right to change our pricing with 30 days' notice"
          ]
        },
        {
          "h": "7.2 Billing"
        },
        {
          "ul": [
            "You authorize us to charge your designated payment method",
            "You are responsible for all taxes associated with your use of the Service"
          ]
        }
      ]
    },
    {
      "id": "service-availability-and-performance",
      "title": "8. Service Availability and Performance",
      "blocks": [
        {
          "h": "8.1 Availability"
        },
        {
          "p": "We strive to maintain high service availability but do not guarantee uninterrupted access. Scheduled maintenance may temporarily affect Service availability."
        },
        {
          "h": "8.2 Performance"
        },
        {
          "p": "<strong>AI-generated results are provided \"as is\" and may not always be accurate or suitable for your purposes. You should review and verify all AI-generated content before use.</strong>"
        }
      ]
    },
    {
      "id": "limitation-of-liability",
      "title": "9. Limitation of Liability",
      "blocks": [
        {
          "ul": [
            "OUR LIABILITY IS LIMITED TO THE AMOUNT YOU PAID FOR THE SERVICE IN THE 12 MONTHS PRECEDING THE CLAIM",
            "WE ARE NOT LIABLE FOR INDIRECT, INCIDENTAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES",
            "WE DISCLAIM ALL WARRANTIES EXCEPT AS REQUIRED BY LAW"
          ]
        }
      ]
    },
    {
      "id": "indemnification",
      "title": "10. Indemnification",
      "blocks": [
        {
          "p": "You agree to indemnify and hold Nuum X harmless from any claims, damages, or expenses arising from:"
        },
        {
          "ul": [
            "Your use of the Service",
            "Your violation of these Terms",
            "Your violation of any third-party rights"
          ]
        }
      ]
    },
    {
      "id": "termination",
      "title": "11. Termination",
      "blocks": [
        {
          "h": "11.1 Termination by You"
        },
        {
          "p": "You may terminate your account at any time by contacting us or using account deletion features."
        },
        {
          "h": "11.2 Termination by Us"
        },
        {
          "ul": [
            "Violation of these Terms",
            "Illegal or harmful activity",
            "Non-payment of fees",
            "At our sole discretion with or without cause"
          ]
        },
        {
          "h": "11.3 Effect of Termination"
        },
        {
          "p": "Upon termination, your right to use the Service ceases, and we may delete your account and data."
        }
      ]
    },
    {
      "id": "dispute-resolution",
      "title": "12. Dispute Resolution",
      "blocks": [
        {
          "h": "12.1 Governing Law"
        },
        {
          "p": "These Terms are governed by the laws of India, without regard to conflict of law principles. Subject to Section 12.2, the courts at Gurugram, Haryana, India will have jurisdiction."
        },
        {
          "h": "12.2 Arbitration"
        },
        {
          "p": "Any disputes will be resolved through binding arbitration rather than court proceedings, except for claims that may be brought in small claims court."
        }
      ]
    },
    {
      "id": "general-provisions",
      "title": "13. General Provisions",
      "blocks": [
        {
          "h": "13.1 Modifications"
        },
        {
          "p": "We may update these Terms at any time. Continued use of the Service constitutes acceptance of updated Terms."
        },
        {
          "h": "13.2 Severability"
        },
        {
          "p": "If any provision of these Terms is found unenforceable, the remaining provisions will remain in full effect."
        },
        {
          "h": "13.3 Entire Agreement"
        },
        {
          "p": "These Terms, together with our Privacy Policy, constitute the entire agreement between you and Nuum X."
        },
        {
          "h": "13.4 Contact Information"
        },
        {
          "p": "For questions about these Terms, please contact us at:<br>Email: <a href=\"mailto:legal@nuumx.ai\">legal@nuumx.ai</a><br>Address: Nuum X Ventures Pvt. Ltd. DLF Forum, Cybercity, Phase 3, Sector 24, Gurugram, Haryana, India – 122002"
        }
      ]
    }
  ]
};
