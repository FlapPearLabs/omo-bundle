#!/usr/bin/env node
// Build MANIFEST.json for the omo-bundle repository.
//
// The builder reads the tree, the capability matrix and an optional target map.
// It never guesses an install target for content files. A content file under
// skills/, rules/, hooks/, memory/ or config/ that does not fit the documented
// layout stops the build before anything is written.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const SCHEMA_VERSION = 1;
const NAME = 'omo-bundle';
const BUNDLE = 'omo-bundle';
const VERSION = '0.1.0';
const DESCRIPTION = 'Portable OmO Native engineering-experience bundle';

const RUNTIME = {
  desktop: 'omo 5.1.84 / senpi 2026.11.23',
  standalone: 'omo 5.1.58 / senpi 2026.11.2-1',
};

const MATRIX_PATH = 'research/OMO-NATIVE-CAPABILITY-MATRIX.md';
const MATRIX_REVIEW_PATH = 'evidence/MATRIX-REVIEW.md';

const CONTENT_ROOTS = new Set(['skills', 'rules', 'hooks', 'memory', 'config', 'preferences', 'workflows']);
const EXCLUDED_NAMES = new Set([
  '.git',
  '.omo',
  'dist',
  'node_modules',
  '.cache',
  'tmp',
  'temp',
  '.tmp',
  'coverage',
  '.next',
  '.turbo',
]);

const DEFAULT_TARGET_MAP = {
  'AGENTS.md': {
    load_target: '<project>/AGENTS.md',
    project: 'AGENTS.md',
    global: '~/.omo/agent/AGENTS.md',
  },
  'skills/': {
    load_target: '<project>/.omo/skills/',
    project: '.omo/skills/',
    global: '~/.omo/agent/skills/',
  },
  'rules/': {
    load_target: '<project>/.omo/rules/',
    project: '.omo/rules/',
  },
  'hooks/hooks.json': {
    load_target: '<project>/.omo/hooks.json',
    project: '.omo/hooks.json',
    global: '~/.omo/agent/hooks.json',
  },
  'hooks/': {
    load_target: '<project>/.omo/hooks/',
    project: '.omo/hooks/',
    global: '~/.omo/agent/hooks/',
  },
  'memory/memory-seed/': {
    load_target: '~/.omo/memory/agents/<identity>/repo/notes/omo-bundle/',
    project: '.omo/memory-seed/',
    global: '~/.omo/memory/agents/{memory_identity}/repo/notes/omo-bundle/',
  },
  'memory/agreements-proposal.md': {
    load_target: '~/.omo/memory/agents/<identity>/repo/notes/omo-bundle/agreements-proposal.md',
    project: '.omo/memory-seed/agreements-proposal.md',
    global: '~/.omo/memory/agents/{memory_identity}/repo/notes/omo-bundle/agreements-proposal.md',
  },
  'config/omo.snippet.jsonc': {
    load_target: '<project>/.omo/omo.snippet.jsonc',
    project: '.omo/omo.snippet.jsonc',
    global: '~/.omo/agent/omo-bundle/omo.snippet.jsonc',
  },
  'skills/README.md': {
    load_target: '<project>/.omo/omo-bundle/skills/README.md',
    project: '.omo/omo-bundle/skills/README.md',
    global: '~/.omo/agent/omo-bundle/skills/README.md',
  },
  'rules/README.md': {
    load_target: '<project>/.omo/omo-bundle/rules/README.md',
    project: '.omo/omo-bundle/rules/README.md',
    global: '~/.omo/agent/omo-bundle/rules/README.md',
  },
  'hooks/README.md': {
    load_target: '<project>/.omo/omo-bundle/hooks/README.md',
    project: '.omo/omo-bundle/hooks/README.md',
    global: '~/.omo/agent/omo-bundle/hooks/README.md',
  },
  'memory/README.md': {
    load_target: '<project>/.omo/omo-bundle/memory/README.md',
    project: '.omo/omo-bundle/memory/README.md',
    global: '~/.omo/agent/omo-bundle/memory/README.md',
  },
  'config/README.md': {
    load_target: '<project>/.omo/omo-bundle/config/README.md',
    project: '.omo/omo-bundle/config/README.md',
    global: '~/.omo/agent/omo-bundle/config/README.md',
  },
  'preferences/': {
    load_target: '<project>/.omo/preferences/',
    project: '.omo/preferences/',
    global: '~/.omo/agent/preferences/',
  },
  'workflows/': {
    load_target: '<project>/.omo/workflows/',
    project: '.omo/workflows/',
    global: '~/.omo/agent/workflows/',
  },
};

