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
    else if (dirent.isFile() && dirent.name.endsWith('.md')) found.push(child);
  }
}

function stripCode(text) {
  const lines = text.split('\n');
  const kept = [];
  let fence = false;
  for (const line of lines) {
    if (line.trimStart().startsWith('```')) {
      fence = !fence;
      kept.push('');
      continue;
    }
    if (fence) {
      kept.push('');
      continue;
    }
    kept.push(line.replace(/`[^`]*`/g, ''));
  }
  return kept;
}

function cleanTarget(raw) {
  let target = raw.trim();
  if (target.startsWith('<') && target.endsWith('>')) target = target.slice(1, -1);
  target = target.replace(/\s+["'][^"']*["']\s*$/, '');
  return target.trim();
}

function isExternal(target) {
  return (
    target === '' ||
    target.startsWith('#') ||
    target.startsWith('/') ||
    /^[A-Za-z][A-Za-z0-9+.-]*:/.test(target)
  );
}

function checkFile(file, bundleRoot) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = stripCode(text);
  const failures = [];
  const relative = path.relative(bundleRoot, file);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const regex = /!?\[[^\]]*\]\(([^)]+)\)/g;
    let match;
    while ((match = regex.exec(line)) !== null) {
      validate(match[1], file, index + 1, relative, bundleRoot, failures);
    }
    const reference = line.match(/^\s{0,3}\[[^\]]+\]:\s*(\S+)/);
    if (reference) validate(reference[1], file, index + 1, relative, bundleRoot, failures);
  }
  return failures;
}

function validate(raw, file, lineNumber, relative, bundleRoot, failures) {
  const target = cleanTarget(raw);
  if (isExternal(target)) return;
  let clean = target.split('#')[0].split('?')[0];
  try {
    clean = decodeURIComponent(clean);
  } catch {
    failures.push(`${relative}:${lineNumber} -> ${target} (invalid percent encoding)`);
    return;
  }
  if (!clean) return;
  const resolved = path.resolve(path.dirname(file), clean);
  const inside = path.relative(bundleRoot, resolved);
  if (inside.startsWith('..') || path.isAbsolute(inside)) {
    failures.push(`${relative}:${lineNumber} -> ${target} (escapes bundle)`);
    return;
  }
  if (!fs.existsSync(resolved)) {
    failures.push(`${relative}:${lineNumber} -> ${target} (missing)`);
  }
}

function main() {
  const flags = parseFlags(process.argv.slice(2));
  if (flags.help) {
    console.log('Usage: check-links.mjs --bundle <dir>');
    return 0;
  }
  if (!flags.bundle) throw new Error('--bundle is required');
  const bundle = fs.realpathSync(flags.bundle);
  const files = [];
  walk(bundle, files);
  const failures = [];
  for (const file of files.sort()) failures.push(...checkFile(file, bundle));
  for (const failure of failures) console.error(`BROKEN ${failure}`);
  console.log(`Summary: ${files.length} Markdown file(s), ${failures.length} broken link(s)`);
  return failures.length === 0 ? 0 : 1;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`check-links: ${error.message}`);
  process.exitCode = 2;
}
