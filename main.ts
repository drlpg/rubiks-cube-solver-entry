// Rubik's Cube solver entry for rubiks-cube-solver-01-run-20261206.
//
// Strategy: Herbert Kociemba's two-phase algorithm (cube.mjs / twophase.mjs,
// the kit's MIT baseline code, NOTICE beside it), driven harder than the
// house baseline: the baseline stops at its FIRST solution of at most 22
// moves, while this driver keeps searching for SHORTER solutions until a
// fixed NODE budget per cube is spent. The search counts nodes, never the
// clock, so both graded runs produce byte-identical outputs.
//
// Budget: 20,000,000 nodes per cube. On the practice set that finds the
// shortest two-phase solutions (20M, 30M and 40M budgets all agree), in
// ~11 s for the whole set including table init, against the 60 s wall.
// A larger budget buys nothing on practice; a smaller one leaves shorter
// solutions unfound. If the budgeted search ever found nothing (it never
// did on practice: first solutions cost at most ~2.6M nodes), a capped
// first-solution search runs as a fallback so the cube still gets an
// answer instead of nothing.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Nodes of two-phase search spent per cube before keeping the best found.
const NODES_PER_CUBE = 20_000_000;
// Fallback cap for the first-solution search, only used if the budgeted
// search found nothing at all.
const FALLBACK_NODES = 50_000_000;
const MAX_LENGTH = 22;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE, first: false });
  if (moves === null) {
    moves = solve(cube, { maxLength: MAX_LENGTH, nodes: FALLBACK_NODES, first: true }).moves;
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
