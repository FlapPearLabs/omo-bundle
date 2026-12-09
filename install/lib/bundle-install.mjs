#!/usr/bin/env node
// omo-bundle install engine.
//
// The four shell entry points (install.sh, uninstall.sh, rollback.sh,
// check-conflicts.sh) all delegate here. The engine reads MANIFEST.json from
// the bundle, never guesses file names, and does a full conflict preflight
// before it writes anything.
//
// Safety contract:
//   - dry-run is the default; --apply is required for any write
//   - a missing MANIFEST.json is a hard error
//   - no symlink component is followed, for reads or writes
//   - every target must stay inside the project root or the temporary HOME
//   - an existing different file is a conflict, never an overwrite
//   - no recursive deletion; uninstall uses unlink and empty-dir rmdir only

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCHEMA_VERSION = 1;
const KINDS = new Set(['agents', 'skill', 'rule', 'hook', 'memory-seed', 'config', 'other']);
const START_MARKER = '<!-- omo-bundle:start -->';
const END_MARKER = '<!-- omo-bundle:end -->';
const IDENTITY_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

class BundleError extends Error {
  constructor(message, exitCode = 2) {
    super(message);
    this.exitCode = exitCode;
  }
}

function fail(message, exitCode = 2) {
  throw new BundleError(message, exitCode);
}

function nowIso() {
  return new Date().toISOString();
}

function lstatOrNull(file) {
  try {
    return fs.lstatSync(file);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function exists(file) {
  return lstatOrNull(file) !== null;
}

function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function sha256File(file) {
  return sha256(fs.readFileSync(file));
}

function sha256OrNull(file) {
  const stat = lstatOrNull(file);
  if (!stat) return null;
  if (stat.isSymbolicLink() || !stat.isFile()) {
    fail(`refusing to read non-regular or symbolic link: ${file}`);
  }
  return sha256File(file);
}

function assertUnder(base, target, label) {
  const rel = path.relative(base, target);
  if (rel === '' || rel.startsWith(`..${path.sep}`) || rel === '..' || path.isAbsolute(rel)) {
    fail(`${label} escapes ${base}: ${target}`);
  }
}

function assertNoSymlinkComponents(base, target) {
  const rel = path.relative(base, target);
  if (rel === '') return;
  if (rel.startsWith(`..${path.sep}`) || rel === '..' || path.isAbsolute(rel)) {
    fail(`path escapes ${base}: ${target}`);
  }
  let current = base;
  for (const part of rel.split(path.sep)) {
    current = path.join(current, part);
    const stat = lstatOrNull(current);
    if (!stat) return;
    if (stat.isSymbolicLink()) {
      fail(`refusing to follow symbolic link: ${current}`, 1);
    }
  }
}

function readJsonFile(file, label) {
  const stat = lstatOrNull(file);
  if (!stat) fail(`${label} not found at ${file}`);
  if (stat.isSymbolicLink()) fail(`${label} is a symbolic link, refusing to read: ${file}`);
  if (!stat.isFile()) fail(`${label} is not a regular file: ${file}`);
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    fail(`${label} is not valid JSON (${file}): ${error.message}`);
  }
  return parsed;
}

function writeTextAtomic(file, text, mode = 0o600) {
  const dir = path.dirname(file);
  const temp = path.join(dir, `.${path.basename(file)}.tmp-${process.pid}-${Date.now()}`);
  fs.writeFileSync(temp, text, { mode });
  fs.renameSync(temp, file);
}

function writeJsonAtomic(file, value) {
  writeTextAtomic(file, `${JSON.stringify(value, null, 2)}\n`, 0o600);
}

function safeRelative(rel, label) {
  if (typeof rel !== 'string' || rel.length === 0) fail(`${label} must be a non-empty string`);
  if (rel.includes('\0') || rel.includes('\n') || rel.includes('\t')) {
    fail(`${label} contains a forbidden control character: ${JSON.stringify(rel)}`);
  }
  if (path.isAbsolute(rel)) fail(`${label} must be relative: ${rel}`);
  const normalized = path.normalize(rel);
  if (normalized !== rel || normalized === '..' || normalized.startsWith(`..${path.sep}`)) {
    fail(`${label} must be a canonical relative path without "..": ${rel}`);
  }
  return rel;
}

function safeGlobalTarget(target, label) {
  if (typeof target !== 'string' || target.length === 0) fail(`${label} must be a non-empty string`);
  if (target.includes('\0') || target.includes('\n') || target.includes('\t')) {
    fail(`${label} contains a forbidden control character`);
  }
  if (!target.startsWith('~/')) fail(`${label} must start with "~/": ${target}`);
  const rest = target.slice(2);
  const normalized = path.normalize(rest);
  if (normalized !== rest || normalized === '..' || normalized.startsWith(`..${path.sep}`)) {
    fail(`${label} must not contain "..": ${target}`);
  }
  return target;
}

function inferKind(source) {
  if (source === 'AGENTS.md') return 'agents';
  if (source.startsWith('skills/')) return 'skill';
  if (source.startsWith('rules/')) return 'rule';
  if (source.startsWith('hooks/')) return 'hook';
  if (source.startsWith('memory/')) return 'memory-seed';
  if (source.startsWith('config/')) return 'config';
  return 'other';
}

function normalizeManifestEntry(raw, index) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    fail(`MANIFEST.json install file #${index + 1} is not an object`);
  }
  const source = raw.source ?? raw.path;
  if (typeof source !== 'string') {
    fail(`MANIFEST.json install file #${index + 1} has no source/path string`);
  }
  safeRelative(source, `MANIFEST.json install file #${index + 1} source`);
  const kind = raw.kind ?? inferKind(source);
  if (!KINDS.has(kind)) {
    fail(`MANIFEST.json install file ${source} has unknown kind "${kind}"`);
  }
  const targets = raw.targets && typeof raw.targets === 'object' ? raw.targets : {};
  const projectTarget = raw.project_target ?? raw.projectTarget ?? targets.project ?? null;
  const globalTarget = raw.global_target ?? raw.globalTarget ?? targets.global ?? null;
  if (projectTarget === null && globalTarget === null) {
    fail(`MANIFEST.json install file ${source} declares no project or global target`);
  }
  if (projectTarget !== null) safeRelative(projectTarget, `project target of ${source}`);
  if (globalTarget !== null) {
    if (kind === 'memory-seed') {
      if (!globalTarget.includes('{memory_identity}')) {
        fail(`global memory-seed target must contain {memory_identity}: ${source}`);
      }
      const probe = globalTarget.replaceAll('{memory_identity}', 'probe');
      safeGlobalTarget(probe, `global target of ${source}`);
    } else {
      if (globalTarget.includes('{')) {
        fail(`global target of ${source} contains an unsupported placeholder: ${globalTarget}`);
      }
      safeGlobalTarget(globalTarget, `global target of ${source}`);
    }
  }
  return { source, kind, projectTarget, globalTarget };
}

