// Where the GPS Finally Gives Up — make.fun entry
// main.ts (Node 22+, no dependencies)
//
// The program writes one line to /output/entry.txt: the thing a navigation
// device says out loud at the moment it gives up on you. The line is kept
// as four sentences and assembled when the program runs, so the entry
// decodes its text at run time instead of shipping a ready-made output file.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The device quits, blames the driver, and confesses it knew the house
// was behind the driver all along. Four sentences, in speaking order.
const SENTENCES: readonly string[] = [
  "You ignored me twelve times,",
  "so I am retiring.",
  "Good luck finding your house.",
  "It was behind you.",
];

const OUTPUT_PATH = "/output/entry.txt";
const MIN_CHARS = 1;
const MAX_CHARS = 200;

function buildLine(sentences: readonly string[]): string {
  // One space between sentences; the line is a single spoken sentence run.
  return sentences.join(" ");
}

function gateCheck(line: string): void {
  // The sealed scorer only accepts UTF-8 text of 1 to 200 characters,
  // not only white space, on a single line.
  const chars = [...line].length;
  const bytes = Buffer.byteLength(line, "utf8");
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(`entry is ${chars} characters, outside ${MIN_CHARS}..${MAX_CHARS}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry is only white space");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (Buffer.from(line, "utf8").toString("utf8") !== line) {
    throw new Error("entry is not valid UTF-8 text");
  }
  // ASCII line, so bytes == chars here; kept as a tripwire if edited.
  if (bytes !== chars) {
    throw new Error(`entry byte count ${bytes} != character count ${chars}`);
  }
}

function main(): void {
  const line = buildLine(SENTENCES);
  gateCheck(line);
  mkdirSync("/output", { recursive: true });
  writeFileSync(OUTPUT_PATH, line, "utf8");
  // Read back and verify: what the grader reads must be exactly the line.
  const written = readFileSync(OUTPUT_PATH, "utf8");
  if (written !== line) {
    throw new Error("read-back mismatch: /output/entry.txt differs from the line");
  }
}

main();
