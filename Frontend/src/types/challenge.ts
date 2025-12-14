export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface ChallengeTestCase {
  id?: string;
  input: string;
  expectedOutput: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  starterCode: string;
  tags?: string;
  testCases: ChallengeTestCase[];
  acceptanceRate?: number;
  totalSubmissions?: number;
  passedSubmissions?: number;
  isSolved?: boolean;
}

export interface ChallengeFilters {
  difficulty?: Difficulty;
  tags?: string[];
  search?: string;
  sortBy?: 'newest' | 'mostAccepted';
}


