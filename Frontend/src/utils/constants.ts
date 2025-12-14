export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const LANGUAGES = [
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' },
] as const;

export const EDITOR_TEMPLATES: Record<string, string> = {
  python: `# Loading challenge-specific template...`,
  javascript: `// Loading challenge-specific template...`,
  java: `// Loading challenge-specific template...`,
  csharp: `// Loading challenge-specific template...`,
};

export const DIFFICULTIES: Array<'Easy' | 'Medium' | 'Hard'> = ['Easy', 'Medium', 'Hard'];

export const DIFFICULTY_COLORS = {
  Easy: 'text-green-600 dark:text-green-400',
  Medium: 'text-yellow-600 dark:text-yellow-400',
  Hard: 'text-red-600 dark:text-red-400',
};

export const DIFFICULTY_BADGES = {
  Easy: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  Hard: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
};

export const STORAGE_KEYS = {
  THEME: 'theme',
  TOKEN: 'token',
  REFRESH_TOKEN: 'refreshToken',
  USER: 'user',
  EDITOR_CODE: 'editor_code_',
} as const;