const PLANNED_FILES = [
  'AGENTS.md',
  'rules/engineering-principles.md',
  'rules/quality-gates.md',
  'rules/git-safety.md',
  'preferences/owner-preferences.md',
  'preferences/model-routing.md',
  'skills/engineering-delivery/SKILL.md',
  'skills/parallel-implementation/SKILL.md',
  'skills/review-repair-acceptance/SKILL.md',
  'skills/native-platform-validation/SKILL.md',
  'skills/release-and-recovery/SKILL.md',
  'skills/engineering-retrospective/SKILL.md',
  'workflows/delivery-loop.md',
  'workflows/review-repair-loop.md',
  'workflows/session-retrospective.md',
  'memory/memory-seed/README.md',
  'memory/agreements-proposal.md',
  'config/omo.snippet.jsonc',
  'evidence/LESSON-REGISTRY.md',
  'evidence/CONFLICT-RESOLUTION.md',
];

const OPTIONAL_PLANNED_FILES = ['hooks/hooks.json'];
const PLANNED_DIRECTORIES = ['tests/scenarios'];

const SOURCE_EVIDENCE_CANDIDATES = [
  MATRIX_PATH,
  'research/NATIVE-COMMAND-EXPERIMENTS.md',
  'research/notes/A-native-memory.md',
  'research/notes/B-session-read.md',
  'research/notes/C-rules-skills-hooks.md',
  'research/notes/D-existing-tools.md',
  'install/README.md',
  'tests/smoke/RESULTS.md',
  'evidence/MATRIX-REVIEW.md',
  'research/MATRIX-REVIEW-RESOLUTION.md',
  'evidence/SESSION-COVERAGE.md',
  'evidence/SESSION-REVIEW.md',
  'evidence/SESSION-REVIEW-2.md',
  'evidence/SESSION-REVIEW-RESOLUTION.md',
  'evidence/SESSION-REVIEW-RESOLUTION-2.md',
  'evidence/SKIM-COVERAGE.md',
];

class BuildError extends Error {}

function fail(message) {
  throw new BuildError(message);
}

function parseArgs(argv) {
  const options = { root: null, out: null, targets: null, help: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
      continue;
    }
    if (arg === '--root' || arg === '--out' || arg === '--targets') {
      const value = argv[index + 1];
      if (value === undefined || value.startsWith('--')) {
        fail(`${arg} requires a value`);
      }
      options[arg.slice(2)] = value;
      index += 1;
      continue;
    }
    fail(`unknown argument: ${arg}`);
  }
  return options;
}

