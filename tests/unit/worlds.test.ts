import { describe, expect, it } from 'vitest';
import { allLevels, nextLevel, WORLDS } from '@/levels/worlds';

describe('world progression', () => {
  it('registers ten World 2 levels after World 1', () => {
    expect(WORLDS[1]?.levels.map((level) => level.id)).toEqual([
      '2-1',
      '2-2',
      '2-3',
      '2-4',
      '2-5',
      '2-6',
      '2-7',
      '2-8',
      '2-9',
      '2-10',
    ]);
    expect(allLevels()).toHaveLength(18);
  });

  it('unlocks World 2 as the next stage after World 1 ends', () => {
    expect(nextLevel('1-8')?.id).toBe('2-1');
    expect(nextLevel('2-10')).toBeUndefined();
  });
});
