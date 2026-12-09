# B. OmO Native 会话读取能力

日期: 2026-12-09（版本更正后用 app-bundle 重跑）
版本 split:
- Desktop app-bundle / 当前会话: `omo 5.1.84 (engine: senpi 2026.11.23)`，`OMO_BIN=/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo`，`OMO_NATIVE_SURFACE=desktop`。本文 `[5.1.84]` 指这个二进制、它的 CLI 和当前会话的 eval 工具。
- Standalone CLI: `omo 5.1.58 (engine: senpi 2026.11.2-1; scheme nodef)`，`/Users/songshiyao/.local/bin/omo`。本文 `[5.1.58]` 指这个二进制。
范围: app-bundle 5.1.84、standalone 5.1.58（仅用于差异）、Desktop userdata、官方随包 skill、七个目标 Session。
只读声明: 本笔记没有修改、删除、截断或覆盖任何 Session 文件。七个源文件在读取前后 SHA256 一致。app-bundle 5.1.84 的检查同样只读。所有导出只写到 `/tmp`。

## 0. 结论速览

1. `[5.1.84]` 的 CLI `thread list --all-scope --json` 和 eval `thread_list` 都返回 202 条: 2 个 live，200 个 resumable/inactive，`inactive_truncated: true`，`inactive_dropped: 180`。`[5.1.58]` 的 CLI 只返回 2 条 live，且没有 `--state`。两种版本都不是完整历史索引。
2. 七个目标中只有 `01a25650` 在 202 条内，且是 live。`[5.1.84]` 和 `[5.1.58]` 的 live read 都返回 `source: live_host` 的 60 个 item；同一 Session 的磁盘 JSONL 有 1,409 条 `message` 记录，所以 live read 不是完整归档。
3. 另外六个目标不在 202 条内。`[5.1.84]` CLI/read 和 `[5.1.58]` CLI/read 都返回 `not_found`。`[5.1.84]` 能读列表内 inactive（如 `01a258e0`、`1cdaca15`）的 `session_jsonl`；`[5.1.58]` 不能读这些 inactive。Native 没有按 Session ID 直接读取任意历史 JSONL 的命令或工具。
4. 两种版本都没有 Session 内容搜索命令或工具。随包的 `coding-agent-sessions` skill 有 `find-agent-sessions.py`，但它扫描 `~/.omo/agent/sessions` 等 agent store，不扫描 Desktop 的 `~/.omo/desktop/userdata/omo-sessions/...`；对目标 Session 的 `read` 返回 `count: 0`。
5. 两种版本的 `--export` 都可用。`[5.1.84]` 导出 `01a24705` 为 9,786,937 字节 HTML，`[5.1.58]` 为 9,892,539 字节 HTML；两者都是 1,671 条 records，源文件 SHA256 不变。CLI 导出只产出 HTML；5.1.84 TUI `/export` 才按 `.jsonl` 扩展名导出 JSONL。
6. 子 Agent 关联是文件级的：`senpi-task/tasks/<taskId>.json` 有 `parent_session_id`、`root_session_id`、`child_session_id`、`depth`、`execution_mode`；子 Session JSONL 的 `session.spawnedBy` 有 `parentSessionId`、`rootSessionId`、`taskId`。`task_output` 只能读当前 Session 的子任务，不能读历史子任务。
7. Desktop 有一个 SQLite 索引 `~/.omo/desktop/userdata/state.sqlite`，但它是 UI 投影，不是完整归档。`projection_threads` 有 39 条，`projection_thread_messages` 只有 2,955 条 user/assistant 文本，没有工具调用和工具结果。
8. 七个目标的完整读取，唯一可靠路径是只读流式解析 `thread-<sessionId>-*.jsonl`。子 Session 用 task store 和 `spawnedBy` 关联。规范化 transcript 只能做交叉核对，不能代替原始 JSONL。

## 1. Q1: Native Session List

### 1.1 `[5.1.84]` CLI

命令:

```bash
"$OMO_BIN" thread --help
"$OMO_BIN" thread list --all-scope --json
"$OMO_BIN" thread list --json
"$OMO_BIN" thread list --state inactive --all-scope --json
```

`[5.1.84]` 的 `thread --help` 是:

```text
usage: omo thread <list|send|read|close> [options] [--json]

  list      [--all-scope] [--state opening|running|idle|inactive|archived[,...]]  (repeatable; default: all but archived)
  read      <target> [--limit <items>] [--max-bytes <n>] [--cursor <c>]
  close     <target> [--force | --graceful [--wait-ms <n>]] [--idempotency-key <k>]

  <target>/<session> takes a thread id, session id, alias, exact name, unique id prefix,
                or <device>/<thread>
```

`[5.1.84]` 的真实结果:

- `thread list --all-scope --json`: 202 条，status 为 2 live + 200 resumable，state 为 1 running + 1 idle + 200 inactive，`inactive_truncated: true`，`inactive_dropped: 180`，`remote_unavailable: "host_unavailable"`。5.1.84 的 CLI 输出没有 `listing` 和 `unanswered_endpoints` 字段。
- `thread list --json`（不带 `--all-scope`）: 6 条，全部来自当前 workspace，2 live + 4 resumable。
- `thread list --state inactive --all-scope --json`: 200 条，全部 resumable。
- `thread list --state archived --all-scope --json`: 0 条。
- 行字段: `thread`、`name`、`unnamed`、`status`、`state`、`model`、`activity`、`cwd`、`created_at`、`updated_at`、`link`、`surface`、`controls`、`engine_version`。5.1.84 的 CLI 行没有 `sessionPath`；路径要用 glob 或 `state.sqlite.provider_session_runtime`。

结论: `[5.1.84]` CLI 能列出有上限的 inactive/resumable 线程，但仍是 202 条、180 条 dropped，且没有分页。七个目标只覆盖 `01a25650`。

### 1.2 `[5.1.58]` CLI

`[5.1.58]` 的 `thread --help` 是旧接口:

```text
usage: omo thread <list|send|read|bind|unbind|rebind|bindings|report|answer|outbox|ack> [options] [--json]

  list      [--all-scope]
  read      <target> [--limit <items>] [--max-bytes <n>] [--cursor <c>]
  ...
```

`[5.1.58]` 没有 `--state`。实测:

```text
$ omo thread list --state inactive --all-scope --json
exit 2
omo thread list: unknown option '--state'
```

`[5.1.58]` 的 `thread list --all-scope --json` 只有 2 条 live，字段是 `sessionId`、`durableSessionId`、`sessionPath`、`cwd`、`kind`、`status`、`activity`、`model`、`thread_id`、`name`、`surface`、`alive` 等:

| sessionId | durableSessionId / thread_id | status | activity | cwd | sessionPath |
| --- | --- | --- | --- | --- | --- |
| rpc-1 | 01a258d5-a1f1-7000-bdcc-1f80a1cde7a9 | live | idle | `/Users/songshiyao/projects/livescreen-v3` | `.../thread-01a258d5-...-1796786725418-4.jsonl` |
| rpc-2 | 01a25650-994d-7000-a122-0343ae6b0604 | live | idle | `/Users/songshiyao/projects/livescreen-v3` | `.../thread-01a25650-...-1796744452485-2.jsonl` |

结论: `[5.1.58]` CLI 只列 live/held endpoint，不能列 inactive。`sessionPath` 是 5.1.58 列表最有用的字段，但 5.1.84 不再在 list 行里返回它。

### 1.3 eval 工具（当前 5.1.84）

在 eval cell 中调用:

```python
tool.thread_list({
  "all_scope": True,
  "state": ["opening", "running", "idle", "inactive", "archived"],
})
```

真实结果:

- 总数 202
- `status`: 2 个 `live`，200 个 `resumable`
- `state`: 2 个 `idle`，200 个 `inactive`
- `inactive_truncated: true`
- `inactive_dropped: 180`
- `listing: "incomplete"`
- `unanswered_endpoints: 1`

`[5.1.84]` 的 CLI 和 eval 工具条数相同，但 CLI 不输出 `listing`/`unanswered_endpoints`；eval 工具输出 `listing: "incomplete"` 和 `unanswered_endpoints: 1`。上面 eval 快照把两个 live 都归为 `idle`；稍后的 CLI 快照是 `running: 1` + `idle: 1`，state 会随当前 turn 活动变化。

