import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export class LockedGate extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private opened = false;
  private nextHintAt = 0;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.gate);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.tiles + 2);
    this.body.setSize(26, 56);
    this.body.setOffset(3, 4);
    scene.groups.gates.add(this);
  }

  open(): boolean {
    if (this.opened) return false;
    this.opened = true;
    this.body.enable = false;
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.y - 12,
      duration: 240,
      onComplete: () => this.destroy(),
    });
    return true;
  }

  shouldShowLockedHint(now: number): boolean {
    if (now < this.nextHintAt) return false;
    this.nextHintAt = now + 1400;
    return true;
  }
}