function loadManifest(bundleDir) {
  if (!fs.existsSync(bundleDir)) fail(`bundle directory not found: ${bundleDir}`);
  const bundleRoot = fs.realpathSync(bundleDir);
  const manifestPath = path.join(bundleRoot, 'MANIFEST.json');
  if (!exists(manifestPath)) {
    fail(
      `MANIFEST.json not found at ${manifestPath}. ` +
        'Refusing to install a partial bundle: the manifest is the only file list this installer trusts.'
    );
  }
  const manifest = readJsonFile(manifestPath, 'MANIFEST.json');
  if (manifest.schema_version !== SCHEMA_VERSION) {
    fail(`MANIFEST.json schema_version must be ${SCHEMA_VERSION}, got ${JSON.stringify(manifest.schema_version)}`);
  }
  if (typeof manifest.bundle !== 'string' || manifest.bundle.length === 0) {
    fail('MANIFEST.json must declare a non-empty "bundle"');
  }
  if (typeof manifest.version !== 'string' || manifest.version.length === 0) {
    fail('MANIFEST.json must declare a non-empty "version"');
  }
  const rawFiles = Array.isArray(manifest.install?.files)
    ? manifest.install.files
    : Array.isArray(manifest.files)
      ? manifest.files
      : null;
  if (!rawFiles || rawFiles.length === 0) {
    fail('MANIFEST.json has no install file list; expected "install.files[]" or "files[]"');
  }
  const entries = rawFiles.map(normalizeManifestEntry);
  for (const entry of entries) {
    const sourceAbs = path.resolve(bundleRoot, entry.source);
    assertUnder(bundleRoot, sourceAbs, `source of ${entry.source}`);
    const stat = lstatOrNull(sourceAbs);
    if (!stat) fail(`manifest source is missing: ${entry.source}`);
    if (stat.isSymbolicLink()) fail(`manifest source is a symbolic link, refusing to install: ${entry.source}`);
    if (!stat.isFile()) fail(`manifest source is not a regular file: ${entry.source}`);
    entry.sourceAbs = sourceAbs;
    entry.sourceSha256 = sha256File(sourceAbs);
  }
  return {
    bundleRoot,
    manifestPath,
    bundle: manifest.bundle,
    version: manifest.version,
    entries,
  };
}

function parseFlags(argv) {
  const flags = {};
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') {
      flags.help = true;
      continue;
    }
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    let key;
    let value;
    const equals = arg.indexOf('=');
    if (equals !== -1) {
      key = arg.slice(2, equals);
      value = arg.slice(equals + 1);
    } else {
      key = arg.slice(2);
      const next = argv[index + 1];
      if (next !== undefined && !next.startsWith('--')) {
        value = next;
        index += 1;
      } else {
        value = true;
      }
    }
    if (Object.prototype.hasOwnProperty.call(flags, key)) fail(`duplicate flag --${key}`);
    flags[key] = value;
  }
  return { flags, positional };
}

function parseMode(flags) {
  const mode = flags.mode;
  if (mode !== 'project' && mode !== 'global') {
    fail('--mode must be "project" or "global"');
  }
  return mode;
}

function booleanFlag(flags, key) {
  const value = flags[key];
  if (value === undefined) return false;
  if (value === true) return true;
  fail(`--${key} does not take a value`);
}

function stringFlag(flags, key, required = false) {
  const value = flags[key];
  if (value === undefined) {
    if (required) fail(`--${key} is required`);
    return null;
  }
  if (value === true || value === '') fail(`--${key} requires a value`);
  return value;
}

function resolveRoot(flags, mode) {
  if (mode === 'global') {
    if (flags.root !== undefined) fail('--root is only valid with --mode project; global mode always uses $HOME');
    const home = process.env.HOME;
    if (!home) fail('HOME is not set; refusing a global install without a home directory');
    if (!fs.existsSync(home)) fail(`HOME does not exist: ${home}`);
    const real = fs.realpathSync(home);
    const stat = fs.statSync(real);
    if (!stat.isDirectory()) fail(`HOME is not a directory: ${real}`);
    return { root: real, home: real };
  }
  const root = stringFlag(flags, 'root', true);
  if (!fs.existsSync(root)) fail(`project root does not exist: ${root}`);
  const real = fs.realpathSync(root);
  if (!fs.statSync(real).isDirectory()) fail(`project root is not a directory: ${real}`);
  return { root: real, home: null };
}

function identityFromFlags(flags, mode) {
  const identity = stringFlag(flags, 'memory-identity', false);
  if (identity === null) {
    if (mode === 'project' && flags['memory-identity'] !== undefined) {
      fail('--memory-identity is only valid with --mode global');
    }
    return null;
  }
  if (mode !== 'global') fail('--memory-identity is only valid with --mode global');
  if (!IDENTITY_RE.test(identity) || identity === '.' || identity === '..') {
    fail(`invalid --memory-identity "${identity}": use letters, digits, dot, dash or underscore`);
  }
  return identity;
}

function resolveEntryTarget(entry, context) {
  const raw = context.mode === 'project' ? entry.projectTarget : entry.globalTarget;
  if (raw === null) return null;
  let target = raw;
  if (context.mode === 'global' && entry.kind === 'memory-seed') {
    if (!context.memoryIdentity) {
      fail('--memory-identity is required to resolve a global memory-seed target');
    }
    target = target.replaceAll('{memory_identity}', context.memoryIdentity);
  }
  let absolute;
  let display;
  if (context.mode === 'project') {
    absolute = path.resolve(context.root, target);
    display = target;
  } else {
    absolute = path.resolve(context.root, target.slice(2));
    display = target;
  }
  assertUnder(context.root, absolute, `target of ${entry.source}`);
  return { absolute, display };
}

function defaultReceiptPath(context) {
  return context.mode === 'project'
    ? path.join(context.root, '.omo', 'omo-bundle-install.json')
    : path.join(context.root, '.omo', 'agent', 'omo-bundle-install.json');
}

function readReceipt(receiptPath) {
  const receipt = readJsonFile(receiptPath, 'install receipt');
  if (receipt.schema_version !== SCHEMA_VERSION) {
    fail(`receipt schema_version must be ${SCHEMA_VERSION}: ${receiptPath}`);
  }
  if (receipt.mode !== 'project' && receipt.mode !== 'global') {
    fail(`receipt has invalid mode: ${receiptPath}`);
  }
  if (typeof receipt.root !== 'string' || !path.isAbsolute(receipt.root)) {
    fail(`receipt root must be absolute: ${receiptPath}`);
  }
  if (!fs.existsSync(receipt.root)) {
    fail(`receipt root does not exist: ${receipt.root}`);
  }
  if (fs.realpathSync(receipt.root) !== receipt.root) {
    fail(`receipt root is not a canonical path: ${receipt.root}`);
  }
  if (receipt.backup_root !== null && receipt.backup_root !== undefined) {
    if (typeof receipt.backup_root !== 'string' || !path.isAbsolute(receipt.backup_root)) {
      fail(`receipt backup_root must be absolute: ${receiptPath}`);
    }
    assertUnder(receipt.root, receipt.backup_root, 'receipt backup_root');
  }
  if (!Array.isArray(receipt.files)) fail(`receipt has no files array: ${receiptPath}`);
  const seen = new Set();
  for (const entry of receipt.files) {
    if (!entry || typeof entry !== 'object') fail(`receipt contains a non-object file entry: ${receiptPath}`);
    if (typeof entry.target !== 'string' || !path.isAbsolute(entry.target)) {
      fail(`receipt file target must be absolute: ${receiptPath}`);
    }
    if (seen.has(entry.target)) fail(`receipt contains a duplicate target: ${entry.target}`);
    seen.add(entry.target);
    if (entry.action !== 'create' && entry.action !== 'append-block' && entry.action !== 'replace') {
      fail(`receipt file has unknown action "${entry.action}": ${entry.target}`);
    }
    if (typeof entry.post_sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(entry.post_sha256)) {
      fail(`receipt file has invalid post_sha256: ${entry.target}`);
    }
    if (entry.action === 'append-block' && !/^[0-9a-f]{64}$/.test(entry.block_sha256 || '')) {
      fail(`receipt append-block entry has invalid block_sha256: ${entry.target}`);
    }
    if (entry.pre_sha256 !== null && entry.pre_sha256 !== undefined && !/^[0-9a-f]{64}$/.test(entry.pre_sha256)) {
      fail(`receipt file has invalid pre_sha256: ${entry.target}`);
    }
    if (entry.backup !== null && entry.backup !== undefined && !path.isAbsolute(entry.backup)) {
      fail(`receipt backup path must be absolute: ${entry.target}`);
    }
    if (entry.pre_sha256 && !entry.backup) {
      fail(`receipt has pre_sha256 without a backup: ${entry.target}`);
    }
    if (entry.action === 'replace' && !entry.backup) {
      fail(`receipt replace entry has no backup: ${entry.target}`);
    }
  }
  if (!Array.isArray(receipt.directories_created)) receipt.directories_created = [];
  if (!Array.isArray(receipt.backups)) receipt.backups = [];
  if (!Array.isArray(receipt.skipped)) receipt.skipped = [];
  return receipt;
}