function defaultRoot() {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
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

function toPosix(value) {
  return value.split(path.sep).join('/');
}

function isInside(root, target) {
  const rel = path.relative(root, target);
  return rel !== '' && rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

function sha256File(file) {
  const stat = lstatOrNull(file);
  if (!stat) fail(`cannot hash a missing file: ${file}`);
  if (stat.isSymbolicLink() || !stat.isFile()) {
    fail(`refusing to hash a non-regular file or symbolic link: ${file}`);
  }
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(file));
  return hash.digest('hex');
}

function isSecretFile(name) {
  return (
    /^\.env(\..*)?$/i.test(name) ||
    /\.(pem|key|p12|pfx|jks|keystore)$/i.test(name) ||
    /^(id_rsa|id_ed25519|id_ecdsa)$/i.test(name) ||
    /^(credentials|secrets)(\..*)?$/i.test(name) ||
    /^\.(netrc|npmrc|pypirc|git-credentials)$/i.test(name)
  );
}

function isTempFile(name) {
  return (
    /^(\.DS_Store|Thumbs\.db|desktop\.ini)$/i.test(name) ||
    /\.(tmp|temp|swp|swo|bak|orig)$/i.test(name) ||
    /^~\$/.test(name) ||
    /^#.*#$/.test(name)
  );
}

function walk(root, outPath) {
  const files = [];
  const skipped = [];
  const seenDirectories = new Set();
  const outRel = isInside(root, outPath) ? toPosix(path.relative(root, outPath)) : null;

  function visit(directory) {
    const real = fs.realpathSync(directory);
    if (seenDirectories.has(real)) {
      skipped.push({ path: toPosix(path.relative(root, directory)), reason: 'directory cycle' });
      return;
    }
    seenDirectories.add(real);

    const entries = fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );

    for (const entry of entries) {
      const absolute = path.join(directory, entry.name);
      const relative = toPosix(path.relative(root, absolute));

      if (entry.isSymbolicLink()) {
        skipped.push({ path: relative, reason: 'symbolic link' });
        continue;
      }
      if (entry.isDirectory()) {
        if (EXCLUDED_NAMES.has(entry.name)) {
          skipped.push({ path: `${relative}/`, reason: 'excluded directory' });
          continue;
        }
        if (isTempFile(entry.name)) {
          skipped.push({ path: `${relative}/`, reason: 'temporary path' });
          continue;
        }
        visit(absolute);
        continue;
      }
      if (!entry.isFile()) {
        skipped.push({ path: relative, reason: 'not a regular file' });
        continue;
      }
      if (EXCLUDED_NAMES.has(entry.name)) {
        skipped.push({ path: relative, reason: 'excluded path' });
        continue;
      }
      if (relative === 'MANIFEST.json' || relative === outRel) {
        skipped.push({ path: relative, reason: 'generated manifest' });
        continue;
      }
      if (isSecretFile(entry.name)) {
        skipped.push({ path: relative, reason: 'secret-like file' });
        continue;
      }
      if (isTempFile(entry.name)) {
        skipped.push({ path: relative, reason: 'temporary file' });
        continue;
      }
      files.push({ absolute, relative });
    }
  }

  visit(root);
  files.sort((a, b) => a.relative.localeCompare(b.relative));
  return { files, skipped };
}

function classifyFile(relative, root) {
  const parts = relative.split('/');
  const rootName = parts[0];
  const name = parts[parts.length - 1];

  if (relative === 'AGENTS.md' || relative === 'AGENTS.override.md') {
    return 'agents';
  }

  if (rootName === 'skills') {
    if (parts.length < 3) {
      if (name === 'README.md') return 'doc';
      fail(`unclassified file under skills/: ${relative} (expected skills/<name>/...)`);
    }
    const skillDirectory = path.join(root, 'skills', parts[1]);
    const skillFile = path.join(skillDirectory, 'SKILL.md');
    if (!exists(skillFile)) {
      fail(`unclassified file under skills/: ${relative} (skills/${parts[1]}/SKILL.md is missing)`);
    }
    return 'skill';
  }

  if (rootName === 'rules') {
    if (name === 'README.md') return 'doc';
    if (parts.length < 2 || !name.endsWith('.md')) {
      fail(`unclassified file under rules/: ${relative} (expected *.md rule files)`);
    }
    return 'rule';
  }

  if (rootName === 'hooks') {
    if (name === 'README.md') return 'doc';
    if (parts.length < 2 || !name.endsWith('.json')) {
      fail(`unclassified file under hooks/: ${relative} (expected *.json hook files)`);
    }
    return 'hook';
  }

  if (rootName === 'memory') {
    if (name === 'README.md') return parts.length === 2 ? 'doc' : 'memory';
    if (parts.length < 2 || !/\.(md|json|ya?ml|txt)$/i.test(name)) {
      fail(`unclassified file under memory/: ${relative} (expected .md, .json, .yaml or .txt)`);
    }
    return 'memory';
  }

  if (rootName === 'config') {
    if (name === 'README.md') return 'doc';
    if (parts.length < 2 || !/\.(json|jsonc|ya?ml|toml)$/i.test(name)) {
      fail(`unclassified file under config/: ${relative} (expected .json, .jsonc, .yaml, .yml or .toml)`);
    }
    return 'config';
  }

  if (rootName === 'preferences') return 'preference';
  if (rootName === 'workflows') return 'workflow';
  if (rootName === 'install') return 'install';
  if (rootName === 'tests') return 'test';
  if (rootName === 'research') return 'research';
  if (rootName === 'evidence') return 'evidence';
  if (rootName === 'tools') return 'install';
  if (rootName === 'docs') return 'doc';
  return 'doc';
}

