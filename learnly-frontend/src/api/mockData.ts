import type { Chapter, Bounty, Quiz } from '../types';
import type { StudentProgressSummary, SubjectStats, RecentActivity, VideoReport } from './progress.api';

export const MOCK_CHAPTERS: Chapter[] = [
  {
    id: 'mock-ch-1',
    title: 'The Mystery of Quantum Mechanics',
    summary: 'A deep dive into the subatomic world, exploring wave-particle duality and the observer effect. Perfect for advanced science students.',
    subject: 'Science',
    estimated_minutes: 45,
    audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // High-quality demo audio
    content: 'Full content of the quantum mechanics chapter...',
    topics: [
      { id: 't1', title: 'Wave-Particle Duality', completed: true },
      { id: 't2', title: 'Heisenberg Uncertainty', completed: false },
      { id: 't3', title: 'Schrödinger\'s Cat', completed: false }
    ],
    created_at: new Date().toISOString()
  },
  {
    id: 'mock-ch-2',
    title: 'Modern Indian History: 1947 and Beyond',
    summary: 'Understanding the socio-political evolution of India post-independence, from the first Five-Year Plan to the digital revolution.',
    subject: 'History',
    estimated_minutes: 30,
    audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    content: 'Full content of the Indian history chapter...',
    topics: [
      { id: 't4', title: 'The Partition Era', completed: true },
      { id: 't5', title: 'Economic Liberalization', completed: true },
      { id: 't6', title: 'The IT Boom', completed: false }
    ],
    created_at: new Date().toISOString()
  },
  {
    id: 'mock-ch-3',
    title: 'Mastering Trigonometry',
    summary: 'From basic ratios to complex identities. This chapter simplifies high-school trigonometry with practical examples.',
    subject: 'Math',
    estimated_minutes: 60,
    audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    content: 'Full content of the trigonometry chapter...',
    topics: [
      { id: 't7', title: 'Sine, Cosine, Tangent', completed: true },
      { id: 't8', title: 'Pythagorean Identities', completed: false },
      { id: 't9', title: '3D Trigonometry', completed: false }
    ],
    created_at: new Date().toISOString()
  }
];

export const MOCK_BOUNTIES: Bounty[] = [
  {
    id: 'b1',
    student_id: 'any',
    title: 'Science Prodigy',
    reward_text: '30 Minutes of Gaming Time',
    status: 'active',
    requirement_type: 'quiz_score',
    requirement_value: 90,
    subject: 'Science',
    created_at: new Date().toISOString()
  },
  {
    id: 'b2',
    student_id: 'any',
    title: 'History Buff',
    reward_text: 'Weekend Movie Night',
    status: 'active',
    requirement_type: 'quizzes_count',
    requirement_value: 5,
    subject: 'History',
    created_at: new Date().toISOString()
  },
  {
    id: 'b3',
    student_id: 'any',
    title: 'Consistency King',
    reward_text: 'New Scientific Calculator',
    status: 'completed',
    requirement_type: 'total_xp',
    requirement_value: 5000,
    created_at: new Date().toISOString(),
    completed_at: new Date().toISOString()
  }
];

export const MOCK_PROGRESS_SUMMARY: StudentProgressSummary = {
  streak_days: 14,
  total_xp: 3450,
  level: 12,
  tier: 'High Achiever',
  total_quizzes: 28,
  average_score: 88.5
};

export const MOCK_SUBJECT_STATS: SubjectStats[] = [
  { subject: 'Science', average_score: 92, quizzes_completed: 12 },
  { subject: 'Math', average_score: 78, quizzes_completed: 8 },
  { subject: 'History', average_score: 95, quizzes_completed: 6 },
  { subject: 'English', average_score: 89, quizzes_completed: 2 }
];

export const MOCK_ACTIVITY: RecentActivity[] = [
  { type: 'quiz', title: 'Quantum Basics', subject: 'Science', score: 95, date: new Date().toISOString() },
  { type: 'chapter', title: 'Indian Constitution', subject: 'History', score: 0, date: new Date(Date.now() - 86400000).toISOString() },
  { type: 'quiz', title: 'Algebraic Identities', subject: 'Math', score: 82, date: new Date(Date.now() - 172800000).toISOString() }
];

export const MOCK_QUIZZES: Quiz[] = [
  {
    id: 'q1',
    title: 'Quantum Mechanics Intro',
    subject: 'Science',
    questions: [
      { question: 'What is a photon?', options: ['Particle', 'Wave', 'Both', 'Neither'], correct_index: 2, explanation: 'Photons exhibit wave-particle duality.' }
    ],
    time_limit_minutes: 10,
    target_tier: 'scholar',
    status: 'published'
  }
];

export const MOCK_VIDEO_REPORTS: VideoReport[] = [
  { id: '1', title: 'Introduction to Photosynthesis', subject: 'Science', duration: '15:20', watched: '15:20', completion: 100, date: '2024-05-01' },
  { id: '2', title: 'Quadratic Equations Deep Dive', subject: 'Math', duration: '22:10', watched: '18:45', completion: 85, date: '2024-05-03' },
  { id: '3', title: 'The French Revolution: Part 1', subject: 'History', duration: '18:00', watched: '18:00', completion: 100, date: '2024-05-04' },
  { id: '4', title: 'Chemical Bonding Basics', subject: 'Science', duration: '12:30', watched: '5:00', completion: 40, date: '2024-05-05' },
  { id: '5', title: 'Newtonian Physics', subject: 'Science', duration: '25:00', watched: '25:00', completion: 100, date: '2024-05-06' },
];