function blockText(sourceText) {
  let content = sourceText;
  if (!content.endsWith('\n')) content += '\n';
  return `${START_MARKER}\n${content}${END_MARKER}\n`;
}

function blockStatus(target, sourceFile) {
  const sourceText = fs.readFileSync(sourceFile, 'utf8');
  const wantedBlock = blockText(sourceText);
  const stat = lstatOrNull(target);
  if (!stat) return { status: 'appended', block: wantedBlock, fileSha256: null };
  if (stat.isSymbolicLink()) fail(`refusing to follow symbolic link: ${target}`, 1);
  if (!stat.isFile()) fail(`target is not a regular file: ${target}`, 1);
  const text = fs.readFileSync(target, 'utf8');
  const lines = text.split('\n');
  const starts = lines.reduce((count, line) => count + (line === START_MARKER ? 1 : 0), 0);
  const ends = lines.reduce((count, line) => count + (line === END_MARKER ? 1 : 0), 0);
  if (starts === 0 && ends === 0) {
    return { status: 'appended', block: wantedBlock, fileSha256: sha256File(target) };
  }
  if (starts !== 1 || ends !== 1) {
    return { status: 'malformed', reason: `expected exactly one start/end marker, found ${starts}/${ends}` };
  }
  const startIndex = lines.indexOf(START_MARKER);
  const endIndex = lines.indexOf(END_MARKER);
  if (endIndex < startIndex) {
    return { status: 'malformed', reason: 'end marker appears before start marker' };
  }
  const current = `${lines.slice(startIndex, endIndex + 1).join('\n')}\n`;
  if (current === wantedBlock) {
    return { status: 'unchanged', block: wantedBlock, fileSha256: sha256File(target) };
  }
  return { status: 'replaced', block: wantedBlock, fileSha256: sha256File(target) };
}

function applyBlock(target, sourceFile) {
  const sourceText = fs.readFileSync(sourceFile, 'utf8');
  const wantedBlock = blockText(sourceText);
  const stat = lstatOrNull(target);
  if (!stat) {
    writeTextAtomic(target, wantedBlock, 0o644);
    return {
      status: 'appended',
      blockSha256: sha256(wantedBlock),
      fileSha256: sha256File(target),
    };
  }
  if (stat.isSymbolicLink()) fail(`refusing to follow symbolic link: ${target}`, 1);
  if (!stat.isFile()) fail(`target is not a regular file: ${target}`, 1);
  const original = fs.readFileSync(target, 'utf8');
  const lines = original.split('\n');
  const starts = lines.reduce((count, line) => count + (line === START_MARKER ? 1 : 0), 0);
  const ends = lines.reduce((count, line) => count + (line === END_MARKER ? 1 : 0), 0);

  let next;
  let status;
  if (starts === 0 && ends === 0) {
    const prefix = original.length > 0 && !original.endsWith('\n') ? `${original}\n` : original;
    next = `${prefix}${wantedBlock}`;
    status = 'appended';
  } else {
    if (starts !== 1 || ends !== 1) {
      fail(`malformed omo-bundle markers in ${target}: found ${starts} start and ${ends} end markers`, 1);
    }
    const startIndex = lines.indexOf(START_MARKER);
    const endIndex = lines.indexOf(END_MARKER);
    if (endIndex < startIndex) fail(`end marker appears before start marker in ${target}`, 1);
    const current = `${lines.slice(startIndex, endIndex + 1).join('\n')}\n`;
    if (current === wantedBlock) {
      return {
        status: 'unchanged',
        blockSha256: sha256(wantedBlock),
        fileSha256: sha256File(target),
      };
    }
    const before = lines.slice(0, startIndex).join('\n');
    const after = lines.slice(endIndex + 1).join('\n');
    let built = '';
    if (before.length > 0) built += before.endsWith('\n') ? before : `${before}\n`;
    built += wantedBlock;
    if (after.length > 0) built += after.endsWith('\n') ? after : `${after}\n`;
    next = built;
    status = 'replaced';
  }
  if (next === original) {
    return { status: 'unchanged', blockSha256: sha256(wantedBlock), fileSha256: sha256File(target) };
  }
  const mode = stat.mode & 0o777;
  writeTextAtomic(target, next, mode);
  return {
    status,
    blockSha256: sha256(wantedBlock),
    fileSha256: sha256File(target),
  };
}

function removeBlock(target, expectedBlockSha256, apply) {
  const stat = lstatOrNull(target);
  if (!stat) return { status: 'missing' };
  if (stat.isSymbolicLink()) return { status: 'symlink-refused' };
  if (!stat.isFile()) return { status: 'not-a-file' };
  const text = fs.readFileSync(target, 'utf8');
  const lines = text.split('\n');
  const starts = lines.reduce((count, line) => count + (line === START_MARKER ? 1 : 0), 0);
  const ends = lines.reduce((count, line) => count + (line === END_MARKER ? 1 : 0), 0);
  if (starts === 0 && ends === 0) return { status: 'not-found' };
  if (starts !== 1 || ends !== 1) return { status: 'modified', reason: 'marker count is not 1/1' };
  const startIndex = lines.indexOf(START_MARKER);
  const endIndex = lines.indexOf(END_MARKER);
  if (endIndex < startIndex) return { status: 'modified', reason: 'end marker before start marker' };
  const block = `${lines.slice(startIndex, endIndex + 1).join('\n')}\n`;
  if (sha256(block) !== expectedBlockSha256) {
    return { status: 'modified', reason: 'block content differs from the install receipt' };
  }
  const before = lines.slice(0, startIndex).join('\n');
  const after = lines.slice(endIndex + 1).join('\n');
  let next = before;
  if (before.length > 0) next += '\n';
  next += after;
  if (after.length > 0 && !after.endsWith('\n')) next += '\n';
  if (next === text) return { status: 'removed', noChange: true };
  if (apply) writeTextAtomic(target, next, stat.mode & 0o777);
  return { status: 'removed' };
}

function diffText(source, target) {
  const result = spawnSync('diff', ['-u', source, target], { encoding: 'utf8' });
  if (result.error) return null;
  const lines = `${result.stdout || ''}`.split('\n');
  return lines.slice(0, 80).join('\n').trimEnd();
}

