export const DEFAULT_SITE_CONTENT = {
  branding: {
    companyName: 'ZunoTech Software Solutions',
    eventTitle: 'ZunoTech Innovation Challenge',
    domain: 'hackathon.zunotechsoftware.com',
    aboutOrganizer:
      'ZunoTech Software Solutions is dedicated to engineering scalable digital products and fostering emerging technical talent through real-world innovation.',
  },
  registration: {
    feeInr: 500,
    minTeamSize: 1,
    maxTeamSize: 5,
    isRegistrationOpen: true,
  },
  prizePool: {
    headline: 'UP TO ₹1,00,000',
    supportingText:
      'Compete, innovate, and earn recognition for your ideas and execution.',
    disclosure:
      'Prize pool of up to ₹1,00,000 is subject to official event prize terms, eligibility verification, minimum participation thresholds, and final organizer distribution rules.',
    distributions: [],
  },
  rounds: [
    {
      roundNumber: 1,
      code: 'ROUND 01',
      slug: 'idea-submission',
      name: 'Idea Submission',
      tagline: 'Think. Imagine. Pitch.',
      startDate: null,
      endDate: null,
      submissionDeadline: null,
      scheduleStatus: 'Schedule configurable via Admin Dashboard',
      isSubmissionOpen: false,
      requirements: [
        'Form a team of up to five members.',
        'Identify a real-world problem.',
        'Develop an innovative solution.',
        'Prepare a PowerPoint presentation explaining your idea.',
        'Submit your PPT through the platform.',
      ],
      evaluationCriteria: [
        'Problem identification',
        'Innovation and originality',
        'Feasibility',
        'Potential impact',
        'Technical approach',
      ],
      outcomeNote: 'Selected teams advance to Round 2.',
    },
    {
      roundNumber: 2,
      code: 'ROUND 02',
      slug: 'prototype-development',
      name: 'Prototype Development',
      tagline: 'Build Your Vision.',
      startDate: null,
      endDate: null,
      submissionDeadline: null,
      scheduleStatus: 'Schedule configurable via Admin Dashboard',
      isSubmissionOpen: false,
      requirements: [
        'Develop a working prototype based on your submitted idea.',
        'Demonstrate the core functionality.',
        'Submit your prototype, source code, or demo link as requested.',
        'Explain your technical implementation.',
      ],
      evaluationCriteria: [
        'Functional implementation',
        'Technical complexity',
        'Innovation',
        'User experience',
        'Problem-solving effectiveness',
      ],
      outcomeNote: 'Selected teams advance to the final round.',
    },
    {
      roundNumber: 3,
      code: 'ROUND 03',
      slug: 'final-evaluation',
      name: 'Final Development & Business Evaluation',
      tagline: 'Think Beyond the Prototype.',
      startDate: null,
      endDate: null,
      submissionDeadline: null,
      scheduleStatus: 'Schedule configurable via Admin Dashboard',
      isSubmissionOpen: false,
      requirements: [
        'Present your developed solution to the evaluation panel.',
        'Demonstrate live product capabilities and architecture.',
        'Explain how your solution can become a real-world product or business.',
      ],
      evaluationCriteria: [
        'Product completeness',
        'Scalability',
        'Business model',
        'Market opportunity',
        'Revenue generation strategy',
        'Technical architecture',
        'Real-world applicability',
        'Presentation and demonstration',
      ],
      outcomeNote: 'Top-performing teams are evaluated for official recognition and prizes.',
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'Who can participate?',
      answer:
        'Official participant eligibility criteria are published by ZunoTech Software Solutions and configurable from the Admin Dashboard. Please review the official Terms and Conditions before registering.',
    },
    {
      id: 'faq-2',
      question: 'Can I participate individually?',
      answer:
        'Yes. Participants may register individually (minimum team size is 1 member) or form a team of up to 5 members. Every registration requires one designated team leader.',
    },
    {
      id: 'faq-3',
      question: 'What is the maximum team size?',
      answer:
        'A team can have a minimum of 1 member and a maximum of 5 members, including the team leader.',
    },
    {
      id: 'faq-4',
      question: 'Is the registration fee per person or per team?',
      answer:
        'The registration fee is ₹500 per team (not per individual member), regardless of whether your team has 1 member or up to 5 members.',
    },
    {
      id: 'faq-5',
      question: 'What should I submit in Round 1?',
      answer:
        'In Round 1 (Idea Submission), teams prepare and upload a PowerPoint/PDF presentation explaining the real-world problem identified, their proposed innovative solution, feasibility, impact, and technical approach.',
    },
    {
      id: 'faq-6',
      question: 'How will Round 2 work?',
      answer:
        'Shortlisted teams from Round 1 advance to Round 2 (Prototype Development), where they build a working prototype demonstrating core functionality and submit their demo link, source repository, and supporting technical documentation.',
    },
    {
      id: 'faq-7',
      question: 'What happens in the final round?',
      answer:
        'In Round 3 (Final Development & Business Evaluation), finalists present their completed solution along with its technical architecture, scalability, market opportunity, business model, and revenue strategy.',
    },
    {
      id: 'faq-8',
      question: 'How will teams be shortlisted?',
      answer:
        'Submissions are evaluated by the official review panel using the published round-specific scoring criteria in the evaluation system. Shortlisting updates are visible in the Participant Dashboard.',
    },
    {
      id: 'faq-9',
      question: 'What are the prize details?',
      answer:
        'The challenge features a prize pool of up to ₹1,00,000, subject to official event prize terms, eligibility compliance, and the organizer’s configured prize distribution policy.',
    },
    {
      id: 'faq-10',
      question: 'Is the registration fee refundable?',
      answer:
        'Please refer to the official Refund and Cancellation Policy configured by ZunoTech Software Solutions for applicable terms before completing payment.',
    },
    {
      id: 'faq-11',
      question: 'Will participants receive certificates?',
      answer:
        'Certificate issuance details and eligibility criteria are determined and announced by the organizer through official event communications and dashboard updates.',
    },
    {
      id: 'faq-12',
      question: 'How will participants receive updates?',
      answer:
        'Confirmed teams receive updates via official announcements inside the Participant Dashboard and through their registered team leader email address.',
    },
  ],
  contact: {
    email: '',
    phone: '',
    location: '',
    supportHours: '',
    socials: {
      linkedin: '',
      twitter: '',
      instagram: '',
      github: '',
      website: '',
    },
  },
  policies: {
    privacy: {
      title: 'Privacy Policy',
      content:
        'ZunoTech Software Solutions collects team, participant, and project submission data solely for administering the ZunoTech Innovation Challenge. Payment transactions are processed securely through Razorpay; sensitive card or banking credentials are never stored on our servers. Official policy updates are managed by the event administrator.',
    },
    terms: {
      title: 'Terms and Conditions',
      content:
        'By registering for the ZunoTech Innovation Challenge, participants agree to submit original work, comply with team size limits (1 to 5 members), adhere to round submission rules, and abide by evaluation decisions made by ZunoTech Software Solutions.',
    },
    refund: {
      title: 'Refund and Cancellation Policy',
      content:
        'Please review the organizer-configured refund and cancellation terms prior to payment. All verified registration transactions are logged with a unique registration ID. For payment disputes or duplicate charge inquiries, contact the official support channel configured by the organizer.',
    },
    'prize-distribution': {
      title: 'Prize Distribution & Eligibility Policy',
      content:
        'The advertised prize pool of up to ₹1,00,000 is subject to official event terms, team eligibility verification, minimum submission quality standards, and the final prize breakdown published by ZunoTech Software Solutions via the Admin Dashboard.',
    },
  },
};

