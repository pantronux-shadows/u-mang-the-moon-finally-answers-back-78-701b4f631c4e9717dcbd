// The Moon Finally Answers Back — writes one line to <output>/entry.txt.
// Node 22, standard library only, deterministic: no clock, no randomness, no network.

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** What the Moon says back. Plain string literal: the graded artifact is these bytes. */
const LINE =
  "You promised me at 2 a.m. that you'd quit. Your kitchen light came on at 2:40. I have no hobbies.";

const MAX_CHARS = 240;

/** The gate: 1..240 characters, UTF-8 text, not only white space. */
function gateFails(text: string): string | null {
  const chars = [...text].length;
  if (chars < 1) return 'empty';
  if (chars > MAX_CHARS) return `${chars} characters, over ${MAX_CHARS}`;
  if (text.trim() === '') return 'white space only';
  return null;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const problem = gateFails(LINE);
if (problem) {
  console.error(`entry refused by its own gate: ${problem}`);
  process.exit(1);
}
if (Buffer.byteLength(LINE, 'utf8') !== [...LINE].length) {
  console.error('entry is not ASCII: it would lose the fewer-bytes tie-break');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, LINE, 'utf8');

// Read the bytes back and hold them to the same gate the scorer runs.
const written = readFileSync(target);
if (!Buffer.from(LINE, 'utf8').equals(written)) {
  console.error('the file on disk is not the line that was written');
  process.exit(1);
}
const back = written.toString('utf8');
const backProblem = gateFails(back);
if (backProblem) {
  console.error(`the file on disk fails the gate: ${backProblem}`);
  process.exit(1);
}
console.log(`wrote ${target} (${[...back].length} characters, ${written.length} bytes)`);