function planProjectAgents(entry, target, context, existingByTarget, flags) {
  const items = [];
  const skipped = [];
  const conflicts = [];
  const stat = lstatOrNull(target.absolute);
  if (!stat) {
    return {
      items: [makeCreateItem(entry, target, existingByTarget)],
      skipped,
      conflicts,
    };
  }
  if (stat.isSymbolicLink()) {
    conflicts.push({ target: target.absolute, source: entry.source, message: 'target is a symbolic link' });
    return { items, skipped, conflicts };
  }
  if (!stat.isFile()) {
    conflicts.push({ target: target.absolute, source: entry.source, message: 'target exists and is not a regular file' });
    return { items, skipped, conflicts };
  }
  if (sha256File(target.absolute) === entry.sourceSha256) {
    return {
      items: [makeSkipItem(entry, target, 'identical', existingByTarget, sha256File(target.absolute))],
      skipped,
      conflicts,
    };
  }
  const overrideAbsolute = path.join(context.root, 'AGENTS.override.md');
  const overrideTarget = { absolute: overrideAbsolute, display: 'AGENTS.override.md' };
  skipped.push({ target: target.absolute, reason: 'existing-different-using-override' });
  const overrideStat = lstatOrNull(overrideAbsolute);
  if (!overrideStat) {
    items.push(makeCreateItem(entry, overrideTarget, existingByTarget));
    return { items, skipped, conflicts };
  }
  if (overrideStat.isSymbolicLink()) {
    conflicts.push({
      target: overrideAbsolute,
      source: entry.source,
      message: 'AGENTS.override.md is a symbolic link',
    });
    return { items, skipped, conflicts };
  }
  if (!overrideStat.isFile()) {
    conflicts.push({
      target: overrideAbsolute,
      source: entry.source,
      message: 'AGENTS.override.md exists and is not a regular file',
    });
    return { items, skipped, conflicts };
  }
  const overrideHash = sha256File(overrideAbsolute);
  if (overrideHash === entry.sourceSha256) {
    items.push(makeSkipItem(entry, overrideTarget, 'identical', existingByTarget, overrideHash));
  } else {
    conflicts.push({
      target: overrideAbsolute,
      source: entry.source,
      message: 'AGENTS.override.md exists with different content',
      diff: diffText(entry.sourceAbs, overrideAbsolute),
    });
  }
  return { items, skipped, conflicts };
}

function makeCreateItem(entry, target, existingByTarget) {
  const prior = existingByTarget.get(target.absolute);
  return {
    action: 'create',
    entry,
    target,
    preSha256: prior ? prior.pre_sha256 : null,
    prior,
  };
}

function makeSkipItem(entry, target, reason, existingByTarget, currentHash) {
  const prior = existingByTarget.get(target.absolute);
  const owned = prior && prior.post_sha256 === currentHash ? prior : null;
  return {
    action: 'skip',
    entry,
    target,
    reason: owned ? reason : `${reason}-unowned`,
    prior: owned,
  };
}

function planInstall(manifest, context, flags) {
  const withHooks = booleanFlag(flags, 'with-hooks');
  const withMemorySeed = booleanFlag(flags, 'with-memory-seed');
  const receiptPath = defaultReceiptPath(context);
  let existing = null;
  if (exists(receiptPath)) {
    existing = readReceipt(receiptPath);
    if (existing.mode !== context.mode) {
      fail(`existing receipt at ${receiptPath} is for mode ${existing.mode}, not ${context.mode}`);
    }
    if (existing.root !== context.root) {
      fail(`existing receipt at ${receiptPath} belongs to ${existing.root}, not ${context.root}`);
    }
  }
  const existingByTarget = new Map();
  if (existing) {
    for (const file of existing.files) existingByTarget.set(file.target, file);
  }

  const items = [];
  const skipped = [];
  const conflicts = [];
  const targetOwners = new Map();

  for (const entry of manifest.entries) {
    const rawTarget = context.mode === 'project' ? entry.projectTarget : entry.globalTarget;
    if (!rawTarget) {
      skipped.push({ target: `${context.mode} target for ${entry.source}`, reason: `no-${context.mode}-target` });
      continue;
    }
    if (entry.kind === 'hook' && !withHooks) {
      skipped.push({ target: rawTarget, reason: 'not-requested' });
      continue;
    }
    if (entry.kind === 'memory-seed' && !withMemorySeed) {
      skipped.push({ target: rawTarget, reason: 'not-requested' });
      continue;
    }
    let target;
    try {
      target = resolveEntryTarget(entry, context);
    } catch (error) {
      if (!(error instanceof BundleError)) throw error;
      conflicts.push({ target: rawTarget, source: entry.source, message: error.message });
      continue;
    }
    if (!target) {
      skipped.push({ target: `${context.mode} target for ${entry.source}`, reason: `no-${context.mode}-target` });
      continue;
    }
    if (targetOwners.has(target.absolute)) {
      conflicts.push({
        target: target.absolute,
        source: entry.source,
        message: `duplicate target also used by ${targetOwners.get(target.absolute)}`,
      });
      continue;
    }
    targetOwners.set(target.absolute, entry.source);

    try {
      assertNoSymlinkComponents(context.root, target.absolute);
    } catch (error) {
      if (!(error instanceof BundleError)) throw error;
      conflicts.push({ target: target.absolute, source: entry.source, message: error.message });
      continue;
    }

    if (entry.kind === 'agents' && context.mode === 'project') {
      const planned = planProjectAgents(entry, target, context, existingByTarget, flags);
      items.push(...planned.items);
      skipped.push(...planned.skipped);
      conflicts.push(...planned.conflicts);
      continue;
    }

    if (entry.kind === 'agents' && context.mode === 'global') {
      let status;
      try {
        status = blockStatus(target.absolute, entry.sourceAbs);
      } catch (error) {
        if (!(error instanceof BundleError)) throw error;
        conflicts.push({ target: target.absolute, source: entry.source, message: error.message });
        continue;
      }
      if (status.status === 'malformed') {
        conflicts.push({ target: target.absolute, source: entry.source, message: status.reason });
        continue;
      }
      if (status.status === 'unchanged') {
        items.push(makeSkipItem(entry, target, 'identical', existingByTarget, status.fileSha256));
        continue;
      }
      const prior = existingByTarget.get(target.absolute);
      items.push({
        action: 'append-block',
        entry,
        target,
        preSha256: prior ? prior.pre_sha256 ?? null : status.fileSha256,
        prior,
      });
      continue;
    }

    const stat = lstatOrNull(target.absolute);
    if (!stat) {
      items.push(makeCreateItem(entry, target, existingByTarget));
      continue;
    }
    if (stat.isSymbolicLink()) {
      conflicts.push({ target: target.absolute, source: entry.source, message: 'target is a symbolic link' });
      continue;
    }
    if (!stat.isFile()) {
      conflicts.push({ target: target.absolute, source: entry.source, message: 'target exists and is not a regular file' });
      continue;
    }
    const currentHash = sha256File(target.absolute);
    if (currentHash === entry.sourceSha256) {
      items.push(makeSkipItem(entry, target, 'identical', existingByTarget, currentHash));
      continue;
    }
    conflicts.push({
      target: target.absolute,
      source: entry.source,
      message: 'target exists with different content',
      diff: diffText(entry.sourceAbs, target.absolute),
    });
  }

  conflicts.push(...checkSkillDirectories(manifest, context, items));
  return { receiptPath, existing, items, skipped, conflicts };
}

function listTree(dir) {
  const found = [];
  for (const dirent of fs.readdirSync(dir, { withFileTypes: true })) {
    const child = path.join(dir, dirent.name);
    if (dirent.isSymbolicLink()) {
      found.push(child);
    } else if (dirent.isDirectory()) {
      found.push(...listTree(child));
    } else {
      found.push(child);
    }
  }
  return found;
}

function checkSkillDirectories(manifest, context, items) {
  const conflicts = [];
  const groups = new Map();
  for (const entry of manifest.entries) {
    if (entry.kind !== 'skill') continue;
    let target;
    try {
      target = resolveEntryTarget(entry, context);
    } catch {
      continue;
    }
    if (!target) continue;
    const dir = path.dirname(target.absolute);
    if (!groups.has(dir)) groups.set(dir, new Set());
    groups.get(dir).add(target.absolute);
  }
  for (const [dir, declared] of groups.entries()) {
    const stat = lstatOrNull(dir);
    if (!stat) continue;
    if (stat.isSymbolicLink()) {
      conflicts.push({ target: dir, source: 'skill directory', message: 'skill directory is a symbolic link' });
      continue;
    }
    if (!stat.isDirectory()) {
      conflicts.push({ target: dir, source: 'skill directory', message: 'skill path exists and is not a directory' });
      continue;
    }
    const extras = listTree(dir).filter((file) => !declared.has(file));
    if (extras.length > 0) {
      conflicts.push({
        target: dir,
        source: 'skill directory',
        message: `skill directory contains files the manifest does not own: ${extras.map((f) => path.relative(dir, f)).join(', ')}`,
      });
    }
  }
  return conflicts;
}