function cloneTargetMap(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadTargetMap(root, requestedPath) {
  const map = cloneTargetMap(DEFAULT_TARGET_MAP);
  const file = requestedPath
    ? path.resolve(root, requestedPath)
    : path.join(root, 'tools', 'manifest-targets.json');

  if (requestedPath && !exists(file)) {
    fail(`target map not found: ${file}`);
  }
  if (!exists(file)) return map;

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    fail(`target map is not valid JSON (${file}): ${error.message}`);
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    fail(`target map must be a JSON object: ${file}`);
  }

  for (const [key, value] of Object.entries(parsed)) {
    if (typeof key !== 'string' || key.length === 0) {
      fail(`target map contains an empty key: ${file}`);
    }
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      fail(`target map entry "${key}" must be an object: ${file}`);
    }
    const targets =
      value.targets && typeof value.targets === 'object' && !Array.isArray(value.targets)
        ? value.targets
        : {};
    const merged = {
      ...(map[key] || {}),
      ...value,
      load_target: value.load_target ?? map[key]?.load_target ?? null,
      project: value.project ?? targets.project ?? map[key]?.project ?? null,
      global: value.global ?? targets.global ?? map[key]?.global ?? null,
    };
    delete merged.targets;
    map[key] = merged;
  }
  return map;
}

function appendTarget(base, rest, isPrefix) {
  if (base === null || base === undefined || base === '') return null;
  if (!isPrefix) return base;
  return base.endsWith('/') ? `${base}${rest}` : `${base}/${rest}`;
}

function resolveTargetRule(relative, targetMap) {
  const keys = Object.keys(targetMap).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (key.endsWith('/')) {
      if (!relative.startsWith(key)) continue;
      const rest = relative.slice(key.length);
      if (!rest) continue;
      return resolveRule(targetMap[key], rest, true);
    }
    if (relative === key) {
      return resolveRule(targetMap[key], '', false);
    }
  }
  return null;
}

function resolveRule(rule, rest, isPrefix) {
  return {
    load_target: appendTarget(rule.load_target ?? null, rest, isPrefix),
    project: appendTarget(rule.project ?? null, rest, isPrefix),
    global: appendTarget(rule.global ?? null, rest, isPrefix),
  };
}

function validateProjectTarget(target, source) {
  if (typeof target !== 'string' || target.length === 0) {
    fail(`project target for ${source} must be a non-empty string`);
  }
  if (target.includes('\0') || target.includes('\n') || target.includes('\t')) {
    fail(`project target for ${source} contains a control character`);
  }
  if (path.posix.isAbsolute(target)) {
    fail(`project target for ${source} must be relative: ${target}`);
  }
  const normalized = path.posix.normalize(target);
  if (normalized !== target || normalized === '..' || normalized.startsWith('../')) {
    fail(`project target for ${source} must be canonical and must not contain "..": ${target}`);
  }
}

function validateGlobalTarget(target, source, installKind) {
  if (typeof target !== 'string' || target.length === 0) {
    fail(`global target for ${source} must be a non-empty string`);
  }
  if (target.includes('\0') || target.includes('\n') || target.includes('\t')) {
    fail(`global target for ${source} contains a control character`);
  }
  if (!target.startsWith('~/')) {
    fail(`global target for ${source} must start with "~/": ${target}`);
  }
  if (installKind === 'memory-seed') {
    if (!target.includes('{memory_identity}')) {
      fail(`global memory-seed target for ${source} must contain {memory_identity}: ${target}`);
    }
  } else if (target.includes('{')) {
    fail(`global target for ${source} contains an unsupported placeholder: ${target}`);
  }
  const probe = target.replaceAll('{memory_identity}', 'probe');
  const rest = probe.slice(2);
  const normalized = path.posix.normalize(rest);
  if (normalized !== rest || normalized === '..' || normalized.startsWith('../')) {
    fail(`global target for ${source} must not contain "..": ${target}`);
  }
}

function installerKind(kind, hasTargets) {
  if (!hasTargets) return null;
  switch (kind) {
    case 'agents':
      return 'agents';
    case 'skill':
      return 'skill';
    case 'rule':
      return 'rule';
    case 'hook':
      return 'hook';
    case 'config':
      return 'config';
    case 'memory':
      return 'memory-seed';
    case 'preference':
    case 'workflow':
    case 'doc':
      return 'other';
    default:
      return null;
  }
}

function isContentFile(relative) {
  return relative === 'AGENTS.md' || CONTENT_ROOTS.has(relative.split('/')[0]);
}

