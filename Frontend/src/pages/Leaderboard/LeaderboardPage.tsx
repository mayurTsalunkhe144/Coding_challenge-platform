import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { Card, CardContent } from '@/components/UI/card';
import { Badge } from '@/components/UI/badge';
import { Avatar } from '@/components/UI/Avatar';
import { leaderboardApi } from '@/api/leaderboardApi';
import { Trophy, Medal, Award, Crown, Star, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export const LeaderboardPage = () => {
  const navigate = useNavigate();
  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ['leaderboard', 50],
    queryFn: () => leaderboardApi.getTop(50),
  });

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-7 w-7 text-yellow-500" />;
    if (rank === 2) return <Trophy className="h-6 w-6 text-slate-400" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-amber-600" />;
    return null;
  };

  const getRankStyles = (rank: number) => {
    if (rank === 1) return {
      container: 'bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border-2 border-yellow-200 dark:border-yellow-800 shadow-lg shadow-yellow-100 dark:shadow-yellow-900/20',
      badge: 'bg-gradient-to-r from-yellow-400 to-amber-500 text-white border-0 shadow-md',
      xp: 'text-yellow-600 dark:text-yellow-400'
    };
    if (rank === 2) return {
      container: 'bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-800/50 dark:to-gray-800/50 border-2 border-slate-200 dark:border-slate-700 shadow-lg shadow-slate-100 dark:shadow-slate-900/20',
      badge: 'bg-gradient-to-r from-slate-400 to-gray-500 text-white border-0 shadow-md',
      xp: 'text-slate-600 dark:text-slate-400'
    };
    if (rank === 3) return {
      container: 'bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-2 border-amber-200 dark:border-amber-800 shadow-lg shadow-amber-100 dark:shadow-amber-900/20',
      badge: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 shadow-md',
      xp: 'text-amber-600 dark:text-amber-400'
    };
    if (rank <= 10) return {
      container: 'bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-900/10 dark:to-indigo-900/10 border border-blue-100 dark:border-blue-800/50 shadow-md',
      badge: 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-0',
      xp: 'text-blue-600 dark:text-blue-400'
    };
    return {
      container: 'bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all duration-200',
      badge: 'bg-gradient-to-r from-purple-500 to-pink-600 text-white border-0',
      xp: 'text-slate-700 dark:text-slate-300'
    };
  };

  const topThree = leaderboard?.slice(0, 3) || [];
  const remaining = leaderboard?.slice(3) || [];

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <div className="container mx-auto px-4 py-12">
          {/* Header */}
          <div className="mb-12 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Trophy className="h-10 w-10 text-yellow-500" />
              <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Leaderboard</h1>
              <Trophy className="h-10 w-10 text-yellow-500" />
            </div>
            <p className="text-lg text-slate-600 dark:text-slate-300">Champions of Code - Ranked by Experience Points</p>
          </div>

          {isLoading ? (
            <div className="text-center py-20">
              <div className="inline-flex items-center gap-3 text-slate-600 dark:text-slate-300">
                <Zap className="h-6 w-6 animate-pulse" />
                <p className="text-lg">Loading champions...</p>
              </div>
            </div>
          ) : !leaderboard || leaderboard.length === 0 ? (
            <div className="text-center py-20">
              <Star className="h-16 w-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <p className="text-lg text-slate-600 dark:text-slate-300">No champions yet</p>
              <p className="text-slate-500 dark:text-slate-400">Be the first to claim the throne!</p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Top 3 Podium */}
              {topThree.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                  {topThree.map((user, index) => {
                    const rank = index + 1;
                    const styles = getRankStyles(rank);
                    const icon = getRankIcon(rank);
                    
                    return (
                      <motion.div
                        key={user.username}
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.2, type: 'spring', stiffness: 100 }}
                        className={`relative overflow-hidden rounded-2xl p-8 text-center ${styles.container} cursor-pointer hover:shadow-xl transition-shadow`}
                        onClick={() => navigate(`/user/${user.username}`)}
                      >
                        <div className="absolute top-4 right-4">
                          <Badge className={`px-3 py-1 font-bold ${styles.badge}`}>
                            #{rank}
                          </Badge>
                        </div>
                        
                        <div className="mb-4 flex justify-center">
                          {icon}
                        </div>
                        
                        <div className="mb-4 flex justify-center">
                          <div className="relative">
                            <Avatar 
                              src={user.profileImage} 
                              alt={user.username} 
                              size="xl" 
                              className="h-20 w-20 border-4 border-white dark:border-slate-700 shadow-lg" 
                            />
                            {rank === 1 && (
                              <div className="absolute -top-2 -right-2 bg-yellow-400 rounded-full p-1">
                                <Crown className="h-4 w-4 text-yellow-800" />
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">{user.username}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Level {user.level || 1}</p>
                        
                        <div className="space-y-1">
                          <p className={`text-3xl font-bold ${styles.xp}`}>{user.xp || 0}</p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">Experience Points</p>
                        </div>
                        
                        <div className="absolute -bottom-4 -left-4 opacity-10">
                          <Trophy className="h-16 w-16" />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
              
              {/* Remaining Rankings */}
              {remaining.length > 0 && (
                <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                  <CardContent className="p-0">
                    <div className="divide-y divide-slate-200 dark:divide-slate-700">
                      {remaining.map((user, index) => {
                        const rank = index + 4;
                        const styles = getRankStyles(rank);
                        
                        return (
                          <motion.div
                            key={user.username}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: (index + 3) * 0.05 }}
                            className="flex items-center justify-between p-6 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all duration-200 cursor-pointer"
                            onClick={() => navigate(`/user/${user.username}`)}
                          >
                            <div className="flex items-center gap-6">
                              <div className="flex w-16 items-center justify-center">
                                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${rank <= 10 ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                                  <span className="text-sm font-bold">#{rank}</span>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-4 flex-1">
                                <Avatar src={user.profileImage} alt={user.username} size="md" className="shadow-md" />
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-1">
                                    <p className="text-lg font-semibold text-slate-800 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors">{user.username}</p>
                                    {rank <= 10 && (
                                      <Badge className={styles.badge}>
                                        <Star className="h-3 w-3 mr-1" />
                                        Top 10
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-sm text-slate-500 dark:text-slate-400">Level {user.level || 1}</p>
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <p className={`text-2xl font-bold ${styles.xp}`}>{user.xp || 0}</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400">XP</p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};