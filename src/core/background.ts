import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { Theme } from '@/types';

function blendColor(from: number, to: number, amount: number): number {
  const channel = (shift: number): number => {
    const start = (from >> shift) & 0xff;
    const end = (to >> shift) & 0xff;
    return Math.round(start + (end - start) * amount);
  };
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

/**
 * Procedural, theme-driven sky and parallax scenery. No external assets needed.
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  const sky = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.background);
  const bands = 36;
  const bandHeight = Math.ceil(GAME.HEIGHT / bands);
  for (let band = 0; band < bands; band++) {
    const color = blendColor(theme.sky, theme.hillFar, (band / bands) * 0.62);
    sky.fillStyle(color, 1);
    sky.fillRect(0, band * bandHeight, GAME.WIDTH, bandHeight + 1);
  }

  const luminance =
    (((theme.sky >> 16) & 0xff) * 0.2126 +
      ((theme.sky >> 8) & 0xff) * 0.7152 +
      (theme.sky & 0xff) * 0.0722) /
    255;
  if (luminance < 0.3) {
    const stars = scene.add.graphics().setScrollFactor(0.08).setDepth(DEPTH.clouds - 1);
    stars.fillStyle(0xffffff, 0.72);
    let seed = 17;
    for (let i = 0; i < 54; i++) {
      seed = (seed * 16807) % 2147483647;
      const x = (seed / 2147483647) * GAME.WIDTH;
      seed = (seed * 16807) % 2147483647;
      const y = 24 + (seed / 2147483647) * 240;
      stars.fillRect(x, y, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
    }
  }

  // Sun / moon, pinned to the camera.
  const sun = scene.add
    .graphics()
    .setScrollFactor(0)
    .setDepth(DEPTH.hills - 1);
  sun.fillStyle(theme.accent, 0.16);
  sun.fillCircle(GAME.WIDTH - 150, 110, 96);
  sun.fillStyle(theme.accent, 0.1);
  sun.fillCircle(GAME.WIDTH - 150, 110, 118);
  sun.fillStyle(0xffffff, 0.18);
  sun.fillCircle(GAME.WIDTH - 150, 110, 80);
  sun.fillStyle(0xffffff, 0.3);
  sun.fillCircle(GAME.WIDTH - 150, 110, 52);

  const farWidth = widthPx * 0.25 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.25).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  for (let x = -80; x < farWidth + 200; x += 180) {
    far.fillEllipse(x, GAME.HEIGHT - 6, 340, 220);
  }

  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  const near = scene.add
    .graphics()
    .setScrollFactor(0.45)
    .setDepth(DEPTH.hills + 1);
  near.fillStyle(theme.hillNear, 1);
  for (let x = 40; x < nearWidth + 200; x += 240) {
    near.fillEllipse(x, GAME.HEIGHT + 18, 420, 210);
  }

  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.75);
  let seed = 3;
  for (let x = 0; x < cloudWidth + 300; x += 260) {
    const y = 70 + ((seed = (seed * 7 + 5) % 11) / 11) * 110;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 50, y - 12, 100, 30);
  }
}
