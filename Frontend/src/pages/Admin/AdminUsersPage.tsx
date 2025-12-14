import { useQuery } from '@tanstack/react-query';
import { AdminLayout } from '@/layouts/AdminLayout';
import { useTheme } from '@/hooks/useTheme';

export const AdminUsersPage = () => {
  const { isDark } = useTheme();

  const { data: leaderboardData } = useQuery({
    queryKey: ['admin-users-list'],
    queryFn: async () => {
      const response = await fetch('http://localhost:5000/api/leaderboard');
      const data = await response.json();
      return data.data || [];
    },
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Users Management</h2>

        {/* Users Table */}
        <div className={`rounded-lg border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} overflow-hidden`}>
          <table className="w-full">
            <thead className={`${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
              <tr>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Username</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Level</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>XP</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-slate-700' : 'divide-slate-200'}`}>
              {leaderboardData?.map((user: any) => (
                <tr key={user.id} className={`hover:${isDark ? 'bg-slate-700/50' : 'bg-slate-50'} transition-colors`}>
                  <td className={`px-6 py-4 font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{user.username}</td>
                  <td className={`px-6 py-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{user.level || 1}</td>
                  <td className={`px-6 py-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{user.xp || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};
