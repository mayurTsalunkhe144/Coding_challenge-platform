import { Link } from 'react-router-dom';
import { Code2, LogOut, Trophy, BookOpen, Shield, Sparkles, Crown } from 'lucide-react';
import { Button } from './UI/button';
import { Avatar } from './UI/Avatar';
import { useAuthStore } from '@/store/authStore';
import { useAuth } from '@/hooks/useAuth';

export const Navbar = () => {
  const { isAuthenticated, user } = useAuthStore();
  const { logout } = useAuth();
  
  console.log('Navbar user data:', user);

  return (
    <nav className="sticky top-0 z-50 w-full">
      {/* Premium Glassmorphism Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/80 via-white/90 to-white/80 dark:from-slate-900/80 dark:via-slate-800/90 dark:to-slate-900/80 backdrop-blur-xl border-b border-white/20 dark:border-slate-700/50 shadow-lg shadow-black/5 dark:shadow-black/20" />
      
      {/* Animated gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-pink-500/5 animate-pulse" />
      
      <div className="relative container mx-auto flex h-20 items-center justify-between px-6">
        {/* Premium Logo */}
        <Link to="/" className="group flex items-center gap-3 transition-all duration-300 hover:scale-105">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-xl shadow-lg">
              <Code2 className="h-7 w-7 text-white" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              CodeEditor
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium tracking-wide">
              Premium Platform
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-2">
          <Link to="/challenges">
            <Button variant="ghost" className="group relative overflow-hidden px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 dark:hover:from-blue-950/30 dark:hover:to-indigo-950/30 hover:shadow-lg hover:shadow-blue-500/20">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <span className="text-slate-700 dark:text-slate-300">Challenges</span>
              </div>
            </Button>
          </Link>
          

          
          {user?.role === 'Admin' && (
            <Link to="/admin">
              <Button variant="ghost" className="group relative overflow-hidden px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-green-50 dark:hover:from-emerald-950/30 dark:hover:to-green-950/30 hover:shadow-lg hover:shadow-emerald-500/20">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center gap-2">
                  <Shield className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-slate-700 dark:text-slate-300">Admin</span>
                </div>
              </Button>
            </Link>
          )}

          {isAuthenticated ? (
            <div className="flex items-center gap-3 ml-4">
              {/* Premium XP Display */}
              <div className="group relative">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity" />
                <div className="relative flex items-center gap-3 px-5 py-2.5 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/50 dark:to-orange-950/50 rounded-2xl border border-yellow-200/50 dark:border-yellow-700/50 shadow-lg backdrop-blur-sm">
                  <div className="relative">
                    <Crown className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                    <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-yellow-500 animate-pulse" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-yellow-700 dark:text-yellow-300">
                      {user?.XP || user?.xp || 0} XP
                    </span>
                    <span className="text-xs text-yellow-600/80 dark:text-yellow-400/80 font-medium">
                      Level {user?.Level || user?.level || 1}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Premium Profile Button */}
              <Link to="/profile">
                <Button variant="ghost" className="group relative overflow-hidden px-4 py-3 rounded-2xl font-semibold transition-all duration-300 hover:bg-gradient-to-r hover:from-slate-50 hover:to-gray-50 dark:hover:from-slate-800/50 dark:hover:to-gray-800/50 hover:shadow-lg hover:shadow-slate-500/20">
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-500/5 to-gray-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative flex items-center gap-3">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-sm opacity-30 group-hover:opacity-50 transition-opacity" />
                      <Avatar src={user?.profileImage} alt={user?.username} size="sm" className="relative ring-2 ring-white/50 dark:ring-slate-700/50" />
                    </div>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      {user?.username}
                    </span>
                  </div>
                </Button>
              </Link>
              
              {/* Premium Logout Button */}
              <Button 
                variant="ghost" 
                onClick={logout} 
                className="group relative overflow-hidden px-4 py-3 rounded-2xl font-semibold transition-all duration-300 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 dark:hover:from-red-950/30 dark:hover:to-pink-950/30 hover:shadow-lg hover:shadow-red-500/20"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center gap-2">
                  <LogOut className="h-5 w-5 text-red-600 dark:text-red-400" />
                  <span className="text-slate-700 dark:text-slate-300">Logout</span>
                </div>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3 ml-4">
              <Link to="/login">
                <Button variant="ghost" className="px-6 py-3 rounded-2xl font-semibold transition-all duration-300 hover:bg-gradient-to-r hover:from-slate-50 hover:to-gray-50 dark:hover:from-slate-800/50 dark:hover:to-gray-800/50 hover:shadow-lg">
                  <span className="text-slate-700 dark:text-slate-300">Login</span>
                </Button>
              </Link>
              <Link to="/register">
                <Button className="group relative overflow-hidden px-6 py-3 rounded-2xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl hover:shadow-blue-500/25 transition-all duration-300 hover:scale-105">
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="relative flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Sign Up
                  </span>
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
