import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { submissionApi } from '@/api/submissionApi';
import { useAuthStore } from '@/store/authStore';
import { Badge } from '@/components/UI/badge';
import { Button } from '@/components/UI/button';
import { Avatar } from '@/components/UI/Avatar';
import { CheckCircle2, Code } from 'lucide-react';

interface SolutionsTabProps {
  challengeId: string;
}

export const SolutionsTab = ({ challengeId }: SolutionsTabProps) => {
  const { user } = useAuthStore();
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [selectedSolution, setSelectedSolution] = useState<any>(null);

  const { data: solutions, isLoading, error } = useQuery({
    queryKey: ['solutions', challengeId],
    queryFn: async () => {
      console.log('Fetching solutions for challenge:', challengeId);
      try {
        const result = await submissionApi.getSolutions(challengeId);
        console.log('Solutions API result:', result);
        return result;
      } catch (err) {
        console.error('Solutions API error:', err);
        throw err;
      }
    },
    enabled: !!challengeId,
  });

  console.log('Solutions Debug:', { challengeId, solutions, isLoading, error });

  if (isLoading) {
    return (
      <div className="text-center text-muted-foreground py-8">
        <p>Loading solutions...</p>
      </div>
    );
  }

  if (error) {
    console.error('Solutions error:', error);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    return (
      <div className="text-center text-red-500 py-8">
        <p>Error loading solutions: {error.response?.data?.error || error.message || 'Unknown error'}</p>
        <p className="text-sm mt-2">Status: {error.response?.status}</p>
      </div>
    );
  }

  if (!solutions || solutions.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        <p>No solutions available yet</p>
        <p className="text-sm mt-2">Be the first to solve this challenge!</p>
      </div>
    );
  }

  // Group solutions by user
  const groupedByUser = solutions.reduce((acc: any, solution: any) => {
    const userId = solution.userId;
    if (!acc[userId]) {
      acc[userId] = {
        userId,
        username: solution.username,
        profileImage: solution.profileImage,
        solutions: []
      };
    }
    // Keep only the latest solution per language for each user
    const existingIndex = acc[userId].solutions.findIndex((s: any) => s.language === solution.language);
    if (existingIndex >= 0) {
      if (new Date(solution.submittedAt) > new Date(acc[userId].solutions[existingIndex].submittedAt)) {
        acc[userId].solutions[existingIndex] = solution;
      }
    } else {
      acc[userId].solutions.push(solution);
    }
    return acc;
  }, {});

  const userSolutions = Object.values(groupedByUser) as any[];
  
  // Get all available languages
  const allLanguages = [...new Set(solutions.map((s: any) => s.language))];

  if (selectedSolution) {
    return (
      <div className="space-y-4">
        {/* Back Button */}
        <div className="flex items-center gap-2 pb-4 border-b border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedSolution(null)}
          >
            ← Back to Solutions
          </Button>
        </div>

        {/* Selected Solution */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            <div className="flex items-center gap-2">
              <Avatar src={selectedSolution.profileImage} alt={selectedSolution.username} size="sm" />
              <span className="font-medium text-foreground">
                {selectedSolution.userId === user?.id ? 'Your Solution' : selectedSolution.username || 'Anonymous'}
              </span>
              <Badge variant="secondary" className="text-xs">
                {selectedSolution.language}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {new Date(selectedSolution.submittedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          
          <div className="bg-muted rounded-lg p-4">
            <pre className="text-sm font-mono whitespace-pre-wrap overflow-x-auto text-foreground">
              {selectedSolution.code}
            </pre>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Language Filter */}
      <div className="flex items-center gap-2 flex-wrap pb-4 border-b border-border">
        <span className="text-sm font-medium text-foreground">Filter by language:</span>
        <Button
          variant={selectedLanguage === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedLanguage('all')}
        >
          All
        </Button>
        {allLanguages.map((lang: string) => (
          <Button
            key={lang}
            variant={selectedLanguage === lang ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedLanguage(lang)}
          >
            {lang}
          </Button>
        ))}
      </div>

      {/* Solutions List - One row per user */}
      <div className="space-y-3">
        {userSolutions.map((userGroup: any) => {
          // Filter user's solutions by selected language
          const filteredSolutions = selectedLanguage === 'all' 
            ? userGroup.solutions 
            : userGroup.solutions.filter((s: any) => s.language === selectedLanguage);
          
          // Skip user if no solutions match the filter
          if (filteredSolutions.length === 0) return null;
          
          return (
            <div key={userGroup.userId} className="border border-border rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <div className="flex items-center gap-2">
                  <Avatar src={userGroup.profileImage} alt={userGroup.username} size="sm" />
                  <span className="font-medium text-foreground">
                    {userGroup.userId === user?.id ? 'Your Solution' : userGroup.username || 'Anonymous'}
                  </span>
                </div>
              </div>

              {/* Show language tags only */}
              <div className="flex flex-wrap gap-2">
                {filteredSolutions.map((solution: any) => (
                  <Badge 
                    key={solution.language}
                    variant="secondary" 
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                    onClick={() => setSelectedSolution(solution)}
                  >
                    {solution.language}
                  </Badge>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {userSolutions.filter(userGroup => {
        const filteredSolutions = selectedLanguage === 'all' 
          ? userGroup.solutions 
          : userGroup.solutions.filter((s: any) => s.language === selectedLanguage);
        return filteredSolutions.length > 0;
      }).length === 0 && (
        <div className="text-center text-muted-foreground py-8">
          {selectedLanguage === 'all' ? (
            <>
              <p>No solutions available yet</p>
              <p className="text-sm mt-2">Be the first to solve this challenge!</p>
            </>
          ) : (
            <>
              <p>No solutions found for {selectedLanguage}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedLanguage('all')}
                className="mt-2"
              >
                Show all languages
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
};