import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export interface MovingPlatformOptions {
  /** Horizontal travel in tiles. */
  dx?: number;
  /** Vertical travel in tiles. */
  dy?: number;
  /** Average travel speed, px/s. */
  speed?: number;
}

/**
 * A platform that glides back and forth with a tween.
 *
 * The body is kinematic: gravity off, immovable on. The game scene carries the
 * player with `body.deltaX()/deltaY()` while they stand on it — that is the
 * whole trick, and it is the one thing to test if you change this class.
 */
export class MovingPlatform extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  constructor(scene: GameScene, x: number, y: number, options: MovingPlatformOptions = {}) {
    super(scene, x, y, TEX.platform);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.platforms);

    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(96, 18);
    this.body.setOffset(0, 3);

    scene.groups.platforms.add(this);

    const dx = (options.dx ?? 0) * GAME.TILE_SIZE;
    const dy = (options.dy ?? 0) * GAME.TILE_SIZE;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return;

    const speed = Math.max(10, options.speed ?? 80);
    const duration = (distance / speed) * 1000;

    scene.tweens.add({
      targets: this,
      x: x + dx,
      y: y + dy,
      duration,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
