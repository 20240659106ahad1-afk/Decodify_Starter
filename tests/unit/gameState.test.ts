import { afterEach, describe, expect, it } from 'vitest';
import { bus } from '@/core/EventBus';
import { gameState } from '@/systems/GameState';

describe('GameState keys', () => {
  afterEach(() => gameState.reset());

  it('adds and consumes keys while emitting the HUD update', () => {
    const values: number[] = [];
    const unsubscribe = bus.on('keys:changed', ({ keys }) => values.push(keys));

    gameState.addKey();
    expect(gameState.useKey()).toBe(true);
    expect(gameState.useKey()).toBe(false);
    expect(gameState.keys).toBe(0);
    expect(values).toEqual([1, 0]);

    unsubscribe();
  });

  it('clears keys when entering another level', () => {
    gameState.addKey();
    gameState.startLevel('2-2');

    expect(gameState.keys).toBe(0);
  });

  it('counts successful jumps across levels and resets for a new run', () => {
    const values: number[] = [];
    const unsubscribe = bus.on('jumps:changed', ({ jumps }) => values.push(jumps));

    gameState.recordJump();
    gameState.startLevel('2-3');
    gameState.recordJump();

    expect(gameState.jumps).toBe(2);
    expect(values).toEqual([1, 2]);

    gameState.startRun('1-1');
    expect(gameState.jumps).toBe(0);
    unsubscribe();
  });
});
