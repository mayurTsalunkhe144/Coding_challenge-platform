import axiosClient from '@/utils/axiosClient';
import { ApiResponse } from '@/types/api';

export interface LeaderboardEntry {
  username: string;
  xp: number;
  level: number;
}

export const leaderboardApi = {
  getTop: async (top: number = 50): Promise<LeaderboardEntry[]> => {
    const response = await axiosClient.get<ApiResponse<LeaderboardEntry[]>>(
      `/leaderboard?top=${top}`
    );
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to fetch leaderboard');
    }
    return response.data.data;
  },
};