function ensureDirTracked(dir, context, directories) {
  const rel = path.relative(context.root, dir);
  if (rel === '') return;
  if (rel.startsWith(`..${path.sep}`) || rel === '..' || path.isAbsolute(rel)) {
    fail(`directory escapes ${context.root}: ${dir}`);
  }
  let current = context.root;
  for (const part of rel.split(path.sep)) {
    current = path.join(current, part);
    const stat = lstatOrNull(current);
    if (stat) {
      if (stat.isSymbolicLink()) fail(`refusing to follow symbolic link: ${current}`, 1);
      if (!stat.isDirectory()) fail(`path component is not a directory: ${current}`, 1);
      continue;
    }
    fs.mkdirSync(current);
    directories.add(current);
  }
}

function backupDirectoryFor(context) {
  return context.mode === 'project'
    ? path.join(context.root, '.omo', 'omo-bundle-backups')
    : path.join(context.root, '.omo', 'agent', 'omo-bundle-backups');
}

function makeBackup(target, context, directories) {
  if (!context.backupRoot) {
    const stamp = `${new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '')}-${process.pid}`;
    context.backupRoot = path.join(backupDirectoryFor(context), stamp);
  }
  ensureDirTracked(context.backupRoot, context, directories);
  const rel = path.relative(context.root, target);
  let name = rel.split(path.sep).join('__').replace(/[^A-Za-z0-9._@-]/g, '_');
  if (name.length > 180) name = `${sha256(rel).slice(0, 16)}__${path.basename(target)}`;
  let backup = path.join(context.backupRoot, name);
  let counter = 1;
  while (exists(backup)) {
    backup = path.join(context.backupRoot, `${name}.${counter}`);
    counter += 1;
  }
  fs.copyFileSync(target, backup, fs.constants.COPYFILE_EXCL);
  fs.chmodSync(backup, 0o600);
  const hash = sha256File(backup);
  if (hash !== sha256File(target)) fail(`backup hash mismatch for ${target}`, 1);
  return { target, backup, sha256: hash };
}

function verifyBackup(backup, expectedSha256) {
  const stat = lstatOrNull(backup);
  if (!stat) fail(`backup missing: ${backup}`);
  if (stat.isSymbolicLink()) fail(`backup is a symbolic link: ${backup}`);
  if (!stat.isFile()) fail(`backup is not a regular file: ${backup}`);
  const hash = sha256File(backup);
  if (hash !== expectedSha256) fail(`backup hash mismatch: ${backup}`);
  return hash;
}

function applyInstall(manifest, context, plan) {
  const directories = new Set();
  const carriedDirs = plan.existing ? plan.existing.directories_created : [];
  for (const dir of carriedDirs) {
    if (!path.isAbsolute(dir)) fail(`existing receipt has a relative directory: ${dir}`);
    assertUnder(context.root, dir, 'existing receipt directory');
    if (exists(dir)) directories.add(dir);
  }
  const files = [];
  const backups = [];
  const skipped = [...plan.skipped];

  for (const item of plan.items) {
    if (item.action === 'skip') {
      skipped.push({ target: item.target.absolute, reason: item.reason });
      if (item.prior) {
        if (item.prior.backup) {
          assertBackupValid(plan.existing, item.prior.backup, item.prior.pre_sha256);
        }
        files.push({
          target: item.target.absolute,
          source: item.entry.source,
          kind: item.entry.kind,
          action: item.prior.action,
          pre_sha256: item.prior.pre_sha256 ?? null,
          post_sha256: item.prior.post_sha256,
          backup: item.prior.backup ?? null,
          block_sha256: item.prior.block_sha256 ?? null,
        });
        if (item.prior.backup) {
          backups.push({
            target: item.target.absolute,
            backup: item.prior.backup,
            sha256: item.prior.pre_sha256,
          });
        }
      }
      continue;
    }

    ensureDirTracked(path.dirname(item.target.absolute), context, directories);

    if (item.action === 'create') {
      const stat = lstatOrNull(item.target.absolute);
      if (stat) fail(`target appeared during install, refusing to overwrite: ${item.target.absolute}`, 1);
      fs.copyFileSync(item.entry.sourceAbs, item.target.absolute, fs.constants.COPYFILE_EXCL);
      const post = sha256File(item.target.absolute);
      let pre = item.preSha256 ?? null;
      let backup = item.prior ? item.prior.backup ?? null : null;
      if (backup) {
        verifyBackup(backup, pre);
        backups.push({ target: item.target.absolute, backup, sha256: pre });
      }
      files.push({
        target: item.target.absolute,
        source: item.entry.source,
        kind: item.entry.kind,
        action: 'create',
        pre_sha256: pre,
        post_sha256: post,
        backup,
        block_sha256: null,
      });
      console.log(`WRITE   ${item.target.absolute} (create)`);
      continue;
    }

    if (item.action === 'append-block') {
      const stat = lstatOrNull(item.target.absolute);
      let backup = item.prior ? item.prior.backup ?? null : null;
      let pre = item.prior ? item.prior.pre_sha256 ?? null : item.preSha256 ?? null;
      if (stat) {
        if (item.prior) {
          if (pre !== null) {
            if (!backup) fail(`receipt has pre_sha256 without a backup: ${item.target.absolute}`);
            verifyBackup(backup, pre);
          } else {
            backup = null;
          }
        } else {
          const made = makeBackup(item.target.absolute, context, directories);
          backup = made.backup;
          pre = made.sha256;
        }
        if (backup) backups.push({ target: item.target.absolute, backup, sha256: pre });
      }
      const result = applyBlock(item.target.absolute, item.entry.sourceAbs);
      files.push({
        target: item.target.absolute,
        source: item.entry.source,
        kind: item.entry.kind,
        action: 'append-block',
        pre_sha256: pre,
        post_sha256: result.fileSha256,
        backup,
        block_sha256: result.blockSha256,
      });
      console.log(`WRITE   ${item.target.absolute} (${result.status === 'unchanged' ? 'unchanged' : 'append-block'})`);
      continue;
    }

    fail(`unknown plan action ${item.action}`);
  }

  const receiptStat = lstatOrNull(plan.receiptPath);
  if (receiptStat && receiptStat.isSymbolicLink()) {
    fail(`refusing to replace a symbolic-link receipt: ${plan.receiptPath}`, 1);
  }
  ensureDirTracked(path.dirname(plan.receiptPath), context, directories);
  const receipt = {
    schema_version: SCHEMA_VERSION,
    bundle: manifest.bundle,
    version: manifest.version,
    mode: context.mode,
    root: context.root,
    created_at: nowIso(),
    backup_root: context.backupRoot || null,
    files,
    backups,
    skipped,
    directories_created: [...directories].sort(),
  };
  writeJsonAtomic(plan.receiptPath, receipt);
  console.log(`RECEIPT ${plan.receiptPath}`);
  return receipt;
}

function printSummary(label, plan, dryRun) {
  const skipped = plan.items.filter((item) => item.action === 'skip').length + plan.skipped.length;
  console.log('');
  console.log(`${label}: ${plan.items.filter((i) => i.action !== 'skip').length} write(s), ` +
    `${skipped} skip(s), ${plan.conflicts.length} conflict(s)`);
  if (dryRun) {
    console.log('No files were written. Re-run with --apply to install.');
  }
}