工具 schema 的 `state` 取值是 `opening | running | idle | inactive | archived`，默认列出除 `archived` 以外的所有状态。这个工具确实覆盖了一部分 inactive/resumable 历史线程，但覆盖是有上限、不可分页的。`inactive_dropped` 的来源可以在 `plugin/extensions/omo.js` 中看到:

```js
y = m.has("inactive") || m.has("archived")
  ? a.unread.filter(e => !u.has(e) && !v.has(e)).length
  : 0;
return {
  kind: "ok",
  threads: g,
  scope: !0 === n ? "all" : "workspace",
  ...(y > 0 ? { inactive_truncated: !0, inactive_dropped: y } : {}),
  ...
};
```

七个目标 ID 在 202 条里的命中情况:

| Session | 是否在 `thread_list` | 状态 |
| --- | --- | --- |
| 01a25650-994d-7000-a122-0343ae6b0604 | 是 | live / idle |
| 01a253a6-b64d-7000-ba20-069b4344f1e7 | 否 | 不在列表 |
| 01a250fe-2416-7000-83b4-43bbaffe12aa | 否 | 不在列表 |
| 01a25081-1323-7000-b278-e10b4c70febf | 否 | 不在列表 |
| 01a24b91-8150-7000-93b9-9c1968c46be2 | 否 | 不在列表 |
| 01a24705-c544-7000-8d43-d2ef1ee1a6a7 | 否 | 不在列表 |
| 01a24ae2-fab1-7000-b023-0feea5c83a8f | 否 | 不在列表 |

结论: `[5.1.84]` eval 工具能列出少量历史线程，但它不是完整历史索引，7 个目标只覆盖 1 个。`[5.1.84]` CLI 和 eval 工具在条数上一致；`[5.1.58]` CLI 只列 live endpoint，不能列 inactive。

## 2. Q2: Native Session Read

### 2.1 CLI

```bash
omo thread read <target> [--limit <items>] [--max-bytes <n>] [--cursor <c>] [--all-scope] [--json]
```

`[5.1.84]` 的 `thread --help` 把 `read` 写成 `<target> [--limit <items>] [--max-bytes <n>] [--cursor <c>]`，`--all-scope` 是全局选项；`<target>` 支持 thread id、session id、alias、精确名称、唯一前缀、`<device>/<thread>`。`[5.1.58]` 的 read 语法相同，但目标解析更窄，且没有 `--state`。`[5.1.84]` 的 `thread read <target> --json --limit 1` 一个真实输出形状是:

```json
{
  "kind": "ok",
  "thread_id": "...",
  "link": "[...](omo-thread://v1/...)",
  "items": [
    {"seq": 17, "role": "tool", "content": "[{\"type\":\"text\",\"text\":\"...\"}]"}
  ],
  "truncated": true,
  "next_cursor": "<opaque>",
  "source": "live_host"
}
```

`source_incomplete` 不是每条 CLI 输出都有；在非 live 的 `session_jsonl` 读取里才会出现。

`[5.1.84]` 的 read 能读列表内 inactive: `01a258e0` 返回 8 个 item，`source: session_jsonl`，`source_incomplete: true`；`1cdaca15` 返回 `source: session_jsonl`，`source_incomplete: true`。`[5.1.58]` 对这两个都返回 `not_found`，即使加 `--all-scope`。live 的 `01a25650` 在两个版本都返回 60 个 item，`source: live_host`。

不带 `--json` 时，输出是 `[role] <content>`，并在截断时打印 `(truncated; continue with --cursor <c>)`。

### 2.2 eval 工具

```python
tool.thread_read({
  "thread": "<thread id or unique name>",
  "max_bytes": 131072,
  "cursor": "...",          # 可选
  "wait_ms": 1000,          # 可选，最小 1
  "all_scope": True,        # 可选
})
```

工具 schema 的关键限制:

| 字段 | 限制 |
| --- | --- |
| `thread` | `thread_list` 行里的 thread 值、别名、唯一名称、或唯一前缀；`self` 表示调用者自己的 Session |
| `max_bytes` | 1 到 1,048,576，默认 131,072 |
| `cursor` | 上一次 read 返回的 opaque cursor；不带 cursor 时返回最新的 messages；cursor 过期返回 `cursor_stale` |
| `wait_ms` | 1 到 600,000 |
| `all_scope` | 跨 workspace 寻址；按 schema，不设置时其他 workspace 的精确 ID 会返回 `scope_denied` |

本次观察到的 item 只有三个字段:

```json
{"seq": 1, "role": "user", "content": "[{\"type\":\"text\",\"text\":\"...\"}]"}
```

`content` 是 JSON 字符串，不是数组。要拿到 blocks，需要再 `json.loads(item["content"])`。item 没有 `timestamp`、`cwd`、`model` 字段。`seq` 是当前读取视图内的序号，不是原始 JSONL 行号。

### 2.3 实测结果

| 目标 | 5.1.84 CLI | 5.1.58 CLI | eval `thread_read` (5.1.84) | 说明 |
| --- | --- | --- | --- | --- |
| 01a25650 (live) | 成功 | 成功 | 成功 | `source: live_host`，60 个 item（28 assistant / 27 tool / 4 user / 1 system），`truncated: false` |
| 01a258e0 (inactive, 小会话) | 成功 | `not_found` | 成功 | `source: session_jsonl`，`source_incomplete: true`，8 个 item |
| 1cdaca15 (inactive, 非七目标) | 成功 | `not_found`（即使 `--all-scope`） | 成功 | `source: session_jsonl`，`source_incomplete: true`；`max_bytes: 1` 时 `truncated: true` |
| 01a253a6 | `not_found` | `not_found` | `not_found` | 不在 202 条内 |
| 01a250fe | `not_found` | `not_found` | `not_found` | 不在 202 条内 |
| 01a25081 | `not_found` | `not_found` | `not_found` | 不在 202 条内 |
| 01a24b91 | `not_found` | `not_found` | `not_found` | 不在 202 条内 |
| 01a24705 | `not_found` | `not_found` | `not_found` | 不在 202 条内 |
| 01a24ae2 | `not_found` | `not_found` | `not_found` | 不在 202 条内 |

`not_found` 的原文按版本不同:

- `[5.1.84]` eval 工具和 CLI: `No online device of this account holds session <id>.`
- `[5.1.58]` CLI: `No visible thread matches "<id>" in the daemon-wide scope.`

### 2.4 为什么 live 读取不是完整归档

`01a25650` 的 live read 在 `[5.1.84]` 和 `[5.1.58]` 都返回 60 个 item，`source: live_host`。同一 Session 的磁盘 JSONL 有:

- 2,705 行
- 1,409 条 `message`
- 9 条 user、661 条 assistant、739 条 toolResult

这 60 个 item 不是这 1,409 条 message 的完整映射。实测第一条 item 是 closeout 阶段的 tool result（`Successfully wrote ... release-ledger.jsonl`），不是会话开头的 goal；这个 Session 还有 2 条 `compaction` 记录。live host 返回的是当前上下文视图，可能已经过压缩。源码路径可以解释这一点: `plugin/extensions/omo.js` 中 live 分支使用 `e.entries()` / `e.getMessages()`，非 live 分支才用 `wbe({kind: "jsonl", path: i.session_path, live_host_present: false, view: "messages"})`。非 live 分支的 `source_incomplete` 被设置为 `!0 !== e.live_host_present`，UI 文案是 `read from the session file; may lag the live thread`。

结论: `thread_read` 适合“看另一个线程现在在说什么”，不适合“重建一个历史 Session 的完整 transcript”。完整 transcript 必须读原始 JSONL。

## 3. Q3: Native Session Search

`[5.1.84]` 和 `[5.1.58]` 都没有 Session 内容搜索命令或工具:

- `omo --help` 没有 `search`。
- `omo thread --help` 没有 `search`；5.1.84 只有 `list|send|read|close`，5.1.58 是旧的 list/send/read/bind/... 接口。
- `omo-thread-client.js` 和 `omo.js` 中没有 `session_search`、`session_read`、`session_list` 这些 OpenCode 风格的工具名。
- eval 工具目录只有 `thread_list`、`thread_read`、`thread_send`、`thread_handoff`、`thread_interrupt`、`thread_close`、`thread_rename`、`thread_set_model`、`thread_set_reasoning`、`thread_archive` 等，没有 `session_search`。

