// ══════════════════════════════════════
// SUBJECTS — guide.md TASK 5
// ══════════════════════════════════════
export const SUBJECTS = [
  'Maths',
  'Science',
  'English',
  'Social Studies',
  'Kannada',
  'Hindi',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
] as const;

export type Subject = (typeof SUBJECTS)[number];

// ══════════════════════════════════════
// SUBJECT COLOR MAP — guide.md §5
// ══════════════════════════════════════
export const SUBJECT_COLORS: Record<string, { bg: string; text: string }> = {
  Maths: { bg: '#EFF6FF', text: '#1D4ED8' },
  Science: { bg: '#ECFDF5', text: '#065F46' },
  English: { bg: '#F5F3FF', text: '#5B21B6' },
  'Social Studies': { bg: '#FFFBEB', text: '#92400E' },
  Kannada: { bg: '#FFF7ED', text: '#9A3412' },
  Hindi: { bg: '#FFF7ED', text: '#9A3412' },
  Physics: { bg: '#EFF6FF', text: '#1D4ED8' },
  Chemistry: { bg: '#ECFDF5', text: '#065F46' },
  Biology: { bg: '#ECFDF5', text: '#065F46' },
  'Computer Science': { bg: '#E8F5EF', text: '#2D6A4F' },
};

// ══════════════════════════════════════
// TIER CONFIG
// ══════════════════════════════════════
export const TIER_CONFIG = {
  sprout: {
    label: 'Sprout',
    emoji: '🌱',
    ageRange: '3–8',
    color: '#52B788',
  },
  scholar: {
    label: 'Scholar',
    emoji: '📚',
    ageRange: '9–14',
    color: '#2D6A4F',
  },
  achiever: {
    label: 'Achiever',
    emoji: '🏆',
    ageRange: '15–18',
    color: '#D97706',
  },
  builder: {
    label: 'Builder',
    emoji: '⚡',
    ageRange: '18–24',
    color: '#1C1C1A',
  },
} as const;

// ══════════════════════════════════════
// POLLING INTERVAL
// ══════════════════════════════════════
/** Poll chapter processing status every 3 seconds */
export const CHAPTER_POLL_INTERVAL_MS = 3000;

// ══════════════════════════════════════
// LUMI SUGGESTED PROMPTS BY TIER
// ══════════════════════════════════════
export const LUMI_SUGGESTIONS: Record<string, string[]> = {
  sprout: [
    'Tell me a story 🌟',
    'Sing the alphabet with me!',
    'What sound does a cat make?',
  ],
  scholar: [
    'Explain photosynthesis simply',
    'Help me with fractions',
    'What is the capital of India?',
  ],
  achiever: [
    'Summarise Chapter 5 for my board exam',
    'Solve this derivation for me',
    'Give me 3 important history dates',
  ],
  builder: [
    'Explain time complexity of quicksort',
    'Mock interview: System Design',
    'Review my DSA solution',
  ],
};

// ══════════════════════════════════════
// ANIMATION DURATIONS (ms)
// ══════════════════════════════════════
export const ANIMATION = {
  pageIn: 200,
  cardHover: 180,
  toastDismiss: 4000,
  tierFade: 150,
} as const;
