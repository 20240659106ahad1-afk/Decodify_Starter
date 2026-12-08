import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export class Checkpoint extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private activated = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.checkpoint);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(24, 42);
    this.body.setOffset(4, 4);
    scene.groups.checkpoints.add(this);
  }

  activate(): boolean {
    if (this.activated) return false;
    this.activated = true;
    this.setTint(0x7ef2d0);
    return true;
  }
}