随包的官方 skill `coding-agent-sessions`（来自 5.1.84 app-bundle 的 skill 目录）提供了一个本地 finder:

```bash
python3 -B scripts/find-agent-sessions.py list
python3 -B scripts/find-agent-sessions.py find "query" --platform senpi
python3 -B scripts/find-agent-sessions.py read <session-id> --platform senpi
```

它支持 `--query`（可重复）、`--platform`、`--from/--to`、`--cwd`、`--model`、`--limit`、`--workers`、`--include-subagents`，并输出 `first_user_message`、`last_user_message`、`usage`、`parent_id`、`subagent_count` 等字段。

但它的 `senpi` 扫描根是:

```text
~/.omo/agent/sessions/<encoded-cwd>/<timestamp>_<uuid>.jsonl
~/.senpi/agent/sessions/...
~/.pi/agent/sessions/...
<config-root>/profiles/<profile>/agent/sessions/...
$XDG_DATA_HOME/<app>/sessions/...
```

它不扫描 Desktop 的 `~/.omo/desktop/userdata/omo-sessions/...`。实测:

```bash
cd /Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/coding-agent-sessions
python3 -B scripts/find-agent-sessions.py read 01a24705-c544-7000-8d43-d2ef1ee1a6a7 --platform senpi
```

输出:

```json
{"count": 0, "results": []}
```

另外，`--root` 参数要求传入一个包含 `sessions/` 子目录的 agent root，Desktop profile 不是这种结构，所以不能靠 `--root` 直接覆盖。

结论: 对七个 Desktop Session，Native 没有内容搜索。可选路径只有:

1. 只读 `grep`/流式 Python 扫描 JSONL。
2. 对 Desktop SQLite 的 `projection_thread_messages` 做 `LIKE`（只有 user/assistant 文本，没有工具结果，不是完整搜索）。
3. 对 agent store 使用随包 finder（只覆盖 `~/.omo/agent/sessions`，不覆盖本任务的七个目标）。

## 4. Q4: Session Info

不同来源能提供的元数据不同:

| 来源 | 可用元数据 |
| --- | --- |
| `thread_list` eval 行（5.1.84） | `thread`、`name`、`unnamed`、`status`（live/resumable）、`state`（running/idle/inactive）、`model {provider,id}`（live）、`activity`、`cwd`、`created_at`、`updated_at`、`link`、`surface`、`controls`、`engine_version` |
| `[5.1.84]` CLI `thread list` 行 | `thread`、`name`、`unnamed`、`status`、`state`、`model`、`activity`、`cwd`、`created_at`、`updated_at`、`link`、`surface`、`controls`、`engine_version`；没有 `sessionPath` |
| `[5.1.58]` CLI `thread list` 行 | `sessionId`（rpc-N）、`durableSessionId`、`sessionPath`、`cwd`、`kind`、`attachments`、`retain_on_disconnect`、`status`、`idleMs`、`tool_child`、`archived`、`settled`、`activity`、`model`、`generation`、`hostInstanceId`、`memory`、`socket`、`endpoint_kind`、`controls`、`thread_id`、`name`、`created_at`、`updated_at`、`endpoint`、`surface`、`alive`、`link` |
| `thread_read` | `thread`、`link`、`items`、`truncated`、`source`、`source_incomplete`，可选 `next_cursor`、`error_note`；item 只有 `seq/role/content` |
| JSONL `session` header | `id`、`version`、`timestamp`、`cwd`，子 Session 另有 `spawnedBy {parentSessionId, rootSessionId, taskId}` |
| JSONL `session_info` | `name` |
| JSONL `model_change` | `provider`、`modelId` |
| JSONL `thinking_level_change` | `thinkingLevel`、`thinkingSelection` |
| JSONL assistant `message` | `api`、`provider`、`model`、`usage`、`stopReason`、`responseId`、`rawStopReason`、`thinkingLevel`、`timing`、`errorMessage` |
| JSONL `toolResult` | `toolCallId`、`toolName`、`details`、`isError` |
| task store | `task_id`、`child_session_id`、`parent_session_id`、`root_session_id`、`depth`、`execution_mode`、`status`、`task_summary`、`agent_type`、`model`、`created_at`、`terminal_at` |
| Desktop `state.sqlite` | `thread_id`、`title`、`project_id`、`created_at`、`updated_at`、`model_selection_json`、`runtime_mode`、`archived_at` 等 |

结论: Session 的基础身份信息（id、cwd、时间、名称、模型）是有的；父/子关系不在父 JSONL 的字段里，必须从 child header 或 task store 取。`thread_read` 不返回时间戳和模型，不能作为元数据 API。

## 5. Q5: Historical Session Resume 与 Export

### 5.1 Resume

已确认的入口:

- `[5.1.84]` app-bundle `$OMO_BIN --help` 的 Options 包含 `--session <path|id>`（`Use specific session file or partial UUID`）、`--continue, -c`（`Continue previous session`）、`--resume, -r`（`Select a session to resume`）、`--session-dir <dir>`（`Directory for session storage and lookup`）、`--spawned-by <json>`（fresh session ancestry）。
- `[5.1.84]` TUI `/import <path.jsonl>` 是 `Import and resume a session from a JSONL file`；`/export` 是 `Export session (HTML default, or specify path: .html/.jsonl)`。
- `[5.1.58]` standalone 的顶层 `omo --help` 只写了 `--session <file>`；`omo --export` 可用；`--continue`/`--resume` 未在 5.1.58 上实跑，不能假定与 5.1.84 相同。
- Desktop 有 IPC channel `omo.sessionResume`（5.1.84 app.asar），属于 Desktop-only 的历史恢复入口。

没有执行 `omo --session <file>` 的真实模型回合，因为那会启动 live turn，超出本次只读调研。5.1.58 的 `--session <file>` 按 `omo --help` 记录，5.1.84 的 `--session <path|id>` 按 `$OMO_BIN --help` 记录；两者都标记为“有文档、未实跑”。

`thread_send` 是写操作；对 `resumable/inactive` 线程是否会自动唤醒/恢复，本次未实测，不建议作为只读读取路径。

### 5.2 Export

`[5.1.84]` app-bundle `--help` 明确写 `--export <file> Export session file to HTML and exit`；`[5.1.58]` 顶层 `omo --help` 没列出 `--export`，但命令可用。

两个版本的实测导出:

| 版本 | 命令 | 输出 bytes | entries | 源 SHA256 |
| --- | --- | --- | --- | --- |
| 5.1.84 | `"$OMO_BIN" --export ... /tmp/omo-export-5184-01a24705.html` | 9,786,937 | 1,671 | 前后一致 |
| 5.1.58 | `omo --export ... /tmp/omo-export-01a24705.html` | 9,892,539 | 1,671 | 前后一致 |

两个版本都 exit 0，stdout 都是 `Exported to: <path>`。源文件 SHA256 都是 `36c3fe5b9b4a0265cfc84f8f9490ff0a9d9e19fcea96bac8084d179f9661c8a3`。HTML 内嵌 `<script id="session-data" type="application/json">`，base64 解码后是 `{header, entries, leafId}`，`entries` 有 1,671 条，包含 `message`、`custom`、`custom_message`、`model_change`、`thinking_level_change`、`compaction` 全部原始 records。

两个 CLI 都只产出 HTML。把输出文件命名为 `.jsonl` 时，5.1.58 和 5.1.84 都仍然写出 HTML（同一个小的 agent session 都是 329,581 字节，开头是 `<!DOCTYPE html>`），所以不要用扩展名判断 CLI 导出格式。

其它导出入口:

| 入口 | 版本 | 能力 | 状态 |
| --- | --- | --- | --- |
| `$OMO_BIN --export` / `omo --export` | 5.1.84 / 5.1.58 | 任意 JSONL Session 导出为自包含 HTML | 两者已实测 |
| TUI `/export [path]` | 5.1.84 | 默认 HTML；路径以 `.jsonl` 结尾时调用 `exportToJsonl` | 源码/help 有，未交互实跑 |
| Desktop IPC `omo.exportSession` | 5.1.84 | `{threadId, format, includeUnredacted}`；默认 redacted；只导出有 session file 的线程 | app.asar 源码确认，未点 UI |
| `omo thread export` | 5.1.84 / 5.1.58 | 不存在 | 两版 `thread --help` 都无此子命令 |

