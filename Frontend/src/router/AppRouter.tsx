import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from '@/pages/Home/HomePage';
import { LoginPage } from '@/pages/Auth/LoginPage';
import { RegisterPage } from '@/pages/Auth/RegisterPage';
import { ChallengeListPage } from '@/pages/Challenges/ChallengeListPage';
import { ChallengeDetailsPage } from '@/pages/Challenges/ChallengeDetailsPage';
import { SubmissionListPage } from '@/pages/Submissions/SubmissionListPage';
import { SubmissionDetailsPage } from '@/pages/Submissions/SubmissionDetailsPage';
import { ProfilePage } from '@/pages/Profile/ProfilePage';
import { PublicProfilePage } from '@/pages/Profile/PublicProfilePage';
import { LeaderboardPage } from '@/pages/Leaderboard/LeaderboardPage';
import { useAuthStore } from '@/store/authStore';
import { AdminDashboardPage } from '@/pages/Admin/AdminDashboardPage';
import { AdminChallengesPage } from '@/pages/Admin/AdminChallengesPage';
import { AdminUsersPage } from '@/pages/Admin/AdminUsersPage';
import { AdminAnalyticsPage } from '@/pages/Admin/AdminAnalyticsPage';

const PrivateRoute = ({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: string[];
}) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && (!user || !allowedRoles.includes(user.role))) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

export const AppRouter = () => {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/challenges" element={<ChallengeListPage />} />
        <Route path="/challenges/:id" element={<ChallengeDetailsPage />} />
        <Route
          path="/submissions"
          element={
            <PrivateRoute>
              <SubmissionListPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/submissions/:id"
          element={
            <PrivateRoute>
              <SubmissionDetailsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <ProfilePage />
            </PrivateRoute>
          }
        />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/user/:username" element={<PublicProfilePage />} />
        <Route
          path="/admin"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <AdminDashboardPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/challenges"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <AdminChallengesPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <AdminUsersPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <AdminAnalyticsPage />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

