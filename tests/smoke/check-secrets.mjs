#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const BINARY = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.ico', '.pdf', '.zip', '.gz', '.tgz',
  '.sqlite', '.db', '.woff', '.woff2', '.ttf', '.otf', '.mp4', '.mov', '.mp3', '.wasm',
]);

const PATTERNS = [
  { name: 'private-key', regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/ },
  { name: 'openai-key', regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'anthropic-key', regex: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/ },
  { name: 'github-token', regex: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: 'aws-access-key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'slack-token', regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: 'google-api-key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'bearer-token', regex: /\bBearer\s+[A-Za-z0-9._~+/-]{24,}=*/ },
  {
    name: 'secret-assignment',
    regex: /\b(api[_-]?key|secret|token|password|passwd|client[_-]?secret)\b\s*[:=]\s*["'][^"'\s]{16,}["']/i,
  },
];

const PLACEHOLDER = /(example|placeholder|redacted|your[_-]|changeme|xxxx|\.\.\.|<[^>]+>)/i;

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
    else if (dirent.isFile()) found.push(child);
  }
}

function redact(value) {
  return `${value.slice(0, 8)}...`;
}

function main() {
  const flags = parseFlags(process.argv.slice(2));
  if (flags.help) {
    console.log('Usage: check-secrets.mjs --bundle <dir>');
    return 0;
  }
  if (!flags.bundle) throw new Error('--bundle is required');
  const bundle = fs.realpathSync(flags.bundle);
  const files = [];
  walk(bundle, files);
  const findings = [];
  let scanned = 0;
  for (const file of files.sort()) {
    if (BINARY.has(path.extname(file).toLowerCase())) continue;
    const stat = fs.statSync(file);
    if (stat.size > 2 * 1024 * 1024) continue;
    let text;
    try {
      text = fs.readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    if (text.includes('\0')) continue;
    scanned += 1;
    const lines = text.split('\n');
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      for (const pattern of PATTERNS) {
        const match = line.match(pattern.regex);
        if (!match) continue;
        if (pattern.name !== 'private-key' && PLACEHOLDER.test(match[0])) continue;
        findings.push({
          file: path.relative(bundle, file),
          line: index + 1,
          pattern: pattern.name,
          sample: redact(match[0]),
        });
      }
    }
  }
  for (const finding of findings) {
    console.error(`SECRET ${finding.file}:${finding.line} ${finding.pattern} ${finding.sample}`);
  }
  console.log(`Summary: ${scanned} text file(s) scanned, ${findings.length} finding(s)`);
  return findings.length === 0 ? 0 : 1;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`check-secrets: ${error.message}`);
  process.exitCode = 2;
}
