#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

function parseFlags(argv) {
  const flags = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--bundle') flags.bundle = argv[++index];
    else if (arg === '--help') flags.help = true;
    else throw new Error(`unknown argument: ${arg}`);
  }
  return flags;
}

function walk(dir, found) {
  for (const dirent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (dirent.name === '.git' || dirent.name === 'node_modules') continue;
    const child = path.join(dir, dirent.name);
    if (dirent.isSymbolicLink()) continue;
    if (dirent.isDirectory()) walk(child, found);
    else if (dirent.isFile() && dirent.name.endsWith('.json')) found.push(child);
  }
}

function main() {
  const flags = parseFlags(process.argv.slice(2));
  if (flags.help) {
    console.log('Usage: check-json.mjs --bundle <dir>');
    return 0;
  }
  if (!flags.bundle) throw new Error('--bundle is required');
  const bundle = fs.realpathSync(flags.bundle);
  const files = [];
  walk(bundle, files);
  const failures = [];
  for (const file of files.sort()) {
    try {
      JSON.parse(fs.readFileSync(file, 'utf8'));
      console.log(`PASS ${path.relative(bundle, file)}`);
    } catch (error) {
      failures.push(`${path.relative(bundle, file)}: ${error.message}`);
      console.error(`FAIL ${path.relative(bundle, file)}: ${error.message}`);
    }
  }
  console.log(`Summary: ${files.length - failures.length}/${files.length} JSON files parsed`);
  return failures.length === 0 ? 0 : 1;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`check-json: ${error.message}`);
  process.exitCode = 2;
}
