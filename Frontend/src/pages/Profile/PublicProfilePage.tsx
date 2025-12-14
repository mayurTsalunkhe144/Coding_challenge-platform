import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MainLayout } from '@/layouts/MainLayout';
import { Avatar } from '@/components/UI/Avatar';
import { CircularProgress } from '@/components/CircularProgress';
import { submissionApi } from '@/api/submissionApi';
import { challengeApi } from '@/api/challengeApi';
import { leaderboardApi } from '@/api/leaderboardApi';
import { Trophy, Code2, CheckCircle, Star } from 'lucide-react';
import * as SiIcons from 'react-icons/si';

export const PublicProfilePage = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'recent' | 'solutions'>('recent');
  const [selectedSolution, setSelectedSolution] = useState<any>(null);

  // Fetch user by username
  const { data: userData, isLoading: userLoading } = useQuery({
    queryKey: ['user', 'public', username],
    queryFn: async () => {
      if (!username) return null;
      try {
        const response = await fetch(`http://localhost:5000/api/users/username/${username}`);
        const data = await response.json();
        return data.success ? data.data : null;
      } catch (error) {
        console.error('Failed to fetch user:', error);
        return null;
      }
    },
    enabled: !!username,
  });

  const { data: submissions } = useQuery({
    queryKey: ['submissions', 'public', userData?.id],
    queryFn: () => (userData?.id ? submissionApi.listByUser(userData.id) : Promise.resolve([])),
    enabled: !!userData?.id,
  });

  const { data: challenges } = useQuery({
    queryKey: ['challenges'],
    queryFn: () => challengeApi.list(),
    enabled: true,
  });

  const { data: leaderboard } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => leaderboardApi.getTop(1000),
    enabled: true,
  });

  // Calculate stats
  const stats = useMemo(() => {
    if (!submissions || !challenges) return {
      totalSolved: 0,
      easySolved: 0,
      mediumSolved: 0,
      hardSolved: 0,
      totalEasy: 0,
      totalMedium: 0,
      totalHard: 0,
      languageStats: [],
      submissionCalendar: []
    };

    const solvedChallenges = submissions.filter(s => s.passedAllTests);
    const uniqueSolved = new Set(solvedChallenges.map(s => s.challengeId));
    
    const uniqueSolvedByDifficulty = (difficulty: string) => {
      const solved = new Set();
      solvedChallenges.forEach(s => {
        const challenge = challenges.find(c => c.id === s.challengeId);
        if (challenge?.difficulty === difficulty) {
          solved.add(s.challengeId);
        }
      });
      return solved.size;
    };
    
    const easySolved = uniqueSolvedByDifficulty('Easy');
    const mediumSolved = uniqueSolvedByDifficulty('Medium');
    const hardSolved = uniqueSolvedByDifficulty('Hard');

    const langCount = solvedChallenges.reduce((acc, s) => {
      acc[s.language] = (acc[s.language] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const languageStats = Object.entries(langCount)
      .map(([lang, count]) => ({ language: lang, count }))
      .sort((a, b) => b.count - a.count);

    const calendar = [];
    const now = new Date();
    const activeDays = new Set();
    
    for (let i = 364; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      const daySubmissions = submissions?.filter(s => {
        const subDate = new Date(s.submittedAt);
        return subDate.toDateString() === date.toDateString();
      }) || [];
      
      if (daySubmissions.length > 0) {
        activeDays.add(date.toDateString());
      }
      
      calendar.push({
        date: date.toDateString(),
        count: daySubmissions.length,
        solved: daySubmissions.filter(s => s.passedAllTests).length
      });
    }

    let currentStreak = 0;
    let maxStreak = 0;
    let tempStreak = 0;
    
    for (let i = calendar.length - 1; i >= 0; i--) {
      if (calendar[i].count > 0) {
        tempStreak++;
        if (i === calendar.length - 1) currentStreak = tempStreak;
      } else {
        maxStreak = Math.max(maxStreak, tempStreak);
        tempStreak = 0;
      }
    }
    maxStreak = Math.max(maxStreak, tempStreak);

    return {
      totalSolved: uniqueSolved.size,
      easySolved,
      mediumSolved,
      hardSolved,
      totalEasy: challenges.filter(c => c.difficulty === 'Easy').length,
      totalMedium: challenges.filter(c => c.difficulty === 'Medium').length,
      totalHard: challenges.filter(c => c.difficulty === 'Hard').length,
      languageStats,
      submissionCalendar: calendar,
      activeDays: activeDays.size,
      currentStreak,
      maxStreak,
      totalSubmissions: submissions?.length || 0,
      acceptanceRate: submissions?.length ? Math.round((solvedChallenges.length / submissions.length) * 100) : 0
    };
  }, [submissions, challenges]);

  const getLanguageIcon = (language: string) => {
    const icons: Record<string, any> = {
      'python': SiIcons.SiPython,
      'javascript': SiIcons.SiJavascript,
      'java': SiIcons.SiJava,
      'csharp': SiIcons.SiCsharp,
      'cpp': SiIcons.SiCplusplus,
    };
    return icons[language.toLowerCase()];
  };

  const getLanguageFlag = (language: string) => {
    const flags: Record<string, string> = {
      'javascript': '🟨',
      'python': '🐍',
      'java': '☕',
      'csharp': '🔷',
      'cpp': '⚡',
      'c': '🔧',
      'go': '🐹',
      'rust': '🦀',
      'php': '🐘',
      'ruby': '💎'
    };
    return flags[language.toLowerCase()] || '💻';
  };

  if (userLoading) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <p>Loading profile...</p>
        </div>
      </MainLayout>
    );
  }

  if (!userData) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <p>User not found</p>
        </div>
      </MainLayout>
    );
  }

  const userRank = leaderboard ? (leaderboard.findIndex(u => u.username === userData?.username) + 1) || leaderboard.length + 1 : 'N/A';

  return (
    <MainLayout>
      <div className="min-h-screen bg-slate-900 text-white">
        <div className="flex">
          {/* Left Sidebar */}
          <div className="w-80 bg-slate-800 border-r border-slate-700 p-6">
            {/* Profile Section */}
            <div className="mb-6">
              <div className="flex items-center gap-4 mb-4">
                <Avatar 
                  src={userData.profileImage} 
                  alt={userData.username} 
                  size="lg" 
                  className="h-16 w-16" 
                />
                <div>
                  <h2 className="text-xl font-bold text-white">{userData.username}</h2>
                  <p className="text-slate-400 text-sm">{userData.username}</p>
                </div>
              </div>
              
              <div className="mb-4 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 rounded-lg p-3">
                <p className="text-slate-400 text-xs mb-2 uppercase tracking-wide">Global Rank</p>
                <p className="text-yellow-400 font-bold text-2xl">#{userRank}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="mb-6">
              <h3 className="text-white font-semibold mb-4">Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="text-slate-300">Solved</span>
                      <span className="text-white font-medium">{stats.totalSolved}</span>
                    </div>
                    <p className="text-xs text-slate-500">Problems solved</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Code2 className="h-4 w-4 text-blue-400" />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="text-slate-300">Submissions</span>
                      <span className="text-white font-medium">{stats.totalSubmissions}</span>
                    </div>
                    <p className="text-xs text-slate-500">{stats.acceptanceRate}% acceptance rate</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Languages */}
            <div>
              <h3 className="text-white font-semibold mb-4">Languages</h3>
              <div className="space-y-2">
                {stats.languageStats.slice(0, 5).map((lang) => {
                  const IconComponent = getLanguageIcon(lang.language);
                  return (
                    <div key={lang.language} className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        {IconComponent && <IconComponent className="h-4 w-4" />}
                        <span className="text-slate-300">{lang.language}</span>
                      </div>
                      <span className="text-white font-medium">{lang.count} problem{lang.count !== 1 ? 's' : ''} solved</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6">
            {/* Stats Circle and Progress */}
            <div className="flex items-start gap-8 mb-8">
              {/* Solved Circle */}
              <div className="flex flex-col items-center">
                <CircularProgress 
                  solved={stats.totalSolved} 
                  total={stats.totalEasy + stats.totalMedium + stats.totalHard}
                  submissions={stats.totalSubmissions}
                />
                <div className="text-xs text-slate-400 text-center">
                  {stats.totalSubmissions} Total Submissions
                </div>
              </div>
              
              {/* Difficulty Stats */}
              <div className="space-y-3 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-green-400 font-medium">Easy</span>
                  <span className="text-white font-medium">{stats.easySolved} / {stats.totalEasy}</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div 
                    className="bg-green-400 h-2 rounded-full" 
                    style={{ width: `${stats.totalEasy > 0 ? (stats.easySolved / stats.totalEasy) * 100 : 0}%` }}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-yellow-400 font-medium">Medium</span>
                  <span className="text-white font-medium">{stats.mediumSolved} / {stats.totalMedium}</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div 
                    className="bg-yellow-400 h-2 rounded-full" 
                    style={{ width: `${stats.totalMedium > 0 ? (stats.mediumSolved / stats.totalMedium) * 100 : 0}%` }}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-red-400 font-medium">Hard</span>
                  <span className="text-white font-medium">{stats.hardSolved} / {stats.totalHard}</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div 
                    className="bg-red-400 h-2 rounded-full" 
                    style={{ width: `${stats.totalHard > 0 ? (stats.hardSolved / stats.totalHard) * 100 : 0}%` }}
                  />
                </div>
              </div>
              
              {/* Level */}
              <div className="text-right">
                <div className="flex items-center gap-2 mb-2">
                  <Star className="h-5 w-5 text-yellow-400" />
                  <span className="text-slate-400 text-sm">Level</span>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-400 mb-1">{userData?.level || 1}</div>
                  <div className="text-xs text-slate-400 mb-2">{userData?.xp || 0} XP</div>
                  <div className="w-24 bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-yellow-400 h-2 rounded-full" 
                      style={{ width: `${((userData?.xp || 0) % 100)}%` }}
                    />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {100 - ((userData?.xp || 0) % 100)} XP to next level
                  </div>
                </div>
              </div>
            </div>

            {/* Submission Calendar */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">
                  {stats.totalSubmissions} submissions in the past year
                </h3>
                <div className="flex items-center gap-4 text-sm text-slate-400">
                  <span>Total active days: {stats.activeDays}</span>
                  <span>Max streak: {stats.maxStreak}</span>
                  <span>Current streak: {stats.currentStreak}</span>
                </div>
              </div>
              
              {/* Calendar Grid */}
              <div className="overflow-x-auto">
                <div className="relative">
                  {/* Month labels */}
                  <div className="flex mb-2">
                    {Array.from({ length: 12 }, (_, monthIndex) => {
                      const monthDate = new Date();
                      monthDate.setMonth(monthDate.getMonth() - (11 - monthIndex));
                      const weeksInMonth = Math.ceil(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate() / 7);
                      return (
                        <div key={monthIndex} className={`text-xs text-slate-400 text-left`} style={{ width: `${weeksInMonth * 16}px` }}>
                          {monthDate.toLocaleDateString('en', { month: 'short' })}
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Calendar grid */}
                  <div className="flex gap-1">
                    {Array.from({ length: 53 }, (_, weekIndex) => (
                      <div key={weekIndex} className="flex flex-col gap-1">
                        {Array.from({ length: 7 }, (_, dayIndex) => {
                          const dayData = stats.submissionCalendar[weekIndex * 7 + dayIndex];
                          if (!dayData) return <div key={dayIndex} className="w-3 h-3" />;
                          
                          const intensity = dayData.count === 0 ? 'bg-slate-700' :
                                          dayData.count <= 2 ? 'bg-green-800' :
                                          dayData.count <= 5 ? 'bg-green-600' :
                                          'bg-green-400';
                          
                          return (
                            <div
                              key={dayIndex}
                              className={`w-3 h-3 rounded-sm ${intensity}`}
                              title={`${dayData.count} submissions on ${dayData.date}`}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-slate-700 mb-6">
              <div className="flex gap-6">
                <button
                  onClick={() => setActiveTab('recent')}
                  className={`pb-3 px-1 border-b-2 transition-colors ${
                    activeTab === 'recent'
                      ? 'border-orange-500 text-white'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  Recent AC
                </button>
                <button
                  onClick={() => setActiveTab('solutions')}
                  className={`pb-3 px-1 border-b-2 transition-colors ${
                    activeTab === 'solutions'
                      ? 'border-orange-500 text-white'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  Solutions
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div>
              {activeTab === 'recent' && (
                <div className="space-y-3">
                  {submissions?.filter(s => s.passedAllTests).slice(0, 10).map((submission) => {
                    const challenge = challenges?.find(c => c.id === submission.challengeId);
                    return (
                      <button
                        key={submission.id}
                        onClick={() => navigate(`/challenges/${submission.challengeId}`)}
                        className="w-full flex items-center justify-between p-4 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors text-left"
                      >
                        <div className="flex-1">
                          <h4 className="text-white font-medium hover:text-blue-400">{challenge?.title || 'Challenge'}</h4>
                        </div>
                        <div className="text-slate-400 text-sm">
                          {new Date(submission.submittedAt).toLocaleDateString()}
                        </div>
                      </button>
                    );
                  })}
                  {(!submissions || submissions.filter(s => s.passedAllTests).length === 0) && (
                    <div className="text-center py-12 text-slate-400">
                      <p>No accepted solutions yet</p>
                    </div>
                  )}
                </div>
              )}
              
              {activeTab === 'solutions' && (
                <div className="space-y-3">
                  {submissions?.filter(s => s.passedAllTests).slice(0, 10).map((submission) => {
                    const challenge = challenges?.find(c => c.id === submission.challengeId);
                    return (
                      <button
                        key={submission.id}
                        onClick={() => navigate(`/challenges/${submission.challengeId}?solution=${submission.id}`)}
                        className="w-full flex items-center justify-between p-4 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors text-left"
                      >
                        <div className="flex-1">
                          <h4 className="text-white font-medium">{challenge?.title || 'Challenge'}</h4>
                          <p className="text-slate-400 text-sm">{submission.language}</p>
                        </div>
                        <div className="text-slate-400 text-sm">
                          {new Date(submission.submittedAt).toLocaleDateString()}
                        </div>
                      </button>
                    );
                  })}
                  {(!submissions || submissions.filter(s => s.passedAllTests).length === 0) && (
                    <div className="text-center py-12 text-slate-400">
                      <Code2 className="h-12 w-12 mx-auto mb-4" />
                      <p>No solutions yet</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Solution Code Modal */}
      {selectedSolution && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-slate-800 rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white text-lg font-semibold">
                {challenges?.find(c => c.id === selectedSolution.challengeId)?.title || 'Solution'}
              </h3>
              <button 
                onClick={() => setSelectedSolution(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="mb-4">
              <span className="text-slate-400 text-sm">{selectedSolution.language} • </span>
              <span className="text-slate-400 text-sm">{new Date(selectedSolution.submittedAt).toLocaleDateString()}</span>
            </div>
            <pre className="bg-slate-900 p-4 rounded text-green-400 text-sm overflow-x-auto">
              <code>{selectedSolution.code}</code>
            </pre>
          </div>
        </div>
      )}
    </MainLayout>
  );
};