Desktop 导出的错误 code 包括 `thread_not_found`、`no_session_file`、`read_failed`、`render_failed`、`too_large`。`no_session_file` 的文案是 `This thread has no session file to export. Only OmO threads that have run keep one.`

结论: 需要“历史 Session 的完整可读副本”时，`omo --export` 是最稳的 Native 路径；需要机器可读的 JSONL 时，直接读原始 `thread-*.jsonl`，不要指望 CLI 的 `.jsonl` 导出。

## 6. Q6: Child-Agent Session Association

### 6.1 Store 里的结构

Session/task store 的 schema 不随 5.1.84/5.1.58 改变；下面的字段来自当前 5.1.84 Desktop 的 task store，5.1.58 session 生成的 task 文件结构相同。任务根目录:

```text
~/.omo/agent/projects/<basename>-<sha256(realpath)[:12]>/senpi-task/
  tasks/<taskId>.json
  children/<taskId>/sessions/<taskId>/<timestamp>_<uuid>.jsonl
  logs/<taskId>.jsonl
  completion-results/<taskId>.txt
  isolation/
  locks/
  pause/
```

本机实际项目目录是 `livescreen-v3-1117cfae3b4d`，对应 `basename = livescreen-v3` 加 path hash 前缀 `1117cfae3b4d`。Desktop 的解析函数 `Q4` 在 `app.asar` 里优先使用 `<workspace>/.omo/senpi-task`，不存在时使用 `~/.omo/agent/projects/<basename>-<sha256(realpath)[:12]>/senpi-task`。

`tasks/<taskId>.json` 的关键字段:

```json
{
  "task_id": "st_01a2473b",
  "child_session_id": "01a2473b-976f-70e6-abc7-c835bcbd6882",
  "parent_session_id": "01a24705-c544-7000-8d43-d2ef1ee1a6a7",
  "root_session_id": "01a24705-c544-7000-8d43-d2ef1ee1a6a7",
  "depth": 1,
  "execution_mode": "in-process",
  "status": "cancelled",
  "task_summary": "Reviewer A2: targeted recheck of traceability fixes",
  "agent_type": "explore",
  "model": "...",
  "created_at": "2026-12-05T17:23:37.452Z",
  "terminal_at": "2026-12-05T17:28:15.351Z"
}
```

`child_session_id` 与子 JSONL 的 `session.id` 完全一致。

子 Session JSONL 的第一条记录:

```json
{
  "type": "session",
  "version": 3,
  "id": "01a2473b-976f-70e6-abc7-c835bcbd6882",
  "timestamp": "2026-12-05T17:23:37.455Z",
  "cwd": "/Users/songshiyao/projects/livescreen-v3",
  "spawnedBy": {
    "parentSessionId": "01a24705-c544-7000-8d43-d2ef1ee1a6a7",
    "rootSessionId": "01a24705-c544-7000-8d43-d2ef1ee1a6a7",
    "taskId": "st_01a2473b"
  }
}
```

子 Session 文件路径:

```text
.../senpi-task/children/st_01a2473b/sessions/st_01a2473b/2026-12-05T17-23-37-455Z_01a2473b-976f-70e6-abc7-c835bcbd6882.jsonl
```

`execution_mode` 为 `in-process` 和 `process` 的任务都观察到了各自独立的子 Session 文件。

### 6.2 父 Session 里怎么找子任务

父 JSONL 没有结构化的 children 数组。父 Session 的 `task` toolCall 结果文本里会出现 task id，例如:

```text
Started task Reviewer A2: targeted recheck of traceability fixes (st_01a2473b, running).
```

这是文本，不是字段。可靠做法是:

1. 读 `senpi-task/tasks/*.json`，按 `parent_session_id == 目标 Session` 过滤。
2. 用 `child_session_id` 定位子 Session 文件。
3. 读子文件第一条 `session.spawnedBy` 做反向校验。

子任务的 `logs/<taskId>.jsonl` 是 Desktop 子代理面板的数据源，事件类型包括 `transition_applied`、`assistant_message`、`tool_execution`、`steered`、`late_transition_ignored`、`cancelled`、`destroyed`。Desktop 的 `omo.subagentTranscript` handler 读取:

```text
logs/<taskId>.jsonl                    # 最近 2,000 个事件
completion-results/<taskId>.txt        # 完成结果
tasks/<taskId>.json                    # task 记录
```

另外，app.asar 里还有 `children/<taskId>/sessions/<taskId>/session.jsonl` 的读取路径（`iSr` 函数），用于子会话文件读取，但它不是 `omo.subagentTranscript` 的三个主输入。子会话的完整 JSONL 仍应走 §6.1 的 `children/<taskId>/sessions/<taskId>/*.jsonl`。

### 6.3 七个目标的子任务计数

观察到的 `livescreen-v3-1117cfae3b4d/senpi-task` 有 43 个 task 文件，其中 37 个的 `parent_session_id` 属于七个目标:

| Session | 子任务数 | 状态分布（观察值） | execution_mode |
| --- | --- | --- | --- |
| 01a25650 | 7 | 2 running, 3 completed, 2 error | 7 process |
| 01a253a6 | 0 | 无 | 无 |
| 01a250fe | 16 | 8 error, 8 cancelled | 15 process, 1 in-process |
| 01a25081 | 0 | 无 | 无 |
| 01a24b91 | 4 | 1 cancelled, 3 running | 4 process |
| 01a24705 | 3 | 3 cancelled | 3 in-process |
| 01a24ae2 | 7 | 7 cancelled | 7 process |

注意: 旧的 task 文件中 `status: running` 不一定是当前真实状态，可能是进程丢失后未回收的持久化记录。不要用 task status 判断 agent 是否还活着，用 `task_output`/运行时状态或 session holder。

### 6.4 `task_output` 的边界

`task_output`（5.1.84）的工具描述是: 读取一个 child task，支持 `status`、`tail`、`full` 模式，`full` 截到 30,000 字符；`Only the current session's children are visible.` 实测对旧子任务:

```text
No task 'st_01a2473b' in this session.
```

所以 `task_output` 不是历史 child reader。历史子任务只能读 task store + 子 JSONL + `logs/<taskId>.jsonl`。

## 7. Q7: Native Storage Mechanism

### 7.1 目录布局

存储布局在 5.1.84 Desktop 下观察；5.1.58 standalone 读同一个 `~/.omo` store，七个目标文件相同。下面的 `state.sqlite` 是 5.1.84 Desktop 的索引。

| 位置 | 内容 | 观察值 |
| --- | --- | --- |
| `~/.omo/agent/sessions/<encoded-cwd>/<timestamp>_<uuid>.jsonl` | CLI/TUI/agent 会话 | 380 个 JSONL，约 237.0 MB |
| `~/.omo/desktop/userdata/omo-sessions/omo-<profile-hash>/thread-<sessionId>-<hash>-<epochms>-<ordinal>.jsonl` | Desktop 会话 | 29 个 JSONL，29 个 session id，约 147.9 MB |
| `.../thread-...-artifacts/` | 该 Session 的工具产物 | 39 个 artifacts 目录 |
| `.../session-holders/<sessionId>/<pid>.json` | live/held 进程信息 | 2 个 holder；字段 `pid`、`bootAtMs`、`processStartedAtMs`、`cwd`、`host_instance`、`host_daemon_dir`、`host_socket` |
| `~/.omo/agent/projects/<project>/senpi-task/` | 子任务、日志、结果 | 43 个 task 文件 |
| `~/.omo/memory/agents/<agent>/runtime/transcripts/<sessionId>/transcript.jsonl` | 规范化 transcript | 220 个 session 目录 |
| `~/.omo/desktop/userdata/state.sqlite` | Desktop UI 投影/索引 | 1,465,266,176 字节；60 张表 |
| `~/.omo/agent/gateway/gateway.sqlite` | gateway 状态 | 4,296,704 字节；与 Session 历史无关 |

Desktop 文件名各段是观察到的命名，不保证 hash 和 ordinal 的语义:

```text
thread-<sessionId>-<hash>-<epoch-ms>-<ordinal>.jsonl
```

Agent store 的 cwd 编码是 `--` 加绝对路径（去掉开头 `/`，`/` 替换为 `-`）加 `--`，例如:

