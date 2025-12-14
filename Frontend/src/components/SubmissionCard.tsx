import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './UI/card';
import { Badge } from './UI/badge';
import { Submission } from '@/types/submission';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

interface SubmissionCardProps {
  submission: Submission;
}

export const SubmissionCard: React.FC<SubmissionCardProps> = ({ submission }) => {
  const statusIcon = submission.passedAllTests ? (
    <CheckCircle2 className="h-5 w-5 text-green-500" />
  ) : (
    <XCircle className="h-5 w-5 text-red-500" />
  );

  const statusBadge = submission.passedAllTests ? (
    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
      Passed
    </Badge>
  ) : (
    <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">Failed</Badge>
  );

  return (
    <motion.div
      whileHover={{ x: 4 }}
      transition={{ duration: 0.2 }}
    >
      <Link to={`/submissions/${submission.id}`}>
        <Card className="cursor-pointer transition-shadow hover:shadow-lg">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                {statusIcon}
                <CardTitle>{submission.challengeTitle || 'Challenge'}</CardTitle>
              </div>
              {statusBadge}
            </div>
            <CardDescription className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatDate(submission.submittedAt)}
              </span>
              <Badge variant="outline">{submission.language}</Badge>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submission.runtime !== undefined && (
              <div className="flex gap-4 text-sm text-muted-foreground">
                <span>Runtime: {submission.runtime}ms</span>
                {submission.memory !== undefined && (
                  <span>Memory: {(submission.memory / 1024).toFixed(2)}KB</span>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
};


