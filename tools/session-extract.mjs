#!/usr/bin/env node
/**
 * Read-only extractor for OmO desktop session JSONL files.
 *
 * It opens the original session files read-only, records SHA256 before and
 * after extraction, and writes normalized artifacts under
 * /tmp/omo-bundle-sessions/<session-id>/:
 *
 *   digest.md          filtered digest (full user/assistant text, capped
 *                      thinking / tool arguments / tool results)
 *   full/chunk-XXXX.md complete normalized transcript, <= 200 KiB per chunk
 *   index.json         conversation records with chunk byte offsets
 *   manifest.json      source hash, counts, unknown types, cross-check
 *
 * Nothing is written next to the source files and the raw JSONL is never
 * copied into the repository.
 *
 * Usage:
 *   node tools/session-extract.mjs --all
 *   node tools/session-extract.mjs --session <session-id>
 *   node tools/session-extract.mjs --verify
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SESSION_IDS = Object.freeze([
  '01a25650-994d-7000-a122-0343ae6b0604',
  '01a253a6-b64d-7000-ba20-069b4344f1e7',
  '01a250fe-2416-7000-83b4-43bbaffe12aa',
  '01a25081-1323-7000-b278-e10b4c70febf',
  '01a24b91-8150-7000-93b9-9c1968c46be2',
  '01a24705-c544-7000-8d43-d2ef1ee1a6a7',
  '01a24ae2-fab1-7000-b023-0feea5c83a8f',
]);

const SOURCE_DIR = path.join(
  os.homedir(),
  '.omo',
  'desktop',
  'userdata',
  'omo-sessions',
  'omo-23f6353a0c095a66920e90e97a78f060',
);

const TRANSCRIPT_ROOT = path.join(
  os.homedir(),
  '.omo',
  'memory',
  'agents',
  'livescreen-v3-1117cfae',
  'runtime',
  'transcripts',
);

const OUT_ROOT = '/tmp/omo-bundle-sessions';
const COVERAGE_FILE = path.join(REPO_ROOT, 'evidence', 'SESSION-COVERAGE.md');

// 200 KB interpreted strictly as decimal kilobytes (200,000 bytes), which is
// also below 200 KiB.
const CHUNK_MAX_BYTES = 200 * 1000;
const THINKING_CAP = 1500;
const ARGS_CAP = 600;
const RESULT_HEAD = 1200;
const RESULT_TAIL = 600;
const RESULT_MATCH_CAP = 6000;
const EVENT_CAP = 6000;
const UNKNOWN_CAP = 600;

// Thinking blocks enter the digest only when they touch a mistake / review
// topic. The result matcher decides which tool results get the larger cap.
const THINKING_RE = /mistake|error|wrong|should have|why|root cause|fail|pass|acceptance/i;
const RESULT_MATCH_RE = /review|fail|pass|acceptance|evidence|error|blocker/i;

const KNOWN_RECORD_TYPES = new Set([
  'session',
  'message',
  'custom',
  'custom_message',
  'compaction',
  'model_change',
  'thinking_level_change',
  'configuration_update',
  'session_info',
]);

const SESSION_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

function physicalLineCount(text) {
  if (text.length === 0) return 0;
  const newlines = text.split('\n').length - 1;
  return text.endsWith('\n') ? newlines : newlines + 1;
}

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB (${n.toLocaleString('en-US')} B)`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB (${n.toLocaleString('en-US')} B)`;
}

function mdCell(value) {
  return String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function isoOrNumber(value) {
  if (typeof value === 'string' && value.length > 0) return value;
  if (typeof value === 'number' && Number.isFinite(value)) return new Date(value).toISOString();
  return null;
}

function clipText(text, max) {
  if (text.length <= max) return text;
  let head = text.slice(0, max);
  // Do not cut a surrogate pair in half.
  if (/[\uD800-\uDBFF]$/.test(head)) head = head.slice(0, -1);
  return `${head}\n…[truncated ${text.length - head.length} chars]`;
}

function truncateResult(text) {
  if (RESULT_MATCH_RE.test(text)) return clipText(text, RESULT_MATCH_CAP);
  if (text.length <= RESULT_HEAD + RESULT_TAIL) return text;
  let tailStart = text.length - RESULT_TAIL;
  if (/[\uDC00-\uDFFF]/.test(text[tailStart] ?? '')) tailStart += 1;
  const omitted = text.length - RESULT_HEAD - (text.length - tailStart);
  return `${text.slice(0, RESULT_HEAD)}\n…[truncated ${omitted} chars]…\n${text.slice(tailStart)}`;
}

function fence(text) {
  const runs = text.match(/`+/g) ?? [];
  const longest = runs.reduce((max, run) => Math.max(max, run.length), 0);
  const marker = '`'.repeat(Math.max(3, longest + 1));
  const body = text.endsWith('\n') ? text : `${text}\n`;
  return `${marker}\n${body}${marker}`;
}

function utf8Cut(buf, max) {
  if (buf.length <= max) return buf.length;
  let cut = max;
  // Move back to the start of a UTF-8 sequence so a chunk never splits a
  // multi-byte code point.
  while (cut > 0 && (buf[cut] & 0xc0) === 0x80) cut -= 1;
  return cut;
}

function extractText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item && typeof item.text === 'string') return item.text;
        if (item && typeof item.thinking === 'string') return item.thinking;
        return '';
      })
      .filter((part) => part.length > 0)
      .join('\n');
  }
  if (content == null) return '';
  return JSON.stringify(content);
}

function assertInside(parent, child) {
  const rel = path.relative(parent, child);
  if (rel.length === 0 || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`refusing to write outside ${parent}: ${child}`);
  }
}

function findSource(sessionId) {
  if (!SESSION_ID_RE.test(sessionId)) {
    throw new Error(`invalid session id: ${sessionId}`);
  }
  const matches = fs
    .readdirSync(SOURCE_DIR)
    .filter((name) => name.startsWith(`thread-${sessionId}-`) && name.endsWith('.jsonl'));
  if (matches.length !== 1) {
    throw new Error(
      `expected exactly one source file for ${sessionId}, found ${matches.length} in ${SOURCE_DIR}`,
    );
  }
  return path.join(SOURCE_DIR, matches[0]);
}

function inspectNativeTranscript(sessionId, originalMessageIds, originalUserMessageIds) {
  const transcriptPath = path.join(TRANSCRIPT_ROOT, sessionId, 'transcript.jsonl');
  if (!fs.existsSync(transcriptPath)) {
    return {
      present: false,
      path: transcriptPath,
      note: 'native transcript absent; cross-check skipped',
    };
  }

  const buf = fs.readFileSync(transcriptPath);
  const text = buf.toString('utf8');
  const rawLines = text.split('\n');
  const kinds = {};
  const sourceIds = new Set();
  const sourceUserIds = new Set();
  let parsedLines = 0;
  let unparsedLines = 0;

  for (const line of rawLines) {
    if (line.length === 0) continue;
    let record;
    try {
      record = JSON.parse(line);
    } catch {
      unparsedLines += 1;
      continue;
    }
    parsedLines += 1;
    const kind = typeof record.kind === 'string' ? record.kind : 'unknown';
    kinds[kind] = (kinds[kind] ?? 0) + 1;
    if (typeof record.source_message_id === 'string') {
      sourceIds.add(record.source_message_id);
      if (kind === 'user') sourceUserIds.add(record.source_message_id);
    }
  }

  let idsMatchingSource = 0;
  for (const id of sourceIds) if (originalMessageIds.has(id)) idsMatchingSource += 1;
  let userMessagesCovered = 0;
  for (const id of sourceUserIds) if (originalUserMessageIds.has(id)) userMessagesCovered += 1;

  return {
    present: true,
    path: transcriptPath,
    bytes: buf.length,
    lines: physicalLineCount(text),
    parsed_lines: parsedLines,
    unparsed_lines: unparsedLines,
    kinds,
    source_message_ids: sourceIds.size,
    ids_matching_source: idsMatchingSource,
    user_messages_covered: userMessagesCovered,
    user_messages_total: originalUserMessageIds.size,
    note: 'cross-check only; native transcripts normalize and omit records, the original JSONL is authoritative',
  };
}

function parseSession(sessionId) {
  const sourcePath = findSource(sessionId);
  const statBefore = fs.statSync(sourcePath);
  const buf = fs.readFileSync(sourcePath);
  const shaBefore = sha256(buf);
  const text = buf.toString('utf8');
  const physicalLines = physicalLineCount(text);
  const rawLines = text.split('\n');

  const records = [];
  const recordTypeCounts = {};
  const unknownRecordTypes = {};
  const unknownContentTypes = {};
  const customTypeCounts = {};
  const customMessageTypeCounts = {};
  const modelChanges = [];
  const thinkingLevelChanges = [];
  const sessionMeta = {};
  const unparsedLineNumbers = [];
  const originalMessageIds = new Set();
  const originalUserMessageIds = new Set();

  let sessionName = null;
  let configurationUpdates = 0;
  let compactionCount = 0;
  let unparsedLines = 0;
  let parsedRecords = 0;
  let messageOrdinal = 0;
  let messageRecords = 0;
  let userMessages = 0;
  let assistantMessages = 0;
  let toolResults = 0;
  let otherRoleMessages = 0;
  let thinkingTotal = 0;
  let thinkingInDigest = 0;
  let emptyMessageRecords = 0;
  let firstTimestamp = null;
  let lastTimestamp = null;

  for (let i = 0; i < rawLines.length; i += 1) {
    const line = rawLines[i];
    if (line.length === 0) continue;
    const sourceLine = i + 1;

    let record;
    try {
      record = JSON.parse(line);
    } catch {
      unparsedLines += 1;
      if (unparsedLineNumbers.length < 20) unparsedLineNumbers.push(sourceLine);
      continue;
    }
    parsedRecords += 1;

    const recordType = typeof record?.type === 'string' ? record.type : 'unknown';
    recordTypeCounts[recordType] = (recordTypeCounts[recordType] ?? 0) + 1;

    if (!KNOWN_RECORD_TYPES.has(recordType)) {
      unknownRecordTypes[recordType] = (unknownRecordTypes[recordType] ?? 0) + 1;
      continue;
    }

    const timestamp = isoOrNumber(record.timestamp);
    if (timestamp) {
      if (firstTimestamp === null || timestamp < firstTimestamp) firstTimestamp = timestamp;
      if (lastTimestamp === null || timestamp > lastTimestamp) lastTimestamp = timestamp;
    }

    if (recordType === 'session') {
      sessionMeta.id = typeof record.id === 'string' ? record.id : sessionId;
      sessionMeta.version = record.version ?? null;
      sessionMeta.started_at = timestamp;
      sessionMeta.cwd = typeof record.cwd === 'string' ? record.cwd : null;
      continue;
    }

    if (recordType === 'session_info') {
      if (typeof record.name === 'string') sessionName = record.name;
      continue;
    }

    if (recordType === 'model_change') {
      modelChanges.push({
        timestamp,
        provider: typeof record.provider === 'string' ? record.provider : null,
        model_id: typeof record.modelId === 'string' ? record.modelId : null,
      });
      continue;
    }

    if (recordType === 'thinking_level_change') {
      thinkingLevelChanges.push({
        timestamp,
        level: record.thinkingLevel ?? null,
      });
      continue;
    }

    if (recordType === 'configuration_update') {
      configurationUpdates += 1;
      continue;
    }

    if (recordType === 'custom') {
      if (typeof record.customType === 'string') {
        customTypeCounts[record.customType] = (customTypeCounts[record.customType] ?? 0) + 1;
      }
      continue;
    }

    if (recordType === 'message') {
      const message = record.message && typeof record.message === 'object' ? record.message : {};
      const role = typeof message.role === 'string' ? message.role : 'unknown';
      messageOrdinal += 1;
      messageRecords += 1;

      if (role === 'user') userMessages += 1;
      else if (role === 'assistant') assistantMessages += 1;
      else if (role === 'toolResult') toolResults += 1;
      else otherRoleMessages += 1;

      const sourceMessageId = typeof record.id === 'string' ? record.id : null;
      if (sourceMessageId) {
        originalMessageIds.add(sourceMessageId);
        if (role === 'user') originalUserMessageIds.add(sourceMessageId);
      }

      const conversation = {
        messageIndex: records.length + 1,
        messageOrdinal,
        sourceLine,
        recordType: 'message',
        timestamp: timestamp ?? isoOrNumber(message.timestamp),
        role,
        sourceMessageId,
        blocks: [],
        contentTypes: [],
      };
      records.push(conversation);

      let content = message.content;
      if (typeof content === 'string') content = [{ type: 'text', text: content }];
      else if (!Array.isArray(content)) {
        content = content == null ? [] : [{ type: 'text', text: JSON.stringify(content) }];
      }

      if (role === 'toolResult') {
        const parts = [];
        for (const block of content) {
          if (typeof block === 'string') {
            parts.push(block);
          } else if (block && block.type === 'text' && typeof block.text === 'string') {
            parts.push(block.text);
          } else if (block && typeof block === 'object') {
            const type = typeof block.type === 'string' ? block.type : 'undefined';
            unknownContentTypes[type] = (unknownContentTypes[type] ?? 0) + 1;
            parts.push(JSON.stringify(block));
          }
        }
        addBlock(conversation, {
          contentType: 'tool_result',
          text: parts.join('\n'),
          toolName: typeof message.toolName === 'string' ? message.toolName : null,
          toolCallId: typeof message.toolCallId === 'string' ? message.toolCallId : null,
          isError: message.isError === true,
          digestEligible: true,
        });
      } else {
        for (const block of content) {
          if (!block || typeof block !== 'object') continue;
          const contentType = typeof block.type === 'string' ? block.type : 'unknown';

          if (contentType === 'text') {
            const blockText = typeof block.text === 'string' ? block.text : '';
            addBlock(conversation, {
              contentType: 'text',
              text: blockText,
              digestEligible: true,
            });
            continue;
          }

          if (contentType === 'thinking') {
            thinkingTotal += 1;
            const thinkingText = typeof block.thinking === 'string' ? block.thinking : '';
            const matches = THINKING_RE.test(thinkingText);
            if (matches) thinkingInDigest += 1;
            addBlock(conversation, {
              contentType: 'thinking',
              text: thinkingText,
              digestEligible: matches,
            });
            continue;
          }

          if (contentType === 'toolCall') {
            const argsText =
              typeof block.arguments === 'string'
                ? block.arguments
                : JSON.stringify(block.arguments ?? {});
            addBlock(conversation, {
              contentType: 'tool_call',
              text: '',
              argsText,
              argsSummary: clipText(argsText, ARGS_CAP),
              toolName: typeof block.name === 'string' ? block.name : null,
              toolCallId: typeof block.id === 'string' ? block.id : null,
              digestEligible: true,
            });
            continue;
          }

          unknownContentTypes[contentType] = (unknownContentTypes[contentType] ?? 0) + 1;
          addBlock(conversation, {
            contentType: 'unknown',
            unknownType: contentType,
            text: JSON.stringify(block),
            digestEligible: true,
          });
        }
      }

      if (conversation.blocks.length === 0) emptyMessageRecords += 1;
      continue;
    }

    if (recordType === 'custom_message') {
      if (typeof record.customType === 'string') {
        customMessageTypeCounts[record.customType] =
          (customMessageTypeCounts[record.customType] ?? 0) + 1;
      }
      const conversation = {
        messageIndex: records.length + 1,
        messageOrdinal: null,
        sourceLine,
        recordType: 'custom_message',
        timestamp,
        role: 'custom',
        sourceMessageId: typeof record.id === 'string' ? record.id : null,
        blocks: [],
        contentTypes: [],
      };
      records.push(conversation);
      addBlock(conversation, {
        contentType: 'custom_message',
        text: extractText(record.content),
        customType: typeof record.customType === 'string' ? record.customType : null,
        display: record.display ?? null,
        digestEligible: true,
      });
      continue;
    }

    if (recordType === 'compaction') {
      compactionCount += 1;
      const conversation = {
        messageIndex: records.length + 1,
        messageOrdinal: null,
        sourceLine,
        recordType: 'compaction',
        timestamp,
        role: 'compaction',
        sourceMessageId: typeof record.id === 'string' ? record.id : null,
        blocks: [],
        contentTypes: [],
      };
      records.push(conversation);
      addBlock(conversation, {
        contentType: 'compaction',
        text: typeof record.summary === 'string' ? record.summary : '',
        tokensBefore: record.tokensBefore ?? null,
        digestEligible: true,
      });
      continue;
    }
  }

  const unknownRecordTypeCount = Object.values(unknownRecordTypes).reduce((a, b) => a + b, 0);
  const unknownContentTypeCount = Object.values(unknownContentTypes).reduce((a, b) => a + b, 0);

  let readable = 'yes';
  let readabilityReason = `all ${physicalLines} physical lines parsed; ${messageRecords} message records; ${unknownRecordTypeCount} unknown record types`;
  if (messageRecords === 0) {
    readable = 'no';
    readabilityReason = `no message records found in ${physicalLines} physical lines`;
  } else if (unparsedLines > 0) {
    readable = 'partial';
    readabilityReason = `${unparsedLines} of ${physicalLines} physical lines unparsed; ${messageRecords} message records`;
  }

  const nativeTranscript = inspectNativeTranscript(
    sessionId,
    originalMessageIds,
    originalUserMessageIds,
  );

  const allBlocks = records.flatMap((record) => record.blocks);

  return {
    id: sessionId,
    sourcePath,
    sourceName: path.basename(sourcePath),
    bytes: buf.length,
    lines: physicalLines,
    shaBefore,
    statBefore,
    records,
    recordTypeCounts,
    unknownRecordTypes,
    unknownContentTypes,
    customTypeCounts,
    customMessageTypeCounts,
    modelChanges,
    thinkingLevelChanges,
    sessionMeta,
    sessionName,
    configurationUpdates,
    compactionCount,
    parsedRecords,
    unparsedLines,
    unparsedLineNumbers,
    messageRecords,
    userMessages,
    assistantMessages,
    toolResults,
    otherRoleMessages,
    thinkingTotal,
    thinkingInDigest,
    emptyMessageRecords,
    firstTimestamp,
    lastTimestamp,
    originalMessageIds,
    originalUserMessageIds,
    blocks: allBlocks,
    digestBlocks: allBlocks.filter((block) => block.digestEligible),
    nativeTranscript,
    readable,
    readabilityReason,
    unknownRecordTypeCount,
    unknownContentTypeCount,
  };
}

function addBlock(conversation, props) {
  const block = {
    messageIndex: conversation.messageIndex,
    messageOrdinal: conversation.messageOrdinal,
    sourceLine: conversation.sourceLine,
    recordType: conversation.recordType,
    timestamp: conversation.timestamp,
    role: conversation.role,
    sourceMessageId: conversation.sourceMessageId,
    ...props,
  };
  conversation.blocks.push(block);
  if (!conversation.contentTypes.includes(block.contentType)) {
    conversation.contentTypes.push(block.contentType);
  }
  return block;
}

function renderMetadata(parsed) {
  const lines = ['## Session metadata', ''];
  lines.push(`- Session id: \`${parsed.id}\``);
  if (parsed.sessionMeta.version != null) {
    lines.push(`- Session file version: ${parsed.sessionMeta.version}`);
  }
  if (parsed.sessionMeta.started_at) lines.push(`- Started: ${parsed.sessionMeta.started_at}`);
  if (parsed.sessionMeta.cwd) {
    lines.push(`- Working directory: \`${parsed.sessionMeta.cwd}\``);
  }
  if (parsed.sessionName) lines.push(`- Session name: ${parsed.sessionName}`);

  if (parsed.modelChanges.length === 0) {
    lines.push('- Model changes: none recorded');
  } else {
    lines.push('- Model changes:');
    for (const change of parsed.modelChanges) {
      lines.push(
        `  - \`${change.timestamp ?? '?'}\` ${change.provider ?? '?'}/${change.model_id ?? '?'}`,
      );
    }
  }

  if (parsed.thinkingLevelChanges.length > 0) {
    lines.push('- Thinking level changes:');
    for (const change of parsed.thinkingLevelChanges) {
      lines.push(`  - \`${change.timestamp ?? '?'}\` ${change.level ?? '?'}`);
    }
  }

  lines.push(`- Compaction events: ${parsed.compactionCount}`);
  if (parsed.configurationUpdates > 0) {
    lines.push(`- Configuration updates: ${parsed.configurationUpdates}`);
  }
  return lines.join('\n');
}

function renderDigestHeader(parsed) {
  const native = parsed.nativeTranscript;
  const nativeText = native.present
    ? `present — ${native.lines} lines, ${native.source_message_ids} source message ids (${native.ids_matching_source}/${parsed.originalMessageIds.size} match the original), user ids ${native.user_messages_covered}/${native.user_messages_total}`
    : 'absent';

  const lines = [
    `# Session digest — ${parsed.id}`,
    '',
    `- Generated: ${new Date().toISOString()}`,
    '- Extractor: `tools/session-extract.mjs` (schema 1)',
    `- Source: \`${parsed.sourcePath}\``,
    `- Source SHA256 (before): \`${parsed.shaBefore}\``,
    `- Source bytes / physical lines: ${parsed.bytes.toLocaleString('en-US')} / ${parsed.lines.toLocaleString('en-US')}`,
    `- Parsed JSONL records: ${parsed.parsedRecords.toLocaleString('en-US')} (unparsed lines: ${parsed.unparsedLines})`,
    `- Conversation records: ${parsed.records.length.toLocaleString('en-US')} (message records: ${parsed.messageRecords.toLocaleString('en-US')}; user ${parsed.userMessages}; assistant ${parsed.assistantMessages}; toolResult ${parsed.toolResults})`,
    `- Digest blocks: ${parsed.digestBlocks.length.toLocaleString('en-US')} of ${parsed.blocks.length.toLocaleString('en-US')} normalized blocks (thinking included: ${parsed.thinkingInDigest}/${parsed.thinkingTotal})`,
    `- Unknown record types: ${parsed.unknownRecordTypeCount === 0 ? '0' : JSON.stringify(parsed.unknownRecordTypes)}`,
    `- Unknown content block types: ${parsed.unknownContentTypeCount === 0 ? '0' : JSON.stringify(parsed.unknownContentTypes)}`,
    `- Native transcript: ${nativeText}`,
    `- Range: ${parsed.firstTimestamp ?? '?'} → ${parsed.lastTimestamp ?? '?'}`,
    '',
    '## Digest policy',
    '',
    '- `text` blocks from user and assistant messages are included in full.',
    `- \`thinking\` blocks are included only when they match \`${THINKING_RE.source}\` (case-insensitive), capped at ${THINKING_CAP} chars.`,
    `- Tool calls include tool name, a compact arguments JSON capped at ${ARGS_CAP} chars, and the tool call id.`,
    `- Tool results include a ${RESULT_HEAD}-char head plus ${RESULT_TAIL}-char tail, original length, \`isError\`, tool name and call id. Results matching \`${RESULT_MATCH_RE.source}\` get up to ${RESULT_MATCH_CAP} chars.`,
    `- \`custom_message\` and \`compaction\` records include type and text, capped at ${EVENT_CAP} chars.`,
    '- Every block carries `message_index`, `message_ordinal` (message records only), `source_line`, `timestamp`, `role`, `content_type` and `source_message_id`, plus tool fields when present.',
    '- `message_index` is the 1-based ordinal of emitted conversation records (`message`, `custom_message`, `compaction`) in file order; `message_ordinal` counts `message` records only.',
    '',
    renderMetadata(parsed),
    '',
    '---',
    '',
    '## Blocks',
    '',
  ];
  return lines.join('\n');
}

function renderChunkPreamble(parsed) {
  return [
    renderMetadata(parsed),
    '',
    `- Source SHA256 (before): \`${parsed.shaBefore}\``,
    `- Chunk max bytes: ${CHUNK_MAX_BYTES}`,
    '',
    'This is the complete normalized transcript. Digest filtering is not applied here.',
    '',
  ].join('\n');
}

function renderBlock(block, full) {
  const heading = [
    `### [#${String(block.messageIndex).padStart(6, '0')}]`,
    block.role,
    '·',
    block.contentType,
  ];
  if (block.toolName) heading.push('·', block.toolName);
  if (block.customType) heading.push('·', block.customType);
  if (block.unknownType) heading.push(`(${block.unknownType})`);

  const locator = [`\`message_index=${block.messageIndex}\``];
  if (block.messageOrdinal != null) {
    locator.push(`\`message_ordinal=${block.messageOrdinal}\``);
  }
  locator.push(`\`source_line=${block.sourceLine}\``);
  if (block.timestamp) locator.push(`\`timestamp=${block.timestamp}\``);
  locator.push(`\`role=${block.role}\``);
  locator.push(`\`content_type=${block.contentType}\``);
  if (block.sourceMessageId) {
    locator.push(`\`source_message_id=${block.sourceMessageId}\``);
  }
  if (block.toolName) locator.push(`\`tool_name=${block.toolName}\``);
  if (block.toolCallId) locator.push(`\`tool_call_id=${block.toolCallId}\``);
  if (block.recordType !== 'message') {
    locator.push(`\`record_type=${block.recordType}\``);
  }
  if (block.customType) locator.push(`\`custom_type=${block.customType}\``);

  const lines = [heading.join(' '), '', `- locator: ${locator.join(' ')}`];

  if (block.contentType === 'tool_call') {
    const args = full ? block.argsText : block.argsSummary;
    lines.push(
      `- arguments: \`args_chars=${block.argsText.length}\` \`args_included=${args.length}\``,
      '',
      fence(args),
    );
  } else if (block.contentType === 'tool_result') {
    const text = full ? block.text : truncateResult(block.text);
    lines.push(
      `- result: \`original_chars=${block.text.length}\` \`included_chars=${text.length}\` \`is_error=${block.isError}\``,
      '',
      fence(text.length === 0 ? '(empty tool result)' : text),
    );
  } else if (block.contentType === 'thinking') {
    const text = full ? block.text : clipText(block.text, THINKING_CAP);
    lines.push(
      `- thinking: \`original_chars=${block.text.length}\` \`included_chars=${text.length}\` \`keyword_match=${block.digestEligible ? 'yes' : 'no'}\``,
      '',
      fence(text.length === 0 ? '(empty thinking block)' : text),
    );
  } else if (block.contentType === 'custom_message') {
    const text = full ? block.text : clipText(block.text, EVENT_CAP);
    lines.push(
      `- custom_message: \`display=${block.display}\` \`original_chars=${block.text.length}\` \`included_chars=${text.length}\``,
      '',
      fence(text.length === 0 ? '(empty custom message)' : text),
    );
  } else if (block.contentType === 'compaction') {
    const text = full ? block.text : clipText(block.text, EVENT_CAP);
    lines.push(
      `- compaction: \`tokens_before=${block.tokensBefore}\` \`original_chars=${block.text.length}\` \`included_chars=${text.length}\``,
      '',
      fence(text.length === 0 ? '(empty compaction summary)' : text),
    );
  } else if (block.contentType === 'unknown') {
    const text = full ? block.text : clipText(block.text, UNKNOWN_CAP);
    lines.push(
      `- unknown_content_type: \`${block.unknownType}\` \`original_chars=${block.text.length}\``,
      '',
      fence(text.length === 0 ? '(empty unknown block)' : text),
    );
  } else {
    // text
    lines.push('', fence(block.text.length === 0 ? '(empty text block)' : block.text));
  }

  return `${lines.join('\n')}\n`;
}

class ChunkWriter {
  constructor(dir, sessionId, preamble) {
    this.dir = dir;
    this.sessionId = sessionId;
    this.preamble = preamble;
    this.chunks = [];
    this.ranges = new Map();
    this.current = null;
  }

  start() {
    const number = this.chunks.length + 1;
    const name = `chunk-${String(number).padStart(4, '0')}.md`;
    const header = `# Session ${this.sessionId} — chunk ${String(number).padStart(4, '0')}\n\n`;
    const parts = [Buffer.from(header)];
    let bytes = Buffer.byteLength(header);
    if (number === 1 && this.preamble.length > 0) {
      const preambleBuf = Buffer.from(`${this.preamble}\n`);
      parts.push(preambleBuf);
      bytes += preambleBuf.length;
    }
    this.current = {
      name,
      relFile: `full/${name}`,
      parts,
      bytes,
      firstMessageIndex: null,
      lastMessageIndex: null,
      firstSourceLine: null,
      lastSourceLine: null,
    };
  }

  addRange(messageIndex, chunkFile, byteStart, byteEnd) {
    let ranges = this.ranges.get(messageIndex);
    if (!ranges) {
      ranges = [];
      this.ranges.set(messageIndex, ranges);
    }
    const last = ranges[ranges.length - 1];
    if (last && last.file === chunkFile && last.byte_end === byteStart) {
      last.byte_end = byteEnd;
    } else {
      ranges.push({ file: chunkFile, byte_start: byteStart, byte_end: byteEnd });
    }
  }

  appendBlock(block) {
    let buf = Buffer.from(`${renderBlock(block, true)}\n`);
    while (buf.length > 0) {
      if (!this.current) this.start();
      const available = CHUNK_MAX_BYTES - this.current.bytes;
      if (available < 256) {
        this.flush();
        continue;
      }
      const cut = utf8Cut(buf, Math.min(buf.length, available));
      if (cut <= 0) {
        this.flush();
        continue;
      }
      const piece = buf.subarray(0, cut);
      const byteStart = this.current.bytes;
      this.current.parts.push(piece);
      this.current.bytes += piece.length;
      this.addRange(block.messageIndex, this.current.relFile, byteStart, this.current.bytes);
      if (this.current.firstMessageIndex === null) {
        this.current.firstMessageIndex = block.messageIndex;
      }
      this.current.lastMessageIndex = block.messageIndex;
      if (this.current.firstSourceLine === null) this.current.firstSourceLine = block.sourceLine;
      this.current.lastSourceLine = block.sourceLine;
      buf = buf.subarray(cut);
      if (buf.length > 0) this.flush();
    }
  }

  flush() {
    if (!this.current) return;
    const data = Buffer.concat(this.current.parts);
    fs.writeFileSync(path.join(this.dir, this.current.name), data);
    this.chunks.push({
      file: this.current.relFile,
      bytes: data.length,
      first_message_index: this.current.firstMessageIndex,
      last_message_index: this.current.lastMessageIndex,
      first_source_line: this.current.firstSourceLine,
      last_source_line: this.current.lastSourceLine,
    });
    this.current = null;
  }

  finish() {
    if (!this.current) this.start();
    this.flush();
  }
}

function extractSession(sessionId) {
  const parsed = parseSession(sessionId);
  const generatedAt = new Date().toISOString();
  const outDir = path.join(OUT_ROOT, sessionId);
  assertInside(OUT_ROOT, outDir);

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(outDir, 'full'), { recursive: true });

  const writer = new ChunkWriter(path.join(outDir, 'full'), sessionId, renderChunkPreamble(parsed));
  for (const record of parsed.records) {
    for (const block of record.blocks) writer.appendBlock(block);
  }
  writer.finish();

  const digestText = `${renderDigestHeader(parsed)}${parsed.digestBlocks
    .map((block) => renderBlock(block, false))
    .join('\n')}`;
  fs.writeFileSync(path.join(outDir, 'digest.md'), digestText);

  const index = {
    schema_version: 1,
    session_id: sessionId,
    source: {
      path: parsed.sourcePath,
      sha256: parsed.shaBefore,
      bytes: parsed.bytes,
      lines: parsed.lines,
    },
    chunk_max_bytes: CHUNK_MAX_BYTES,
    chunks: writer.chunks,
    records: parsed.records.map((record) => ({
      message_index: record.messageIndex,
      message_ordinal: record.messageOrdinal,
      source_line: record.sourceLine,
      timestamp: record.timestamp,
      role: record.role,
      record_type: record.recordType,
      source_message_id: record.sourceMessageId,
      content_types: record.contentTypes,
      chunks: writer.ranges.get(record.messageIndex) ?? [],
    })),
  };
  const indexText = `${JSON.stringify(index, null, 2)}\n`;
  fs.writeFileSync(path.join(outDir, 'index.json'), indexText);

  const shaAfter = sha256(fs.readFileSync(parsed.sourcePath));
  const statAfter = fs.statSync(parsed.sourcePath);
  const unchanged = shaAfter === parsed.shaBefore;

  const manifest = {
    schema_version: 1,
    tool: 'tools/session-extract.mjs',
    generated_at: generatedAt,
    session: {
      id: sessionId,
      version: parsed.sessionMeta.version ?? null,
      started_at: parsed.sessionMeta.started_at ?? null,
      name: parsed.sessionName,
      cwd: parsed.sessionMeta.cwd ?? null,
    },
    source: {
      path: parsed.sourcePath,
      basename: parsed.sourceName,
      bytes: parsed.bytes,
      lines: parsed.lines,
      parsed_records: parsed.parsedRecords,
      unparsed_lines: parsed.unparsedLines,
      unparsed_line_numbers: parsed.unparsedLineNumbers,
      sha256_before: parsed.shaBefore,
      sha256_after: shaAfter,
      unchanged,
      size_before: parsed.statBefore.size,
      mtime_before: parsed.statBefore.mtime.toISOString(),
      size_after: statAfter.size,
      mtime_after: statAfter.mtime.toISOString(),
    },
    counts: {
      record_types: parsed.recordTypeCounts,
      message_records: parsed.messageRecords,
      user_messages: parsed.userMessages,
      assistant_messages: parsed.assistantMessages,
      tool_results: parsed.toolResults,
      other_role_messages: parsed.otherRoleMessages,
      conversation_records: parsed.records.length,
      blocks_total: parsed.blocks.length,
      digest_blocks: parsed.digestBlocks.length,
      thinking_blocks_total: parsed.thinkingTotal,
      thinking_blocks_in_digest: parsed.thinkingInDigest,
      empty_message_records: parsed.emptyMessageRecords,
      chunks: writer.chunks.length,
      unknown_record_types_total: parsed.unknownRecordTypeCount,
      unknown_content_types_total: parsed.unknownContentTypeCount,
    },
    unknown_record_types: parsed.unknownRecordTypes,
    unknown_content_types: parsed.unknownContentTypes,
    custom_types: parsed.customTypeCounts,
    custom_message_types: parsed.customMessageTypeCounts,
    first_timestamp: parsed.firstTimestamp,
    last_timestamp: parsed.lastTimestamp,
    native_transcript: parsed.nativeTranscript,
    outputs: {
      digest: {
        file: 'digest.md',
        bytes: Buffer.byteLength(digestText),
      },
      chunks: writer.chunks,
      index: {
        file: 'index.json',
        bytes: Buffer.byteLength(indexText),
      },
    },
    readable: parsed.readable,
    readability_reason: parsed.readabilityReason,
  };

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

  // Final read after every output has been written. If an external writer
  // touched the source, record it and fail instead of claiming success.
  const shaFinal = sha256(fs.readFileSync(parsed.sourcePath));
  if (shaFinal !== parsed.shaBefore) {
    manifest.source.sha256_after = shaFinal;
    manifest.source.unchanged = false;
    manifest.source.externally_modified = true;
    fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    throw new Error(`source changed during extraction: ${parsed.sourcePath}`);
  }

  return {
    id: sessionId,
    outDir,
    manifest,
    digestBytes: manifest.outputs.digest.bytes,
    chunkCount: manifest.outputs.chunks.length,
  };
}

function verifySession(sessionId) {
  const reasons = [];
  let sourcePath;
  try {
    sourcePath = findSource(sessionId);
  } catch (error) {
    return { id: sessionId, pass: false, reasons: [error.message], digestBytes: 0, chunkCount: 0 };
  }

  const buf = fs.readFileSync(sourcePath);
  const sha = sha256(buf);
  const outDir = path.join(OUT_ROOT, sessionId);
  const manifestPath = path.join(outDir, 'manifest.json');

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    return {
      id: sessionId,
      pass: false,
      reasons: [`manifest unreadable: ${error.message}`],
      sha,
      digestBytes: 0,
      chunkCount: 0,
    };
  }

  if (manifest.session?.id !== sessionId) reasons.push('manifest session id mismatch');
  if (manifest.source?.sha256_before !== sha) reasons.push('sha256_before does not match current source');
  if (manifest.source?.sha256_after !== sha) reasons.push('sha256_after does not match current source');
  if (manifest.source?.unchanged !== true) reasons.push('manifest records unchanged=false');
  if (manifest.source?.bytes !== buf.length) reasons.push('source byte count mismatch');

  const digestPath = path.join(outDir, 'digest.md');
  let digestBytes = 0;
  try {
    digestBytes = fs.statSync(digestPath).size;
    if (digestBytes === 0) reasons.push('digest.md is empty');
    if (digestBytes !== manifest.outputs?.digest?.bytes) reasons.push('digest byte count mismatch');
  } catch {
    reasons.push('digest.md missing');
  }

  const chunks = manifest.outputs?.chunks ?? [];
  if (chunks.length < 1) reasons.push('manifest has no chunks');
  for (const chunk of chunks) {
    const chunkPath = path.join(outDir, chunk.file);
    try {
      const size = fs.statSync(chunkPath).size;
      if (size === 0) reasons.push(`chunk empty: ${chunk.file}`);
      else if (size !== chunk.bytes) reasons.push(`chunk byte count mismatch: ${chunk.file}`);
    } catch {
      reasons.push(`chunk missing: ${chunk.file}`);
    }
  }

  const fullDir = path.join(outDir, 'full');
  let chunkFilesOnDisk = [];
  try {
    chunkFilesOnDisk = fs
      .readdirSync(fullDir)
      .filter((name) => /^chunk-\d{4}\.md$/.test(name));
  } catch {
    reasons.push('full/ directory missing');
  }
  if (chunkFilesOnDisk.length !== chunks.length) {
    reasons.push(`chunk file count ${chunkFilesOnDisk.length} != manifest ${chunks.length}`);
  }

  try {
    const index = JSON.parse(fs.readFileSync(path.join(outDir, 'index.json'), 'utf8'));
    if (index.session_id !== sessionId) reasons.push('index session id mismatch');
    if ((index.chunks ?? []).length !== chunks.length) reasons.push('index chunk count mismatch');
    if ((index.records ?? []).length !== manifest.counts?.conversation_records) {
      reasons.push('index record count mismatch');
    }
  } catch (error) {
    reasons.push(`index.json unreadable: ${error.message}`);
  }

  return {
    id: sessionId,
    pass: reasons.length === 0,
    reasons,
    sha,
    digestBytes,
    chunkCount: chunks.length,
  };
}

function coverageHasSevenRows() {
  try {
    const text = fs.readFileSync(COVERAGE_FILE, 'utf8');
    const lines = text.split('\n');
    const headerIndex = lines.findIndex((line) =>
      line.startsWith('| Session ID | Source path |'),
    );
    if (headerIndex < 0) return { ok: false, rows: 0, error: 'coverage header not found' };
    const rows = [];
    for (let i = headerIndex + 2; i < lines.length && lines[i].startsWith('|'); i += 1) {
      rows.push(lines[i]);
    }
    const missingIds = SESSION_IDS.filter(
      (id) => !rows.some((row) => row.startsWith(`| ${id} |`)),
    );
    return { ok: rows.length === 7 && missingIds.length === 0, rows: rows.length, missingIds };
  } catch (error) {
    return { ok: false, rows: 0, error: error.message };
  }
}

function verifyAll({ checkCoverage = true } = {}) {
  const results = SESSION_IDS.map((id) => verifySession(id));
  for (const result of results) {
    if (result.pass) {
      console.log(
        `PASS ${result.id} sha256=${result.sha.slice(0, 12)}… digest=${result.digestBytes}B chunks=${result.chunkCount}`,
      );
    } else {
      console.log(`FAIL ${result.id} sha256=${(result.sha ?? 'n/a').slice(0, 12)}… reasons=${result.reasons.join('; ')}`);
    }
  }

  let coverageOk = true;
  if (checkCoverage) {
    const coverage = coverageHasSevenRows();
    coverageOk = coverage.ok;
    if (coverage.ok) console.log(`PASS coverage table rows=${coverage.rows}`);
    else console.log(`FAIL coverage table rows=${coverage.rows}${coverage.error ? ` error=${coverage.error}` : ''}`);
  }

  const passed = results.filter((result) => result.pass).length;
  const ok = passed === SESSION_IDS.length && coverageOk;
  console.log(
    `${ok ? 'VERIFY PASS' : 'VERIFY FAIL'}: ${passed}/${SESSION_IDS.length} sessions; source SHA256 unchanged for ${passed}/${SESSION_IDS.length}`,
  );
  return { results, ok, passed };
}

function writeCoverage({ summaries, failures, verifyResults, startedAt, finishedAt }) {
  const byId = new Map(summaries.map((summary) => [summary.id, summary]));
  const failureById = new Map(failures.map((failure) => [failure.id, failure]));
  const verifyById = new Map(verifyResults.map((result) => [result.id, result]));

  const rows = [];
  for (const id of SESSION_IDS) {
    const summary = byId.get(id);
    const failure = failureById.get(id);
    const verify = verifyById.get(id);

    if (!summary) {
      rows.push(
        `| ${[
          id,
          'n/a',
          'n/a',
          'n/a',
          'n/a',
          'n/a',
          'n/a',
          'n/a',
          'n/a',
          `no — ${failure?.error ?? 'extraction did not run'}`,
          'NO',
        ]
          .map(mdCell)
          .join(' | ')} |`,
      );
      continue;
    }

    const manifest = summary.manifest;
    const transcript = manifest.native_transcript;
    const transcriptText = transcript.present
      ? `yes — ${transcript.lines.toLocaleString('en-US')} lines; ids ${transcript.ids_matching_source}/${manifest.counts.message_records}; user ${transcript.user_messages_covered}/${transcript.user_messages_total}`
      : 'no';
    const unknownText =
      manifest.counts.unknown_record_types_total === 0
        ? '0'
        : Object.entries(manifest.unknown_record_types)
            .map(([type, count]) => `${type}×${count}`)
            .join(', ');
    const verifyText = verify?.pass
      ? 'yes'
      : `NO — ${(verify?.reasons ?? ['verify did not run']).join('; ')}`;
    const sourceDisplay = manifest.source.path.startsWith(`${os.homedir()}/`)
      ? `~/${manifest.source.path.slice(os.homedir().length + 1)}`
      : manifest.source.path;

    rows.push(
      `| ${[
        id,
        `\`${sourceDisplay}\``,
        manifest.source.bytes.toLocaleString('en-US'),
        manifest.source.lines.toLocaleString('en-US'),
        manifest.counts.message_records.toLocaleString('en-US'),
        transcriptText,
        formatBytes(manifest.outputs.digest.bytes),
        manifest.outputs.chunks.length.toLocaleString('en-US'),
        unknownText,
        `${manifest.readable} — ${manifest.readability_reason}`,
        verifyText,
      ]
        .map(mdCell)
        .join(' | ')} |`,
    );
  }

  const allPassed = verifyResults.every((result) => result.pass) && failures.length === 0;
  const hashRows = verifyResults.map(
    (result) => `| ${result.id} | \`${result.sha ?? 'n/a'}\` | ${result.pass ? 'PASS' : 'FAIL'} |`,
  );

  const lines = [
    '# Session Coverage',
    '',
    `Generated by \`node tools/session-extract.mjs --all\` on ${finishedAt}.`,
    '',
    'The seven original desktop session JSONL files were opened read-only. SHA256 was computed before and after extraction; no source file is copied into the repository. Digests and full chunks live under `/tmp/omo-bundle-sessions/<session-id>/` only.',
    '',
    '| Session ID | Source path | Bytes | Lines | Message count | Native transcript | Digest size | Chunk count | Unknown types | Readable | SHA256 unchanged |',
    '| --- | --- | ---: | ---: | ---: | --- | ---: | ---: | --- | --- | --- |',
    ...rows,
    '',
    '## Verification',
    '',
    '- Extraction command: `node tools/session-extract.mjs --all`',
    `- Extraction window: ${startedAt} → ${finishedAt}`,
    `- Self-check inside \`--all\`: ${allPassed ? 'PASS' : 'FAIL'} — manifests, digest, chunks and index were checked against every source; source SHA256 before/after was compared.`,
    '- Independent verify run: pending — run `node tools/session-extract.mjs --verify`.',
    '',
    '| Session ID | SHA256 (before = after) | Self-check |',
    '| --- | --- | --- |',
    ...hashRows,
    '',
    '## Notes',
    '',
    '- `Unknown types` counts unrecognized JSONL record types and content block types. Recognized metadata types (`session`, `custom`, `model_change`, `thinking_level_change`, `configuration_update`, `session_info`) are handled but not emitted as conversation blocks.',
    '- Native transcripts are a normalized cross-check only. They omit records such as `/compact` control messages, so the original JSONL remains authoritative.',
    '- `digest.md` is filtered; `full/chunk-XXXX.md` holds the complete normalized transcript, capped at 200 KB (200,000 bytes) per chunk.',
    '',
  ];

  fs.mkdirSync(path.dirname(COVERAGE_FILE), { recursive: true });
  fs.writeFileSync(COVERAGE_FILE, lines.join('\n'));
}

function runAll() {
  const startedAt = new Date().toISOString();
  const summaries = [];
  const failures = [];

  for (let i = 0; i < SESSION_IDS.length; i += 1) {
    const id = SESSION_IDS[i];
    try {
      const summary = extractSession(id);
      summaries.push(summary);
      const m = summary.manifest;
      console.log(
        `[${i + 1}/${SESSION_IDS.length}] ${id} bytes=${m.source.bytes} lines=${m.source.lines} messages=${m.counts.message_records} digest=${summary.digestBytes}B chunks=${summary.chunkCount} unknown=${m.counts.unknown_record_types_total} sha_unchanged=${m.source.unchanged ? 'yes' : 'NO'}`,
      );
    } catch (error) {
      failures.push({ id, error: error.message });
      console.error(`[${i + 1}/${SESSION_IDS.length}] FAIL ${id}: ${error.message}`);
    }
  }

  const verification = verifyAll({ checkCoverage: false });
  const finishedAt = new Date().toISOString();
  writeCoverage({
    summaries,
    failures,
    verifyResults: verification.results,
    startedAt,
    finishedAt,
  });

  const coverage = coverageHasSevenRows();
  console.log(`coverage: ${COVERAGE_FILE} rows=${coverage.rows}`);
  const ok = failures.length === 0 && verification.ok && coverage.ok;
  console.log(
    `${ok ? 'ALL PASS' : 'ALL FAIL'}: extracted=${summaries.length}/${SESSION_IDS.length} verified=${verification.passed}/${SESSION_IDS.length} coverage_rows=${coverage.rows}`,
  );
  return ok;
}

function runOne(sessionId) {
  const summary = extractSession(sessionId);
  const m = summary.manifest;
  console.log(`session: ${sessionId}`);
  console.log(`source: ${m.source.path}`);
  console.log(`bytes=${m.source.bytes} lines=${m.source.lines} messages=${m.counts.message_records}`);
  console.log(`digest=${summary.digestBytes}B chunks=${summary.chunkCount} unknown=${m.counts.unknown_record_types_total}`);
  console.log(`sha256=${m.source.sha256_before} unchanged=${m.source.unchanged}`);
  console.log(`output: ${summary.outDir}`);
  return m.source.unchanged;
}

function usage() {
  console.log(`Usage:
  node tools/session-extract.mjs --all
  node tools/session-extract.mjs --session <session-id>
  node tools/session-extract.mjs --verify

Modes:
  --all                 Extract the seven target sessions into ${OUT_ROOT}/<id>/
                        and regenerate evidence/SESSION-COVERAGE.md.
  --session <id>        Extract one session (must exist in the desktop store).
  --verify              Recompute every source SHA256 and check the extraction
                        artifacts against their manifests. Read-only.`);
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    usage();
    return args.length === 0 ? 2 : 0;
  }

  const hasAll = args.includes('--all');
  const hasVerify = args.includes('--verify');
  const sessionFlag = args.indexOf('--session');
  const sessionId = sessionFlag >= 0 ? args[sessionFlag + 1] : null;

  if (sessionFlag >= 0 && (!sessionId || sessionId.startsWith('--'))) {
    console.error('--session requires a session id');
    return 2;
  }
  if ([hasAll, hasVerify, Boolean(sessionId)].filter(Boolean).length !== 1) {
    console.error('choose exactly one mode: --all, --session <id>, or --verify');
    return 2;
  }

  if (hasAll) return runAll() ? 0 : 1;
  if (hasVerify) {
    const { ok } = verifyAll({ checkCoverage: true });
    return ok ? 0 : 1;
  }
  try {
    return runOne(sessionId) ? 0 : 1;
  } catch (error) {
    console.error(`FAIL ${sessionId}: ${error.message}`);
    return 1;
  }
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(error?.stack ?? String(error));
  process.exitCode = 1;
}