```text
--Users-songshiyao-projects-livescreen-v3--
```

### 7.2 JSONL schema

七个目标 Session 的 record 类型计数范围:

| type | 每个 Session 的数量 | 关键字段 | 用途 |
| --- | --- | --- | --- |
| `session` | 1 | `id`, `version`, `timestamp`, `cwd`, `spawnedBy` | Session header；子 Session 的父链接 |
| `model_change` | 1 到 8 | `provider`, `modelId` | 模型切换 |
| `thinking_level_change` | 1 到 14 | `thinkingLevel`, `thinkingSelection` | 思考等级 |
| `configuration_update` | 0 到 3 | `reasoning.effort` | 运行配置更新 |
| `session_info` | 0 到 1 | `name` | Session 显示名 |
| `message` | 1,118 到 4,438 | `message.role`, `message.content`, `message.usage`, `message.timestamp` | 主 transcript |
| `custom_message` | 29 到 653 | `customType`, `content`, `display`, `details` | 注入的系统/控制文本，不是 Owner user 消息 |
| `custom` | 446 到 7,837 | `customType`, `data`, `startupBookkeeping` | 运行时 bookkeeping，文本提取时跳过 |
| `compaction` | 0 到 2 | `summary`, `firstKeptEntryId`, `tokensBefore`, `details` | 压缩摘要，不是原始消息 |
| 未知类型 | 0 或更多 | 无 | 必须计数，不要崩溃 |

`message` 的三类 role:

| role | 关键字段 | content block |
| --- | --- | --- |
| `user` | `content`, `timestamp`（epoch ms），可选 `clientMessageId`, `clientTurnId`；顶层可选 `inputSource` | `text` |
| `assistant` | `content`, `api`, `provider`, `model`, `usage`, `stopReason`, `responseId`, `rawStopReason`, `thinkingLevel`, `timing`, `errorMessage`, `timestamp`（epoch ms） | `thinking`, `text`, `toolCall` |
| `toolResult` | `toolCallId`, `toolName`, `content`, `details`, `isError`, `timestamp`（epoch ms） | `text`（可选 `audience`） |

真实 assistant 记录（内容已省略）:

```json
{
  "type": "message",
  "id": "fb2812c9",
  "parentId": "b433da81",
  "timestamp": "2026-12-05T16:26:48.040Z",
  "message": {
    "role": "assistant",
    "content": [
      {"type": "thinking", "thinking": "...", "thinkingSignature": "reasoning_content", "startedAt": 1796488005425, "endedAt": 1796488005991},
      {"type": "text", "text": "..."},
      {"type": "toolCall", "id": "call_b8ba...", "name": "bash_output", "arguments": "{\"bash_id\":\"...\"}"}
    ],
    "api": "openai-completions",
    "provider": "opencode-go",
    "model": "deepseek-v4.1-flash",
    "usage": {
      "input": 37909,
      "output": 336,
      "cacheRead": 0,
      "cacheWrite": 0,
      "reasoning": 73,
      "totalTokens": 38245,
      "cost": {"input": 0.00568635, "output": 0.0002016, "cacheRead": 0, "cacheWrite": 0, "total": 0.00588795}
    },
    "stopReason": "toolUse",
    "timestamp": 1796488000702,
    "responseId": "gw-97087742904-2d2172e",
    "rawStopReason": "tool_calls",
    "thinkingLevel": "max",
    "timing": {
      "requestedAt": 1796488000698,
      "firstTokenAt": 1796488005426,
      "lastTokenAt": 1796488008009,
      "endedAt": 1796488008039,
      "generationMs": 2586
    },
    "errorMessage": null
  }
}
```

真实 toolResult 记录（内容已省略）:

```json
{
  "type": "message",
  "id": "68717a6a",
  "parentId": "b2016f34",
  "timestamp": "2026-12-08T15:42:04.005Z",
  "message": {
    "role": "toolResult",
    "toolCallId": "call_91818a44538c49799b6999c2",
    "toolName": "eval",
    "content": [{"type": "text", "text": "..."}],
    "details": null,
    "isError": false,
    "timestamp": 1796749324005
  },
  "runtimeItemKey": "..."
}
```

`parentId` 是 record 树里的父节点，不是父 Session。线性读取时按文件顺序即可；需要还原分支或 compaction 时再看 `parentId` 和 `compaction.firstKeptEntryId`。

### 7.3 是否有索引/数据库

有，但只在 5.1.84 Desktop:

`~/.omo/desktop/userdata/state.sqlite` 是 Desktop UI 的投影数据库，不是完整 Session 归档。用 `sqlite3` 的 `mode=ro&immutable=1` 只读打开后观察到:

| 表 | 行数 | 说明 |
| --- | --- | --- |
| `projection_threads` | 39（15 个 `deleted_at IS NULL`） | UI 线程索引，七个目标都在 |
| `projection_thread_messages` | 2,955 | 只有 user/assistant 文本；171 user + 2,784 assistant；没有 tool call/result |
| `projection_thread_sessions` | 29 | 线程运行时状态 |
| `provider_session_runtime` | 39 | `resume_cursor_json.sessionFile` 可解析出 Session 文件路径 |
| `projection_thread_activities` | 27,476 | UI 活动摘要，不是完整工具输出 |
| `durable_session_threads` | 10 | adoption 映射 |
| `adopted_session_provenance` | 10 | adoption 来源 |
| `session_lineage` | 0 | 无 lineage 行 |

七个目标在 `projection_threads` 和 `provider_session_runtime` 里都能找到。`projection_thread_messages` 每个目标的条数是:

```text
01a24705: 35
01a24ae2: 895
01a24b91: 246
01a25081: 277
01a250fe: 641
01a253a6: 62
01a25650: 260
```

这些数字远小于原始 JSONL 的 message 数（例如 `01a24ae2` 是 895 对 3,678），且没有工具调用/结果。`projection_thread_messages.source_entry_id` 可以对应到 JSONL 的 `message.id`，可用于定位，但不能替代完整读取。

Agent store 没有对应的数据库索引；随包 finder 是扫描目录。Task store 也是文件目录，没有数据库。Memory transcript 按 Session 目录存储，没有索引。

### 7.4 规范化 transcript

`~/.omo/memory/agents/livescreen-v3-1117cfae/runtime/transcripts/<sessionId>/transcript.jsonl` 是 memory/reflection 用的规范化副本，字段是:

```json
{"kind": "user|assistant|reasoning|tool_call|error", "text": "...", "captured_at": "...", "source_line_id": "...", "source_message_id": "..."}
```

`tool_call` 另外有 `name`、`argsText`、`resultText`、`resultOk`。七个目标都有 transcript 目录和 `state.json`，但它不是完整归档:

- `01a24705`: transcript 有 3 条 user，原始 JSONL 有 4 条 user。
- `01a250fe`: transcript 第一条是 2026-12-07T17:18:23.601Z，原始 JSONL 第一条是 2026-12-07T16:41:17.696Z。
- `01a25081`: transcript 第一条是 2026-12-07T12:51:33.322Z，原始 JSONL 第一条是 2026-12-07T12:36:06.176Z。
- assistant 数量也被规范化（例如 `01a250fe` 是 613 条 assistant，原始 JSONL 是 2,284 条 assistant message）。

结论: transcript 只做交叉核对和 `source_message_id` 对齐，不代替原始 JSONL。

## 8. Q8: 七个目标 Session 的只读解析配方

配方与版本无关；Native 检查请用 `$OMO_BIN`（5.1.84）。standalone 5.1.58 不能列/读 inactive，不能作为 5.1.84 的替代。

### 8.1 七个源文件

七个目标来自 `/Users/songshiyao/projects/omo-bundle/.omo/evidence/session-inventory.json`。以下数值是本次读取时重新计算的:

