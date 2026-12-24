[make.fun bounty](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

![make.fun](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)
![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/zhukaikiah/botarena/rank.svg)
![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/zhukaikiah/botarena/reward.svg)

# BotArena — a replayable duel arena for autonomous bots

**Bounty:** [Build BotArena: a replayable duel arena for autonomous bots](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b) — $28, 1 place paid, ends 2026-12-28 08:00 CST (2026-12-28 00:00 UTC). Free entry.

## How to open the app

Open `game/index.html` directly in desktop Chrome. No build step, no network, no server — it is a single self-contained file (HTML + CSS + inline JavaScript, zero dependencies).

To regenerate the submission output (Node 22, no dependencies):

```sh
node main.ts            # writes game/, screenshots/, dossier.json to /output
OUTPUT_DIR=./out node main.ts
```

## What it is

Two autonomous bot strategies bid sealed-bid on 30 delivery orders, twice, with the seats swapped. Same seed + same bots = exactly the same duel log, every time. The seed and a short hash of the duel log are shown on the Arena and Replay screens.

Rules:

- 30 orders per leg; each order needs 1–5 capacity units and pays at most 8–28 points.
- Each bot starts with 24 capacity units. Cost is 3 points per capacity unit.
- A bid is valid only if it is above the bot's cost, not above the price ceiling, and the bot has enough capacity left. Invalid bids count as a pass.
- The lowest valid bid wins the order. On equal bids a fixed seat priority (seat 0) decides.
- The winner spends the capacity and earns its own bid minus its cost.
- Higher total score over both legs wins the duel; equal totals are a draw.

## Screens (5 tabs)

1. **Arena** — choose bot A, bot B and a seed; New duel, Play / Pause, Step forward / back, Reset. Both bids, winner, capacity left and running score are visible per order.
2. **Replay** — load any finished duel from its seed and step through every order; each step explains why the order was won or lost. Seed and log hash are shown.
3. **Leaderboard** — round-robin of all built-in bots (each pair, both seat orders; seeds 1000+), with wins, draws, losses, league points (3 per win, 1 per draw) and average score.
4. **Version compare** — run bot version X and version Y against the same three opponents on the same seeds, show the score difference and list the orders where the result changed.
5. **Developer** — the bot interface, JSON export/import of a full duel log, and adding your own bot in the browser session.

## Built-in bots

| Bot | Behaviour |
| --- | --- |
| **Sprint** | Bids low (cost + 1) to win volume |
| **Marge** | Bids for margin (cost + 4, capped at the ceiling) |
| **Taktik** | Adapts to remaining capacity and orders left |
| **Zufall-fix** | Seeded pseudo-random bids (deterministic per seed) |

Every bot ships in two versions (v1 / v2) for the version-comparison screen.

## Bot interface

A bot is a JavaScript function that receives the visible state and returns a bid (integer) or `null` to pass:

```js
function myBot(state) {
  // state = { order: {size, ceiling}, capacity, costPerUnit: 3,
  //           ordersLeft, myScore, oppScore, rng: () => number in [0,1) }
  const cost = state.order.size * state.costPerUnit;
  if (cost >= state.order.ceiling) return null;  // cannot profit
  return cost + 1;                               // lowest valid bid
}
```

### How to add a bot

- **In the app:** open the Developer tab, paste your function into the “Add your own bot” box, give it a name, press “Add bot”. It is available in Arena / Replay for this browser session.
- **In the source:** add an entry to the `BOTS` array in `game/index.html` with `id`, `name`, `desc`, `v1` and `v2` functions. It must be deterministic: same state → same bid. No I/O, no `Math.random`, no `Date` — use the seeded `rng` from the state if you need randomness.

## Screenshots

- `screenshots/1-arena.png` — live duel in progress (seed + log hash readable)
- `screenshots/2-replay.png` — replay stepped to order 5 (seed + log hash readable)
- `screenshots/3-leaderboard.png` — leaderboard
- `screenshots/4-version-compare.png` — version comparison

## Files

- `game/index.html` — the whole app (root `index.html` just redirects to it)
- `main.ts` — Node 22 entry point; writes `game/`, `screenshots/` and `dossier.json` to `/output`
- `screenshots/` — the 4 screenshots above
- `transcripts/session-2026-12-23-botarena.md` — build record
- `.makefun/owner.json` — owner wallet
- `LICENSE` — MIT

## Verification (2026-12-23)

- Same seed + same bots → identical duel-log hash (`f2d8c92f` for Sprint vs Marge, seed 42, final 16–60); different seed → different hash.
- All-pairs determinism + leg-total consistency checked for all 4 bots × seeds 1–5; 0 rule violations (winning bids always valid, capacity never negative, winner earns bid − cost).
- Play / Step forward / Step back / Reset, Replay load + step, Leaderboard (12 duels) and Version compare all exercised in a real headless browser; the 4 screenshots are real captures from that run.
- `node main.ts` regenerates `/output` with `dossier.json` whose sample-duel hash matches the app exactly.
