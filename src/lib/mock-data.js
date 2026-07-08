export const MOCK_INTERVIEWS = [
  {
    id: '1',
    type: 'Technical',
    score: 8.2,
    date: '2026-05-15',
    status: 'completed',
    duration: '42 min',
  },
  {
    id: '2',
    type: 'Behavioral',
    score: 7.5,
    date: '2026-05-12',
    status: 'completed',
    duration: '35 min',
  },
  {
    id: '3',
    type: 'System Design',
    score: null,
    date: '2026-05-18',
    status: 'scheduled',
    duration: '60 min',
  },
];

export const MOCK_ANALYTICS = {
  weeklyScores: [
    { week: 'W1', score: 6.2 },
    { week: 'W2', score: 6.8 },
    { week: 'W3', score: 7.1 },
    { week: 'W4', score: 7.5 },
    { week: 'W5', score: 8.0 },
    { week: 'W6', score: 8.2 },
  ],
  skills: [
    { skill: 'Communication', value: 82 },
    { skill: 'Technical', value: 76 },
    { skill: 'Confidence', value: 71 },
    { skill: 'Problem Solving', value: 85 },
  ],
};

export const MOCK_FEEDBACK = {
  overall: 8.2,
  technical: 7.8,
  communication: 8.5,
  confidence: 7.4,
  pace: 7.9,
  fillerWords: 6.8,
  eyeContact: 8.1,
  recommendation: 'STRONG_YES',
  strengths: [
    'Clear structured answers using STAR format',
    'Strong system design fundamentals',
    'Confident tone when explaining trade-offs',
  ],
  weaknesses: [
    'Occasional filler words under pressure',
    'Could provide more quantitative metrics',
    'Deep-dive on scalability could be stronger',
  ],
  roadmap: [
    { step: 1, title: 'System Design at Scale', desc: 'Practice distributed systems case studies' },
    { step: 2, title: 'Metrics-Driven Answers', desc: 'Quantify impact in every response' },
    { step: 3, title: 'Mock Interview Streak', desc: 'Complete 3 sessions this week' },
  ],
};

export const PRICING_PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    features: ['1 interview / month', 'Basic feedback', 'Resume parsing'],
    cta: 'Get Started',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$9.99',
    period: '/month',
    features: ['20 interviews / month', 'Full AI analytics', 'Priority voice AI', 'PDF reports'],
    cta: 'Start Pro Trial',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    features: ['Unlimited interviews', 'Team dashboard', 'SSO & API', 'Dedicated support'],
    cta: 'Contact Sales',
    highlighted: false,
  },
];
