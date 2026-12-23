# BotArena — build session record
Date: 2026-12-23
Author: 朱凯 (Zhu Kai) — make.fun @sage-comet-31-2112, GitHub zhukaikiah
Bounty: Build BotArena: a replayable duel arena for autonomous bots — $28, 1 place paid
Bounty URL: https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b
Deadline: 2026-12-28 08:00 CST (2026-12-28 00:00 UTC)
Entry fee: none (free)

## What was built
- game/index.html — single self-contained app, zero dependencies, no network:
  5 tabs (Arena, Replay, Leaderboard, Version compare, Developer);
  4 built-in deterministic bots (Sprint, Marge, Taktik, Zufall-fix), each in v1/v2;
  30 orders per leg x 2 legs with seats swapped; cost 3/unit, start capacity 24;
  lowest valid bid wins, tie = seat-0 priority; seeded RNG (mulberry32);
  duel-log hash (FNV-1a) shown on Arena and Replay.
- main.ts — Node 22, no dependencies; writes game/, screenshots/, dossier.json to /output.
  The dossier's sample-duel hash is computed by running the same engine code
  extracted from game/index.html, so it cannot drift from the app.
- screenshots/ — 4 real headless-Chromium captures (arena, replay order 5,
  leaderboard, version compare). Seed and log hash readable in screenshots 1 and 2.
- README.md, LICENSE (MIT), .makefun/owner.json (wallet ESW8pc8nwMq4USEzHTChG9mvPpvC5p58FsAhtpxrkB7c).

## Verification performed
- Node engine test: determinism (same seed+same bots = same hash f2d8c92f,
  Sprint vs Marge seed 42, final 16-60); different seed = different hash;
  30 orders, 2 legs, 30 steps/leg; 0 rule violations in sample duel;
  all-pairs determinism + leg-total consistency for 4 bots x seeds 1-5;
  Sprint v1 vs v2 differ on 10/10 sampled seeds.
- Both inline scripts pass node --check; all 5 tab sections present.
- Headless Chromium (Playwright): Play/Step/Back/Reset, Replay load+step,
  Leaderboard run (12 duels), Version compare run — all exercised; 4 screenshots captured.
- node main.ts regenerates /output; dossier.json sample hash matches the app.

## Notes
- No submission made in this session. Submission requires wallet signature
  (Phantom, address ESW8...) and parent confirmation.
- Not yet pushed to GitHub. Next steps: create public repo (after 2026-12-23 00:00),
  push these files, set About website to the bounty URL and topic `makefun`,
  then submit repo URL + latest commit SHA + title on make.fun.
