import api from './axios';
import { MOCK_BOUNTIES } from './mockData';

export interface Bounty {
  id: string;
  parent_id: string;
  student_id: string;
  title: string;
  description?: string;
  requirement_type: 'quiz_score' | 'total_xp' | 'quizzes_count';
  requirement_value: number;
  subject?: string;
  reward_text?: string;
  status: 'active' | 'completed' | 'claimed';
  created_at: string;
  completed_at?: string;
}

export interface BountyCreate {
  student_id: string;
  title: string;
  description?: string;
  requirement_type: string;
  requirement_value: number;
  subject?: string;
  reward_text?: string;
}

export const bountiesApi = {
  getBounties: async (studentId?: string): Promise<Bounty[]> => {
    try {
      const res = await api.get<Bounty[]>('/bounties/', {
        params: studentId ? { student_id: studentId } : {}
      });
      return res.data.length > 0 ? res.data : MOCK_BOUNTIES;
    } catch {
      return MOCK_BOUNTIES;
    }
  },

  createBounty: async (data: BountyCreate): Promise<Bounty> => {
    const res = await api.post<Bounty>('/bounties', data);
    return res.data;
  },

  claimBounty: async (bountyId: string): Promise<Bounty> => {
    const res = await api.post<Bounty>(`/bounties/${bountyId}/claim`);
    return res.data;
  }
};
