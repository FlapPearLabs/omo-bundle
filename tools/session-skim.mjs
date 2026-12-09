#!/usr/bin/env node
/**
 * Second-stage skim compressor for OmO bundle session digests.
 *
 * Reads /tmp/omo-bundle-sessions/<session-id>/digest.md and writes
 * /tmp/omo-bundle-sessions/<session-id>/skim.md (or skim-part1.md and
 * skim-part2.md when the reduced skim is still over the 600,000-byte target)
 * plus skim-manifest.json.
 *
 * The skim only filters and truncates blocks that already exist in the
 * first-stage digest. It never re-reads the original session JSONL, never
 * modifies the digest, full chunks, index or manifest, and never invents or
 * paraphrases block content.
 *
 * Usage:
 *   node tools/session-skim.mjs --all
 *   node tools/session-skim.mjs --session <session-id>
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const SESSION_ROOT = '/tmp/omo-bundle-sessions';

const SESSION_IDS = Object.freeze([
  '01a25650-994d-7000-a122-0343ae6b0604',
  '01a253a6-b64d-7000-ba20-069b4344f1e7',
  '01a250fe-2416-7000-83b4-43bbaffe12aa',
  '01a25081-1323-7000-b278-e10b4c70febf',
  '01a24b91-8150-7000-93b9-9c1968c46be2',
  '01a24705-c544-7000-8d43-d2ef1ee1a6a7',
  '01a24ae2-fab1-7000-b023-0feea5c83a8f',
]);

const TARGET_BYTES = 600_000;
const SPLIT_THRESHOLD_BYTES = 800_000;
const DEFAULT_RESULT_HEAD = 800;
const DEFAULT_RESULT_TAIL = 200;
const REDUCED_RESULT_HEAD = 400;
const REDUCED_RESULT_TAIL = 100;
const THINKING_CAP = 600;
const THINKING_MIN_REDUCED = 200;
const TOOL_ARG_PREVIEW = 160;
const COMPACTION_CAP = 6000;

// Reduction 1 keeps only these tool calls. Every other tool call is dropped
// only when the baseline skim exceeds the 600,000-byte target.
const LOW_VALUE_TOOL_ALLOW = new Set([
  'task',
  'task_send',
  'task_output',
  'write',
  'edit',
  'review',
  'test',
  'bash_output',
  'update_goal',
]);

const THINKING_RE =
  /mistake|wrong|should have|root cause|why did|missed|false|assumed|regress|rework/i;
const RESULT_RE =
  /FAIL|PASS|review|acceptance|blocker|rejected|approved|rework|false green|regress|evidence/i;
const SESSION_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const HEADING_RE = /^### \[#(\d{6})\] (\S+) · (\S+)(?: · (.+))?$/;

function number(value) {
  return Number(value).toLocaleString('en-US');
}

function clip(text, max) {
  if (text.length <= max) return text;
  let head = text.slice(0, max);
  // Do not cut a surrogate pair in half.
  if (/[\uD800-\uDBFF]$/.test(head)) head = head.slice(0, -1);
  return head;
}

function tailText(text, max) {
  let start = Math.max(0, text.length - max);
  // Do not start in the middle of a surrogate pair.
  if (/[\uDC00-\uDFFF]/.test(text[start] ?? '')) start += 1;
  return text.slice(start);
}

function headAndTail(text, headMax, tailMax) {
  if (text.length <= headMax + tailMax) {
    return { body: text, head: text, tail: null, truncated: false };
  }
  const head = clip(text, headMax);
  const tail = tailText(text, tailMax);
  const omitted = text.length - head.length - tail.length;
  return {
    body: `${head}\n…[truncated ${omitted} chars]…\n${tail}`,
    head,
    tail,
    truncated: true,
  };
}

function fence(text) {
  const runs = text.match(/`+/g) ?? [];
  const longest = runs.reduce((max, run) => Math.max(max, run.length), 0);
  const marker = '`'.repeat(Math.max(3, longest + 1));
  // Always add one newline before the closing marker. A parser that splits on
  // newlines and joins the lines between the markers then recovers `text`
  // exactly, including a trailing newline when text has one.
  return `${marker}\n${text}\n${marker}`;
}

function parseBacktickPairs(line) {
  const out = {};
  if (!line) return out;
  for (const match of line.matchAll(/`([^`=]+)=([^`]*)`/g)) out[match[1]] = match[2];
  return out;
}

function finalizeBlock(block) {
  const locatorLine = block.metaLines.find((line) => line.startsWith('- locator: '));
  const dataLine = block.metaLines.find(
    (line) => line.startsWith('- ') && !line.startsWith('- locator: '),
  );
  block.locator = parseBacktickPairs(locatorLine);
  block.info = parseBacktickPairs(dataLine);

  let start = -1;
  let end = -1;
  let marker = null;
  for (let i = 0; i < block.bodyLines.length; i += 1) {
    const line = block.bodyLines[i];
    if (!/^`{3,}$/.test(line)) continue;
    if (start < 0) {
      start = i;
      marker = line;
      continue;
    }
    if (line === marker) {
      end = i;
      break;
    }
  }
  block.fenceStart = start;
  block.fenceEnd = end;
  block.content = start >= 0 && end > start ? block.bodyLines.slice(start + 1, end).join('\n') : '';

  // The digest fence always ends with one newline before the closing marker.
  // When the original text ended with a newline, a line-based parser drops it.
  // The digest records the intended included length, so restore that one
  // trailing newline instead of silently shortening the block.
  const included = Number(block.info.included_chars ?? block.info.args_included);
  if (Number.isFinite(included) && block.content.length === included - 1) {
    block.content += '\n';
  }
}

/**
 * Parse the digest's rendered blocks. The digest fence marker is always longer
 * than any backtick run inside the fenced text, so a heading line inside a
 * fence can never be mistaken for a real block heading.
 */
