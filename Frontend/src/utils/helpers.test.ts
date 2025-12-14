import { describe, it, expect } from 'vitest';
import { formatDate, formatTime, formatMemory, cn } from './helpers';

describe('helpers', () => {
  describe('formatDate', () => {
    it('should format a date string', () => {
      const date = '2024-01-15T10:30:00Z';
      const formatted = formatDate(date);
      expect(formatted).toBeTruthy();
      expect(typeof formatted).toBe('string');
    });
  });

  describe('formatTime', () => {
    it('should format milliseconds', () => {
      expect(formatTime(500)).toBe('500ms');
      expect(formatTime(1500)).toBe('1.50s');
    });
  });

  describe('formatMemory', () => {
    it('should format bytes', () => {
      expect(formatMemory(512)).toBe('512B');
      expect(formatMemory(2048)).toBe('2.00KB');
      expect(formatMemory(2097152)).toBe('2.00MB');
    });
  });

  describe('cn', () => {
    it('should merge class names', () => {
      expect(cn('foo', 'bar')).toBe('foo bar');
      expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz');
    });
  });
});


