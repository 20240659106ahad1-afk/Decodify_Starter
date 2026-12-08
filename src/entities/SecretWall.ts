import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export class SecretWall extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private opened = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.secretWall);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.tiles + 1);
    this.setAlpha(0.18);
    this.body.setSize(28, 30);
    this.body.setOffset(2, 1);
    scene.groups.secretWalls.add(this);
  }

  reveal(): boolean {
    if (this.opened) return false;
    this.opened = true;
    this.body.enable = false;
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scale: 1.4,
      duration: 200,
      onComplete: () => this.destroy(),
    });
    return true;
  }
}
