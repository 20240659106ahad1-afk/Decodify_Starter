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

  it('keeps elapsed time across levels and emits timer updates', () => {
    const updates: Array<{ runTimeMs: number; levelTimeMs: number }> = [];
    const unsubscribe = bus.on('timer:changed', (time) => updates.push(time));

    gameState.startRun('1-1');
    gameState.tickRun(50);
    gameState.tickRun(60);
    gameState.startLevel('1-2');

    expect(gameState.runElapsedMs).toBe(110);
    expect(gameState.levelElapsedMs).toBe(0);
    gameState.tickRun(100);
    expect(updates).toEqual([
      { runTimeMs: 110, levelTimeMs: 110 },
      { runTimeMs: 210, levelTimeMs: 100 },
    ]);

    unsubscribe();
  });

  it('offers one adaptive hint after repeated failures in a level', () => {
    gameState.startRun('1-1');
    gameState.loseLife();
    expect(gameState.claimAdaptiveHint()).toBe(false);
    gameState.loseLife();

    expect(gameState.claimAdaptiveHint()).toBe(true);
    expect(gameState.claimAdaptiveHint()).toBe(false);

    gameState.startLevel('1-1');
    expect(gameState.levelFailures).toBe(2);
    expect(gameState.claimAdaptiveHint()).toBe(false);
    gameState.startLevel('1-2');
    expect(gameState.levelFailures).toBe(0);
    expect(gameState.claimAdaptiveHint()).toBe(false);
  });
});
