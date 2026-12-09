#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]/g;

function parseFlags(argv) {
  const flags = { min: 1000, max: 2000 };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--bundle') flags.bundle = argv[++index];
    else if (arg === '--file') flags.file = argv[++index];
    else if (arg === '--min') flags.min = Number(argv[++index]);
    else if (arg === '--max') flags.max = Number(argv[++index]);
    else if (arg === '--help') flags.help = true;
    else throw new Error(`unknown argument: ${arg}`);
  }
  return flags;
}

export function estimateTokens(text) {
  const cjkCount = (text.match(CJK) || []).length;
  const ascii = text.replace(CJK, ' ');
  const asciiTokens = Math.ceil(Buffer.byteLength(ascii, 'utf8') / 4);
  return cjkCount + asciiTokens;
}

function main() {
  const flags = parseFlags(process.argv.slice(2));
  if (flags.help) {
    console.log('Usage: check-tokens.mjs (--file <AGENTS.md> | --bundle <dir>) [--min 1000] [--max 2000]');
    return 0;
  }
  if (!Number.isFinite(flags.min) || !Number.isFinite(flags.max) || flags.min > flags.max) {
    throw new Error('--min and --max must be numbers and --min <= --max');
  }
  let file = flags.file;
  if (!file) {
    if (!flags.bundle) throw new Error('--file or --bundle is required');
    file = path.join(flags.bundle, 'AGENTS.md');
  }
  if (!fs.existsSync(file)) throw new Error(`AGENTS.md not found: ${file}`);
  const text = fs.readFileSync(file, 'utf8');
  const bytes = Buffer.byteLength(text, 'utf8');
  const cjk = (text.match(CJK) || []).length;
  const estimate = estimateTokens(text);
  const verdict = estimate >= flags.min && estimate <= flags.max ? 'PASS' : 'FAIL';
  console.log(
    `${verdict} AGENTS.md token estimate: ${estimate} (budget ${flags.min}..${flags.max}, bytes ${bytes}, CJK chars ${cjk}, method=cjk+ceil(ascii_bytes/4))`
  );
  return verdict === 'PASS' ? 0 : 1;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`check-tokens: ${error.message}`);
  process.exitCode = 2;
}
