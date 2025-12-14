import { useQuery } from '@tanstack/react-query';
import { MainLayout } from '@/layouts/MainLayout';
import { SubmissionCard } from '@/components/SubmissionCard';
import { submissionApi } from '@/api/submissionApi';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

export const SubmissionListPage = () => {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const { data: submissions, isLoading } = useQuery({
    queryKey: ['submissions', 'user', user?.id],
    queryFn: () => (user?.id ? submissionApi.listByUser(user.id) : Promise.resolve([])),
    enabled: !!isAuthenticated && !!user?.id,
  });

  if (!isAuthenticated) {
    return null;
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-4 text-4xl font-bold">My Submissions</h1>
          <p className="text-muted-foreground">View all your code submissions and results</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading submissions...</p>
          </div>
        ) : !submissions || submissions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No submissions yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((submission) => (
              <SubmissionCard key={submission.id} submission={submission} />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};


