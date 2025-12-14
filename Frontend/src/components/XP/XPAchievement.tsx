import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';

interface XPAchievementProps {
  show: boolean;
  level: number;
  xp: number;
  onClose: () => void;
}

export const XPAchievement = ({ show, level, xp, onClose }: XPAchievementProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onClose, 300);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: -50 }}
          className="fixed top-20 right-4 z-50 bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-6 rounded-xl shadow-2xl border-2 border-yellow-300"
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <Trophy className="h-8 w-8" />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute -top-1 -right-1"
              >
                <Star className="h-4 w-4 text-yellow-200" />
              </motion.div>
            </div>
            <div>
              <h3 className="font-bold text-lg">Level Up!</h3>
              <p className="text-yellow-100">
                You reached Level {level}! ({xp} XP)
              </p>
            </div>
            <Zap className="h-6 w-6 text-yellow-200 animate-pulse" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};