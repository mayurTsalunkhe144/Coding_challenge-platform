import axiosClient from '@/utils/axiosClient';
import { ApiResponse } from '@/types/api';

export interface GitHubStatus {
  connected: boolean;
  username?: string;
}

export const githubApi = {
  connect: async (code: string): Promise<{ username: string }> => {
    const response = await axiosClient.post<ApiResponse<{ username: string }>>(
      '/github/connect',
      { code }
    );
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to connect GitHub');
    }
    return response.data.data;
  },

  getStatus: async (): Promise<GitHubStatus> => {
    const response = await axiosClient.get<ApiResponse<GitHubStatus>>('/github/status');
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to fetch GitHub status');
    }
    return response.data.data;
  },
};


