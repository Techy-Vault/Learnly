// ══════════════════════════════════════
// CORE ENUMS / UNION TYPES
// ══════════════════════════════════════
export type Role = 'student' | 'teacher' | 'parent';

export type Tier = 'sprout' | 'scholar' | 'achiever' | 'builder';

export type ProcessingStatus = 'pending' | 'uploading' | 'processing' | 'ready' | 'failed';

export type QuizStatus = 'draft' | 'published';

export type EventType =
  | 'quiz_completed'
  | 'chapter_uploaded'
  | 'chapter_listened'
  | 'lumi_session'
  | 'streak_updated'
  | 'login';

export type MessageRole = 'lumi' | 'student';

// ══════════════════════════════════════
// USER PROFILE INTERFACES
// ══════════════════════════════════════
export interface Profile {
  id: string;
  email: string;
  name: string;
  role: Role;
  language: string;
  onboarding_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface Student {
  id: string;
  age: number | null;
  tier: Tier | null;
  parent_id: string | null;
  streak_days: number;
  last_active: string;
  total_xp: number;
  preferred_language?: string;
}

export interface Teacher {
  id: string;
  subjects: string[];
  school_name: string | null;
  verified: boolean;
}

export interface Parent {
  id: string;
  child_ids: string[];
}

// ══════════════════════════════════════
// CHAPTER / AUDIOBOOK INTERFACES
// ══════════════════════════════════════
export interface Chapter {
  id: string;
  user_id: string;
  title: string;
  subject: string;
  summary: string | null;
  content_text: string | null;
  audio_url: string | null;
  status: ProcessingStatus;
  created_at: string;
  updated_at?: string;
  // UI helpers
  estimated_minutes?: number;
  topics?: { id: string; title: string; order_index: number }[];
}

export interface ChapterStatusResponse {
  status: ProcessingStatus;
  audiobook_url?: string;
  duration_seconds?: number;
}

// ══════════════════════════════════════
// OFFLINE AI INTERFACES
// ══════════════════════════════════════
export type ModelStatus = 'idle' | 'loading' | 'downloading' | 'ready' | 'error';

export interface LocalInferenceState {
  status: ModelStatus;
  progress: number; // 0 to 100
  error: string | null;
}

// ══════════════════════════════════════
// LUMI / CHAT INTERFACES
// ══════════════════════════════════════
export interface LumiMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  is_offline: boolean;
}

export interface LumiSessionMeta {
  id: string;
  student_id: string;
  chapter_id: string | null;
  is_offline: boolean;
  created_at: string;
  updated_at: string;
}

export interface LumiChatResponse {
  session_id: string;
  response: string;
  is_offline: boolean;
}

// ══════════════════════════════════════
// QUIZ INTERFACES
// ══════════════════════════════════════
export interface QuizQuestion {
  question: string;
  options: string[];
  correct_index: number;
  explanation?: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string | null;
  subject: string;
  chapter_id: string | null;
  creator_id: string;
  questions: QuizQuestion[];
  time_limit_minutes: number;
  due_date: string | null;
  status: QuizStatus;
  target_tier: Tier;
  created_at: string;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  student_id: string;
  answers: number[];
  score: number;
  correct_count: number;
  time_taken_seconds: number;
  completed_at: string;
  insight?: string;
}

export interface QuizResult {
  score: number;
  correct_count: number;
  total: number;
  per_question: {
    question: string;
    student_answer: number;
    correct_answer: number;
    is_correct: boolean;
  }[];
}

// ══════════════════════════════════════
// PROGRESS INTERFACES
// ══════════════════════════════════════
export interface SubjectProgress {
  subject: string;
  chapters_count: number;
  quiz_avg: number;
  last_activity: string;
}

export interface ProgressSummary {
  streak_days: number;
  chapters_this_week: number;
  quiz_average: number;
  subject_progress: SubjectProgress[];
}

export interface ProgressEvent {
  id: string;
  student_id: string;
  event_type: EventType;
  subject: string | null;
  score: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

// ══════════════════════════════════════
// YOUTUBE INTERFACE (Sprout tier)
// ══════════════════════════════════════
export interface YoutubeVideo {
  id: string;
  title: string;
  thumbnail: string;
  channel: string;
}

// ══════════════════════════════════════
// API RESPONSE WRAPPER
// ══════════════════════════════════════
export interface ApiError {
  detail: string;
  status_code: number;
}

// ══════════════════════════════════════
// AUTH STORE SHAPE (for reference)
// ══════════════════════════════════════
export interface SignUpPayload {
  email: string;
  password: string;
  name: string;
  role: Role;
}

export interface SignInPayload {
  email: string;
  password: string;
}

// ══════════════════════════════════════
// INTERVIEW & DSA INTERFACES (Builder Tier)
// ══════════════════════════════════════
export interface InterviewSession {
  id: string;
  student_id: string;
  type: 'technical' | 'hr' | 'behavioral';
  status: 'ongoing' | 'completed' | 'failed';
  score: {
    overall: number;
    communication: number;
    technical: number;
    confidence: number;
  } | null;
  feedback: string | null;
  transcript: { role: 'interviewer' | 'candidate'; text: string; timestamp: string }[];
  weak_areas: string[];
  created_at: string;
  ended_at: string | null;
}

export interface DSATopicProgress {
  topic: string; // e.g. 'Arrays', 'Graphs'
  completed_count: number;
  total_count: number;
  last_practiced: string;
}

export interface DSASprint {
  id: string;
  student_id: string;
  topic: string;
  duration_minutes: number;
  problems_solved: number;
  xp_gained: number;
  created_at: string;
}

