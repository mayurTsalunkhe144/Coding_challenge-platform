import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/UI/card';
import { Badge } from '@/components/UI/badge';
import { Button } from '@/components/UI/button';
import { Avatar } from '@/components/UI/Avatar';
import { useAuthStore } from '@/store/authStore';
import { submissionApi } from '@/api/submissionApi';
import { challengeApi } from '@/api/challengeApi';
import { leaderboardApi } from '@/api/leaderboardApi';
import { useToast } from '@/components/UI/toast';
import { EditProfileModal } from '@/components/Profile/EditProfileModal';
import { CircularProgress } from '@/components/CircularProgress';
import { Trophy, Code2, Camera, User, CheckCircle, List, Users, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export const ProfilePage = () => {
  const { user, token } = useAuthStore();
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const authToken = token || localStorage.getItem('token');
      if (!authToken) {
        throw new Error('No authentication token found');
      }
      
      const response = await fetch('http://localhost:5000/api/users/profile/picture', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`
        },
        body: formData
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${response.status} ${errorText}`);
      }
      
      return response.json();
    },
    onSuccess: async (data) => {
      console.log('Upload success response:', data);
      addToast('Profile picture updated successfully!', 'success');
      if (data.success && data.data?.profileImage) {
        console.log('Updating user with profile image:', data.data.profileImage);
        const { updateUser } = useAuthStore.getState();
        updateUser({ profileImage: data.data.profileImage });
        window.location.reload();
      }
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
    },
    onError: (error) => {
      addToast(error instanceof Error ? error.message : 'Failed to upload image', 'error');
    },
    onSettled: () => {
      setIsUploading(false);
    }
  });

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      addToast('Please select an image file', 'error');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      addToast('Image size must be less than 5MB', 'error');
      return;
    }
    
    setIsUploading(true);
    uploadMutation.mutate(file);
  };

  const { data: submissions } = useQuery({
    queryKey: ['submissions', 'user', user?.id],
    queryFn: () => (user?.id ? submissionApi.listByUser(user.id) : Promise.resolve([])),
    enabled: !!user?.id,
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

  const [activeTab, setActiveTab] = useState<'recent' | 'solutions'>('recent');
  const [selectedSolution, setSelectedSolution] = useState<any>(null);

  if (!user) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <p>Loading...</p>
        </div>
      </MainLayout>
    );
  }

  console.log('All submissions:', submissions);
  const passedSubmissions = submissions?.filter((s) => s.passedAllTests) || [];
  console.log('Passed submissions:', passedSubmissions);
  const uniqueChallengeIds = passedSubmissions.map((s) => s.challengeId);
  console.log('Challenge IDs:', uniqueChallengeIds);
  const solvedCount = new Set(uniqueChallengeIds).size;
  console.log('Unique solved count:', solvedCount);
  const totalSubmissions = submissions?.length || 0;

  return (
    <MainLayout>
      <div className="min-h-screen bg-background text-foreground">
        <div className="flex">
          {/* Left Sidebar */}
          <div className="w-80 bg-card border-r border-border p-6">
            {/* Profile Section */}
            <div className="mb-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="relative">
                  <Avatar 
                    src={user.profileImage} 
                    alt={user.username} 
                    size="lg" 
                    className="h-16 w-16" 
                  />
                  <label className="absolute bottom-0 right-0 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-1 cursor-pointer">
                    <Camera className="h-3 w-3" />
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleImageUpload}
                      disabled={isUploading}
                    />
                  </label>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">{user.username}</h2>
                  <p className="text-muted-foreground text-sm">{user.username}</p>
                </div>
              </div>
              
              <div className="mb-4 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 rounded-lg p-3">
                <p className="text-muted-foreground text-xs mb-2 uppercase tracking-wide">Global Rank</p>
                <p className="text-yellow-400 font-bold text-2xl">#{leaderboard ? (leaderboard.findIndex(u => u.username === user?.username) + 1) || leaderboard.length + 1 : 'N/A'}</p>
              </div>
              
              <Button 
                onClick={() => setIsEditModalOpen(true)}
                className="w-full bg-green-600 hover:bg-green-700 text-white mb-6"
              >
                Edit Profile
              </Button>
            </div>

            {/* Stats */}
            <div className="mb-6">
              <h3 className="text-foreground font-semibold mb-4">Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="text-foreground">Solved</span>
                      <span className="text-foreground font-medium">{stats.totalSolved}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Problems solved</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Code2 className="h-4 w-4 text-blue-400" />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="text-foreground">Submissions</span>
                      <span className="text-foreground font-medium">{stats.totalSubmissions}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{stats.acceptanceRate}% acceptance rate</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Languages */}
            <div>
              <h3 className="text-foreground font-semibold mb-4">Languages</h3>
              <div className="space-y-2">
                {stats.languageStats.slice(0, 5).map((lang) => (
                  <div key={lang.language} className="flex justify-between items-center">
                    <span className="text-foreground">{lang.language}</span>
                    <span className="text-foreground font-medium">{lang.count} problem{lang.count !== 1 ? 's' : ''} solved</span>
                  </div>
                ))}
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
                <div className="text-xs text-muted-foreground text-center">
                  {stats.totalSubmissions} Total Submissions
                </div>
              </div>
              
              {/* Difficulty Stats */}
              <div className="space-y-3 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-green-400 font-medium">Easy</span>
                  <span className="text-foreground font-medium">{stats.easySolved} / {stats.totalEasy}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-green-400 h-2 rounded-full" 
                    style={{ width: `${stats.totalEasy > 0 ? (stats.easySolved / stats.totalEasy) * 100 : 0}%` }}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-yellow-400 font-medium">Medium</span>
                  <span className="text-foreground font-medium">{stats.mediumSolved} / {stats.totalMedium}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-yellow-400 h-2 rounded-full" 
                    style={{ width: `${stats.totalMedium > 0 ? (stats.mediumSolved / stats.totalMedium) * 100 : 0}%` }}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-red-400 font-medium">Hard</span>
                  <span className="text-foreground font-medium">{stats.hardSolved} / {stats.totalHard}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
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
                  <span className="text-muted-foreground text-sm">Level</span>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-400 mb-1">{user?.level || 1}</div>
                  <div className="text-xs text-muted-foreground mb-2">{user?.xp || 0} XP</div>
                  <div className="w-24 bg-muted rounded-full h-2">
                    <div 
                      className="bg-yellow-400 h-2 rounded-full" 
                      style={{ width: `${((user?.xp || 0) % 100)}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {100 - ((user?.xp || 0) % 100)} XP to next level
                  </div>
                </div>
              </div>
            </div>

            {/* Submission Calendar */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-foreground font-semibold">
                  {stats.totalSubmissions} submissions in the past year
                </h3>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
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
                        <div key={monthIndex} className={`text-xs text-muted-foreground text-left`} style={{ width: `${weeksInMonth * 16}px` }}>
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
                          
                          const intensity = dayData.count === 0 ? 'bg-muted' :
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
            <div className="border-b border-border mb-6">
              <div className="flex gap-6">
                <button
                  onClick={() => setActiveTab('recent')}
                  className={`pb-3 px-1 border-b-2 transition-colors ${
                    activeTab === 'recent'
                      ? 'border-orange-500 text-foreground'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Recent AC
                </button>
                <button
                  onClick={() => setActiveTab('solutions')}
                  className={`pb-3 px-1 border-b-2 transition-colors ${
                    activeTab === 'solutions'
                      ? 'border-orange-500 text-foreground'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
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
                        className="w-full flex items-center justify-between p-4 bg-card rounded-lg hover:bg-muted transition-colors text-left"
                      >
                        <div className="flex-1">
                          <h4 className="text-foreground font-medium hover:text-blue-400">{challenge?.title || 'Challenge'}</h4>
                        </div>
                        <div className="text-muted-foreground text-sm">
                          {new Date(submission.submittedAt).toLocaleDateString()}
                        </div>
                      </button>
                    );
                  })}
                  {(!submissions || submissions.filter(s => s.passedAllTests).length === 0) && (
                    <div className="text-center py-12 text-muted-foreground">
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
                        className="w-full flex items-center justify-between p-4 bg-card rounded-lg hover:bg-muted transition-colors text-left"
                      >
                        <div className="flex-1">
                          <h4 className="text-foreground font-medium">{challenge?.title || 'Challenge'}</h4>
                          <p className="text-muted-foreground text-sm">{submission.language}</p>
                        </div>
                        <div className="text-muted-foreground text-sm">
                          {new Date(submission.submittedAt).toLocaleDateString()}
                        </div>
                      </button>
                    );
                  })}
                  {(!submissions || submissions.filter(s => s.passedAllTests).length === 0) && (
                    <div className="text-center py-12 text-muted-foreground">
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
      
      <EditProfileModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
      />
      
      {/* Solution Code Modal */}
      {selectedSolution && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-foreground text-lg font-semibold">
                {challenges?.find(c => c.id === selectedSolution.challengeId)?.title || 'Solution'}
              </h3>
              <button 
                onClick={() => setSelectedSolution(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>
            <div className="mb-4">
              <span className="text-muted-foreground text-sm">{selectedSolution.language} • </span>
              <span className="text-muted-foreground text-sm">{new Date(selectedSolution.submittedAt).toLocaleDateString()}</span>
            </div>
            <pre className="bg-muted p-4 rounded text-green-400 text-sm overflow-x-auto">
              <code>{selectedSolution.code}</code>
            </pre>
          </div>
        </div>
      )}
    </MainLayout>
  );
};
