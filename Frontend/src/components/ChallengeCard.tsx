import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './UI/card';
import { Badge } from './UI/badge';
import { DIFFICULTY_BADGES, DIFFICULTY_COLORS } from '@/utils/constants';
import { Challenge } from '@/types/challenge';
import { CheckCircle2 } from 'lucide-react';

interface ChallengeCardProps {
  challenge: Challenge & { isSolved?: boolean };
}

export const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge }) => {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Link to={`/challenges/${challenge.id}`}>
        <Card className="h-full cursor-pointer transition-shadow hover:shadow-lg">
          <CardHeader>
            <div className="flex items-start justify-between">
              <CardTitle className="flex items-center gap-2">
                {challenge.title}
                {challenge.isSolved && <CheckCircle2 className="h-5 w-5 text-green-500" />}
              </CardTitle>
              <Badge className={DIFFICULTY_BADGES[challenge.difficulty]}>
                {challenge.difficulty}
              </Badge>
            </div>
            <CardDescription className="line-clamp-2">
              {challenge.description}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {challenge.acceptanceRate !== undefined && (
                <span>Acceptance: {challenge.acceptanceRate.toFixed(1)}%</span>
              )}
              {challenge.tags && (
                <span className="truncate">Tags: {challenge.tags}</span>
              )}
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
};


