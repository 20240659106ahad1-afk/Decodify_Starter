import { Coin } from '@/entities/Coin';
import type { GameScene } from '@/scenes/GameScene';

export class Gem extends Coin {
  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y);
    this.setTint(0x7ef2d0);
    this.bonusScore = 40;
  }
}