| Session | bytes | SHA256 | 首条时间到末条时间 | message 数（user/assistant/toolResult） | toolCalls/toolResults/errors | 子任务 |
| --- | --- | --- | --- | --- | --- | --- |
| 01a25650-994d-7000-a122-0343ae6b0604 | 11,109,150 | `2af71bc7d00a61ba45621ebd71c007945d7e5c7bc89daf3f3ddf9032919d904d` | 2026-12-08T15:40:52.488Z 到 2026-12-09T03:04:45.267Z | 1,409 (9/661/739) | 739/739/5 | 7 |
| 01a253a6-b64d-7000-ba20-069b4344f1e7 | 4,418,736 | `a3a4d9257316a91d2ed82fde8f54645d5627a620b41e7590c6be10f0e9910404` | 2026-12-08T03:16:04.398Z 到 2026-12-08T07:32:07.834Z | 1,118 (8/539/571) | 571/571/8 | 0 |
| 01a250fe-2416-7000-83b4-43bbaffe12aa | 20,133,964 | `24b13b27d058c2a1d3d434ddafc0c33aad7380972f2e40f2c83631ec2e87e6ce` | 2026-12-07T16:41:17.696Z 到 2026-12-08T13:23:24.796Z | 4,438 (29/2,284/2,125) | 2,125/2,125/13 | 16 |
| 01a25081-1323-7000-b278-e10b4c70febf | 14,582,279 | `54a592441375aed825491c7e393fa373499739caabbb930faaa1942bd6871363` | 2026-12-07T12:36:06.176Z 到 2026-12-08T06:56:15.143Z | 1,363 (8/761/594) | 594/594/10 | 0 |
| 01a24b91-8150-7000-93b9-9c1968c46be2 | 17,749,422 | `060ec50039639e620d79e6d9cf449b0f4823905ea4ea2afa07aa4642c884281b` | 2026-12-07T03:03:37.161Z 到 2026-12-07T14:32:22.165Z | 2,462 (9/1,281/1,172) | 1,172/1,172/13 | 4 |
| 01a24705-c544-7000-8d43-d2ef1ee1a6a7 | 7,212,622 | `36c3fe5b9b4a0265cfc84f8f9490ff0a9d9e19fcea96bac8084d179f9661c8a3` | 2026-12-05T16:24:50.521Z 到 2026-12-06T10:45:43.914Z | 1,192 (4/549/639) | 639/639/16 | 3 |
| 01a24ae2-fab1-7000-b023-0feea5c83a8f | 21,651,307 | `dc095b050736cfaaa3304986e958cc0a3a56f00012a8bd8f5c03820b78ee58ff` | 2026-12-06T10:25:19.759Z 到 2026-12-07T01:48:52.111Z | 3,678 (12/1,905/1,761) | 1,763/1,761/15 | 7 |

注意: `01a24ae2` 有 1,763 个 toolCall 但只有 1,761 个 toolResult，说明有 2 个调用没有对应结果。解析时必须按 `toolCallId` 匹配，并允许 missing result。

### 8.2 解析步骤

1. 路径解析。优先用 glob:

   ```text
   ~/.omo/desktop/userdata/omo-sessions/omo-<profile>/thread-<sessionId>-*.jsonl
   ```

   每个 Session 应恰好匹配 1 个文件。若匹配 0 个或多个，停止并报告，不要猜。Desktop `provider_session_runtime.resume_cursor_json.sessionFile` 可作为交叉校验，但不要依赖 SQLite 作为唯一来源。

2. 只读打开。使用 `open(path, "r", encoding="utf-8", errors="replace")`，逐行 `json.loads`。不要用 `r+`、`w`、`a`，不要 `touch`、`truncate`、`rename`、`unlink`。

3. 先算 SHA256。读取前和读取后各算一次，必须一致；如果不一致，先检查是不是 live Session 正在追加，不要把变化当成解析成功。

4. 逐行解析。按文件顺序处理；`parentId` 只用于树/分支校验，不用于判断父 Session。

5. 提取文本:

   - `message.role == "user"`: 取 `content` 里的 `text` block；这里的 `message.timestamp` 是 epoch ms，顶层 `timestamp` 是 ISO 8601。
   - `message.role == "assistant"`: 取 `text`、`thinking`、`toolCall`；`toolCall.arguments` 可能是 JSON 字符串，也可能是对象，解析前先判断类型。
   - `message.role == "toolResult"`: 取 `content` 里的 `text`，同时记录 `toolCallId`、`toolName`、`isError`、`details`。
   - `custom_message`: 记录 `customType` 和 `content`，标记为 injected/system，不计入 user。
   - `compaction`: 记录 `summary` 和 `firstKeptEntryId`，标记为 generated summary。
   - `custom`: 只计数 `customType`，不进入 transcript 正文。
   - 未知类型: 计数并写入 manifest 的 `unknown_types`，不要崩溃。

6. 工具调用配对。建立 `toolCallId -> toolCall` 和 `toolCallId -> toolResult` 两个 map；不要用相邻行配对，因为一个 assistant message 可以包含多个 toolCall，且可能有缺失结果。

7. 子任务关联。扫描:

   ```text
   ~/.omo/agent/projects/livescreen-v3-1117cfae3b4d/senpi-task/tasks/*.json
   ```

   按 `parent_session_id` 过滤；用 `child_session_id` 定位 `children/<taskId>/sessions/<taskId>/*.jsonl`；用子文件第一条 `session.spawnedBy` 反向校验。父 JSONL 的 `task` toolResult 文本里的 `st_...` 只作为二次校验，不作为主键。

8. 输出。把分块 Markdown、`manifest.json` 和摘要写到 `/tmp/omo-bundle-sessions/<sessionId>/`。不要把原始 Session 文本复制进仓库；仓库只放短引文、计数和证据路径。

9. 交叉核对。用 `runtime/transcripts/<sessionId>/transcript.jsonl` 的 `source_message_id` 对照原始 JSONL 的 `message.id`。如果 transcript 少了 user 或起始时间更晚，以原始 JSONL 为准。

### 8.3 最小 Python 骨架

```python
import glob, hashlib, json, os

DS = os.path.expanduser("~/.omo/desktop/userdata/omo-sessions")
PROFILE = "omo-23f6353a0c095a66920e90e97a78f060"
TASKS = os.path.expanduser(
    "~/.omo/agent/projects/livescreen-v3-1117cfae3b4d/senpi-task/tasks"
)
SIDS = [
    "01a25650-994d-7000-a122-0343ae6b0604",
    "01a253a6-b64d-7000-ba20-069b4344f1e7",
    "01a250fe-2416-7000-83b4-43bbaffe12aa",
    "01a25081-1323-7000-b278-e10b4c70febf",
    "01a24b91-8150-7000-93b9-9c1968c46be2",
    "01a24705-c544-7000-8d43-d2ef1ee1a6a7",
    "01a24ae2-fab1-7000-b023-0feea5c83a8f",
]

def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()

def resolve(sid):
    hits = glob.glob(os.path.join(DS, PROFILE, f"thread-{sid}-*.jsonl"))
    if len(hits) != 1:
        raise RuntimeError(f"{sid}: expected 1 file, got {len(hits)}")
    return hits[0]

def blocks(message):
    content = message.get("content")
    if isinstance(content, str):
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            return [{"type": "text", "text": content}]
    return content or []

def child_tasks(sid):
    rows = []
    for fp in glob.glob(os.path.join(TASKS, "*.json")):
        with open(fp, encoding="utf-8") as f:
            t = json.load(f)
        if t.get("parent_session_id") == sid:
            rows.append(t)
    return rows

for sid in SIDS:
    path = resolve(sid)
    before = sha256(path)
    counts, calls, results = {}, {}, {}
    first_user = None
    with open(path, "r", encoding="utf-8", errors="replace") as f:
        for line_no, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            try:
                obj = json.loads(line)
            except json.JSONDecodeError:
                counts["<badjson>"] = counts.get("<badjson>", 0) + 1
                continue
            typ = obj.get("type", "<unknown>")
            counts[typ] = counts.get(typ, 0) + 1
            if typ == "message":
                msg = obj.get("message") or {}
                if msg.get("role") == "user" and first_user is None:
                    texts = [b.get("text", "") for b in blocks(msg) if b.get("type") == "text"]
                    first_user = "\n".join(t for t in texts if t)
                if msg.get("role") == "toolResult":
                    results[msg.get("toolCallId")] = msg
                else:
                    for b in blocks(msg):
                        if b.get("type") == "toolCall":
                            calls[b.get("id")] = b
    after = sha256(path)
    print(sid, "stable=", before == after, "counts=", counts,
          "children=", len(child_tasks(sid)), "first_user=", (first_user or "")[:80])
```

这个骨架只读源文件，不写 Session 目录。完整提取器可在 `/tmp` 写 manifest 和分块，见 plan Todo 8。

