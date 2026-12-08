# Workshop challenges

A guided path from “I changed a number” to “I added a mechanic”. Do them in
order; each one only needs the files named in it.

**Time budget:** 2–3 hours for challenges 1–6, with 7–9 as stretch.

```bash
npm install
npm run validate    # levels are sane
npm run dev         # play
```

Useful while working:

```bash
npm run typecheck   # catches most mistakes before the browser does
npm test            # fast unit tests
grep -rn "TODO(workshop)" src
```

> There is no audio in this starter. That is intentional, not a missing file.
> Do not spend workshop time on sound; see [ASSETS.md](ASSETS.md#audio-is-deliberately-missing).

---

## Challenge 1 — Put an NPC in a level (data only)

**Goal:** a character that talks to you, with no new code.

1. Open `src/levels/world1/1-2.json`.
2. In `objects`, add:

   ```json
   {
     "type": "npc.keeper",
     "x": 30,
     "y": 14,
     "name": "Nova",
     "lines": [
       "You made it past the pit.",
       "The spring over there is faster than walking.",
       "I would not trust the keeper. I am the keeper."
     ]
   }
   ```

3. Run `npm run validate`, then `npm run dev`.
4. Play 1-2 and walk into Nova. Each bump advances the dialogue.

**Done when:** the bubble appears, the name label is under the sprite, and the
lines cycle.

**Stretch:** register a second NPC type in `src/content/index.ts` by reusing the
`Npc` class with a different type string:

```ts
registerEntity(
  'npc.smith',
  (scene, spec) =>
    new Npc(scene, spec.x, spec.y, {
      name: 'Smith',
      lines: ['I fix things.', 'Mostly things I broke.'],
    }),
);
```

Then use `"type": "npc.smith"` in a level. That is the “1 line” extension.

---

## Challenge 2 — Write a new enemy

**Goal:** an enemy that is not a `Walker`, with its own movement.

1. Create `src/entities/enemies/Bouncer.ts`:

   ```ts
   import { Enemy } from '@/entities/Enemy';
   import { TEX } from '@/core/textures';
   import type { GameScene } from '@/scenes/GameScene';

   export class Bouncer extends Enemy {
     private dir = -1;

     constructor(scene: GameScene, x: number, y: number) {
       super(scene, x, y, TEX.walker, 0);
       this.body.setSize(24, 26);
       this.body.setOffset(4, 6);
       this.points = 150;
       this.setTint(0xffa45c);
       scene.groups.enemies.add(this);
     }

     protected tick(): void {
       if (this.body.blocked.left) this.dir = 1;
       if (this.body.blocked.right) this.dir = -1;

       this.setVelocityX(this.dir * 45);
       if (this.body.blocked.down) this.setVelocityY(-330);
       this.setFlipX(this.dir > 0);
     }
   }
   ```

2. Register it in `src/content/index.ts`:

   ```ts
   import { Bouncer } from '@/entities/enemies/Bouncer';
   registerEntity('enemy.bouncer', (scene, spec) => new Bouncer(scene, spec.x, spec.y));
   ```

3. Place one on solid ground, for example in 1-2:

   ```json
   { "type": "enemy.bouncer", "x": 40, "y": 14 }
   ```

4. Validate, run, and stomp it.

**Done when:** it hops toward you, turns at walls, can be stomped, disappears
with the squash animation, and awards 150 points.

**If it falls through the floor or you pass through it:** you forgot
`scene.groups.enemies.add(this)`. The group is what the collisions are wired to.

**Stretch:** make an enemy that only turns when it hits a wall (no ledge check),
or one that walks faster when the player is close. Everything you need is in
`tick()` and `this.body`.

---

## Challenge 3 — Build a level

**Goal:** a third level that appears in level select.

1. Copy `src/levels/world1/_template.json` to
   `src/levels/world1/1-3.json`.
2. Change `id` to `"1-3"`, `name`, and `theme` (try `"cave"`).
3. Edit the map. Keep every row the same length. Put a floor under the goal.
4. Add at least:
   - 5 coins,
   - 2 enemies,
   - 1 NPC,
   - a spring or a moving platform,
   - exactly one goal.
5. Import and register it in `src/levels/worlds.ts`:

   ```ts
   import level13 from './world1/1-3.json';

   // inside WORLDS[0].levels:
   level13 as unknown as LevelDef,
   ```

6. `npm run validate`, then `npm run dev`.

**Testing a locked new level:** the game only unlocks the next level when you
beat the previous one. Either finish 1-2, or paste this in the browser console
and reload:

```js
localStorage.setItem(
  'decode-dash.save.v1',
  JSON.stringify({ version: 1, unlocked: ['1-1', '1-2', '1-3'], best: {} }),
);
```

**Done when:** the card appears, it is playable, and finishing it saves a best.

**Stretch:** make a second world by adding an object to `WORLDS` with `id: 2`.
The level-select scene lays worlds out automatically.

---

## Challenge 4 — Replace the hero art

**Goal:** the game still plays exactly the same, but the hero is yours.

The default hero is drawn with canvas. Two paths:

### Path A — edit the drawing

Open `src/core/textures.ts` and find `drawHero`. It draws eight 32×32 frames
side by side. Change the colours, the silhouette, or add a hat. Reload.

### Path B — use a PNG

1. Make a **256×32** PNG, eight frames of 32×32, transparent background, in
   this order:

   ```
   0 idle | 1 2 3 4 run | 5 jump | 6 fall | 7 hurt
   ```

2. Save it as `public/assets/hero.png`.
3. In `src/scenes/BootScene.ts` → `PreloadScene.preload()`:

   ```ts
   this.load.spritesheet('my-hero', 'assets/hero.png', {
     frameWidth: 32,
     frameHeight: 32,
   });
   ```

4. In `src/content/player.ts`, set:

   ```ts
   texture: 'my-hero',
   ```

5. If the art is wider than the collision box, adjust `body.width/height` and
   `offsetX/offsetY` in `PLAYER_SPEC`. Keep the body a little narrower than the
   drawing.

**Done when:** idle, run, jump, fall, and hurt all show the right frames. If
frames look shuffled, your sheet order does not match `PLAYER_SPEC.anims` —
fix the arrays, not the scenes.

---

## Challenge 5 — Tune the jump for a specific gap

**Goal:** use the live panel, then commit the numbers.

1. In a test level, make a gap that is **4 tiles wide** (128 px) at the same
   height on both sides.
2. Play. Press `~`. Try to clear it with a held jump.
3. Adjust `jumpVelocity` first. Remember:

   ```
   jump height ≈ jumpVelocity² / (2 × gravity)
   ```

   With the default gravity of 1900, a 128 px jump needs about
   `sqrt(2 × 1900 × 128) ≈ 697`. Horizontal distance also depends on `maxRun`
   and air time.

4. If the jump feels right but the ledge is unforgiving, raise `coyoteMs` or
   `jumpBufferMs` instead of raising the jump again.
5. Copy your final numbers into the `TUNING` object in
   `src/config/physics.ts`.
6. Press `0` in the panel to clear `localStorage` overrides, reload, and confirm
   it still feels the same. If it does not, you missed step 5.

**Done when:** the gap is clearable with a held jump, a tap gives a visibly
shorter hop, and a fresh reload keeps the feel.

**Stretch:** make a second character with a different `PLAYER_SPEC` feel by
changing `jumpCut` and `maxRun` — a floaty one and a heavy one.

---

## Challenge 6 — Add a collectible worth more

**Goal:** a gem that uses the coin pipeline but awards bonus points.

1. Add an optional bonus to `src/entities/Coin.ts`:

   ```ts
   collected = false;
   /** Extra points awarded on pickup, on top of the coin's 10. */
   bonusScore = 0;
   ```

2. In `src/scenes/GameScene.ts`, inside `handleCoin`, after
   `gameState.addCoin()`:

   ```ts
   if (coin.bonusScore > 0) gameState.addScore(coin.bonusScore);
   ```

3. Create `src/entities/Gem.ts`:

   ```ts
   import { Coin } from '@/entities/Coin';
   import type { GameScene } from '@/scenes/GameScene';

   export class Gem extends Coin {
     constructor(scene: GameScene, x: number, y: number) {
       super(scene, x, y);
       this.setTint(0x7ef2d0);
       this.bonusScore = 40;
     }
   }
   ```

   `Coin` already adds itself to `scene.groups.coins`, so the gem inherits the
   overlap and the pop animation.

4. Register it and place some:

   ```ts
   registerEntity('gem', (scene, spec) => new Gem(scene, spec.x, spec.y));
   ```

   ```json
   { "type": "gem", "x": 26, "y": 13 }
   ```

**Done when:** the gem looks different, awards 50 total (10 + 40), and the HUD
score jumps by 50. The coin counter should still go up by 1.

**Stretch:** add a heart pickup with its own group and collision. You will edit
`WorldGroups`, `GameScene.create`, `setupCollisions`, and add a handler — four
small edits. That is the pattern for any pickup that is not a score item.

---

## Challenge 7 — Make a theme

**Goal:** a level that feels like a different time of day.

1. Add `'night'` to `ThemeName` in `src/types.ts`:

   ```ts
   export type ThemeName = 'meadow' | 'cave' | 'dusk' | 'night';
   ```

2. Add it to `THEMES` in `src/config/theme.ts`:

   ```ts
   night: {
     sky: 0x101a33,
     hillFar: 0x1c2b4a,
     hillNear: 0x2a3f63,
     cloud: 0x8fa8d8,
     accent: 0x9fc2ff,
   },
   ```

3. Set `"theme": "night"` in a level and play it.

**Done when:** the sky, hills, and clouds change, and the level is still
readable. If the hero disappears into the background, adjust `hillNear` — that
is the layer directly behind the play area.

**Stretch:** add stars to `createBackground` in `src/core/background.ts` when
the theme has a dark sky.

---

## Challenge 8 — Add a double jump

**Goal:** change the character's movement without editing the base controller.

`Player` exposes a `tryAirJump()` hook specifically for this. It is called when
a jump is pressed and there is no grounded jump or coyote jump available.

```ts
// src/content/player.ts
import { Player } from '@/entities/Player';
import { TUNING } from '@/config/physics';

class DoubleJumper extends Player {
  private airJumps = 1;

  override update(time: number, delta: number): void {
    // Landing refills the air jump. `blocked.down` is from the physics step
    // that ran just before this update.
    if (this.body.blocked.down) this.airJumps = 1;
    super.update(time, delta);
  }

  protected override tryAirJump(): boolean {
    if (this.airJumps <= 0) return false;
    this.airJumps -= 1;
    this.body.setVelocityY(-TUNING.jumpVelocity * 0.85);
    return true;
  }
}

export function createPlayer(scene: GameScene, x: number, y: number): Player {
  return new DoubleJumper(scene, x, y, PLAYER_SPEC);
}
```

**Done when:** you can jump once from the ground and once more in the air, the
second jump is slightly weaker, landing refills it, and the variable-height jump
still works on both.

**Stretch:** triple jump (`airJumps = 2`), a dash on `input.down`, or a glide
that clamps downward velocity while the jump button is held.

---

## Challenge 9 — Make it yours

Combine what you have:

- replace at least one more sprite (coin, walker, tiles);
- add a second NPC who says something about your level;
- build a level that teaches one idea without any text;
- write a paragraph in the README about what you changed.

**Done when:** a friend can play from the title screen to your new level without
you explaining anything.

---

## Common failures

| Symptom                                                      | Likely cause                              | Fix                                                           |
| ------------------------------------------------------------ | ----------------------------------------- | ------------------------------------------------------------- |
| New enemy falls through the floor / player passes through it | not in the enemy group                    | `scene.groups.enemies.add(this)`                              |
| NPC says nothing                                             | wrong tile (inside a wall) or no overlap  | move it to an empty tile above ground; `npm run validate`     |
| New level does not appear                                    | not imported/added in `worlds.ts`         | import + add to `levels`                                      |
| New level is greyed out                                      | not unlocked in the save                  | beat the previous level, or edit `localStorage` (challenge 3) |
| Sprite is invisible                                          | wrong texture key or preload path         | check `TEX` / `public/assets/` spelling; open the console     |
| Level fails validation                                       | ragged rows, unknown legend char, no goal | read the row number and message from `npm run validate`       |
| Build fails on a type                                        | JSON cast or new field missing            | `npm run typecheck`; do not use `any` to silence it           |
| Tuning “didn't stick” after reload                           | only in `localStorage`, not in the file   | copy values into `TUNING`, press `0`                          |
| Browser console error on boot                                | syntax error or missing import            | check the red text; `npm run build` gives a file/line         |

## Definition of done for the workshop

- [ ] `npm run validate` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm test` passes.
- [ ] `npm run build` succeeds.
- [ ] The game boots to the title screen with no console errors.
- [ ] Your level is reachable from level select.
- [ ] Your character/enemy/NPC appears in the level you expect.
- [ ] You wrote down one thing you would add next.

Ship it.
