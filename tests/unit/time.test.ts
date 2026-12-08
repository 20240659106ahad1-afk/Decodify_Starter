import { describe, expect, it } from 'vitest';
import { formatDuration } from '@/utils/time';

describe('formatDuration', () => {
  it('formats centiseconds and carries into minutes', () => {
    expect(formatDuration(0)).toBe('00:00.00');
    expect(formatDuration(65_432)).toBe('01:05.43');
    expect(formatDuration(3_600_000)).toBe('60:00.00');
  });
});
