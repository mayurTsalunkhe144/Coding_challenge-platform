import axiosClient from '@/utils/axiosClient';
import { ApiResponse } from '@/types/api';
import { Challenge } from '@/types/challenge';

export const challengeApi = {
  list: async (userId?: string): Promise<Challenge[]> => {
    const url = userId ? `/challenges?userId=${userId}` : '/challenges';
    const response = await axiosClient.get<ApiResponse<Challenge[]>>(url);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to fetch challenges');
    }
    return response.data.data;
  },

  getById: async (id: string): Promise<Challenge> => {
    const response = await axiosClient.get<ApiResponse<Challenge>>(`/challenges/${id}`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Challenge not found');
    }
    return response.data.data;
  },

  getTemplate: async (id: string, language: string): Promise<string> => {
    console.log('Fetching template for:', { id, language });
    const response = await axiosClient.get<ApiResponse<{ template: string }>>(`/challenges/${id}/template/${language}`);
    console.log('Template API response:', response.data);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Template not found');
    }
    return response.data.data.template;
  },
};