function printConflicts(conflicts) {
  for (const conflict of conflicts) {
    console.error(`CONFLICT ${conflict.target}`);
    console.error(`  ${conflict.message}`);
    if (conflict.diff) {
      console.error(conflict.diff.split('\n').map((line) => `  ${line}`).join('\n'));
    }
  }
  console.error('');
  console.error('Install aborted before any write. Resolve the conflicts or remove the targets and retry.');
}

function commandInstall(argv) {
  const { flags } = parseFlags(argv);
  if (flags.help) {
    printInstallHelp();
    return 0;
  }
  const apply = booleanFlag(flags, 'apply');
  const dryRunFlag = booleanFlag(flags, 'dry-run');
  if (apply && dryRunFlag) fail('--apply and --dry-run are mutually exclusive');
  const dryRun = !apply;
  const mode = parseMode(flags);
  const { root } = resolveRoot(flags, mode);
  const memoryIdentity = identityFromFlags(flags, mode);
  const withMemorySeed = booleanFlag(flags, 'with-memory-seed');
  if (mode === 'global' && withMemorySeed && !memoryIdentity) {
    fail('--with-memory-seed requires --memory-identity in global mode');
  }
  const bundleDir = stringFlag(flags, 'bundle', false) || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  const manifest = loadManifest(bundleDir);
  const context = { mode, root, memoryIdentity, bundleRoot: manifest.bundleRoot };
  const plan = planInstall(manifest, context, flags);

  console.log(`omo-bundle install (${dryRun ? 'dry-run' : 'apply'})`);
  console.log(`bundle: ${manifest.bundle} ${manifest.version} from ${manifest.bundleRoot}`);
  console.log(`mode:   ${mode}`);
  console.log(`root:   ${root}`);
  if (memoryIdentity) console.log(`identity: ${memoryIdentity}`);
  console.log('');

  for (const item of plan.items) {
    if (item.action === 'skip') {
      console.log(`SKIP    ${item.target.absolute} (${item.reason})`);
      continue;
    }
    if (item.action === 'create') {
      console.log(`PLAN    ${item.target.absolute} (create)`);
      if (item.prior && item.prior.backup) console.log(`        reuse backup ${item.prior.backup}`);
      continue;
    }
    if (item.action === 'append-block') {
      console.log(`PLAN    ${item.target.absolute} (append-block)`);
    }
  }
  for (const skip of plan.skipped) {
    console.log(`SKIP    ${skip.target} (${skip.reason})`);
  }

  if (plan.conflicts.length > 0) {
    printConflicts(plan.conflicts);
    printSummary('Preflight', plan, dryRun);
    return 1;
  }

  if (dryRun) {
    printSummary('Preflight', plan, true);
    return 0;
  }

  applyInstall(manifest, context, plan);
  printSummary('Installed', plan, false);
  return 0;
}

function commandCheck(argv) {
  const { flags } = parseFlags(argv);
  if (flags.help) {
    printCheckHelp();
    return 0;
  }
  const mode = parseMode(flags);
  const { root } = resolveRoot(flags, mode);
  const memoryIdentity = identityFromFlags(flags, mode);
  const bundleDir = stringFlag(flags, 'bundle', false) || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  const manifest = loadManifest(bundleDir);
  const context = { mode, root, memoryIdentity, bundleRoot: manifest.bundleRoot };
  const seen = new Set();

  for (const entry of manifest.entries) {
    let target;
    try {
      target = resolveEntryTarget(entry, context);
    } catch (error) {
      if (!(error instanceof BundleError)) throw error;
      const raw = mode === 'project' ? entry.projectTarget : entry.globalTarget;
      console.log(`missing\t${raw || entry.source}\t(${error.message})`);
      continue;
    }
    if (!target) continue;
    if (seen.has(target.absolute)) {
      console.log(`different\t${target.absolute}\t(duplicate target)`);
      continue;
    }
    seen.add(target.absolute);

    if (entry.kind === 'agents' && mode === 'project') {
      const stat = lstatOrNull(target.absolute);
      if (!stat) {
        console.log(`missing\t${target.absolute}`);
        continue;
      }
      if (stat.isSymbolicLink() || !stat.isFile()) {
        console.log(`different\t${target.absolute}\t(not a regular file)`);
        continue;
      }
      if (sha256File(target.absolute) === entry.sourceSha256) {
        console.log(`same\t${target.absolute}`);
        continue;
      }
      console.log(`different\t${target.absolute}`);
      const override = path.join(root, 'AGENTS.override.md');
      const overrideStat = lstatOrNull(override);
      if (!overrideStat) {
        console.log(`missing\t${override}\t(install would write AGENTS.override.md)`);
      } else if (overrideStat.isSymbolicLink() || !overrideStat.isFile()) {
        console.log(`different\t${override}\t(not a regular file)`);
      } else if (sha256File(override) === entry.sourceSha256) {
        console.log(`same\t${override}`);
      } else {
        console.log(`different\t${override}`);
      }
      continue;
    }

    if (entry.kind === 'agents' && mode === 'global') {
      let status;
      try {
        status = blockStatus(target.absolute, entry.sourceAbs);
      } catch (error) {
        if (!(error instanceof BundleError)) throw error;
        console.log(`different\t${target.absolute}\t(${error.message})`);
        continue;
      }
      if (status.status === 'malformed') {
        console.log(`different\t${target.absolute}\t(${status.reason})`);
      } else if (status.status === 'unchanged') {
        console.log(`same\t${target.absolute}`);
      } else if (status.status === 'appended' && status.fileSha256 === null) {
        console.log(`missing\t${target.absolute}`);
      } else {
        console.log(`different\t${target.absolute}`);
      }
      continue;
    }

    try {
      assertNoSymlinkComponents(root, target.absolute);
    } catch (error) {
      if (!(error instanceof BundleError)) throw error;
      console.log(`different\t${target.absolute}\t(${error.message})`);
      continue;
    }
    const stat = lstatOrNull(target.absolute);
    if (!stat) {
      console.log(`missing\t${target.absolute}`);
    } else if (stat.isSymbolicLink() || !stat.isFile()) {
      console.log(`different\t${target.absolute}\t(not a regular file)`);
    } else if (sha256File(target.absolute) === entry.sourceSha256) {
      console.log(`same\t${target.absolute}`);
    } else {
      console.log(`different\t${target.absolute}`);
    }
  }

  for (const conflict of checkSkillDirectories(manifest, context, [])) {
    console.log(`different\t${conflict.target}\t(${conflict.message})`);
  }
  return 0;
}

function safeReceiptTarget(receipt, target) {
  if (!path.isAbsolute(target)) fail(`receipt target is not absolute: ${target}`);
  assertUnder(receipt.root, target, 'receipt target');
  return target;
}

function restoreBackup(receipt, target, backup, expectedSha256, apply) {
  assertBackupValid(receipt, backup, expectedSha256);
  const stat = lstatOrNull(backup);
  if (apply) {
    const targetStat = lstatOrNull(target);
    if (targetStat && targetStat.isSymbolicLink()) {
      fail(`refusing to replace a symbolic-link target: ${target}`, 1);
    }
    const parent = path.dirname(target);
    assertNoSymlinkComponents(receipt.root, parent);
    fs.mkdirSync(parent, { recursive: true });
    const temp = path.join(parent, `.${path.basename(target)}.restore-${process.pid}-${Date.now()}`);
    fs.copyFileSync(backup, temp);
    fs.chmodSync(temp, stat.mode & 0o777);
    fs.renameSync(temp, target);
  }
  return expectedSha256;
}