function splitTableRow(line) {
  const cells = [];
  let current = '';
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '\\' && line[index + 1] === '|') {
      current += '|';
      index += 1;
      continue;
    }
    if (char === '|') {
      cells.push(current);
      current = '';
      continue;
    }
    current += char;
  }
  cells.push(current);
  if (cells.length > 0 && cells[0].trim() === '') cells.shift();
  if (cells.length > 0 && cells[cells.length - 1].trim() === '') cells.pop();
  return cells.map((cell) => cell.trim());
}

function section(text, startHeading, endHeading) {
  const start = text.indexOf(startHeading);
  if (start === -1) fail(`matrix section not found: ${startHeading}`);
  const end = text.indexOf(endHeading, start + startHeading.length);
  if (end === -1) fail(`matrix section end not found: ${endHeading}`);
  return text.slice(start, end);
}

function summaryKey(label) {
  const map = {
    Rows: 'rows',
    'Support status: native': 'native',
    'Support status: config': 'config',
    'Support status: skill': 'skill',
    'Support status: hook': 'hook',
    'Support status: unsupported': 'unsupported',
    'Support status: unverified': 'unverified',
    'Rows with a PASS command': 'passCommands',
    'Rows that are source-verified only': 'sourceVerifiedOnly',
    'Rows with an unexercised runtime path': 'unexercisedRuntime',
    'Rows with an UNVERIFIED status or caveat': 'unverifiedCaveats',
    'UNVERIFIED register items': 'unverifiedRegisterItems',
    'Verified commands in the appendix': 'appendixCommands',
  };
  return map[label] ?? null;
}

function parseMatrix(text) {
  const summaryText = section(text, '## 3. Summary', '## 4. Capability matrix');
  const summary = {};
  for (const line of summaryText.split('\n')) {
    if (!/^\|/.test(line)) continue;
    const cells = splitTableRow(line);
    if (cells.length !== 2) continue;
    const key = summaryKey(cells[0]);
    if (key === null) continue;
    if (!/^\d+$/.test(cells[1])) fail(`matrix summary value is not a number: ${line}`);
    summary[key] = Number(cells[1]);
  }

  const requiredSummary = [
    'rows',
    'native',
    'config',
    'skill',
    'hook',
    'unsupported',
    'unverified',
    'unverifiedRegisterItems',
  ];
  for (const key of requiredSummary) {
    if (!Number.isInteger(summary[key])) fail(`matrix summary is missing "${key}"`);
  }

  const matrixText = section(text, '## 4. Capability matrix', '## 5. Verified commands appendix');
  const statuses = ['native', 'config', 'skill', 'hook', 'unsupported', 'unverified'];
  const capabilities = Object.fromEntries(statuses.map((status) => [status, []]));
  let rows = 0;
  for (const line of matrixText.split('\n')) {
    if (!/^\|\s*N\d+\s*\|/.test(line)) continue;
    const cells = splitTableRow(line);
    if (cells.length !== 9) {
      fail(`matrix row has ${cells.length} columns instead of 9: ${line.slice(0, 120)}`);
    }
    const [id, capability, , status] = cells;
    if (!capabilities[status]) fail(`matrix row ${id} has unknown support status "${status}"`);
    capabilities[status].push(`${id} ${capability}`);
    rows += 1;
  }
  if (rows !== summary.rows) {
    fail(`matrix summary says ${summary.rows} rows, parsed ${rows}`);
  }
  for (const status of statuses) {
    if (capabilities[status].length !== summary[status]) {
      fail(
        `matrix summary says ${summary[status]} ${status} rows, parsed ${capabilities[status].length}`,
      );
    }
  }

  const unverifiedText = section(text, '## 9. UNVERIFIED register', '## 10. Verified limitations');
  const unverified = [];
  for (const line of unverifiedText.split('\n')) {
    if (!/^\|\s*U\d+\s*\|/.test(line)) continue;
    const cells = splitTableRow(line);
    if (cells.length !== 5) {
      fail(`UNVERIFIED row has ${cells.length} columns instead of 5: ${line.slice(0, 120)}`);
    }
    unverified.push(`${cells[0]}: ${cells[1]}`);
  }
  if (unverified.length !== summary.unverifiedRegisterItems) {
    fail(
      `matrix summary says ${summary.unverifiedRegisterItems} UNVERIFIED items, parsed ${unverified.length}`,
    );
  }

  const verifiedText = section(
    text,
    '## 10. Verified limitations that are not UNVERIFIED',
    '## 11. Source map',
  );
  const verifiedLimitations = verifiedText
    .split('\n')
    .filter((line) => /^- /.test(line))
    .map((line) => line.slice(2).trim());

  return { summary, capabilities, unverified, verifiedLimitations };
}

