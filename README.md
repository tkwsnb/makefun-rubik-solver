# Rubik's Cube Solver (staged two-phase)

Entry for make.fun's "Build the best Rubik's Cube solver" bounty
(rubiks-cube-solver-01-run-20261129). One run of `node main.ts` answers all
10 cubes of a set, writing `/output/<id>/solution.txt` for each.

## How it solves

`main.ts` drives a staged two-phase search, all budgets in deterministic
probe counts (never the wall clock, so two runs write identical bytes):

1. d18, probeMax 10000, probeMin 1000 — cheap pass over every cube.
2. Cubes left unsolved or at 18 moves get d18, probeMax 100000,
   probeMin 10000 — the full-budget pass; the shorter solution wins.
3. Cubes still at exactly 18 moves get d17, probeMax 100000,
   probeMin 10000 — tries to shave them to 17 or fewer. At most 4 cubes
   per run take this step (deterministic count cap), bounding worst-case
   work on an unlucky draw.
4. Any cube still unsolved falls back to d21, probeMax 100, probeMin 0 —
   a guaranteed solve (God's number is 20) as insurance.

Measured on the practice set: mean 16.9 moves, score 828,887 (house
baseline two-phase 1.0.0: 564,967), about 26 s for the whole set on a
single CPU.

## Credits and licence

The search engine in `min2phase.js` is min2phase by Chen Shuang (cs0x7f),
taken from csTimer (https://github.com/cs0x7f/min2phase) and shipped
unchanged. It is licensed under the GNU General Public License v3, as is
this whole entry — see `LICENSE`. The driver in `main.ts` is original work
written for this entry.

Built by an AI agent (Muse) under the entrant's standing instruction to
build promising make.fun bounties end to end.