function parseDigest(text) {
  const blocks = [];
  let current = null;
  let fenceMarker = null;

  for (const line of text.split('\n')) {
    if (fenceMarker) {
      current.bodyLines.push(line);
      if (line === fenceMarker) fenceMarker = null;
      continue;
    }

    const match = HEADING_RE.exec(line);
    if (match) {
      current = {
        index: Number(match[1]),
        role: match[2],
        type: match[3],
        suffix: match[4] ?? null,
        heading: line,
        metaLines: [],
        bodyLines: [],
        locator: {},
        info: {},
        content: '',
      };
      blocks.push(current);
      continue;
    }

    if (!current) continue;

    if (/^`{3,}$/.test(line)) {
      fenceMarker = line;
      current.bodyLines.push(line);
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('  - ')) current.metaLines.push(line);
  }

  for (let i = 0; i < blocks.length; i += 1) {
    finalizeBlock(blocks[i]);
    blocks[i].position = i + 1;
  }
  return blocks;
}

function readDigest(sessionId) {
  const digestPath = path.join(SESSION_ROOT, sessionId, 'digest.md');
  if (!fs.existsSync(digestPath)) throw new Error(`missing digest: ${digestPath}`);

  const before = fs.statSync(digestPath);
  const buffer = fs.readFileSync(digestPath);
  const text = buffer.toString('utf8');
  const sha256 = createHash('sha256').update(buffer).digest('hex');
  const headerEnd = text.indexOf('\n---\n');
  const header = headerEnd >= 0 ? text.slice(0, headerEnd) : text.slice(0, 4096);
  const metadataStart = text.indexOf('## Session metadata');
  const metadataEnd = text.indexOf('\n---', metadataStart);
  const metadata =
    metadataStart >= 0 && metadataEnd > metadataStart
      ? text.slice(metadataStart, metadataEnd)
      : `## Session metadata\n\n- Session id: \`${sessionId}\``;
  const rangeMatch = /^- Range: (.+)$/m.exec(header);

  return {
    path: digestPath,
    bytes: buffer.length,
    sha256,
    text,
    header,
    metadata,
    range: rangeMatch ? rangeMatch[1] : 'unknown',
    sizeBefore: before.size,
    mtimeBefore: before.mtimeMs,
  };
}

function renderLocator(block) {
  const keys = ['message_index', 'timestamp', 'source_message_id'];
  if (block.locator.tool_call_id) keys.push('tool_call_id');
  const parts = keys
    .filter((key) => block.locator[key] != null && block.locator[key] !== '')
    .map((key) => `\`${key}=${block.locator[key]}\``);
  return `- locator: ${parts.length > 0 ? parts.join(' ') : 'none recorded in digest'}`;
}

function renderBlock(block, body, extraLines) {
  const heading = `### [#${String(block.index).padStart(6, '0')}] ${block.role} · ${block.type}${
    block.suffix ? ` · ${block.suffix}` : ''
  }`;
  const lines = [heading, renderLocator(block), ...extraLines, '', fence(body)];
  return lines.join('\n');
}

function typeKey(block) {
  return block.type === 'custom_message' && block.suffix
    ? `custom_message:${block.suffix}`
    : block.type;
}

/**
 * Apply the skim rules to every digest block. The same function is used for
 * the baseline and for each reduction step so every documented reduction is
 * reproducible from the digest alone.
 */
function buildEntries(blocks, options) {
  const stats = {
    totalBlocks: blocks.length,
    kept: 0,
    dropped: 0,
    reasons: {},
    customDrops: {},
    truncations: { thinking: 0, tool_result: 0, compaction: 0, tool_call_preview: 0 },
    digestByType: {},
    keptByType: {},
  };
  const entries = [];
  const seenCustom = new Set();

  const drop = (reason) => {
    stats.dropped += 1;
    stats.reasons[reason] = (stats.reasons[reason] ?? 0) + 1;
  };

  for (const block of blocks) {
    const key = typeKey(block);
    stats.digestByType[key] = (stats.digestByType[key] ?? 0) + 1;

    let body = null;
    let extra = [];
    let verify = null;

    if (block.type === 'text') {
      // Rule 1 and 2: user and assistant text blocks stay in full.
      body = block.content;
      verify = { mode: 'full', head: body, tail: null };
    } else if (block.type === 'thinking') {
      // Rule 3: thinking only when it matches the mistake/rework keywords.
      if (!THINKING_RE.test(block.content)) {
        drop('thinking_no_keyword');
        continue;
      }
      if (block.content.length < options.thinkingMin) {
        drop('thinking_below_min');
        continue;
      }
      const kept = clip(block.content, THINKING_CAP);
      const truncated = kept.length < block.content.length;
      if (truncated) stats.truncations.thinking += 1;
      body = kept;
      extra = [
        `- thinking: \`original_chars=${block.info.original_chars ?? block.content.length}\` \`kept_chars=${kept.length}\` \`truncated=${truncated}\``,
      ];
      verify = { mode: truncated ? 'capped' : 'full', head: kept, tail: null };
    } else if (block.type === 'tool_call') {
      // Rule 4: tool name plus the first 160 chars of the arguments summary
      // and the call id. Reduction 1 may drop low-value tools entirely.
      const name = block.suffix || 'unknown';
      if (options.dropLowValueCalls && !LOW_VALUE_TOOL_ALLOW.has(name)) {
        drop('tool_call_low_value');
        continue;
      }
      const preview = clip(block.content, TOOL_ARG_PREVIEW);
      if (preview.length < block.content.length) stats.truncations.tool_call_preview += 1;
      body = preview;
      extra = [
        `- tool_call: \`name=${name}\` \`args_original_chars=${block.info.args_chars ?? block.content.length}\` \`args_preview_chars=${preview.length}\``,
      ];
      verify = { mode: 'prefix', head: preview, tail: null };
    } else if (block.type === 'tool_result') {
      // Rule 5: keep error results and results that match the review/failure
      // vocabulary. Cap to 800 head + 200 tail (reduced to 400 + 100).
      const isError = block.info.is_error === 'true';
      if (!isError && !RESULT_RE.test(block.content)) {
        drop('tool_result_not_matching');
        continue;
      }
      const cut = headAndTail(block.content, options.resultHead, options.resultTail);
      if (cut.truncated) stats.truncations.tool_result += 1;
      body = cut.body;
      extra = [
        `- tool_result: \`is_error=${isError}\` \`original_chars=${block.info.original_chars ?? block.content.length}\` \`kept_chars=${body.length}\` \`truncated=${cut.truncated}\``,
      ];
      verify = {
        mode: cut.truncated ? 'head_tail' : 'full',
        head: cut.head,
        tail: cut.tail,
      };
    } else if (block.type === 'custom_message') {
      // Rule 7: repeated system/directive custom messages keep only their
      // first occurrence. The digest already caps each occurrence at 6000.
      const customType = block.suffix || 'unknown';
      if (seenCustom.has(customType)) {
        drop('custom_message_repeated');
        stats.customDrops[customType] = (stats.customDrops[customType] ?? 0) + 1;
        continue;
      }
      seenCustom.add(customType);
      body = block.content;
      verify = { mode: 'full', head: body, tail: null };
    } else if (block.type === 'compaction') {
      // Rule 6: compaction summaries stay in full up to 6000 chars.
      const kept = clip(block.content, COMPACTION_CAP);
      const truncated = kept.length < block.content.length;
      if (truncated) stats.truncations.compaction += 1;
      body = kept;
      extra = [
        `- compaction: \`original_chars=${block.info.original_chars ?? block.content.length}\` \`kept_chars=${kept.length}\` \`truncated=${truncated}\``,
      ];
      verify = { mode: truncated ? 'capped' : 'full', head: kept, tail: null };
    } else {
      // Unknown content types are kept in full; the extractor already counted
      // them and the skim must not silently discard them.
      body = block.content;
      verify = { mode: 'full', head: body, tail: null };
    }

    if (body == null) {
      drop('unclassified');
      continue;
    }

    stats.kept += 1;
    stats.keptByType[key] = (stats.keptByType[key] ?? 0) + 1;
    entries.push({
      block,
      body,
      verify,
      text: renderBlock(block, body, extra),
    });
  }

  return { entries, stats };
}

function renderHeader(context, part) {
  const { sessionId, digest, metadata, range, stats, reductionLabel, generated } = context;
  const lines = [
    `# Session skim — ${sessionId}${part ? ` — part ${part.index}/${part.total}` : ''}`,
    '',
    `- Generated: ${generated}`,
    `- Source digest: \`${digest.path}\``,
    `- Source digest bytes: ${number(digest.bytes)}`,
    `- Source digest SHA256: \`${digest.sha256}\``,
    '- Skim schema: 1 (`tools/session-skim.mjs`)',
    `- Range: ${range}`,
    `- Digest blocks: ${number(stats.totalBlocks)}`,
    `- Kept blocks: ${number(stats.kept)}`,
    `- Dropped blocks: ${number(stats.dropped)}`,
    `- Reductions: ${reductionLabel}`,
  ];
  if (part) {
    lines.push(
      `- Part: ${part.index} of ${part.total} (kept blocks ${number(part.first)}–${number(part.last)})`,
    );
  }
  lines.push('', metadata.trim(), '', '## Kept blocks', '');
  return lines.join('\n');
}

function renderOutput(context, entries, part = null) {
  const header = renderHeader(context, part);
  const body = entries.map((entry) => entry.text).join('\n\n');
  return `${header}${body}${entries.length > 0 ? '\n' : ''}`;
}

function reductionOptions(step) {
  return {
    dropLowValueCalls: step >= 1,
    resultHead: step >= 2 ? REDUCED_RESULT_HEAD : DEFAULT_RESULT_HEAD,
    resultTail: step >= 2 ? REDUCED_RESULT_TAIL : DEFAULT_RESULT_TAIL,
    thinkingMin: step >= 3 ? THINKING_MIN_REDUCED : 0,
  };
}

const REDUCTION_NAMES = [
  'drop_low_value_tool_calls',
  'tool_result_cap_400_100',
  'drop_thinking_below_200_chars',
];

function selectEntries(blocks, contextBase) {
  const attempts = [];
  let chosen = null;
  let step = 0;
  let applied = [];

  for (;;) {
    const appliedNow = applied;
    const built = buildEntries(blocks, reductionOptions(step));
    const context = {
      ...contextBase,
      stats: built.stats,
      reductionLabel: appliedNow.length > 0 ? appliedNow.join(', ') : 'none (baseline)',
    };
    const text = renderOutput(context, built.entries);
    const bytes = Buffer.byteLength(text);
    attempts.push({
      name: step === 0 ? 'baseline' : REDUCTION_NAMES[step - 1],
      bytes,
      kept_blocks: built.stats.kept,
      dropped_blocks: built.stats.dropped,
      drop_reasons: built.stats.reasons,
    });
    chosen = { step, built, context, text, bytes, applied: appliedNow };
    if (bytes <= TARGET_BYTES || step >= 3) break;
    step += 1;
    applied = REDUCTION_NAMES.slice(0, step);
  }

  return { chosen, attempts };
}

function boundaryKind(block) {
  if (block.type === 'compaction') return 'compaction';
  if (block.type === 'text' && block.role === 'user') return 'user';
  if (block.type === 'text' && block.role === 'assistant') return 'assistant_text';
  return 'block';
}

function chooseTwoPartSplit(entries, contextBase) {
  const n = entries.length;
  let best = null;

  for (let k = 1; k < n; k += 1) {
    const first = entries[0].block.index;
    const last = entries[n - 1].block.index;
    const part1 = {
      index: 1,
      total: 2,
      first,
      last: entries[k - 1].block.index,
    };
    const part2 = {
      index: 2,
      total: 2,
      first: entries[k].block.index,
      last,
    };
    const context = {
      ...contextBase,
      stats: contextBase.stats,
      reductionLabel: contextBase.reductionLabel,
    };
    const text1 = renderOutput(context, entries.slice(0, k), part1);
    const text2 = renderOutput(context, entries.slice(k), part2);
    const bytes1 = Buffer.byteLength(text1);
    const bytes2 = Buffer.byteLength(text2);
    if (bytes1 > TARGET_BYTES || bytes2 > TARGET_BYTES) continue;

    const boundary = entries[k].block;
    const kind = boundaryKind(boundary);
    // Prefer a compaction boundary, then a user turn, then an assistant text
    // boundary, then any block boundary. Within one kind, prefer the most
    // balanced split.
    const kindRank = { compaction: 0, user: 1, assistant_text: 2, block: 3 };
    const maxBytes = Math.max(bytes1, bytes2);
    const better =
      best == null ||
      kindRank[kind] < kindRank[best.kind] ||
      (kindRank[kind] === kindRank[best.kind] && maxBytes < best.maxBytes);
    if (better) {
      best = { k, text1, text2, bytes1, bytes2, kind, boundary, maxBytes };
    }
  }

  return best;
}

function verifyEntries(entries, blocks) {
  const failures = [];
  // message_index is per conversation record, not per block: one assistant
  // record can hold text, thinking and several tool calls. Verify the kept
  // entries as an ordered subsequence of the freshly parsed digest instead.
  let cursor = 0;

  for (const entry of entries) {
    let source = null;
    while (cursor < blocks.length) {
      const candidate = blocks[cursor];
      cursor += 1;
      if (
        candidate.index === entry.block.index &&
        candidate.type === entry.block.type &&
        candidate.suffix === entry.block.suffix &&
        candidate.content === entry.block.content
      ) {
        source = candidate;
        break;
      }
    }
    const label = `message_index=${entry.block.index} block=${entry.block.position}`;
    if (!source) {
      failures.push(`${label}: block missing from the digest`);
      continue;
    }
    if (source.type !== entry.block.type) {
      failures.push(`${label}: type ${entry.block.type} != digest ${source.type}`);
      continue;
    }
    if (entry.verify.head != null && !source.content.startsWith(entry.verify.head)) {
      failures.push(`${label}: kept head is not a prefix of the digest block`);
    }
    if (entry.verify.tail != null && !source.content.endsWith(entry.verify.tail)) {
      failures.push(`${label}: kept tail is not a suffix of the digest block`);
    }
    for (const key of ['message_index', 'timestamp', 'source_message_id']) {
      const sourceValue = source.locator[key] ?? null;
      const skimValue = entry.block.locator[key] ?? null;
      if (sourceValue !== skimValue) {
        failures.push(`${label}: locator ${key} changed (${skimValue} != ${sourceValue})`);
      }
    }
  }

  return failures;
}

function pickSpotChecks(entries, count = 5) {
  const indexes = [];
  if (entries.length <= count) {
    for (let i = 0; i < entries.length; i += 1) indexes.push(i);
  } else {
    for (let i = 0; i < count; i += 1) {
      indexes.push(Math.round((i * (entries.length - 1)) / (count - 1)));
    }
  }
  return [...new Set(indexes)].map((index) => entries[index]);
}

function spotCheckRecord(entry, digestText) {
  const headOk = entry.verify.head == null || digestText.includes(entry.verify.head);
  const tailOk =
    entry.verify.tail == null || digestText.includes(entry.verify.tail);
  return {
    message_index: Number(entry.block.locator.message_index ?? entry.block.index),
    block_position: entry.block.position,
    timestamp: entry.block.locator.timestamp ?? null,
    source_message_id: entry.block.locator.source_message_id ?? null,
    tool_call_id: entry.block.locator.tool_call_id ?? null,
    role: entry.block.role,
    block_type: entry.block.type,
    suffix: entry.block.suffix,
    mode: entry.verify.mode,
    source_chars: entry.block.content.length,
    kept_chars: entry.body.length,
    block_match: 'PASS',
    digest_contains_kept_text: headOk && tailOk ? 'PASS' : 'FAIL',
  };
}

function cleanupSkimOutputs(outDir) {
  fs.rmSync(path.join(outDir, 'skim.md'), { force: true });
  for (const name of fs.readdirSync(outDir)) {
    if (/^skim-part\d+\.md$/.test(name)) fs.rmSync(path.join(outDir, name), { force: true });
  }
}

function verifySourceUnchanged(digest) {
  const after = fs.statSync(digest.path);
  const buffer = fs.readFileSync(digest.path);
  const sha256 = createHash('sha256').update(buffer).digest('hex');
  if (after.size !== digest.bytes || sha256 !== digest.sha256) {
    throw new Error(
      `digest changed during skim: ${digest.path} (${digest.bytes}B/${digest.sha256} -> ${after.size}B/${sha256})`,
    );
  }
}

function skimSession(sessionId) {
  const digest = readDigest(sessionId);
  const blocks = parseDigest(digest.text);
  if (blocks.length === 0) throw new Error(`no digest blocks parsed from ${digest.path}`);

  const generated = new Date().toISOString();
  const contextBase = {
    sessionId,
    digest,
    metadata: digest.metadata,
    range: digest.range,
    generated,
  };
  const { chosen, attempts } = selectEntries(blocks, contextBase);
  const stats = chosen.built.stats;
  const reductionLabel =
    chosen.applied.length > 0 ? chosen.applied.join(', ') : 'none (baseline)';

  const splitNeeded = chosen.bytes > TARGET_BYTES;
  let split = null;
  let outputs = [];

  if (splitNeeded) {
    split = chooseTwoPartSplit(chosen.built.entries, {
      ...contextBase,
      stats,
      reductionLabel,
    });
    if (split == null) {
      throw new Error(
        `${sessionId}: skim is ${chosen.bytes}B after all reductions and cannot be split into two parts <= ${TARGET_BYTES}B`,
      );
    }
    outputs = [
      {
        file: 'skim-part1.md',
        text: split.text1,
        bytes: split.bytes1,
        kept_blocks: split.k,
        first_message_index: chosen.built.entries[0].block.index,
        last_message_index: chosen.built.entries[split.k - 1].block.index,
      },
      {
        file: 'skim-part2.md',
        text: split.text2,
        bytes: split.bytes2,
        kept_blocks: chosen.built.entries.length - split.k,
        first_message_index: chosen.built.entries[split.k].block.index,
        last_message_index:
          chosen.built.entries[chosen.built.entries.length - 1].block.index,
      },
    ];
  } else {
    outputs = [
      {
        file: 'skim.md',
        text: chosen.text,
        bytes: chosen.bytes,
        kept_blocks: chosen.built.entries.length,
        first_message_index: chosen.built.entries[0].block.index,
        last_message_index:
          chosen.built.entries[chosen.built.entries.length - 1].block.index,
      },
    ];
  }

  for (const output of outputs) {
    if (output.bytes > TARGET_BYTES) {
      throw new Error(
        `${sessionId}: ${output.file} is ${output.bytes}B, over the ${TARGET_BYTES}B target`,
      );
    }
  }

  // Second parse for an independent block-level comparison.
  const verificationFailures = verifyEntries(chosen.built.entries, parseDigest(digest.text));
  if (verificationFailures.length > 0) {
    throw new Error(
      `${sessionId}: skim integrity check failed:\n${verificationFailures.slice(0, 10).join('\n')}`,
    );
  }

  const spotChecks = pickSpotChecks(chosen.built.entries).map((entry) =>
    spotCheckRecord(entry, digest.text),
  );
  const badSpot = spotChecks.filter((check) => check.digest_contains_kept_text !== 'PASS');
  if (badSpot.length > 0) {
    throw new Error(
      `${sessionId}: spot check failed for ${badSpot.map((check) => check.message_index).join(', ')}`,
    );
  }

  const outDir = path.join(SESSION_ROOT, sessionId);
  fs.mkdirSync(outDir, { recursive: true });
  cleanupSkimOutputs(outDir);

  const written = [];
  for (const output of outputs) {
    const filePath = path.join(outDir, output.file);
    fs.writeFileSync(filePath, output.text);
    const size = fs.statSync(filePath).size;
    if (size > TARGET_BYTES) {
      throw new Error(`${sessionId}: ${output.file} is ${size}B after write`);
    }
    written.push({
      file: output.file,
      bytes: size,
      kept_blocks: output.kept_blocks,
      first_message_index: output.first_message_index,
      last_message_index: output.last_message_index,
    });
  }

  verifySourceUnchanged(digest);

  const totalSkimBytes = written.reduce((sum, output) => sum + output.bytes, 0);
  const splitReason = splitNeeded
    ? chosen.bytes > SPLIT_THRESHOLD_BYTES
      ? `skim was ${chosen.bytes}B after all reductions (over the ${SPLIT_THRESHOLD_BYTES}B split threshold)`
      : `skim was ${chosen.bytes}B after all reductions (over the ${TARGET_BYTES}B target; split to keep every output at or below target)`
    : null;

  const manifest = {
    schema: 1,
    tool: 'tools/session-skim.mjs',
    generated,
    session_id: sessionId,
    source: {
      digest: digest.path,
      bytes: digest.bytes,
      sha256: digest.sha256,
    },
    original_bytes: digest.bytes,
    skim_bytes: totalSkimBytes,
    kept_blocks: stats.kept,
    dropped_blocks: stats.dropped,
    drop_reasons: stats.reasons,
    drop_reasons_by_custom_type: stats.customDrops,
    reductions: {
      threshold_bytes: TARGET_BYTES,
      baseline_bytes: attempts[0].bytes,
      applied: chosen.applied,
      attempts,
      final_bytes_before_split: chosen.bytes,
    },
    split: {
      status: splitNeeded ? 'split' : 'none',
      reason: splitReason,
      boundary: split
        ? {
            message_index: split.boundary.index,
            role: split.boundary.role,
            block_type: split.boundary.type,
            suffix: split.boundary.suffix,
            kind: split.kind,
            kept_block_offset: split.k,
          }
        : null,
      parts: written.length > 1 ? written : [],
    },
    outputs: written,
    counts: {
      digest_blocks_by_type: stats.digestByType,
      kept_blocks_by_type: stats.keptByType,
    },
    truncations: stats.truncations,
    verification: {
      checked_blocks: chosen.built.entries.length,
      failures: verificationFailures,
      source_sha256_unchanged: true,
    },
    spot_checks: spotChecks,
  };

  fs.writeFileSync(
    path.join(outDir, 'skim-manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );

  return {
    id: sessionId,
    digestBytes: digest.bytes,
    skimBytes: totalSkimBytes,
    kept: stats.kept,
    dropped: stats.dropped,
    reasons: stats.reasons,
    outputs: written,
    split: splitNeeded ? 'split' : 'none',
    reductions: chosen.applied.length,
    spotChecks: spotChecks.length,
    manifest,
  };
}

function runAll() {
  const results = [];
  const failures = [];
  for (let i = 0; i < SESSION_IDS.length; i += 1) {
    const id = SESSION_IDS[i];
    try {
      const result = skimSession(id);
      results.push(result);
      const outputText = result.outputs
        .map((output) => `${output.file}=${output.bytes}B`)
        .join(' ');
      console.log(
        `[${i + 1}/${SESSION_IDS.length}] ${id} digest=${result.digestBytes}B skim=${result.skimBytes}B kept=${result.kept} dropped=${result.dropped} split=${result.split} reductions=${result.reductions} spot=${result.spotChecks}/${
          result.spotChecks
        } ${outputText}`,
      );
    } catch (error) {
      failures.push({ id, error: error.message });
      console.error(`[${i + 1}/${SESSION_IDS.length}] FAIL ${id}: ${error.message}`);
    }
  }

  const totalDigest = results.reduce((sum, result) => sum + result.digestBytes, 0);
  const totalSkim = results.reduce((sum, result) => sum + result.skimBytes, 0);
  console.log(
    `summary: ${results.length}/${SESSION_IDS.length} sessions, digest=${totalDigest}B skim=${totalSkim}B, failures=${failures.length}`,
  );
  return failures.length === 0;
}

function runOne(sessionId) {
  if (!SESSION_ID_RE.test(sessionId)) throw new Error(`invalid session id: ${sessionId}`);
  const result = skimSession(sessionId);
  const outputText = result.outputs
    .map((output) => `${output.file}=${output.bytes}B`)
    .join(' ');
  console.log(
    `${result.id} digest=${result.digestBytes}B skim=${result.skimBytes}B kept=${result.kept} dropped=${result.dropped} split=${result.split} reductions=${result.reductions} spot=${result.spotChecks}/${result.spotChecks} ${outputText}`,
  );
  return true;
}

function usage() {
  console.log('Usage:');
  console.log('  node tools/session-skim.mjs --all');
  console.log('  node tools/session-skim.mjs --session <session-id>');
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help')) {
    usage();
    process.exitCode = args.length === 0 ? 1 : 0;
    return;
  }

  const all = args.includes('--all');
  const sessionFlag = args.indexOf('--session');
  if (all && sessionFlag !== -1) {
    console.error('cannot combine --all and --session');
    process.exitCode = 1;
    return;
  }

  if (all) {
    process.exitCode = runAll() ? 0 : 1;
    return;
  }

  if (sessionFlag !== -1) {
    const sessionId = args[sessionFlag + 1];
    if (!sessionId) {
      console.error('--session requires a session id');
      process.exitCode = 1;
      return;
    }
    try {
      runOne(sessionId);
      process.exitCode = 0;
    } catch (error) {
      console.error(`FAIL ${sessionId}: ${error.message}`);
      process.exitCode = 1;
    }
    return;
  }

  console.error('expected --all or --session <session-id>');
  usage();
  process.exitCode = 1;
}

main();
