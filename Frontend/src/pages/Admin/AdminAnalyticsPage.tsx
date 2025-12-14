import { useQuery } from '@tanstack/react-query';
import { AdminLayout } from '@/layouts/AdminLayout';
import { useTheme } from '@/hooks/useTheme';
import { BarChart3, TrendingUp, Users, Code } from 'lucide-react';
import * as SiIcons from 'react-icons/si';

export const AdminAnalyticsPage = () => {
  const { isDark } = useTheme();

  const { data: submissionsData } = useQuery({
    queryKey: ['analytics-submissions'],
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

  const { data: challengesData } = useQuery({
    queryKey: ['analytics-challenges'],
    queryFn: async () => {
      const response = await fetch('http://localhost:5000/api/challenges');
      const data = await response.json();
      return data.data || [];
    },
  });

  const { data: leaderboardData } = useQuery({
    queryKey: ['analytics-leaderboard'],
    queryFn: async () => {
      const response = await fetch('http://localhost:5000/api/leaderboard');
      const data = await response.json();
      return data.data || [];
    },
  });

  const languageIcons: Record<string, any> = {
    python: SiIcons.SiPython,
    javascript: SiIcons.SiJavascript,
    java: SiIcons.SiJava,
    csharp: SiIcons.SiCsharp,
    cpp: SiIcons.SiCplusplus,
  };

  const languageStats = submissionsData ? Object.entries(
    submissionsData.reduce((acc: any, s: any) => {
      acc[s.language] = (acc[s.language] || 0) + 1;
      return acc;
    }, {})
  ).sort((a: any, b: any) => b[1] - a[1]) : [];

  const passedSubmissions = submissionsData?.filter((s: any) => s.passedAllTests).length || 0;
  const passRate = submissionsData?.length ? ((passedSubmissions / submissionsData.length) * 100).toFixed(1) : 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Analytics</h2>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Pass Rate</p>
                <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{passRate}%</p>
              </div>
              <TrendingUp className={`h-8 w-8 ${isDark ? 'text-green-400' : 'text-green-600'}`} />
            </div>
          </div>

          <div className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Passed Submissions</p>
                <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{passedSubmissions}</p>
              </div>
              <Code className={`h-8 w-8 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
            </div>
          </div>

          <div className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Avg XP per User</p>
                <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {leaderboardData?.length ? (leaderboardData.reduce((sum: number, u: any) => sum + (u.xp || 0), 0) / leaderboardData.length).toFixed(0) : 0}
                </p>
              </div>
              <Users className={`h-8 w-8 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
            </div>
          </div>

          <div className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Total Challenges</p>
                <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{challengesData?.length || 0}</p>
              </div>
              <BarChart3 className={`h-8 w-8 ${isDark ? 'text-orange-400' : 'text-orange-600'}`} />
            </div>
          </div>
        </div>

        {/* Language Statistics */}
        <div className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Submissions by Language</h3>
          <div className="space-y-3">
            {languageStats.map(([lang, count]: any) => {
              const IconComponent = languageIcons[lang.toLowerCase()];
              return (
                <div key={lang} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {IconComponent && <IconComponent className="h-5 w-5" />}
                    <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{lang}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`h-2 rounded-full ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`} style={{ width: `${(count / (submissionsData?.length || 1)) * 200}px` }}></div>
                    <span className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
