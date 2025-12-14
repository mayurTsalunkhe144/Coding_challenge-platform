import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MainLayout } from '@/layouts/MainLayout';
import { Link } from 'react-router-dom';
import { Input } from '@/components/UI/input';
import { Button } from '@/components/UI/button';
import { Badge } from '@/components/UI/badge';
import { Card, CardContent } from '@/components/UI/card';
import { challengeApi } from '@/api/challengeApi';
import { submissionApi } from '@/api/submissionApi';
import { DIFFICULTIES, DIFFICULTY_BADGES } from '@/utils/constants';
import { Challenge, Difficulty } from '@/types/challenge';
import { useAuthStore } from '@/store/authStore';
import { Search, Filter, CheckCircle, Play, Code2, Trophy, Target, Zap, Star, Calendar, Clock, Activity, TrendingUp, Award, Flame } from 'lucide-react';
import { motion } from 'framer-motion';

export const ChallengeListPage = () => {
  const [search, setSearch] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'All'>('All');
  const [solvedFilter, setSolvedFilter] = useState<'all' | 'solved' | 'unsolved'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'mostAccepted'>('newest');
  
  const { user } = useAuthStore();

  const { data: challenges, isLoading } = useQuery({
    queryKey: ['challenges', user?.id],
    queryFn: async () => {
      const result = await challengeApi.list(user?.id);
      return result;
    },
    enabled: true,
  });

  const { data: userSubmissions } = useQuery({
    queryKey: ['userSubmissions', user?.id],
    queryFn: () => user?.id ? submissionApi.listByUser(user.id) : Promise.resolve([]),
    enabled: !!user?.id,
  });

  // Generate calendar data
  const generateCalendarData = () => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
    
    const calendar = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      calendar.push(null);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      const dateStr = date.toISOString().split('T')[0];
      const hasSolved = userSubmissions?.some(sub => 
        sub.passedAllTests && sub.submittedAt.startsWith(dateStr)
      );
      calendar.push({ day, hasSolved, isToday: day === today.getDate() });
    }
    
    return calendar;
  };

  // Calculate language statistics
  const languageStats = useMemo(() => {
    if (!userSubmissions) return [];
    
    const stats = userSubmissions
      .filter(sub => sub.passedAllTests)
      .reduce((acc, sub) => {
        acc[sub.language] = (acc[sub.language] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
    
    const total = Object.values(stats).reduce((sum, count) => sum + count, 0);
    
    return Object.entries(stats)
      .map(([language, count]) => ({
        language,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0
      }))
      .sort((a, b) => b.count - a.count);
  }, [userSubmissions]);

  // Recent activities
  const recentActivities = useMemo(() => {
    if (!userSubmissions) return [];
    
    return userSubmissions
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
      .slice(0, 10)
      .map(sub => ({
        ...sub,
        challenge: challenges?.find(c => c.id === sub.challengeId)
      }));
  }, [userSubmissions, challenges]);

  const filteredAndSortedChallenges = useMemo(() => {
    if (!challenges) return [];

    let filtered = challenges.filter((challenge) => {
      const matchesSearch = search === '' || 
        challenge.title.toLowerCase().includes(search.toLowerCase()) ||
        challenge.description.toLowerCase().includes(search.toLowerCase());
      
      const matchesDifficulty = selectedDifficulty === 'All' || 
        challenge.difficulty === selectedDifficulty;
      
      let matchesSolved = true;
      if (solvedFilter === 'solved') {
        matchesSolved = challenge.isSolved === true;
      } else if (solvedFilter === 'unsolved') {
        matchesSolved = challenge.isSolved !== true;
      }
      
      return matchesSearch && matchesDifficulty && matchesSolved;
    });

    if (sortBy === 'mostAccepted') {
      filtered = filtered.sort((a, b) => {
        const aRate = a.acceptanceRate || 0;
        const bRate = b.acceptanceRate || 0;
        return bRate - aRate;
      });
    }

    return filtered;
  }, [challenges, search, selectedDifficulty, solvedFilter, sortBy]);

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return <Target className="h-4 w-4" />;
      case 'Medium': return <Zap className="h-4 w-4" />;
      case 'Hard': return <Trophy className="h-4 w-4" />;
      default: return <Code2 className="h-4 w-4" />;
    }
  };

  const getDifficultyStyles = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800';
      case 'Medium': return 'from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800';
      case 'Hard': return 'from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border-red-200 dark:border-red-800';
      default: return 'from-slate-50 to-gray-50 dark:from-slate-800/50 dark:to-gray-800/50 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-background text-foreground">
        <div className="flex">
          {/* Left Sidebar - LeetCode Style */}
          <div className="w-48 bg-card border-r border-border h-screen overflow-y-auto scrollbar-hide">
            <div className="p-4">
              {/* Navigation Items */}
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/10 text-primary">
                  <Code2 className="h-5 w-5" />
                  <span className="font-medium">Challenges</span>
                </div>
                <Link to="/leaderboard">
                  <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted cursor-pointer">
                    <Trophy className="h-5 w-5" />
                    <span>Leaderboard</span>
                  </div>
                </Link>
              </div>

              {/* Recent Activity */}
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Recent Activity</h3>
                <div className="space-y-2">
                  {recentActivities.slice(0, 5).map((activity, index) => (
                    <div key={activity.id} className="p-2 rounded hover:bg-muted">
                      <div className="flex items-center gap-2 mb-1">
                        {activity.passedAllTests ? (
                          <CheckCircle className="h-3 w-3 text-green-500" />
                        ) : (
                          <Zap className="h-3 w-3 text-orange-500" />
                        )}
                        <span className="text-xs text-muted-foreground">{activity.language}</span>
                      </div>
                      <p className="text-xs text-foreground truncate">
                        {activity.challenge?.title || 'Challenge'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(activity.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                  {recentActivities.length === 0 && (
                    <div className="text-center py-4">
                      <Clock className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">No recent activity</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 bg-background">
            <div className="p-4">
              {/* Analytics Numbers */}
              <div className="mb-6">
                <div className="flex gap-6 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-foreground">Total</span>
                    <span className="text-muted-foreground">{challenges?.length || 0}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-foreground">Solved</span>
                    <span className="text-muted-foreground">{challenges?.filter(c => c.isSolved).length || 0}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-foreground">Easy</span>
                    <span className="text-muted-foreground">{challenges?.filter(c => c.difficulty === 'Easy').length || 0}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-foreground">Medium</span>
                    <span className="text-muted-foreground">{challenges?.filter(c => c.difficulty === 'Medium').length || 0}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-foreground">Hard</span>
                    <span className="text-muted-foreground">{challenges?.filter(c => c.difficulty === 'Hard').length || 0}</span>
                  </div>
                </div>
              </div>

              {/* Search and Filter Bar */}
              <div className="flex items-center gap-4 mb-6">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search questions"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 bg-card border-border text-foreground placeholder-muted-foreground"
                  />
                </div>
                <Button variant="outline" className="bg-card border-border text-foreground hover:bg-muted">
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </Button>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">
                    {challenges?.filter(c => c.isSolved).length || 0}/{challenges?.length || 0} Solved
                  </span>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    🔄
                  </Button>
                </div>
              </div>

              {/* Difficulty and Status Filters */}
              <div className="flex gap-4 mb-6">
                <div className="flex gap-2">
                  <span className="text-muted-foreground text-sm">Difficulty:</span>
                  <Button
                    variant={selectedDifficulty === 'All' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setSelectedDifficulty('All')}
                    className="text-xs"
                  >
                    All
                  </Button>
                  {DIFFICULTIES.map((diff) => (
                    <Button
                      key={diff}
                      variant={selectedDifficulty === diff ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setSelectedDifficulty(diff)}
                      className={`text-xs ${
                        diff === 'Easy' ? 'text-green-400' :
                        diff === 'Medium' ? 'text-yellow-400' :
                        'text-red-400'
                      }`}
                    >
                      {diff}
                    </Button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <span className="text-muted-foreground text-sm">Status:</span>
                  <Button
                    variant={solvedFilter === 'all' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setSolvedFilter('all')}
                    className="text-xs"
                  >
                    All
                  </Button>
                  <Button
                    variant={solvedFilter === 'solved' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setSolvedFilter('solved')}
                    className="text-xs text-green-400"
                  >
                    Solved
                  </Button>
                  <Button
                    variant={solvedFilter === 'unsolved' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setSolvedFilter('unsolved')}
                    className="text-xs"
                  >
                    Todo
                  </Button>
                </div>
              </div>

              {/* Problems Table */}
              <div className="bg-card rounded-lg overflow-hidden h-[calc(100vh-250px)]">
                {isLoading ? (
                  <div className="text-center py-20">
                    <Zap className="h-8 w-8 animate-pulse mx-auto mb-2 text-blue-500" />
                    <p className="text-muted-foreground">Loading challenges...</p>
                  </div>
                ) : filteredAndSortedChallenges.length === 0 ? (
                  <div className="text-center py-20">
                    <Code2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No challenges found</p>
                  </div>
                ) : (
                  <div className="h-full overflow-y-auto scrollbar-hide divide-y divide-border">
                    {filteredAndSortedChallenges.map((challenge, index) => (
                      <motion.div
                        key={challenge.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.02 }}
                        className="flex items-center p-4 hover:bg-muted transition-colors cursor-pointer"
                      >
                        {/* Status Icon */}
                        <div className="w-8 flex justify-center">
                          {challenge.isSolved ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className="w-5 h-5" />
                          )}
                        </div>
                        
                        {/* Problem Number and Title */}
                        <div className="flex-1 min-w-0">
                          <Link to={`/challenges/${challenge.id}`} className="hover:text-blue-400">
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground text-sm">{index + 1}.</span>
                              <span className="font-medium text-foreground truncate">{challenge.title}</span>
                            </div>
                          </Link>
                        </div>
                        
                        {/* Acceptance Rate */}
                        <div className="w-20 text-right">
                          <span className="text-muted-foreground text-sm">
                            {challenge.acceptanceRate ? `${challenge.acceptanceRate.toFixed(1)}%` : '0%'}
                          </span>
                        </div>
                        
                        {/* Difficulty */}
                        <div className="w-20 text-right">
                          <span className={`text-sm font-medium ${
                            challenge.difficulty === 'Easy' ? 'text-green-400' :
                            challenge.difficulty === 'Medium' ? 'text-yellow-400' :
                            'text-red-400'
                          }`}>
                            {challenge.difficulty}
                          </span>
                        </div>
                        
                        {/* Actions */}
                        <div className="w-16 flex justify-center">
                          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                            <Star className="h-4 w-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar - Calendar & Stats */}
          <div className="w-64 bg-card border-l border-border p-4 h-screen overflow-y-auto scrollbar-hide">
            {/* Calendar Widget */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-foreground font-semibold">Today</h3>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    ‹
                  </Button>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    ›
                  </Button>
                </div>
              </div>
              
              {/* Calendar Grid */}
              <div className="bg-muted rounded-lg p-4">
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                    <div key={day} className="text-xs text-center text-muted-foreground p-1">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {generateCalendarData().map((day, index) => (
                    <div
                      key={index}
                      className={`aspect-square text-xs flex items-center justify-center rounded ${
                        day === null
                          ? ''
                          : day.isToday
                          ? 'bg-orange-500 text-white font-bold'
                          : day.hasSolved
                          ? 'bg-green-600 text-white'
                          : 'bg-muted text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {day?.day}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Language Statistics */}
            <div>
              <h3 className="text-foreground font-semibold mb-4">Languages Used</h3>
              <div className="space-y-3">
                {languageStats.slice(0, 5).map((stat, index) => (
                  <div key={stat.language} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-foreground text-sm font-medium">
                        {stat.language}
                      </span>
                      <span className="text-muted-foreground text-xs">
                        {stat.count} ({stat.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${stat.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
                {languageStats.length === 0 && (
                  <div className="text-center py-8">
                    <Code2 className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No solved challenges yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};