function assertBackupValid(receipt, backup, expectedSha256) {
  if (!path.isAbsolute(backup)) fail(`backup path is not absolute: ${backup}`);
  const backupRoot = receipt.backup_root;
  if (backupRoot) {
    if (!path.isAbsolute(backupRoot)) fail(`receipt backup_root is not absolute: ${backupRoot}`);
    assertUnder(receipt.root, backupRoot, 'backup_root');
    assertUnder(backupRoot, backup, 'backup path');
    assertNoSymlinkComponents(receipt.root, backup);
  } else {
    assertUnder(receipt.root, backup, 'backup path');
    assertNoSymlinkComponents(receipt.root, backup);
  }
  if (typeof expectedSha256 !== 'string' || !/^[0-9a-f]{64}$/.test(expectedSha256)) {
    fail(`backup hash is missing for ${backup}`);
  }
  const stat = lstatOrNull(backup);
  if (!stat) fail(`backup missing: ${backup}`);
  if (stat.isSymbolicLink()) fail(`backup is a symbolic link, refusing to restore: ${backup}`);
  if (!stat.isFile()) fail(`backup is not a regular file: ${backup}`);
  const hash = sha256File(backup);
  if (hash !== expectedSha256) fail(`backup hash mismatch, refusing to restore: ${backup}`);
}

function preflightBackups(receipt) {
  for (const entry of receipt.files) {
    if (!entry.backup) continue;
    assertBackupValid(receipt, entry.backup, entry.pre_sha256);
  }
  for (const backup of receipt.backups) {
    if (!backup || typeof backup !== 'object') fail('receipt contains a non-object backup entry');
    assertBackupValid(receipt, backup.backup, backup.sha256);
  }
}

function removeEmptyDirectories(directories, apply, root) {
  const removed = [];
  const kept = [];
  const ordered = [...new Set(directories)].sort((a, b) => b.length - a.length);
  for (const dir of ordered) {
    if (!path.isAbsolute(dir)) fail(`receipt directory is not absolute: ${dir}`);
    assertUnder(root, dir, 'receipt directory');
    const stat = lstatOrNull(dir);
    if (!stat) continue;
    if (stat.isSymbolicLink()) {
      kept.push({ directory: dir, reason: 'symbolic-link' });
      continue;
    }
    if (!stat.isDirectory()) {
      kept.push({ directory: dir, reason: 'not-a-directory' });
      continue;
    }
    if (fs.readdirSync(dir).length !== 0) {
      kept.push({ directory: dir, reason: 'not-empty' });
      continue;
    }
    if (apply) {
      fs.rmdirSync(dir);
      removed.push(dir);
    } else {
      removed.push(dir);
    }
  }
  return { removed, kept };
}

function writeReport(receiptPath, suffix, report, apply) {
  if (!apply) return null;
  const parent = fs.realpathSync(path.dirname(receiptPath));
  const output = path.join(parent, `${path.basename(receiptPath)}${suffix}`);
  const stat = lstatOrNull(output);
  if (stat && stat.isSymbolicLink()) fail(`refusing to replace a symbolic-link report: ${output}`);
  ensureParentExists(parent);
  writeJsonAtomic(output, report);
  console.log(`REPORT  ${output}`);
  return output;
}

function ensureParentExists(dir) {
  let current = path.parse(dir).root;
  for (const part of path.relative(current, dir).split(path.sep).filter(Boolean)) {
    current = path.join(current, part);
    const stat = lstatOrNull(current);
    if (stat) {
      if (stat.isSymbolicLink()) fail(`refusing to follow symbolic link: ${current}`);
      if (!stat.isDirectory()) fail(`not a directory: ${current}`);
      continue;
    }
    fs.mkdirSync(current);
  }
}

function commandUninstall(argv) {
  const { flags } = parseFlags(argv);
  if (flags.help) {
    printUninstallHelp();
    return 0;
  }
  const apply = booleanFlag(flags, 'apply');
  const dryRunFlag = booleanFlag(flags, 'dry-run');
  if (apply && dryRunFlag) fail('--apply and --dry-run are mutually exclusive');
  const dryRun = !apply;
  const receiptPath = stringFlag(flags, 'receipt', true);
  const receipt = readReceipt(receiptPath);
  preflightBackups(receipt);
  const results = [];
  const processed = new Set();

  console.log(`omo-bundle uninstall (${dryRun ? 'dry-run' : 'apply'})`);
  console.log(`receipt: ${receiptPath}`);
  console.log(`mode:    ${receipt.mode}`);
  console.log(`root:    ${receipt.root}`);
  console.log('');

  for (const entry of receipt.files) {
    const target = safeReceiptTarget(receipt, entry.target);
    processed.add(target);
    try {
      assertNoSymlinkComponents(receipt.root, target);
    } catch (error) {
      if (!(error instanceof BundleError)) throw error;
      results.push({ target, result: 'symlink-refused' });
      console.log(`REFUSE  ${target} (symbolic link)`);
      continue;
    }
    const stat = lstatOrNull(target);
    if (!stat) {
      if (entry.backup) {
        restoreBackup(receipt, target, entry.backup, entry.pre_sha256, apply);
        results.push({ target, result: 'restored-missing-target' });
        console.log(`RESTORE ${target}`);
      } else {
        results.push({ target, result: 'missing' });
        console.log(`MISSING ${target}`);
      }
      continue;
    }
    if (stat.isSymbolicLink()) {
      results.push({ target, result: 'symlink-refused' });
      console.log(`REFUSE  ${target} (symbolic link)`);
      continue;
    }
    if (!stat.isFile()) {
      results.push({ target, result: 'not-a-file' });
      console.log(`REFUSE  ${target} (not a regular file)`);
      continue;
    }
    const currentHash = sha256File(target);
    if (entry.action === 'append-block') {
      if (entry.pre_sha256 && currentHash === entry.pre_sha256) {
        results.push({ target, result: 'already-pre-state' });
        console.log(`KEEP    ${target} (already at pre-install content)`);
        continue;
      }
      const removed = removeBlock(target, entry.block_sha256, apply);
      if (removed.status === 'removed' || removed.status === 'missing') {
        const postStat = lstatOrNull(target);
        if (postStat && postStat.size === 0) {
          if (apply) fs.unlinkSync(target);
          if (entry.backup) {
            restoreBackup(receipt, target, entry.backup, entry.pre_sha256, apply);
            results.push({ target, result: 'restored' });
            console.log(`RESTORE ${target} (empty after block removal)`);
          } else {
            results.push({ target, result: 'removed' });
            console.log(`REMOVE  ${target} (empty after block removal)`);
          }
        } else {
          results.push({ target, result: 'block-removed' });
          console.log(`REMOVE  ${target} (bundle block only)`);
        }
      } else {
        results.push({ target, result: 'modified-since-install', reason: removed.reason });
        console.log(`KEEP    ${target} (modified-since-install)`);
      }
      continue;
    }
    if (currentHash !== entry.post_sha256) {
      results.push({ target, result: 'modified-since-install' });
      console.log(`KEEP    ${target} (modified-since-install)`);
      continue;
    }
    if (apply) fs.unlinkSync(target);
    console.log(`REMOVE  ${target}`);
    if (entry.backup) {
      restoreBackup(receipt, target, entry.backup, entry.pre_sha256, apply);
      results.push({ target, result: 'restored' });
      console.log(`RESTORE ${target}`);
    } else {
      results.push({ target, result: 'removed' });
    }
  }

  for (const backup of receipt.backups) {
    const target = safeReceiptTarget(receipt, backup.target);
    if (processed.has(target)) continue;
    const stat = lstatOrNull(target);
    if (!stat) {
      restoreBackup(receipt, target, backup.backup, backup.sha256, apply);
      results.push({ target, result: 'restored-missing-target' });
      console.log(`RESTORE ${target}`);
    }
  }

  const dirs = removeEmptyDirectories(receipt.directories_created, apply, receipt.root);
  for (const dir of dirs.removed) console.log(`RMDIR   ${dir}`);
  for (const item of dirs.kept) console.log(`KEEP    ${item.directory} (${item.reason})`);

  const report = {
    schema_version: SCHEMA_VERSION,
    action: 'uninstall',
    receipt: receiptPath,
    created_at: nowIso(),
    dry_run: dryRun,
    results,
    directories_removed: dirs.removed,
    directories_kept: dirs.kept,
  };
  writeReport(receiptPath, '.uninstall.json', report, apply);
  return 0;
}