function reviewVerdict(root, relativePath, heading) {
  const file = path.join(root, relativePath);
  if (!exists(file)) return null;
  const text = fs.readFileSync(file, 'utf8');
  const index = text.indexOf(heading);
  if (index === -1) return null;
  const match = text
    .slice(index)
    .match(/\b(CHANGES-REQUIRED|CHANGES_REQUIRED|APPROVE|APPROVED|PASS|FAIL|BLOCKED)\b/);
  return match ? match[1] : null;
}

function matrixResolution(root) {
  const relative = 'research/MATRIX-REVIEW-RESOLUTION.md';
  const file = path.join(root, relative);
  if (!exists(file)) return null;
  const text = fs.readFileSync(file, 'utf8');
  const start = text.indexOf('## 1. Result');
  const end = text.indexOf('## 2.', start + 1);
  if (start === -1 || end === -1) return null;
  const counts = {};
  for (const line of text.slice(start, end).split('\n')) {
    if (!/^\|/.test(line)) continue;
    const cells = splitTableRow(line);
    if (cells.length !== 2 || !/^\d+$/.test(cells[1])) continue;
    counts[cells[0].toLowerCase()] = Number(cells[1]);
  }
  return {
    path: relative,
    fixed: counts.fixed ?? null,
    downgraded: counts.downgraded ?? null,
    deferred: counts.deferred ?? null,
    status: counts.deferred === 0 ? 'resolved' : 'open',
  };
}

function evidenceStatus(root) {
  const matrixReview = reviewVerdict(root, MATRIX_REVIEW_PATH, '## 7. Final verdict');
  const sessionReviews = [];
  for (const [relative, heading] of [
    ['evidence/SESSION-REVIEW.md', '## Round 1 verdict'],
    ['evidence/SESSION-REVIEW-2.md', '## Round 2 verdict'],
  ]) {
    const verdict = reviewVerdict(root, relative, heading);
    if (verdict !== null) sessionReviews.push({ path: relative, verdict });
  }
  return {
    matrix_review: matrixReview
      ? { path: MATRIX_REVIEW_PATH, verdict: matrixReview }
      : null,
    matrix_review_resolution: matrixResolution(root),
    session_reviews: sessionReviews,
  };
}

