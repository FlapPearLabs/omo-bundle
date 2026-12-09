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

function frontmatter(text) {
  if (!text.startsWith('---\n')) return null;
  const end = text.indexOf('\n---', 4);
  if (end === -1) return null;
  const result = {};
  for (const line of text.slice(4, end).split('\n')) {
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

function list(value) {
  return value
    .replace(/^\[/, '')
    .replace(/\]$/, '')
    .split(',')
    .map((item) => item.trim().replace(/^["']|["']$/g, ''))
    .filter(Boolean);
}

function main() {
  const flags = parseFlags(process.argv.slice(2));
  if (flags.help) {
    console.log('Usage: check-duplicates.mjs --bundle <dir>');
    return 0;
  }
  if (!flags.bundle) throw new Error('--bundle is required');
  const bundle = fs.realpathSync(flags.bundle);
  const markdown = [];
  walk(bundle, markdown);
  const skills = [];
  const rules = [];
  for (const file of markdown) {
    const relative = path.relative(bundle, file);
    const meta = frontmatter(fs.readFileSync(file, 'utf8'));
    if (path.basename(file) === 'SKILL.md' && relative.startsWith('skills')) {
      skills.push({ file: relative, name: meta?.name || '', triggers: meta?.triggers ? list(meta.triggers) : [] });
    } else if (relative.startsWith('rules/')) {
      rules.push({
        file: relative,
        id: meta?.id || '',
        name: meta?.name || '',
      });
    }
  }

  const failures = [];
  const seenSkills = new Map();
  for (const skill of skills) {
    if (!skill.name) {
      failures.push(`${skill.file}: SKILL.md has no name`);
      continue;
    }
    const key = skill.name.toLowerCase();
    if (seenSkills.has(key)) failures.push(`duplicate skill name "${skill.name}": ${seenSkills.get(key)} and ${skill.file}`);
    else seenSkills.set(key, skill.file);
  }
  const seenRuleIds = new Map();
  const seenRuleNames = new Map();
  for (const rule of rules) {
    const id = rule.id || path.basename(rule.file, '.md');
    if (seenRuleIds.has(id)) failures.push(`duplicate rule id "${id}": ${seenRuleIds.get(id)} and ${rule.file}`);
    else seenRuleIds.set(id, rule.file);
    if (rule.name) {
      if (seenRuleNames.has(rule.name)) {
        failures.push(`duplicate rule name "${rule.name}": ${seenRuleNames.get(rule.name)} and ${rule.file}`);
      } else {
        seenRuleNames.set(rule.name, rule.file);
      }
    }
  }

  for (const failure of failures) console.error(`DUPLICATE ${failure}`);
  console.log(`Summary: ${skills.length} skill(s), ${rules.length} rule(s), ${failures.length} duplicate(s)`);
  return failures.length === 0 ? 0 : 1;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`check-duplicates: ${error.message}`);
  process.exitCode = 2;
}
