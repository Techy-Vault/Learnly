import api from './axios';
import { MOCK_PROGRESS_SUMMARY, MOCK_SUBJECT_STATS, MOCK_ACTIVITY, MOCK_VIDEO_REPORTS } from './mockData';

// ── Response shapes (matching backend output) ──────────────────────────────

export interface StudentProgressSummary {
  streak_days: number;
  total_xp: number;
  level: number;
  tier: string;
  total_quizzes: number;
  average_score: number;
}

export interface SubjectStats {
  subject: string;
  average_score: number;
  quizzes_completed: number;
}

export interface RecentActivity {
  type: string;
  title: string;
  subject: string;
  score: number;
  date: string;
}

export interface VideoReport {
  id: string;
  title: string;
  subject: string;
  duration: string;
  watched: string;
  completion: number;
  date: string;
}

// ── API calls ─────────────────────────────────────────────────────────────

export const progressApi = {
  /** Student's high-level stats (streak, XP, level, avg score). */
  getSummary: async (studentId?: string): Promise<StudentProgressSummary> => {
    try {
      const res = await api.get<StudentProgressSummary>('/progress/summary/', {
        params: studentId ? { student_id: studentId } : {}
      });
      return res.data || MOCK_PROGRESS_SUMMARY;
    } catch {
      return MOCK_PROGRESS_SUMMARY;
    }
  },

  /** Per-subject quiz averages for the authenticated student. */
  getSubjects: async (studentId?: string): Promise<SubjectStats[]> => {
    try {
      const res = await api.get<SubjectStats[]>('/progress/subjects/', {
        params: studentId ? { student_id: studentId } : {}
      });
      return res.data.length > 0 ? res.data : MOCK_SUBJECT_STATS;
    } catch {
      return MOCK_SUBJECT_STATS;
    }
  },

  /** Chronological list of recent learning events (quizzes, chapters). */
  getActivity: async (studentId?: string): Promise<RecentActivity[]> => {
    try {
      const res = await api.get<RecentActivity[]>('/progress/activity/', {
        params: studentId ? { student_id: studentId } : {}
      });
      return res.data.length > 0 ? res.data : MOCK_ACTIVITY;
    } catch {
      return MOCK_ACTIVITY;
    }
  },

  /** Video watching metrics for the parent. */
  getVideoReports: async (studentId: string): Promise<VideoReport[]> => {
    try {
      const res = await api.get<VideoReport[]>('/progress/videos/', {
        params: { student_id: studentId }
      });
      return res.data.length > 0 ? res.data : MOCK_VIDEO_REPORTS;
    } catch {
      return MOCK_VIDEO_REPORTS;
    }
  },

  /** Gemini-generated 2-sentence weekly report for a parent. */
  weeklyReport: async (studentId: string): Promise<{ report: string }> => {
    const res = await api.post<{ report: string }>('/progress/weekly-report/', {
      student_id: studentId,
    });
    return res.data;
  },
};
