import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { EDITOR_TEMPLATES } from './constants';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function formatTime(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function formatMemory(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
}

export function getEditorStorageKey(challengeId: string, language: string): string {
  return `editor_code_${challengeId}_${language}`;
}

export function saveEditorCode(challengeId: string, language: string, code: string): void {
  const key = getEditorStorageKey(challengeId, language);
  localStorage.setItem(key, code);
}

export function loadEditorCode(challengeId: string, language: string): string | null {
  const key = getEditorStorageKey(challengeId, language);
  return localStorage.getItem(key);
}

export function getLanguageTemplate(language: string, starterCode?: string, challengeTemplate?: string): string {
  // Prioritize challenge-specific template from API
  if (challengeTemplate && challengeTemplate.trim() !== '') {
    return challengeTemplate;
  }
  // Fallback to database starter code
  if (starterCode && starterCode.trim() !== '') {
    return starterCode;
  }
  // Last resort: generic template
  return EDITOR_TEMPLATES[language] || '';
}

