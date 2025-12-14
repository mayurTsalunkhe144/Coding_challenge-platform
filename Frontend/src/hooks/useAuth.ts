import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/api/authApi';
import { useAuthStore } from '@/store/authStore';
import { LoginRequest, RegisterRequest } from '@/types/user';

export const useAuth = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { setAuth, logout: storeLogout } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: async (data) => {
      setAuth(
        { id: data.userId, username: data.username, role: data.role },
        data.token,
        null
      );
      
      // Fetch full profile data including XP and Level
      const { refreshUser } = useAuthStore.getState();
      try {
        await refreshUser();
        console.log('Profile data loaded after login');
      } catch (error) {
        console.error('Failed to load profile after login:', error);
      }
      
      queryClient.invalidateQueries();
      if (data.role === 'Admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: RegisterRequest) => authApi.register(data),
    onSuccess: () => {
      queryClient.invalidateQueries();
      navigate('/login');
    },
  });

  const logout = () => {
    storeLogout();
    queryClient.clear();
    navigate('/login');
  };

  return {
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout,
    isLoading: loginMutation.isPending || registerMutation.isPending,
    error: loginMutation.error || registerMutation.error,
  };
};