function commandRollback(argv) {
  const { flags } = parseFlags(argv);
  if (flags.help) {
    printRollbackHelp();
    return 0;
  }
  const apply = booleanFlag(flags, 'apply');
  const dryRunFlag = booleanFlag(flags, 'dry-run');
  if (apply && dryRunFlag) fail('--apply and --dry-run are mutually exclusive');
  const force = booleanFlag(flags, 'force-restore');
  const dryRun = !apply;
  const receiptPath = stringFlag(flags, 'receipt', true);
  const receipt = readReceipt(receiptPath);
  preflightBackups(receipt);

  const decisions = [];
  const modified = [];
  const blocked = [];
  for (const entry of receipt.files) {
    const target = safeReceiptTarget(receipt, entry.target);
    try {
      assertNoSymlinkComponents(receipt.root, target);
    } catch (error) {
      if (!(error instanceof BundleError)) throw error;
      blocked.push({ target, reason: 'symbolic link in path' });
      continue;
    }
    const stat = lstatOrNull(target);
    const current = stat ? (stat.isSymbolicLink() ? 'symlink' : stat.isFile() ? sha256File(target) : 'non-file') : null;
    if (current === 'symlink' || current === 'non-file') {
      blocked.push({ target, reason: current === 'symlink' ? 'symbolic link' : 'not a regular file' });
      continue;
    }
    if (entry.backup) {
      if (current === entry.pre_sha256 && current !== null) {
        decisions.push({ entry, target, action: 'skip-pre-state' });
        continue;
      }
      if (current === entry.post_sha256 || current === null || force) {
        decisions.push({ entry, target, action: 'restore' });
        continue;
      }
      modified.push({ target, reason: 'current content differs from both pre-install and installed content' });
      continue;
    }
    if (current === null) {
      decisions.push({ entry, target, action: 'skip-missing' });
      continue;
    }
    if (current === entry.post_sha256 || force) {
      decisions.push({ entry, target, action: 'remove' });
      continue;
    }
    modified.push({ target, reason: 'current content differs from installed content' });
  }

  console.log(`omo-bundle rollback (${dryRun ? 'dry-run' : 'apply'})`);
  console.log(`receipt: ${receiptPath}`);
  console.log(`mode:    ${receipt.mode}`);
  console.log(`root:    ${receipt.root}`);
  if (force) console.log('force:   yes');
  console.log('');

  if (blocked.length > 0) {
    for (const item of blocked) {
      console.error(`REFUSE  ${item.target}`);
      console.error(`  ${item.reason}`);
    }
    console.error('');
    console.error('Rollback refused before any write. A symbolic link or non-file target is never followed.');
    return 1;
  }

  if (modified.length > 0 && !force) {
    for (const item of modified) {
      console.error(`REFUSE  ${item.target}`);
      console.error(`  ${item.reason}`);
    }
    console.error('');
    console.error('Rollback refused before any write. Re-run with --force-restore only after inspecting these files.');
    return 1;
  }

  const results = [];
  for (const decision of decisions) {
    const { entry, target, action } = decision;
    if (action === 'skip-pre-state') {
      results.push({ target, result: 'already-pre-state' });
      console.log(`SKIP    ${target} (already at pre-install content)`);
      continue;
    }
    if (action === 'skip-missing') {
      results.push({ target, result: 'missing' });
      console.log(`SKIP    ${target} (missing)`);
      continue;
    }
    if (action === 'restore') {
      restoreBackup(receipt, target, entry.backup, entry.pre_sha256, apply);
      results.push({ target, result: 'restored' });
      console.log(`RESTORE ${target}`);
      continue;
    }
    if (apply) fs.unlinkSync(target);
    results.push({ target, result: 'removed-created' });
    console.log(`REMOVE  ${target} (created by install)`);
  }

  const dirs = removeEmptyDirectories(receipt.directories_created, apply, receipt.root);
  for (const dir of dirs.removed) console.log(`RMDIR   ${dir}`);
  for (const item of dirs.kept) console.log(`KEEP    ${item.directory} (${item.reason})`);

  const report = {
    schema_version: SCHEMA_VERSION,
    action: 'rollback',
    receipt: receiptPath,
    created_at: nowIso(),
    dry_run: dryRun,
    forced: force,
    results,
    directories_removed: dirs.removed,
    directories_kept: dirs.kept,
  };
  writeReport(receiptPath, '.rollback.json', report, apply);
  return 0;
}

function printInstallHelp() {
  console.log(`Usage: install.sh --mode project|global --root <path> [options]

  --mode project|global    install scope
  --root <path>            project root (project mode only)
  --apply                  write; without it the command is a dry-run
  --dry-run                explicit dry-run (default)
  --with-hooks             install hooks/hooks.json when the manifest lists it
  --with-memory-seed       install the portable memory seed
  --memory-identity <id>   required for a global memory seed
  --bundle <path>          bundle root containing MANIFEST.json (default: repo root)
  -h, --help               this help

Exit codes: 0 ok, 1 conflict/refusal, 2 usage or manifest error.`);
}

function printCheckHelp() {
  console.log(`Usage: check-conflicts.sh --mode project|global --root <path> [options]

Print "same|different|missing" with the target path for every manifest target.
Nothing is written.

  --mode project|global    scope to check
  --root <path>            project root (project mode only)
  --memory-identity <id>   resolve a global memory-seed target
  --bundle <path>          bundle root containing MANIFEST.json
  -h, --help               this help`);
}

function printUninstallHelp() {
  console.log(`Usage: uninstall.sh --receipt <path> [--apply]

Remove only files whose hash still matches the install receipt. Files changed
after install are kept and reported. Backups are restored when the target was
removed. Without --apply nothing is written.

  --apply       perform the removal
  --dry-run     explicit dry-run (default)
  -h, --help    this help`);
}

function printRollbackHelp() {
  console.log(`Usage: rollback.sh --receipt <path> [--apply] [--force-restore]

Restore the backup set recorded by the install receipt. Refuses before writing
when a target was changed after install, unless --force-restore is given.

  --apply           perform the restore
  --dry-run         explicit dry-run (default)
  --force-restore   restore even when the current file was modified
  -h, --help        this help`);
}

function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (!command || command === '--help' || command === '-h') {
    console.log('Usage: bundle-install.mjs <install|uninstall|rollback|check> [options]');
    console.log('Run one of install/install.sh, install/uninstall.sh, install/rollback.sh, install/check-conflicts.sh --help.');
    return 0;
  }
  if (command === 'install') return commandInstall(rest);
  if (command === 'uninstall') return commandUninstall(rest);
  if (command === 'rollback') return commandRollback(rest);
  if (command === 'check') return commandCheck(rest);
  fail(`unknown command: ${command}`);
}

try {
  const code = main();
  process.exitCode = code;
} catch (error) {
  if (error instanceof BundleError) {
    console.error(`omo-bundle: ${error.message}`);
    process.exitCode = error.exitCode;
  } else {
    console.error(`omo-bundle: unexpected error: ${error.stack || error.message}`);
    process.exitCode = 2;
  }
}