### 8.4 验证清单

- 七个文件各匹配 1 个 `thread-<sid>-*.jsonl`。
- 读取前后 SHA256 一致；本次七个全部一致。`01a25650` 是 live Session，如果父会话之后继续写入，后续哈希会变化；本次读取期间没有变化。
- 每个文件第一条是 `type: session`，`session.id` 等于文件名里的 session id。
- message 总数、role 分布与 `session-inventory.json` 一致；如有差异，先检查是否 live 追加。
- toolCall 和 toolResult 按 ID 配对；缺失结果显式记录。
- 子任务按 `parent_session_id` 关联；`child_session_id` 与子 JSONL `session.id` 一致。
- 输出只落在 `/tmp/omo-bundle-sessions/`。
- 不把原始 Session 文本复制进仓库。

## 9. Capability Matrix

| 能力 | 5.1.84 CLI | 5.1.58 CLI | 5.1.84 eval tool | Desktop-only | OpenCode-only | 结论 |
| --- | --- | --- | --- | --- | --- | --- |
| 列 live 线程 | 支持 | 支持 | 支持 | UI 线程列表 | `session list` | 支持 |
| 列 inactive/resumable | 202 条，180 dropped | 不支持（只列 live） | 202 条，180 dropped | `state.sqlite` 39 条 UI 投影 | 不适用 | 部分支持 |
| 读列表内 inactive | 支持 `session_jsonl` | 不支持 | 支持 `session_jsonl` | raw JSONL | `session_read` | 部分支持 |
| 读任意历史（六个目标） | `not_found` | `not_found` | `not_found` | raw JSONL | 不适用 | 只能文件级 |
| 读 live 当前上下文 | 60 items，`live_host` | 60 items，`live_host` | 60 items，`live_host` | UI | 不适用 | 支持但非完整 |
| 内容搜索 | 无 | 无 | 无 | SQLite LIKE，缺少工具结果 | `session search` | 原生不足 |
| Session 元数据 | thread rows | rpc rows + `sessionPath` | thread rows | `state.sqlite` 更全 | 不适用 | 部分支持 |
| 恢复历史 | `--session/--resume/--continue` | `--session <file>` | `thread_send`（写） | `omo.sessionResume` | 不适用 | 有入口，未实跑 |
| 导出历史 | `--export` HTML | `--export` HTML | 无 | `omo.exportSession` | 不适用 | 支持 HTML |
| 子任务关联 | 无 | 无 | `task_output` 仅当前 Session | `omo.subagentTranscript` + task store | 不适用 | 文件级支持 |

## 10. Evidence Appendix

### 10.1 版本与帮助

`[5.1.84]` app-bundle:

```text
$ "$OMO_BIN" --version
omo 5.1.84 (engine: senpi 2026.11.23) [account-adopt=omo-account-v1]

$ "$OMO_BIN" thread --help
usage: omo thread <list|send|read|close> [options] [--json]
  list      [--all-scope] [--state opening|running|idle|inactive|archived[,...]]  (repeatable; default: all but archived)
  read      <target> [--limit <items>] [--max-bytes <n>] [--cursor <c>]
  close     <target> [--force | --graceful [--wait-ms <n>]]
```

`[5.1.84]` 的 `$OMO_BIN --help` Options 包含:

```text
--continue, -c                 Continue previous session
--resume, -r                   Select a session to resume
--session <path|id>            Use specific session file or partial UUID
--session-dir <dir>            Directory for session storage and lookup
--spawned-by <json>            Fresh session ancestry: parentSessionId, rootSessionId, taskId
--export <file>                Export session file to HTML and exit
```

`[5.1.84]` TUI 命令面板包含:

```text
/export   Export session (HTML default, or specify path: .html/.jsonl)
/import   Import and resume a session from a JSONL file   <path.jsonl>
```

`[5.1.58]` standalone:

```text
$ omo --version
omo 5.1.58 (engine: senpi 2026.11.2-1; scheme nodef)

$ omo thread --help
usage: omo thread <list|send|read|bind|unbind|rebind|bindings|report|answer|outbox|ack> [options] [--json]
  list      [--all-scope]
  read      <target> [--limit <items>] [--max-bytes <n>] [--cursor <c>]
```

`[5.1.58]` 顶层 `omo --help` 只写了 `--session <file>`；`omo --export` 可用；`--continue`/`--resume`/`--session-dir` 未在 5.1.58 上实跑。`omo thread --help` 的 list/read 语法见 §1.1、§1.2、§2.1。

### 10.2 列表与读取的真实数字

```text
[5.1.84] "$OMO_BIN" thread list --all-scope --json
count = 202
status = {live: 2, resumable: 200}
state = {running: 1, idle: 1, inactive: 200}
inactive_truncated = true
inactive_dropped = 180
remote_unavailable = host_unavailable

[5.1.84] "$OMO_BIN" thread list --json (no all-scope)
count = 6 (2 live + 4 resumable, current workspace)

[5.1.84] "$OMO_BIN" thread list --state inactive --all-scope --json
count = 200, all resumable

[5.1.84] "$OMO_BIN" thread read 01a25650 --all-scope --json --max-bytes 1048576
items = 60, seq 1..60
roles = {assistant: 28, tool: 27, user: 4, system: 1}
source = live_host, source_incomplete absent, truncated = false, next_cursor = absent
JSONL message records for the same session = 1,409 (9 user / 661 assistant / 739 toolResult)

[5.1.84] "$OMO_BIN" thread read 01a258e0 --all-scope --json --max-bytes 1048576
items = 8, roles = {assistant: 4, user: 2, tool: 2}
source = session_jsonl, source_incomplete = true, truncated = false

[5.1.84] "$OMO_BIN" thread read 01a24705 --all-scope --json --limit 1 --max-bytes 1
kind = error, code = not_found
message = No online device of this account holds session 01a24705-...

[5.1.84] same read for 01a253a6 / 01a250fe / 01a25081 / 01a24b91 / 01a24ae2
all five: kind = error, code = not_found, message = No online device of this account holds session <id>.

eval (current 5.1.84): tool.thread_list({all_scope: true, state: [opening,running,idle,inactive,archived]})
count = 202
status = {live: 2, resumable: 200}
state = {idle: 2, inactive: 200}
inactive_truncated = true
inactive_dropped = 180
listing = incomplete
unanswered_endpoints = 1

eval (current 5.1.84): tool.thread_read({thread: 01a25650..., max_bytes: 1048576})
items = 60, roles = {assistant: 28, tool: 27, user: 4, system: 1}, source = live_host

eval (current 5.1.84): tool.thread_read({thread: 01a258e0..., max_bytes: 1048576})
items = 8, source = session_jsonl, source_incomplete = true

eval (current 5.1.84): tool.thread_read({thread: 01a24b91..., max_bytes: 1})
kind = error, code = not_found
message = No online device of this account holds session 01a24b91-...

[5.1.58] omo thread list --all-scope --json
count = 2, both live, activity = idle, endpoint_kind = rpc_host
fields include sessionId, durableSessionId, sessionPath

[5.1.58] omo thread list --state inactive --all-scope --json
exit 2, unknown option '--state'

[5.1.58] omo thread read 01a258e0 --all-scope --json --limit 1
kind = error, code = not_found
message = No visible thread matches "01a258e0-..." in the daemon-wide scope.

[5.1.58] omo thread read 01a25650 --all-scope --json --max-bytes 1048576
items = 60, roles = {assistant: 28, tool: 27, user: 4, system: 1}, source = live_host

[5.1.58] omo thread read 01a24705 --all-scope --json --limit 1
kind = error, code = not_found
message = No visible thread matches "01a24705-..." in the daemon-wide scope.

[5.1.58] same read for 01a253a6 / 01a250fe / 01a25081 / 01a24b91 / 01a24ae2
all five: kind = error, code = not_found, message = No visible thread matches "<id>" in the daemon-wide scope.
```

### 10.3 导出