function buildManifest(root, outPath, targetsPath) {
  const matrixFile = path.join(root, MATRIX_PATH);
  if (!exists(matrixFile)) fail(`capability matrix not found: ${matrixFile}`);
  const matrix = parseMatrix(fs.readFileSync(matrixFile, 'utf8'));

  const targetMap = loadTargetMap(root, targetsPath);
  const { files, skipped } = walk(root, outPath);
  const inventory = [];
  const installFiles = [];
  const installKinds = new Map();

  for (const file of files) {
    const kind = classifyFile(file.relative, root);
    const rule = resolveTargetRule(file.relative, targetMap);
    const loadTarget = rule ? rule.load_target : null;
    const targets = rule ? { project: rule.project, global: rule.global } : null;
    const hasTargets = Boolean(targets && (targets.project || targets.global));
    const content = isContentFile(file.relative);

    if (content && !hasTargets) {
      fail(`content file has no install target: ${file.relative}`);
    }

    const kindForInstall = installerKind(kind, hasTargets);
    if (content && kindForInstall === null) {
      fail(`content file has no installer kind: ${file.relative}`);
    }

    const sha256 = sha256File(file.absolute);
    const entry = { path: file.relative, kind, sha256 };
    if (loadTarget) entry.load_target = loadTarget;
    inventory.push(entry);

    if (kindForInstall !== null && hasTargets) {
      if (targets.project) validateProjectTarget(targets.project, file.relative);
      if (targets.global) validateGlobalTarget(targets.global, file.relative, kindForInstall);
      const installEntry = {
        source: file.relative,
        kind: kindForInstall,
        sha256,
        targets: {},
      };
      if (loadTarget) installEntry.load_target = loadTarget;
      if (targets.project) installEntry.targets.project = targets.project;
      if (targets.global) installEntry.targets.global = targets.global;
      installFiles.push(installEntry);
      installKinds.set(file.relative, kindForInstall);
    }
  }

  const seenProject = new Map();
  const seenGlobal = new Map();
  for (const entry of installFiles) {
    if (entry.targets.project) {
      if (seenProject.has(entry.targets.project)) {
        fail(
          `duplicate project target ${entry.targets.project}: ${seenProject.get(entry.targets.project)} and ${entry.source}`,
        );
      }
      seenProject.set(entry.targets.project, entry.source);
    }
    if (entry.targets.global) {
      if (seenGlobal.has(entry.targets.global)) {
        fail(
          `duplicate global target ${entry.targets.global}: ${seenGlobal.get(entry.targets.global)} and ${entry.source}`,
        );
      }
      seenGlobal.set(entry.targets.global, entry.source);
    }
  }

  const missingPlannedFiles = PLANNED_FILES.filter((relative) => !exists(path.join(root, relative)));
  const missingOptionalFiles = OPTIONAL_PLANNED_FILES.filter(
    (relative) => !exists(path.join(root, relative)),
  );
  const missingPlannedDirectories = PLANNED_DIRECTORIES.filter((relative) => {
    const stat = lstatOrNull(path.join(root, relative));
    return !stat || !stat.isDirectory();
  });

  const sourceEvidence = SOURCE_EVIDENCE_CANDIDATES.filter((relative) =>
    exists(path.join(root, relative)),
  );

  const manifest = {
    schema_version: SCHEMA_VERSION,
    name: NAME,
    bundle: BUNDLE,
    version: VERSION,
    description: DESCRIPTION,
    created_at: new Date().toISOString(),
    runtime: RUNTIME,
    files: inventory,
    install: {
      files: installFiles,
    },
    load_map: {
      agents: ['<project>/AGENTS.md', '~/.omo/agent/AGENTS.md'],
      skills: [
        '<project>/.omo/skills',
        '~/.omo/agent/skills',
        '~/.omo/memory/agents/<identity>/repo/skills',
      ],
      rules: ['<project>/.omo/rules'],
      hooks: [
        '<project>/.omo/hooks.json',
        '<project>/.omo/hooks/',
        '~/.omo/agent/hooks.json',
        '~/.omo/agent/hooks/',
      ],
      memory: '~/.omo/memory/agents/<identity>/repo',
      config: [
        '<project>/.omo/omo.snippet.jsonc',
        '~/.omo/agent/omo-bundle/omo.snippet.jsonc',
      ],
      reference: [
        '<project>/.omo/preferences/',
        '<project>/.omo/workflows/',
        '~/.omo/agent/preferences/',
        '~/.omo/agent/workflows/',
        '<bundle>/preferences/',
        '<bundle>/workflows/',
      ],
      unconfirmed: [
        'user-home rules root',
        'desktop loader acceptance for every installed target',
      ],
    },
    install_modes: ['project', 'global'],
    native_compatibility: {
      source: MATRIX_PATH,
      summary: matrix.summary,
      native: matrix.capabilities.native,
      config: matrix.capabilities.config,
      skill: matrix.capabilities.skill,
      hook: matrix.capabilities.hook,
      unsupported: matrix.capabilities.unsupported,
      unverified: matrix.capabilities.unverified,
    },
    limitations: matrix.unverified,
    verified_limitations: matrix.verifiedLimitations,
    content_complete:
      missingPlannedFiles.length === 0 && missingPlannedDirectories.length === 0,
    missing_planned_files: missingPlannedFiles,
    missing_planned_directories: missingPlannedDirectories,
    missing_optional_files: missingOptionalFiles,
    evidence_status: evidenceStatus(root),
    source_evidence: sourceEvidence,
  };

  return {
    manifest,
    summary: {
      files: inventory.length,
      installFiles: installFiles.length,
      matrix: matrix.summary,
      limitations: matrix.unverified.length,
      verifiedLimitations: matrix.verifiedLimitations.length,
      skipped,
      missingPlannedFiles,
      missingOptionalFiles,
      missingPlannedDirectories,
      installKinds,
    },
  };
}

