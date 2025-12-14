import axiosClient from '@/utils/axiosClient';
import { ApiResponse } from '@/types/api';
import { Submission, RunSubmissionRequest, RunSubmissionResponse } from '@/types/submission';

export const submissionApi = {
  execute: async (data: RunSubmissionRequest): Promise<RunSubmissionResponse> => {
    const response = await axiosClient.post<ApiResponse<{ results: any[], passedAllTests: boolean }>>(
      '/submissions/execute',
      data
    );
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to execute code');
    }
    return {
      submissionId: 'temp-' + Date.now(),
      passedAllTests: response.data.data?.passedAllTests || false,
      results: response.data.data?.results || [],
      runtime: 0,
      memory: 0,
    };
  },

  run: async (data: RunSubmissionRequest): Promise<RunSubmissionResponse> => {
    const response = await axiosClient.post<ApiResponse<{ submissionId: string }>>(
      '/submissions/run',
      data
    );
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to run submission');
    }
    const submissionId = (response.data as { submissionId?: string }).submissionId;
    if (!submissionId) {
      throw new Error('No submission ID returned');
    }

    // Fetch the full submission details
    const submission = await submissionApi.getById(submissionId);
    return {
      submissionId,
      passedAllTests: submission.passedAllTests,
      results: submission.results,
      runtime: submission.runtime,
      memory: submission.memory,
    };
  },

  getById: async (id: string): Promise<Submission> => {
    const response = await axiosClient.get<ApiResponse<Submission>>(`/submissions/${id}`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Submission not found');
    }
    return response.data.data;
  },

  listByChallenge: async (challengeId: string): Promise<Submission[]> => {
    const response = await axiosClient.get<ApiResponse<Submission[]>>(
      `/submissions/challenge/${challengeId}`
    );
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to fetch submissions');
    }
    return response.data.data;
  },

  listByUser: async (userId: string): Promise<Submission[]> => {
    const response = await axiosClient.get<ApiResponse<Submission[]>>(
      `/submissions/user/${userId}`
    );
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to fetch submissions');
    }
    return response.data.data;
  },

  getSolutions: async (challengeId: string): Promise<Submission[]> => {
    const response = await axiosClient.get<ApiResponse<Submission[]>>(
      `/submissions/challenge/${challengeId}/solutions`
    );
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to fetch solutions');
    }
    return response.data.data;
  },
};


