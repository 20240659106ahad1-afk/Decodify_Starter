import level11 from './world1/1-1.json';
import level12 from './world1/1-2.json';
import type { LevelDef } from '@/types';

/**
 * The level list.
 *
 * To add a level:
 *   1. copy `world1/_template.json` to `world1/your-level.json`
 *   2. import it below
 *   3. add it to a world's `levels` array
 *
 * That is the whole process. Level select, progression and saving pick it up.
 */
export interface World {
  id: number;
  name: string;
  levels: LevelDef[];
}

export const WORLDS: World[] = [
  {
    id: 1,
    name: 'Meadow World',
    levels: [
      level11 as unknown as LevelDef,
      level12 as unknown as LevelDef,
      // TODO(workshop): add your level here (challenge 3).
    ],
  },
];

export function allLevels(): LevelDef[] {
  return WORLDS.flatMap((world) => world.levels);
}

export function getLevel(id: string): LevelDef | undefined {
  return allLevels().find((level) => level.id === id);
}

export function nextLevel(id: string): LevelDef | undefined {
  const levels = allLevels();
  const index = levels.findIndex((level) => level.id === id);
  return index >= 0 ? levels[index + 1] : undefined;
}

export function levelNumber(id: string): number {
  return allLevels().findIndex((level) => level.id === id) + 1;
}
