export interface SubmissionResult {
  id?: string;
  input: string;
  expected: string;
  output?: string;
  passed: boolean;
  timeMs?: number;
  error?: string;
  stderr?: string;
}

export interface Submission {
  id: string;
  userId: string;
  challengeId: string;
  challengeTitle?: string;
  language: string;
  code: string;
  passedAllTests: boolean;
  submittedAt: string;
  results?: SubmissionResult[];
  runtime?: number;
  memory?: number;
}

export interface RunSubmissionRequest {
  challengeId: string;
  language: string;
  code: string;
  tests?: Array<{
    input: string;
    expected: string;
  }>;
}

export interface RunSubmissionResponse {
  submissionId: string;
  passedAllTests?: boolean;
  results?: SubmissionResult[];
  runtime?: number;
  memory?: number;
  error?: string;
}


