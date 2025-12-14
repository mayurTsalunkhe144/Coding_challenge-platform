import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminLayout } from '@/layouts/AdminLayout';
import { useTheme } from '@/hooks/useTheme';
import { challengeApi } from '@/api/challengeApi';
import { X } from 'lucide-react';

export const AdminChallengesPage = () => {
  const { isDark } = useTheme();
  const [selectedChallenge, setSelectedChallenge] = useState<any>(null);

  const { data: challenges } = useQuery({
    queryKey: ['admin-challenges-list'],
    queryFn: () => challengeApi.list(),
  });

  const difficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return isDark ? 'bg-green-900/20 text-green-400' : 'bg-green-100 text-green-700';
      case 'Medium':
        return isDark ? 'bg-yellow-900/20 text-yellow-400' : 'bg-yellow-100 text-yellow-700';
      case 'Hard':
        return isDark ? 'bg-red-900/20 text-red-400' : 'bg-red-100 text-red-700';
      default:
        return '';
    }
  };

  if (selectedChallenge) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <button
            onClick={() => setSelectedChallenge(null)}
            className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-800"
          >
            ← Back to Challenges
          </button>

          <div className={`rounded-lg border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} p-6`}>
            <h2 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {selectedChallenge.title}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Difficulty</label>
                <span className={`ml-2 px-3 py-1 rounded-full text-sm font-medium ${difficultyColor(selectedChallenge.difficulty)}`}>
                  {selectedChallenge.difficulty}
                </span>
              </div>

              <div>
                <label className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Description</label>
                <p className={`mt-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {selectedChallenge.description}
                </p>
              </div>

              <div>
                <label className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Starter Code</label>
                <pre className={`mt-2 p-4 rounded ${isDark ? 'bg-slate-700' : 'bg-slate-100'} overflow-x-auto`}>
                  <code className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                    {selectedChallenge.starterCode}
                  </code>
                </pre>
              </div>

              <div>
                <label className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Test Cases</label>
                <div className="mt-2 space-y-2">
                  {selectedChallenge.testCases?.map((testCase: any, index: number) => (
                    <div key={index} className={`p-3 rounded ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                      <p className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Test Case {index + 1}</p>
                      <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        Input: {testCase.input}
                      </p>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        Expected: {testCase.expectedOutput}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Challenges</h2>

        {/* Challenges Table */}
        <div className={`rounded-lg border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} overflow-hidden`}>
          <table className="w-full">
            <thead className={`${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
              <tr>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Title</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Difficulty</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-slate-700' : 'divide-slate-200'}`}>
              {challenges?.map((challenge: any) => (
                <tr
                  key={challenge.id}
                  onClick={() => setSelectedChallenge(challenge)}
                  className={`hover:${isDark ? 'bg-slate-700/50' : 'bg-slate-50'} transition-colors cursor-pointer`}
                >
                  <td className={`px-6 py-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>{challenge.title}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${difficultyColor(challenge.difficulty)}`}>
                      {challenge.difficulty}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};
