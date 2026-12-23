/**
 * BotArena — TypeScript entry point (main.ts)
 *
 * make.fun bounty: "Build BotArena: a replayable duel arena for autonomous bots"
 * Bounty: https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b
 * Reward: $28, 1 place paid. Ends 2026-12-28 08:00 CST (2026-12-28 00:00 UTC).
 *
 * What this file does (Node 22, no dependencies, no build step):
 *   node main.ts
 * It writes the submission output to /output (or $OUTPUT_DIR):
 *   /output/game/index.html      — the playable app (copied from game/)
 *   /output/screenshots/*.png    — 4 real screenshots of the app
 *   /output/dossier.json         — build dossier: rules, bots, a sample
 *                                   deterministic duel (seed 42) and its log hash
 *
 * The duel-log hash in dossier.json is computed by running the SAME engine
 * code that ships inside game/index.html (extracted from its first <script>
 * block and executed in a vm sandbox), so the dossier can never drift from
 * the app. The app itself is a single self-contained file: open
 * game/index.html directly in desktop Chrome, no network, no build step.
 *
 * Run:  node main.ts        (Node >= 22, type-stripping runs this directly)
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import * as vm from "node:vm";

export const GAME_TITLE: string = "BotArena";
export const BOUNTY_URL: string = "https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b";
export const SAMPLE_SEED: number = 42;
export const SAMPLE_BOT_A: string = "sprint";
export const SAMPLE_BOT_B: string = "marge";

const repoRoot: string = path.dirname(fileURLToPath(import.meta.url));
const outDir: string = process.env.OUTPUT_DIR || "/output";

function copyDir(src: string, dst: string): void {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function sampleDuel(): Record<string, unknown> {
  const html: string = fs.readFileSync(path.join(repoRoot, "game", "index.html"), "utf8");
  const m: RegExpMatchArray | null = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!m) throw new Error("engine script not found in game/index.html");
  const sandbox: Record<string, unknown> = { module: { exports: {} } };
  vm.createContext(sandbox);
  vm.runInContext(m[1], sandbox);
  const engine = (sandbox.module as { exports: Record<string, unknown> }).exports;
  const runDuel = engine.runDuel as (a: string, b: string, seed: number) => Record<string, unknown>;
  return runDuel(SAMPLE_BOT_A, SAMPLE_BOT_B, SAMPLE_SEED);
}

function main(): void {
  fs.mkdirSync(outDir, { recursive: true });
  copyDir(path.join(repoRoot, "game"), path.join(outDir, "game"));
  copyDir(path.join(repoRoot, "screenshots"), path.join(outDir, "screenshots"));
  const duel: Record<string, unknown> = sampleDuel();
  const dossier: Record<string, unknown> = {
    title: GAME_TITLE,
    bounty: BOUNTY_URL,
    reward: "$28, 1 place paid",
    ends: "2026-12-28T00:00:00Z",
    rules: {
      ordersPerLeg: 30,
      legs: 2,
      startCapacity: 24,
      costPerUnit: 3,
      orderSize: "1-5 capacity units",
      priceCeiling: "8-28 points",
      lowestValidBidWins: true,
      tieBreak: "seat-0 priority",
    },
    bots: ["sprint", "marge", "taktik", "zufall"],
    tabs: ["Arena", "Replay", "Leaderboard", "Version compare", "Developer"],
    sampleDuel: { seed: SAMPLE_SEED, botA: SAMPLE_BOT_A, botB: SAMPLE_BOT_B, totalA: duel.totalA, totalB: duel.totalB, result: duel.result, hash: duel.hash },
    files: ["game/index.html", "screenshots/1-arena.png", "screenshots/2-replay.png", "screenshots/3-leaderboard.png", "screenshots/4-version-compare.png"],
  };
  fs.writeFileSync(path.join(outDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
  console.log("BotArena output written to " + outDir);
  console.log("Sample duel seed " + SAMPLE_SEED + ": " + SAMPLE_BOT_A + " vs " + SAMPLE_BOT_B + " = " + duel.totalA + "-" + duel.totalB + ", hash " + duel.hash);
}

main();
