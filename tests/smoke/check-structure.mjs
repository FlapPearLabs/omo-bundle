#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');
const KINDS = new Set(['agents', 'skill', 'rule', 'hook', 'memory-seed', 'config', 'other']);

function parseFlags(argv) {
  const flags = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--bundle') flags.bundle = argv[++index];
    else if (arg === '--install-root') flags.installRoot = argv[++index];
    else if (arg === '--help') flags.help = true;
    else throw new Error(`unknown argument: ${arg}`);
  }
  return flags;
}

function lstatOrNull(file) {
  try {
    return fs.lstatSync(file);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function relativeSafe(value, label, errors) {
  if (typeof value !== 'string' || value.length === 0) {
    errors.push(`${label} must be a non-empty string`);
    return false;
  }
  if (path.isAbsolute(value)) {
    errors.push(`${label} must be relative: ${value}`);
    return false;
  }
  const normalized = path.normalize(value);
  if (normalized !== value || normalized === '..' || normalized.startsWith(`..${path.sep}`)) {
    errors.push(`${label} must be canonical and must not contain "..": ${value}`);
    return false;
  }
  return true;
}

function frontmatter(text) {
  if (!text.startsWith('---\n')) return null;
  const end = text.indexOf('\n---', 4);
  if (end === -1) return null;
  const body = text.slice(4, end);
  const result = {};
  for (const line of body.split('\n')) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    result[match[1]] = value;
  }
  return result;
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

function runCheck(command, args, label, errors) {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.status !== 0) {
    errors.push(`${label}: ${`${result.stderr || ''}${result.stdout || ''}`.trim() || `exit ${result.status}`}`);
  }
}

function walkFiles(dir, found) {
  for (const dirent of fs.readdirSync(dir, { withFileTypes: true })) {
    const child = path.join(dir, dirent.name);
    if (dirent.isSymbolicLink()) {
      found.push(child);
    } else if (dirent.isDirectory()) {
      walkFiles(child, found);
    } else if (dirent.isFile()) {
      found.push(child);
    }
  }
}

function main() {
  const flags = parseFlags(process.argv.slice(2));
  if (flags.help) {
    console.log('Usage: check-structure.mjs --bundle <dir> [--install-root <dir>]');
    return 0;
  }
  if (!flags.bundle) throw new Error('--bundle is required');
  const bundle = fs.realpathSync(flags.bundle);
  const installRoot = fs.realpathSync(flags.installRoot || REPO_ROOT);
  const errors = [];
  const warnings = [];
  const passes = [];

  const manifestPath = path.join(bundle, 'MANIFEST.json');
  const manifestStat = lstatOrNull(manifestPath);
  if (!manifestStat) {
    errors.push(`MANIFEST.json is missing at ${manifestPath}`);
    return report(passes, warnings, errors);
  }
  if (manifestStat.isSymbolicLink()) errors.push('MANIFEST.json is a symbolic link');
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    errors.push(`MANIFEST.json is not valid JSON: ${error.message}`);
    return report(passes, warnings, errors);
  }
  if (manifest.schema_version !== 1) errors.push(`MANIFEST.json schema_version must be 1`);
  if (typeof manifest.bundle !== 'string' || !manifest.bundle) errors.push('MANIFEST.json bundle is missing');
  if (typeof manifest.version !== 'string' || !manifest.version) errors.push('MANIFEST.json version is missing');
  const files = manifest.install?.files ?? manifest.files;
  if (!Array.isArray(files) || files.length === 0) {
    errors.push('MANIFEST.json has no install.files[] or files[] list');
    return report(passes, warnings, errors);
  }
  passes.push(`manifest parsed: ${manifest.bundle} ${manifest.version}, ${files.length} file(s)`);

  const targets = { project: new Set(), global: new Set() };
  const declaredSources = new Set();
  for (const [index, entry] of files.entries()) {
    const label = `file #${index + 1}`;
    if (!entry || typeof entry !== 'object') {
      errors.push(`${label} is not an object`);
      continue;
    }
    const source = entry.source ?? entry.path;
    if (!relativeSafe(source, `${label} source`, errors)) continue;
    declaredSources.add(source);
    const kind = entry.kind ?? inferKind(source);
    if (!KINDS.has(kind)) errors.push(`${source}: unknown kind ${kind}`);
    const sourceAbs = path.resolve(bundle, source);
    const sourceStat = lstatOrNull(sourceAbs);
    if (!sourceStat) {
      errors.push(`${source}: source file is missing`);
      continue;
    }
    if (sourceStat.isSymbolicLink()) errors.push(`${source}: source is a symbolic link`);
    if (!sourceStat.isFile()) errors.push(`${source}: source is not a regular file`);

    const targetsObject = entry.targets && typeof entry.targets === 'object' ? entry.targets : {};
    const projectTarget = entry.project_target ?? entry.projectTarget ?? targetsObject.project ?? null;
    const globalTarget = entry.global_target ?? entry.globalTarget ?? targetsObject.global ?? null;
    if (projectTarget !== null) {
      if (relativeSafe(projectTarget, `${source} project target`, errors)) {
        if (targets.project.has(projectTarget)) errors.push(`${source}: duplicate project target ${projectTarget}`);
        targets.project.add(projectTarget);
      }
    }
    if (globalTarget !== null) {
      if (typeof globalTarget !== 'string' || !globalTarget.startsWith('~/')) {
        errors.push(`${source}: global target must start with ~/: ${globalTarget}`);
      } else {
        const probe = globalTarget.replaceAll('{memory_identity}', 'probe');
        const normalized = path.normalize(probe.slice(2));
        if (normalized !== probe.slice(2) || normalized.startsWith('..')) {
          errors.push(`${source}: global target must not contain "..": ${globalTarget}`);
        }
        if (kind !== 'memory-seed' && globalTarget.includes('{')) {
          errors.push(`${source}: only memory-seed may use {memory_identity}`);
        }
        if (targets.global.has(globalTarget)) errors.push(`${source}: duplicate global target ${globalTarget}`);
        targets.global.add(globalTarget);
      }
    }
    if (projectTarget === null && globalTarget === null) errors.push(`${source}: no target declared`);

    if (source.endsWith('SKILL.md')) {
      const text = fs.readFileSync(sourceAbs, 'utf8');
      const meta = frontmatter(text);
      if (!meta) {
        errors.push(`${source}: SKILL.md has no YAML frontmatter`);
      } else {
        if (!meta.name) errors.push(`${source}: SKILL.md has no name`);
        if (!meta.description) errors.push(`${source}: SKILL.md has no description`);
        const dirName = path.basename(path.dirname(sourceAbs));
        if (meta.name && meta.name !== dirName) {
          warnings.push(`${source}: name "${meta.name}" differs from directory "${dirName}"`);
        }
      }
    }
    if (kind === 'rule') {
      const text = fs.readFileSync(sourceAbs, 'utf8');
      if (!text.trim()) errors.push(`${source}: rule is empty`);
      const meta = frontmatter(text);
      if (!meta || (!meta.id && !meta.name)) warnings.push(`${source}: rule has no frontmatter id or name`);
    }
    if (kind === 'hook' || source.endsWith('.json')) {
      try {
        JSON.parse(fs.readFileSync(sourceAbs, 'utf8'));
      } catch (error) {
        errors.push(`${source}: invalid JSON: ${error.message}`);
      }
    }
  }

  const contentRoots = ['skills', 'rules', 'hooks', 'memory', 'config', 'preferences', 'workflows'];
  const contentFiles = [];
  for (const root of contentRoots) {
    const dir = path.join(bundle, root);
    if (!lstatOrNull(dir)) continue;
    walkFiles(dir, contentFiles);
  }
  for (const file of contentFiles) {
    const relative = path.relative(bundle, file).split(path.sep).join('/');
    if (!declaredSources.has(relative)) {
      errors.push(`${relative}: content file is not listed in MANIFEST install files`);
    }
  }
  if (lstatOrNull(path.join(bundle, 'AGENTS.md')) && !declaredSources.has('AGENTS.md')) {
    errors.push('AGENTS.md: present but not listed in MANIFEST install files');
  }

  const scripts = [
    'install/install.sh',
    'install/uninstall.sh',
    'install/rollback.sh',
    'install/check-conflicts.sh',
  ];
  for (const relative of scripts) {
    const file = path.join(installRoot, relative);
    const stat = lstatOrNull(file);
    if (!stat) {
      errors.push(`missing installer entry point: ${relative}`);
      continue;
    }
    if (!stat.isFile()) errors.push(`installer entry point is not a file: ${relative}`);
    if ((stat.mode & 0o111) === 0) errors.push(`installer entry point is not executable: ${relative}`);
    runCheck('bash', ['-n', file], `${relative} bash -n`, errors);
  }
  const core = path.join(installRoot, 'install', 'lib', 'bundle-install.mjs');
  if (!lstatOrNull(core)) errors.push('missing install/lib/bundle-install.mjs');
  else runCheck(process.execPath, ['--check', core], 'bundle-install.mjs node --check', errors);
  if (!lstatOrNull(path.join(installRoot, 'install', 'README.md'))) errors.push('missing install/README.md');

  const smokeFiles = [
    'tests/smoke/run.sh',
    'tests/smoke/make-fixture.sh',
    'tests/smoke/test-install-roundtrip.sh',
    'tests/smoke/check-structure.mjs',
    'tests/smoke/check-json.mjs',
    'tests/smoke/check-links.mjs',
    'tests/smoke/check-tokens.mjs',
    'tests/smoke/check-duplicates.mjs',
    'tests/smoke/check-secrets.mjs',
  ];
  for (const relative of smokeFiles) {
    if (!lstatOrNull(path.join(installRoot, relative))) errors.push(`missing smoke file: ${relative}`);
  }
  if (errors.length === 0) passes.push('install and smoke entry points present');

  return report(passes, warnings, errors);
}

function report(passes, warnings, errors) {
  for (const line of passes) console.log(`PASS ${line}`);
  for (const line of warnings) console.log(`WARN ${line}`);
  for (const line of errors) console.error(`ERROR ${line}`);
  console.log(`Summary: ${passes.length} pass, ${warnings.length} warn, ${errors.length} error`);
  return errors.length === 0 ? 0 : 1;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`check-structure: ${error.message}`);
  process.exitCode = 2;
}
