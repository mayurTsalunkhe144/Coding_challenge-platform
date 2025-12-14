import { useQuery } from '@tanstack/react-query';
import { AdminLayout } from '@/layouts/AdminLayout';
import { useTheme } from '@/hooks/useTheme';
import { Users, BookOpen, CheckCircle2, TrendingUp } from 'lucide-react';

export const AdminDashboardPage = () => {
  const { isDark } = useTheme();

  const { data: challengesData } = useQuery({
    queryKey: ['admin-challenges'],
    queryFn: async () => {
      const response = await fetch('http://localhost:5000/api/challenges');
      const data = await response.json();
      return data.data || [];
    },
  });

  const { data: leaderboardData } = useQuery({
    queryKey: ['admin-leaderboard'],
    queryFn: async () => {
      const response = await fetch('http://localhost:5000/api/leaderboard');
      const data = await response.json();
      return data.data || [];
    },
  });

  const { data: submissionsData } = useQuery({
    queryKey: ['admin-submissions'],
    queryFn: async () => {
      try {
        const response = await fetch('http://localhost:5000/api/submissions');
        const data = await response.json();
        return data.data || [];
      } catch {
        return [];
      }
    },
  });

  const todayActiveUsers = submissionsData ? new Set(
    submissionsData
      .filter((s: any) => new Date(s.submittedAt).toDateString() === new Date().toDateString())
      .map((s: any) => s.userId)
  ).size : 0;

  const topUsers = leaderboardData?.slice(0, 5) || [];

  const stats = [
    { icon: Users, label: 'Total Users', value: leaderboardData?.length || '0', color: 'blue' },
    { icon: BookOpen, label: 'Total Challenges', value: challengesData?.length || '0', color: 'green' },
    { icon: CheckCircle2, label: 'Total Submissions', value: submissionsData?.length || '0', color: 'purple' },
    { icon: TrendingUp, label: 'Active Today', value: todayActiveUsers, color: 'orange' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            const colorClasses = {
              blue: isDark ? 'bg-blue-900/20 text-blue-400' : 'bg-blue-100 text-blue-600',
              green: isDark ? 'bg-green-900/20 text-green-400' : 'bg-green-100 text-green-600',
              purple: isDark ? 'bg-purple-900/20 text-purple-400' : 'bg-purple-100 text-purple-600',
              orange: isDark ? 'bg-orange-900/20 text-orange-400' : 'bg-orange-100 text-orange-600',
            };

            return (
              <div
                key={`stat-${index}`}
                className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{stat.label}</p>
                    <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-lg ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                    <Icon size={24} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Top Users */}
        <div className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Top Users</h3>
          <div className="space-y-3">
            {topUsers.filter((user: any) => user.username).map((user: any, idx: number) => (
              <div key={idx} className={`p-3 rounded flex justify-between ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{user.username}</p>
                <p className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{user.xp} XP</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
