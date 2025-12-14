import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { MainLayout } from '@/layouts/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/UI/card';
import { Button } from '@/components/UI/button';
import { ChallengeCard } from '@/components/ChallengeCard';
import { challengeApi } from '@/api/challengeApi';
import { leaderboardApi } from '@/api/leaderboardApi';
import { Trophy, Code2, TrendingUp, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export const HomePage = () => {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user?.role === 'Admin') {
      navigate('/admin');
    }
  }, [isAuthenticated, user, navigate]);

  const { data: challenges } = useQuery({
    queryKey: ['challenges'],
    queryFn: () => challengeApi.list(),
  });

  const { data: leaderboard } = useQuery({
    queryKey: ['leaderboard', 10],
    queryFn: () => leaderboardApi.getTop(10),
  });

  const recentChallenges = challenges?.slice(0, 6) || [];
  const topUsers = leaderboard?.slice(0, 5) || [];

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <h1 className="mb-4 text-4xl font-bold md:text-6xl">
            Master Coding with
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {' '}
              Interactive Challenges
            </span>
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground">
            Practice coding, solve challenges, and improve your skills with our interactive code
            editor platform.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/challenges">
              <Button size="lg" className="flex items-center gap-2">
                Start Coding <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            {!isAuthenticated && (
              <Link to="/register">
                <Button size="lg" variant="outline">
                  Sign Up Free
                </Button>
              </Link>
            )}
          </div>
        </motion.div>

        {/* Stats */}
        <div className="mb-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <Code2 className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{challenges?.length || 0}</p>
                  <p className="text-sm text-muted-foreground">Challenges</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <TrendingUp className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">Realtime</p>
                  <p className="text-sm text-muted-foreground">Interactive editor feedback</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <Trophy className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">24/7</p>
                  <p className="text-sm text-muted-foreground">Available</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Challenges */}
        <div className="mb-12">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-3xl font-bold">Recent Challenges</h2>
            <Link to="/challenges">
              <Button variant="ghost" className="flex items-center gap-2">
                View All <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recentChallenges.map((challenge, index) => (
              <motion.div
                key={challenge.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <ChallengeCard challenge={challenge} />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Leaderboard Preview */}
        {topUsers.length > 0 && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-3xl font-bold">Top Performers</h2>
              <Link to="/leaderboard">
                <Button variant="ghost" className="flex items-center gap-2">
                  View Leaderboard <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {topUsers.map((user, index) => (
                    <motion.div
                      key={user.username}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between rounded-lg p-4 hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-lg font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-semibold">{user.username}</p>
                          <p className="text-sm text-muted-foreground">Level {user.level || 1}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{user.xp || 0} XP</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </MainLayout>
  );
};