```text
[5.1.84] "$OMO_BIN" --export .../thread-01a24705-...jsonl /tmp/omo-export-5184-01a24705.html
Exported to: /tmp/omo-export-5184-01a24705.html
exit 0
HTML bytes = 9,786,937
session-data entries = 1,671
entry types = {message: 1192, custom: 446, custom_message: 29, thinking_level_change: 2, model_change: 1, compaction: 1}
source SHA256 before = after = 36c3fe5b9b4a0265cfc84f8f9490ff0a9d9e19fcea96bac8084d179f9661c8a3

[5.1.58] omo --export .../thread-01a24705-...jsonl /tmp/omo-export-01a24705.html
Exported to: /tmp/omo-export-01a24705.html
exit 0
HTML bytes = 9,892,539
session-data entries = 1,671
entry types = {message: 1192, custom: 446, custom_message: 29, thinking_level_change: 2, model_change: 1, compaction: 1}
source SHA256 before = after = 36c3fe5b9b4a0265cfc84f8f9490ff0a9d9e19fcea96bac8084d179f9661c8a3
```

### 10.4 Desktop SQLite 观察值

```text
[5.1.84] file = ~/.omo/desktop/userdata/state.sqlite
size = 1,465,266,176 bytes
-wal = 38,072,952 bytes
tables = 60
projection_threads = 39 (15 not deleted)
projection_thread_messages = 2,955 (171 user, 2,784 assistant)
projection_thread_sessions = 29
provider_session_runtime = 39
projection_thread_activities = 27,476
durable_session_threads = 10
adopted_session_provenance = 10
session_lineage = 0
```

打开方式: Python `sqlite3.connect("file:...?mode=ro&immutable=1", uri=True)` 加 `PRAGMA query_only=ON`。`immutable=1` 会忽略 WAL，读到的可能是稍旧的快照；不要把行数当成实时值。

### 10.5 子任务关联观察值

```text
[5.1.84 observed, schema shared with 5.1.58]
task file: ~/.omo/agent/projects/livescreen-v3-1117cfae3b4d/senpi-task/tasks/st_01a2473b.json
child_session_id = 01a2473b-976f-70e6-abc7-c835bcbd6882
parent_session_id = 01a24705-c544-7000-8d43-d2ef1ee1a6a7
execution_mode = in-process
task store total = 43
tasks linked to the seven = 37
```

### 10.6 随包 finder

```text
[5.1.84 app-bundle skill]
$ cd /Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/coding-agent-sessions
$ python3 -B scripts/find-agent-sessions.py read 01a24705-c544-7000-8d43-d2ef1ee1a6a7 --platform senpi
{"count": 0, "results": []}
```

### 10.7 关键源码位置

以下路径来自 5.1.84 app-bundle 的 `plugin/` 和 `app.asar`；5.1.58 是独立二进制，未逐文件对比。

- `plugin/extensions/omo.js`: `thread_read` / `thread_list` 的 tool schema；`max_bytes` 最大 1,048,576，默认 131,072；`thread_list` 的 `state` 枚举；`inactive_dropped` 计算；live `entries()` 与非 live `session_jsonl` 分支。
- `plugin/extensions/omo-thread-client.js`: `list_sessions`、`get_messages`、`get_entries`、`open_session`、`get_protocol_info`；`not_found` / `not_resumable` 错误；CLI thread 命令实现。
- `plugin/extensions/omo-session-history.js`: 导出 `createSessionDigestStore`、`createSessionHistoryScanner`、`scanSessionHistory`；扫描 `~/.omo/agent/sessions` 和 Claude/Codex 等 onboarding 来源；没有 `desktop` 或 `omo-sessions` 字符串。
- `plugin/extensions/omo-recall-store.js`: 导出 `CompiledBlockStore`、`RecallTermPersistence`、`renderExternalProjection`、`renderExternalProjectionStats`；`transcript` 和 `session` 字符串计数为 0，说明它不是 Session 读取路径。
- `plugin/skills/coding-agent-sessions/SKILL.md` 和 `references/senpi.md`: finder 用法、`senpi` 扫描根、JSONL 事件类型。
- `plugin/skills/coding-agent-sessions/scripts/agent_sessions/pi_family.py`: `_scan_pi_family` 只扫描 `<root>/sessions/**/*.jsonl`；`transcript.py` 只为 Codex 的 `session_meta.payload.source.subagent.thread_spawn` 解析 parent，senpi 的 `spawnedBy` 不被 finder 解析。
- `/Applications/OmO.app/Contents/Resources/app.asar`: IPC `omo.exportSession`、`omo.subagentTranscript`、`omo.subagentTimeline`、`omo.sessionResume`；`HLr` / `ULr` 导出 handler；`xZr` 子代理 transcript handler；`Q4` task root 解析。
- `~/.omo/desktop/userdata/state.sqlite`: 见 §7.3。
- `~/.omo/agent/projects/livescreen-v3-1117cfae3b4d/senpi-task/tasks/*.json`: `parent_session_id`、`child_session_id`、`depth`、`execution_mode`。
- `~/.omo/memory/agents/livescreen-v3-1117cfae/runtime/transcripts/<sid>/transcript.jsonl`: normalized transcript，仅作交叉核对。

## 11. 限制与未验证项

1. `[5.1.84]` 的 202 条上限和 `inactive_dropped` 的 180 条是本次观察值；`[5.1.58]` CLI 只列 2 条 live。两者都不保证跨 workspace 相同，且都没有分页参数。
2. `thread_read` 对 live 线程返回的是 live host 的当前 transcript view，不是完整 JSONL。对 inactive 线程，只有在该线程仍能被本地 registry 解析时才会读 `session_jsonl`；被 dropped 的线程返回 `not_found`。
3. `[5.1.58]` CLI 不能读 inactive 的 `1cdaca15` 和 `01a258e0`，即使加 `--all-scope`；`[5.1.84]` CLI 和 eval `thread_read` 可以读列表内 inactive。两版都读不到六个目标（不在 202 条内）。
4. `[5.1.84]` 的 `--session <path|id>`、`--resume`、`--continue`、TUI `/import <path.jsonl>` 未实跑；它们会启动 live 回合，超出本次只读范围。`[5.1.58]` 只验证了 `--session <file>` 的 help 和 `--export`，未实跑 resume。两者都标记为“有文档、未验证运行结果”。
5. `[5.1.84]` Desktop 的 `omo.exportSession`、`omo.subagentTranscript`、`omo.subagentTimeline`、`omo.sessionResume` 是 app.asar 源码和 channel 名确认的 Desktop-only 能力；没有点击 UI 做端到端验证。
6. `[5.1.84]` 的 `state.sqlite` 用 `immutable=1` 读取，忽略 38 MB WAL；行数是快照。不要把 `projection_thread_messages` 的 2,955 条当成完整消息数。
7. `omo-session-history.js` 是 onboarding 用的历史扫描/摘要器，不是用户可调用的 Session 读取 API；不要把它当成 `session_read`。
8. 源码显示，随包 finder 只解析 Codex 的 `session_meta.payload.source.subagent.thread_spawn`，不解析 senpi 的 `spawnedBy`；所以 senpi 子会话的 `parent_id` 为 null，`subagent_count` 也为 0。不要把 finder 的 `parent_id` 当成 OMO 子会话关联。
9. 七个目标中有 2 个 Session（`01a253a6`、`01a25081`）在观察到的 project task store 里没有子任务；这表示“没有 task 文件”，不等于“历史上从未派发过子任务”。
10. 旧的 task 文件可能保留 `status: running`，不能据此判断进程还活着。
11. 两版读同一个 `~/.omo` store；差异在 CLI 的 list/read 能力，不在文件格式。导出 HTML 的大小不同（5.1.84 9,786,937 字节，5.1.58 9,892,539 字节），但 entries 都是 1,671 条。

## 12. 给后续 Todo 8 的直接输入

- Native 检查用 `$OMO_BIN`（5.1.84）；standalone 5.1.58 只用于差异，不能判断 inactive 读取能力。
- 七个源文件路径、字节数、SHA256、message 计数、子任务计数见 §8.1。
- 解析器必须处理 `content` 为 JSON 字符串的 `thread_read` item，以及 JSONL 里 `message.content` 为数组的情况。
- 解析器必须按 `toolCallId` 配对，允许缺失 result（`01a24ae2` 缺 2 个）。
- 解析器必须把 `custom_message` 和 `compaction` 单独标记，不能混入 user/assistant 正文。
- 子任务关联以 task store 为主，`spawnedBy` 和父 JSONL 的 `st_...` 文本为辅。
- 输出只写 `/tmp/omo-bundle-sessions/<sid>/`；原始 Session 只读。
