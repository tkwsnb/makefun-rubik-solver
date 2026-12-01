// Rubik's Cube solver: staged two-phase search on top of min2phase.
// One run answers every instance in MAKEFUN_INPUT_DIR (default /input),
// writing /output/<id>/solution.txt for each (defaults from the kit starter).
//
// Schedule (all budgets are deterministic probe counts, never the clock,
// so two runs write identical bytes):
//   A. d18, probeMax 10000, probeMin 1000 — cheap pass over every cube.
//   B. If A left a cube unsolved or at 18 moves, d18, probeMax 100000,
//      probeMin 10000 — the full-budget pass. Keeps the shorter solution.
//   C. If the best is still exactly 18 moves, d17, probeMax 100000,
//      probeMin 10000 — tries to shave it to 17 or fewer. At most 4 cubes
//      per run take this step (deterministic count cap), bounding the
//      worst-case work on an unlucky draw.
//   D. If a cube is still unsolved, d21, probeMax 100, probeMin 0 —
//      a guaranteed solve (God's number is 20) as insurance; it never
//      fired on the practice set.
// Measured on the practice set (this VM): mean 16.9 moves, score 828,887,
// about 26 s for the whole set.
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const m2p = require('./min2phase.js');

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const MOVE = /^(?:[URFDLB](?:2|')?)(?:\s+[URFDLB](?:2|')?)*$/;

function movesOf(sol) {
  const s = String(sol).trim();
  if (!s || !MOVE.test(s)) return null;
  return s.split(/\s+/);
}

const search = new m2p.Search();
let d17Tries = 0;

for (const id of readdirSync(I).sort()) {
  const facelet = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  let best = null;

  const a = movesOf(search.solution(facelet, 18, 10000, 1000));
  if (a) best = a;

  if (!best || best.length >= 18) {
    const b = movesOf(search.solution(facelet, 18, 100000, 10000));
    if (b && (!best || b.length < best.length)) best = b;
  }

  if (best && best.length === 18 && d17Tries < 4) {
    d17Tries += 1;
    const c = movesOf(search.solution(facelet, 17, 100000, 10000));
    if (c && c.length < best.length) best = c;
  }

  if (!best) {
    const d = movesOf(search.solution(facelet, 21, 100, 0));
    if (d) best = d;
  }

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best ? best.join(' ') + '\n' : '\n');
}