function writeManifest(outPath, manifest) {
  const directory = path.dirname(outPath);
  if (!exists(directory)) fail(`output directory does not exist: ${directory}`);
  const current = lstatOrNull(outPath);
  if (current && current.isSymbolicLink()) {
    fail(`refusing to write through a symbolic link: ${outPath}`);
  }
  const temporary = path.join(
    directory,
    `.${path.basename(outPath)}.tmp-${process.pid}-${Date.now()}`,
  );
  try {
    fs.writeFileSync(temporary, `${JSON.stringify(manifest, null, 2)}\n`, {
      encoding: 'utf8',
      mode: 0o644,
    });
    fs.renameSync(temporary, outPath);
  } catch (error) {
    try {
      fs.unlinkSync(temporary);
    } catch {
      // The temporary file did not exist or could not be removed.
    }
    throw error;
  }
}

function printHelp() {
  console.log(`Usage: node tools/build-manifest.mjs [options]

Options:
  --root <dir>      Repository root to scan. Default: the repository containing this script.
  --out <file>      Manifest path. Default: <root>/MANIFEST.json.
  --targets <file>  Optional target map. Default: <root>/tools/manifest-targets.json if present.
  --help            Show this help.

Target map format:
  A JSON object. Keys are exact paths or directory prefixes ending in "/".
  Values may contain load_target, project, global, or a targets object with project and global.
  The longest matching key wins. Project targets are relative to the project root.
  Global targets start with "~/" and only memory-seed targets may use {memory_identity}.

Exclusions:
  .git, .omo, dist, node_modules, the generated MANIFEST.json, secret-like files,
  temporary files and symbolic links are skipped. A file under skills/, rules/,
  hooks/, memory/, config/, preferences/ or workflows/ that does not fit the content layout is an error.`);
}

function printSummary(manifest, summary, outPath) {
  const kindCounts = {};
  for (const entry of manifest.files) {
    kindCounts[entry.kind] = (kindCounts[entry.kind] ?? 0) + 1;
  }
  const kindText = Object.entries(kindCounts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([kind, count]) => `${kind} ${count}`)
    .join(', ');
  const matrix = summary.matrix;

  console.log(`omo-bundle manifest ${manifest.version}`);
  console.log(`files: ${summary.files} (${kindText})`);
  console.log(`install files: ${summary.installFiles}`);
  console.log(
    `native compatibility: ${matrix.rows} rows (native ${matrix.native}, config ${matrix.config}, skill ${matrix.skill}, hook ${matrix.hook}, unsupported ${matrix.unsupported}, unverified ${matrix.unverified})`,
  );
  console.log(
    `limitations: ${summary.limitations} unverified, ${summary.verifiedLimitations} verified`,
  );
  console.log(`skipped paths: ${summary.skipped.length}`);
  for (const item of summary.skipped) {
    console.log(`  - ${item.path} (${item.reason})`);
  }
  console.log(`missing planned files: ${summary.missingPlannedFiles.length}`);
  for (const file of summary.missingPlannedFiles) {
    console.log(`  - ${file}`);
  }
  console.log(`missing planned directories: ${summary.missingPlannedDirectories.length}`);
  for (const directory of summary.missingPlannedDirectories) {
    console.log(`  - ${directory}/`);
  }
  console.log(`missing optional files: ${summary.missingOptionalFiles.length}`);
  for (const file of summary.missingOptionalFiles) {
    console.log(`  - ${file}`);
  }
  console.log(`wrote ${outPath}`);
  if (
    summary.missingPlannedFiles.length > 0 ||
    summary.missingPlannedDirectories.length > 0
  ) {
    console.log(
      'ASSEMBLY SNAPSHOT: the manifest is valid for the current tree, but the bundle content is not complete.',
    );
  }
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return 0;
  }

  const root = fs.realpathSync(path.resolve(options.root ?? defaultRoot()));
  const stat = fs.statSync(root);
  if (!stat.isDirectory()) fail(`root is not a directory: ${root}`);

  const outPath = path.resolve(options.out ?? path.join(root, 'MANIFEST.json'));
  const { manifest, summary } = buildManifest(root, outPath, options.targets);
  writeManifest(outPath, manifest);
  printSummary(manifest, summary, outPath);
  return 0;
}

try {
  process.exitCode = main();
} catch (error) {
  if (error instanceof BuildError) {
    console.error(`build-manifest: ${error.message}`);
  } else {
    console.error(`build-manifest: unexpected error: ${error.stack || error.message}`);
  }
  process.exitCode = 1;
}
