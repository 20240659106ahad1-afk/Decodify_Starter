# Decode Dash — a platformer starter kit

A small, **complete** 2D platformer you can read in an afternoon and change in
minutes. It exists so a workshop can go from “I have an idea for a character”
to “it is in the game” without fighting a build system.

Two levels, three lives, coins, stompable enemies, springs, moving platforms,
NPCs with dialogue, a level validator, and a live physics tuning panel.

> **Design rule:** every feature is either _data_ (JSON) or _one small file_ you
> can point at. There is no engine to learn beyond Phaser's basics.

```bash
# Requires Node 22.12+ (22 LTS or 24 LTS recommended)
npm install
npm run dev
```

Open the printed URL, press **Enter**, press **Enter** again, and play.

---

## Controls

| Action               | Keys                          |
| -------------------- | ----------------------------- |
| Move                 | `A` / `D` or `←` / `→`        |
| Jump                 | `Space`, `W`, `Z`, or `↑`     |
| Pause                | `Esc` or `P`                  |
| Restart level        | `R`                           |
| Tuning panel         | `~` (backtick)                |
| Erase saved progress | `R` twice on the title screen |

Touch devices get on-screen buttons automatically.

There is **no audio** in this starter, on purpose. See
[docs/ASSETS.md](docs/ASSETS.md#audio-is-deliberately-missing).

---

## What is in the box

- **1-1 “First Steps”** — movement, jumping, coins, and stompable enemies.
- **1-2 “The Toolkit”** — springs, spikes, a moving platform, and an NPC.
- **`_template.json`** — copy this to start a new level.
- **Generated art** — every sprite, tile, and particle is drawn with canvas at
  boot, so there are no assets to download, attribute, or break.
- **A tuning panel** — change gravity, jump height, acceleration, and more while
  playing; values persist until you reset them.
- **A level validator** — `npm run validate` catches ragged maps, unknown
  legend characters, spawns inside walls, and levels with no goal.
- **Tests** — unit tests for pure logic, plus Playwright smoke tests that boot
  the built game, play, complete a level, and start the next one.

---

## Project map

```
src/
  main.ts                 Phaser config + scene list
  types.ts                shared, Phaser-free data types
  config/                 game size, depth, physics tuning, themes
  core/                   event bus, entity registry, procedural art, animations
  content/                ← YOUR CONTENT LIVES HERE
    index.ts              object type registrations (enemies, NPCs, items)
    player.ts             hero spec + factory
  data/legend.ts          map-character → tile-kind rules
  entities/               Player, Enemy base, Walker, Coin, Npc, Goal, …
  levels/
    worlds.ts             the level list
    world1/*.json         level data
  scenes/                 Boot, Title, LevelSelect, Game, HUD, Pause, Result
  systems/                input, save, run state, level builder
  ui/                     Button, TuningPanel, TouchControls
  utils/                  math, level validation
scripts/validate-levels.ts
tests/unit/               Vitest
tests/e2e/                Playwright smoke test
docs/                     the five guides, starting with CHALLENGES.md
```

---

## Common tasks

| I want to…                | Do this                                                                  |
| ------------------------- | ------------------------------------------------------------------------ |
| Change the hero's look    | Draw a 256×32 sheet and point `PLAYER_SPEC.texture` at it                |
| Change how the hero moves | Subclass `Player` and return it from `createPlayer`                      |
| Add an NPC                | Add an object with `"type": "npc.keeper"` to a level, or register a type |
| Add an enemy              | Copy `Walker`, change its `tick()`, register one line                    |
| Add a level               | Copy `_template.json`, import it, add it to a world                      |
| Change the feel           | Press `~` and drag the numbers, then copy them into `config/physics.ts`  |
| Change the colours        | Edit `src/config/theme.ts` or add a theme                                |
| Add a collectible         | Register a type in `src/content/index.ts`                                |

Full walkthroughs: **[docs/CHALLENGES.md](docs/CHALLENGES.md)**,
**[docs/EXTENDING.md](docs/EXTENDING.md)**,
**[docs/LEVEL_FORMAT.md](docs/LEVEL_FORMAT.md)**,
**[docs/TUNING.md](docs/TUNING.md)**,
**[docs/ASSETS.md](docs/ASSETS.md)**.

---

## Scripts

| Command             | What it does                                                       |
| ------------------- | ------------------------------------------------------------------ |
| `npm run dev`       | Vite dev server with hot reload                                    |
| `npm run build`     | Type-check, then build a static site into `dist/`                  |
| `npm run preview`   | Serve the production build locally                                 |
| `npm run typecheck` | `tsc --noEmit`                                                     |
| `npm test`          | Vitest unit tests                                                  |
| `npm run test:e2e`  | Playwright smoke test (run `npx playwright install chromium` once) |
| `npm run validate`  | Validate every level JSON                                          |
| `npm run format`    | Prettier everything                                                |

The quality gate is strict TypeScript, Prettier, Vitest, and the level
validator. ESLint is intentionally absent — fewer moving parts in a workshop.

---

## Deploying

The build uses `base: './'`, so it works from any path.

**Vercel:** import the repository, keep the defaults (`npm run build`, output
`dist`), deploy. No environment variables, no server, no rewrites.

**Anything else:** run `npm run build` and upload `dist/`. It is static files.

---

## Versions

- Phaser **3.90.0** — pinned on purpose: most Phaser tutorials and examples you
  will find during a workshop match this API.
- Vite 8, TypeScript 5.9, Vitest 5.

If you upgrade Phaser to 4.x, expect breaking changes across scenes and
physics. Do that after the workshop, not during it.

---

## A note for workshop hosts

Read [docs/CHALLENGES.md](docs/CHALLENGES.md) first. It is ordered from “change
a line” to “write a new mechanic”, and each exercise names the one or two files
involved. `grep -rn "TODO(workshop)" src` lists the intended starting points.
