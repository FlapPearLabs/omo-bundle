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
    else if (dirent.isFile() && dirent.name.endsWith('.jsonc')) found.push(child);
  }
}

function stripJsonc(text) {
  let out = '';
  let inString = false;
  let escaped = false;
  let inLineComment = false;
  let inBlockComment = false;
  for (let index = 0; index < text.length; index += 1) {
    const current = text[index];
    const next = text[index + 1];
    if (inLineComment) {
      if (current === '\n') {
        inLineComment = false;
        out += current;
      }
      continue;
    }
    if (inBlockComment) {
      if (current === '*' && next === '/') {
        inBlockComment = false;
        index += 1;
      }
      continue;
    }
    if (inString) {
      out += current;
      if (escaped) escaped = false;
      else if (current === '\\') escaped = true;
      else if (current === '"') inString = false;
      continue;
    }
    if (current === '"') {
      inString = true;
      out += current;
      continue;
    }
    if (current === '/' && next === '/') {
      inLineComment = true;
      index += 1;
      continue;
    }
    if (current === '/' && next === '*') {
      inBlockComment = true;
      index += 1;
      continue;
    }
    out += current;
  }
  return out.replace(/,\s*([}\]])/g, '$1');
}

function main() {
  const flags = parseFlags(process.argv.slice(2));
  if (flags.help) {
    console.log('Usage: check-jsonc.mjs --bundle <dir>');
    return 0;
  }
  if (!flags.bundle) throw new Error('--bundle is required');
  const bundle = fs.realpathSync(flags.bundle);
  const files = [];
  walk(bundle, files);
  const failures = [];
  for (const file of files.sort()) {
    try {
      JSON.parse(stripJsonc(fs.readFileSync(file, 'utf8')));
      console.log(`PASS ${path.relative(bundle, file)}`);
    } catch (error) {
      failures.push(`${path.relative(bundle, file)}: ${error.message}`);
      console.error(`FAIL ${path.relative(bundle, file)}: ${error.message}`);
    }
  }
  console.log(`Summary: ${files.length - failures.length}/${files.length} JSONC files parsed`);
  return failures.length === 0 ? 0 : 1;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`ERROR ${error.message}`);
  process.exitCode = 2;
}
