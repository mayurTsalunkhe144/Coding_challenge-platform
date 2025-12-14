import axiosClient from '@/utils/axiosClient';
import { ApiResponse } from '@/types/api';
import { User } from '@/types/user';

export const userApi = {
  getProfile: async (): Promise<User> => {
    const response = await axiosClient.get<ApiResponse<User>>('/users/profile');
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to fetch profile');
    }
    return response.data.data;
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response = await axiosClient.put<ApiResponse<User>>('/users/profile', data);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to update profile');
    }
    return response.data.data;
  },
};


