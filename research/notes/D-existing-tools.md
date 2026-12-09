# D. 现有工具与配置复用盘点

> 盘点日期：2026-12-09
> 运行面：当前 OmO Desktop 会话使用 app-bundle runtime `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo`（`OMO_BIN`），版本 `omo 5.1.84 (engine: senpi 2026.11.23)`；`OMO_NATIVE_SURFACE=desktop`，`OMO_PROFILE=omo-desktop`，`OMO_CODING_AGENT_DIR=~/.omo/agent`。独立 CLI `~/.local/bin/omo` 是 `omo 5.1.58 (engine: senpi 2026.11.2-1; scheme nodef)`，不是当前运行面。CodeGraph 1.0.1。
> 范围：`~/.agents/skills/`、`~/.omo/agent/skills/`、`~/.omo/omo.jsonc`、`~/.omo/agent/settings.json`、`~/.omo/agent/mcp.json`、`~/.omo/agent/extensions/`、`~/.agents/AGENTS.md`、`~/.claude/CLAUDE.md`、`~/.omo/agent/AGENTS.md`、`~/.omo/memory/agents/livescreen-v3-1117cfae/repo/`、项目 `.codegraph/`、`/Applications/OmO.app/.../plugin/skills/`。
> 本次只读盘点。没有修改 `agent-engineering-governance`、`~/.agents`、`~/.omo/agent`、记忆仓库或任何现有 Skill，也没有在 `omo-bundle` 工作树创建 CodeGraph 索引。
> 结论只代表本机当前状态。带 `UNVERIFIED` 的项在文末单列。

## 0. 结论先行

- 本机已经具备 Bundle 需要的五类底座：CodeGraph、Matt Pocock 主流程 Skill、OmO 原生 Skill/ULW、原生记忆仓库、成体系的工程规则。Bundle 不应重造这五类能力。
- Bundle 真正要补的是四件事：任务规模选择（LIGHT / STANDARD / COMPLEX）、六个薄编排 Skill、可移植的 Memory Seed / Agreements 提案、安装回滚与验收场景。
- 现有规则已经覆盖大部分“目标行为”，尤其是证据真实性、独立审查、Worktree、危险 Git 红线、停止条件和模型按风险选档。Bundle 的 Rules 应当是索引和适配层，不是第二套治理。
- 最大的兼容风险不是能力缺失，而是名称和版本漂移：当前桌面 5.1.84 的插件有 27 个随附 Skill，独立 CLI 5.1.58 是 26 个；本机 `handoff` 是一个本地改写版，不是 Matt 上游的 resume 版；不同 Memory Identity 的 Skill 集合不同。
- 安全边界：现有 `~/.omo/agent/extensions/antigravity.ts` 含硬编码本地 API key，Bundle 只能引用“存在本地 provider 适配器”这一事实，绝不能复制该文件或其中的 key。
- 一句话：CodeGraph 和 Matt Skill 用“引用 + 调用”，原生 ULW 和记忆用“调用”，现有规则用“引用”，只有可移植安装、规模选择、六个编排 Skill 和验收场景是 Bundle 新建内容。

### 0.1 运行面与加载面

本次会话的 `OMO_NATIVE_SURFACE=desktop`，`OMO_PROFILE=omo-desktop`，`OMO_BIN` 指向 app bundle。它和独立 CLI 是两条不同的运行面：

| 项 | 当前桌面运行面 | 独立 CLI |
| --- | --- | --- |
| 二进制 | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/omo`（`$OMO_BIN`） | `~/.local/bin/omo` |
| 版本 | `omo 5.1.84 (engine: senpi 2026.11.23)` | `omo 5.1.58 (engine: senpi 2026.11.2-1; scheme nodef)` |
| 角色 | 当前会话、桌面 App、RPC host | 终端手动运行的旧版 CLI |
| 证据 | `$OMO_BIN --version`；`ps` 进程参数 | `~/.local/bin/omo --version` |

桌面会话实际加载的技能根（来自本次会话注入的 `<skill_roots>`）：

| 根 | 内容 | 状态 |
| --- | --- | --- |
| `~/.omo/agent/skills` | 60 个软链，59 个生效 | 已验证（注入根） |
| `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills` | 27 个随附 Skill | 已验证（注入根） |
| `~/.omo/memory/agents/livescreen-v3-1117cfae/repo/skills` | 9 个 Memory Skill | 已验证（注入根） |
| `/$bunfs`、`.../senpi-codemode/src/skill`、`/var/folders/.../senpi-computer-skill-*` | 运行时临时 Skill（bun / codemode / computer-use） | 运行面注入，不是 Bundle 内容 |

桌面会话实际加载的扩展与 Hook：

- 内置插件扩展已加载：进程参数包含 `--extension /Applications/.../plugin` 和 `--extension /Applications/.../plugin/extensions/omo-member.js`；`~/.omo/agent/logs/session.log` 里 `source=extension`、`actor=/Applications/.../plugin/extensions/omo.js`。
- `session.log` 里也能看到 `~/.omo/binary-runtime/5.1.58/plugin/extensions/omo.js` 的旧会话 actor；那是独立 CLI 5.1.58，不是当前桌面会话。
- MCP 服务日志存在，说明桌面运行时会启动它们：`~/.omo/agent/logs/mcp/` 下有 `codegraph.log`、`agentmemory.log`、`context7.log`、`grep_app.log`、`headroom.log`、`chrome-devtools.log`、`lsp.log` 等日志。
- 用户扩展 `~/.omo/agent/extensions/*.ts` 是否被桌面 5.1.84 加载，没有直接日志证据；见 4.2 的 `UNVERIFIED`。不要把 CLI 时期的 `config-reload.log` 当成桌面 5.1.84 的证据。

桌面会话实际读取的配置根（env + 会话行为证据；loader 源码未逐步跟踪）：

- `OMO_CODING_AGENT_DIR=~/.omo/agent`，`SENPI_CODING_AGENT_DIR=~/.omo/agent`。
- `OMO_PROFILE=omo-desktop`，`~/.omo/omo.jsonc` 里有 `profiles.omo-desktop`；会话模型是 `opencode-go/deepseek-v4.1-flash`，与 `~/.omo/agent/settings.json` 的 `defaultProvider/defaultModel` 一致。
- 当前 `omo.jsonc` 的 `agents`、`categories`、`model_profiles` 是全局配置；`profiles.omo-desktop` 只覆盖 telemetry。桌面会话读取的是同一份 `~/.omo/omo.jsonc`。
- `OMO_NATIVE_SURFACE=desktop` 说明本次是桌面面，不是 `omo` CLI 5.1.58。

## 1. CodeGraph

### 1.1 安装与版本

| 项 | 值 | 证据 |
| --- | --- | --- |
| CLI 版本 | `1.0.1` | `codegraph --version` |
| 主入口 | `~/.local/bin/codegraph` | `command -v codegraph` |
| 第二入口 | `/opt/homebrew/bin/codegraph` | `type -a codegraph` |
| 版本目录 | `~/.codegraph/current -> ~/.codegraph/versions/v1.0.1` | `ls -la ~/.codegraph` |
| 数据后端 | `node:sqlite`，WAL | `codegraph status` |
| 常用命令 | `init`、`index`、`sync`、`status`、`query`、`explore`、`node`、`files`、`callers`、`callees`、`impact`、`affected`、`daemon`、`unlock`、`install`、`uninstall` | `codegraph --help` |

CLI 帮助明确写明 `explore` 和 `node` 与 MCP 工具 `codegraph_explore`、`codegraph_node` 输出一致。本次没有枚举 `codegraph serve --mcp` 暴露的全部工具名，只确认这两个。

### 1.2 MCP 接线

已配置两处，内容一致：

- `~/.omo/agent/mcp.json` 的 `mcpServers.codegraph`
- `~/.claude.json` 的顶层 `mcpServers.codegraph`

形态（实际文件用绝对 home 路径，下面是可移植写法）：

```json
{
  "mcpServers": {
    "codegraph": {
      "type": "stdio",
      "command": "<HOME>/.local/bin/codegraph",
      "args": ["serve", "--mcp"]
    }
  }
}
```

需要注意：

- `codegraph install` 的帮助只列出 Claude Code、Cursor、Codex CLI、opencode、Hermes Agent，没有 OmO。OmO 这边不能用 `codegraph install` 自动接线，只能写 `~/.omo/agent/mcp.json` 或项目级 `mcp.json`。
- 当前会话的 MCP 说明显示 CodeGraph “inactive”，原因是 `omo-bundle` 工作树没有 `.codegraph/` 索引，不是服务坏了。
- 插件自带两个懒加载远程 MCP：`context7` 和 `grep_app`，与本机 `codegraph` 是不同服务，不能互相替代。

### 1.3 当前索引

`codegraph status` 和 `.codegraph/codegraph.db` 的 stat：

| 仓库 | 文件 | 节点 | 边 | DB 大小 | DB mtime | 状态 |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| `~/projects/livescreen-v3` | 113 | 5,219 | 25,423 | 22.23 MB | 2026-12-08 23:51:49 | 已初始化 |
| `~/projects/douyin-livescreen-monitor` | 23 | 1,448 | 8,916 | 9.31 MB | 2026-11-30 01:30:51 | 已初始化，旧仓库 |
| `~/projects/livescreen-v3-fv2` | 113 | 5,219 | 26,556 | 17.43 MB | 2026-12-08 23:52:29 | 已初始化 |
| `~/projects/omo-bundle-wt/omo-bundle` | 0 | 0 | 0 | 无 | 无 | 未初始化 |

其他事实：

- `.codegraph/.gitignore` 的内容是 `*` 加 `!.gitignore`，数据库、daemon 日志、socket 都不入库。
- `codegraph status` 不显示索引对应的 commit，索引相对当前 HEAD 是否最新属于 `UNVERIFIED`。Bundle 在依赖图证据前应先 `codegraph sync`，不要把“有数据库”当成“图是最新的”。
- 旧仓库索引（2026-11-30）不能拿来证明 LiveScreen V3 的结构。

### 1.4 已有 CodeGraph 使用规范

已有四份可直接引用的说明：

- `~/.agents/skills/software-engineering/codegraph-integration/SKILL.md`：CLI vs MCP、只在编排器安装、完整 CLI 参考。
- `~/Desktop/Projects/agent-engineering-governance/AGENTS.md` 第 5 节：MODE A（base + diff）、MODE B（lane candidate-exact，仅 HIGH 风险）、MODE C（不可用时手工 grounding）和 `CANDIDATE_GRAPH_COVERAGE` 报告口径。
- `~/Desktop/Projects/agent-engineering-governance/references/codegraph-grounding.md`：详细探针与生命周期。
- `~/.claude/CLAUDE.md`：代码项目先看 `.codegraph/`，没有则 `codegraph init`，索引后提醒开新会话；文档/素材项目不用。

### 1.5 Bundle 应如何引用 CodeGraph

复用，不重建：

- Bundle 不打包 CodeGraph 二进制、不打包 `.codegraph/codegraph.db`、不启动第二个图服务、不新建外部数据库。
- Bundle 的 Skill 只写“何时查、查什么、怎么报告”：
  - LIGHT：仓库已有索引时，最多 `codegraph status`、`query` 或 `node`；没有索引就跳过，不为了小改动全量建图。
  - STANDARD：优先 `codegraph explore`、`node`、`impact`、`affected`；改完用 `sync` 更新。
  - COMPLEX / HIGH：按治理 MODE A 或 MODE B 执行；`init` 每个仓库或 worktree 最多一次，之后只 `sync`；不在每个 session 重新全量 `init`。
  - 索引不可用：写 `CODEGRAPH = UNAVAILABLE`，改用手工 Relevant Surface Manifest 和定向源码阅读，不伪造图证据。
- 配置适配：Bundle 的 `config/` 片段使用 `codegraph`（PATH）或 `${HOME}/.local/bin/codegraph` 占位符，不把本机绝对路径写死；也不要在安装时覆盖用户已有的 `mcpServers.codegraph`。
- 与现有规则冲突时：`~/.claude/CLAUDE.md` 的“没有索引就 init，不用问”只适用于 Claude Code 的代码项目；OmO 的 Bundle 默认更保守，先看项目 AGENTS 和任务授权，再决定是否建索引。

## 2. Matt Pocock Skills

### 2.1 来源与安装事实

- 来源元数据：`~/.agents/.skill-lock.json`，`version: 3`，记录 `source: mattpocock/skills`、`sourceUrl: https://github.com/mattpocock/skills.git`。
- 该文件当前是 `~/.agents` 的未跟踪文件（`git status` 显示 `?? .skill-lock.json`），所以它是本机安装元数据，不是已提交的上游清单。
- Lock 中属于 `mattpocock/skills` 的条目共 41 个；本机 `~/.omo/agent/skills` 的 60 个启用名中，有 29 个能在 Matt 来源集合里找到同名条目。
- 上游内容没有逐字节比对。`~/.agents` 工作树本身有未提交修改，且多个 Skill 带中文 description 或本地补充段落。本文只对“名称、安装路径、用途、来源元数据”负责，不对“与上游逐字一致”负责。
- 路由入口：`~/.agents/skills/productivity/ask-matt/SKILL.md`，它把主流程描述为 `grill-with-docs -> to-spec -> to-tickets -> implement -> tdd/code-review`，并给出 `wayfinder`、`prototype`、`handoff`、`diagnose` 等旁路。

治理仓还有一份更严格的主线清单：`~/Desktop/Projects/agent-engineering-governance/skills/README.md`，列出 13 个主线 Skill（9 个 REQUIRED、4 个 OPTIONAL），并给出 canonical source 和 fallback。该文件是“方法与来源”参考，不是本机安装状态的证明。

### 2.2 主流程 Skill 与本地路径

下表是 Bundle 六个 Skill 最可能委托的 Matt 系能力。`启用路径` 是本机实际加载的软链目标，`Lock 路径` 是 `.skill-lock.json` 记录的上游路径，两者不同处已标出。

| Skill | 用途 | 启用路径 | Lock 路径 | 备注 |
| --- | --- | --- | --- | --- |
| `ask-matt` | 流程路由 | `~/.agents/skills/productivity/ask-matt` | `skills/engineering/ask-matt` | 可选路由，不是权威 |
| `grill-with-docs` | 访谈 + ADR/术语表 | `~/.agents/skills/productivity/grill-with-docs` | `skills/engineering/grill-with-docs` | 有代码库时首选 |
| `grill-me` | 无代码库访谈 | `~/.agents/skills/productivity/grill-me` | `skills/productivity/grill-me` | 与 `grilling` 同源 |
| `grilling` | 访谈原语 | `~/.agents/skills/productivity/grilling` | `skills/productivity/grilling` | `grill-*` 的底层 |
| `to-spec` | 对话合成 SPEC | `~/.agents/skills/software-engineering/to-spec` | `skills/engineering/to-spec` | 不做访谈 |
| `to-tickets` | 垂直切片 + 阻塞边 | `~/.agents/skills/software-engineering/to-tickets` | `skills/engineering/to-tickets` | 依赖关系写入工单 |
| `implement` | 按 SPEC/工单实现 | `~/.agents/skills/software-engineering/implement` | `skills/engineering/implement` | 内部调用 `tdd` 和 `code-review` |
| `tdd` | 红绿重构 | `~/.agents/skills/testing/tdd` | `skills/engineering/tdd` | 路径分类不同 |
| `code-review` | Standards + Spec 双轴 | `~/.agents/skills/software-engineering/code-review` | `skills/engineering/code-review` | 本地副本含项目领域清单 |
| `diagnosing-bugs` | 先建会红的反馈回路 | `~/.agents/skills/software-engineering/diagnosing-bugs` | `skills/engineering/diagnosing-bugs` | 疑难 bug 首选 |
| `resolving-merge-conflicts` | 真实 merge/rebase 冲突 | `~/.agents/skills/software-engineering/resolving-merge-conflicts` | `skills/engineering/resolving-merge-conflicts` | 只在冲突时用 |
| `handoff` | 交接 | `~/.agents/skills/software-engineering/handoff` | `skills/productivity/handoff` | 名称相同，行为不同，见 2.3 |
| `wayfinder` | 大雾任务的决策图 | `~/.agents/skills/productivity/wayfinder` | `skills/engineering/wayfinder` | 只产决策，不产代码 |
| `domain-modeling` | 领域词汇 / ADR | `~/.agents/skills/software-engineering/domain-modeling` | `skills/engineering/domain-modeling` | 词汇层 |
| `codebase-design` | 深模块设计词汇 | `~/.agents/skills/software-engineering/codebase-design` | `skills/engineering/codebase-design` | 词汇层 |
| `improve-codebase-architecture` | 架构加深机会 | `~/.agents/skills/software-engineering/improve-codebase-architecture` | `skills/engineering/improve-codebase-architecture` | 维护用 |
| `setup-matt-pocock-skills` | 配置 issue tracker / labels / domain docs | `~/.agents/skills/productivity/setup-matt-pocock-skills` | `skills/engineering/setup-matt-pocock-skills` | 首次使用前置 |
| `writing-great-skills` | 写/改 Skill 的原则 | `~/.agents/skills/productivity/writing-great-skills` | `skills/productivity/writing-great-skills` | 修改 Bundle Skill 时引用 |
| `prototype` | 一次性原型 | `~/.agents/skills/frontend/prototype` | `skills/engineering/prototype` | 可选 |
| `research` | 后台一手来源调研 | `~/.agents/skills/research-ref/research` | `skills/engineering/research` | 路径不同，内容看起来是 Matt 的“background agent + primary sources” |

### 2.3 名称相似但内容不同的地方

这是 Bundle 最需要避免踩的坑：

1. **`handoff`**
   - 本机启用路径：`~/.agents/skills/software-engineering/handoff/SKILL.md`，描述是“把当前对话压缩成交接文档，保存到系统临时目录”。这是“压缩上下文”的 handoff。
   - Lock / 治理 README 的 canonical 路径：`mattpocock/skills -> skills/productivity/handoff/`，实际文件在 `~/.agents/skills/productivity/handoff/SKILL.md`，描述是“恢复当前目录最近的 agent 会话”。这是“resume”的 handoff。
   - 两者都叫 `handoff`，行为不同。Bundle 的工程交付 / 并行实现如果要在会话之间传递上下文，必须明确写“使用本地压缩版 `software-engineering/handoff`”，如果要用 Matt 的恢复语义，则必须写 `productivity/handoff` 的路径，不能只写 `/handoff`。
2. **`research`**
   - 启用路径是 `~/.agents/skills/research-ref/research`，Lock 路径是 `skills/engineering/research`。内容符合 Matt 的“后台 agent 查一手来源”模式，但路径不是 Lock 记录的原路径。
   - 另有 `~/.agents/skills/research` 空目录和 `~/.agents/skills/research-ref/deep-research` 结构化调研工作流，三者不是同一个东西。
3. **`code-review`**
   - 本地副本在 `software-engineering/code-review`，除了 Matt 的双轴流程，还带“领域清单：探测 / 采集脚本（必查）”等本地内容。Bundle 可以委托它的双轴方法，但不能把本地领域清单当成通用规则复制进 Bundle。
4. **`tdd` / `to-tickets` / `to-spec`**
   - 启用路径的分类目录与 Lock 的 `skills/engineering/...` 不完全一致，且本地 description 有中文改写。名称可用，内容以本地 `SKILL.md` 为准，不按 Lock 路径重新下载覆盖。
5. **`review-agent` / `subagent-driven-development` / `writing-plans`**
   - 治理主线清单里的 3 个 OPTIONAL Skill，在本机有文件但**没有启用**：
     - `~/.agents/skills/software-engineering/review-agent`（软链到 `~/.hermes/skills/.system/review-agent`，未进入 `~/.omo/agent/skills`）
     - `~/.agents/skills/ai-agents/subagent-driven-development`
     - `~/.agents/skills/productivity/writing-plans`
   - Bundle 不能假设它们存在。需要时只能作为“可选参考”，或由 Bundle 自己提供最小替代。

### 2.4 六个 Bundle Skill 的委托关系

| Bundle Skill | 可委托的现有能力 | Bundle 自己只写什么 | 明确不要复制 |
| --- | --- | --- | --- |
| `engineering-delivery` | `grill-with-docs` 或 `grill-me`、`to-spec`、`to-tickets`、`implement`、`tdd`、`code-review`、`setup-matt-pocock-skills`、`wayfinder`；复杂任务用 `ulw-plan` / `ulw-execute` | LIGHT/STANDARD/COMPLEX 判定、证据门、停止条件、交付物路径 | 访谈技巧、SPEC 模板、切片算法、TDD 循环、双轴审查细节 |
| `parallel-implementation` | `to-tickets` 的阻塞边、原生 `mass-ulw` / `ulw-execute` / `ulw-plan`、`eng-templates` 的 worktree 命令、`cross-branch-merge-rehearsal`、`git-master` | Wave 选择、共享缓存隔离、证据账本、集成分支规则 | 自建 DAG 引擎、任务数据库、第二套 worktree 管理 |
| `review-repair-acceptance` | `code-review`、`review-work`、`exact-sha-review-merge`、`test-and-ci-gate-integrity`、`diagnosing-bugs`、`tdd`、`security-finding-triage`、`verified-evidence-archive` | 业务过滤、FAIL LOOP、冻结验收、双平台等价、何时不得宣称通过 | 独立审查定义、同 SHA 规则、测试有牙的检查方法 |
| `native-platform-validation` | `browser` / `ultimate-browsing`、`visual-qa`、`eval-integrity`、`github-workflows`、`github-actions-ci-gate-triage`、`real-platform-soak-trial-observation`、`huashu-mac-use` | Fixture / 真实环境 / 生产证据分类、设备矩阵、Owner 现场验收 | CI 操作手册、浏览器自动化、 soak 记录格式 |
| `release-and-recovery` | `git-master`、`git-workspace-hygiene-cleanup`、`git-repo-consolidation-cleanup`、`verified-evidence-archive`、`github-workflows`、`exact-sha-review-merge`、`eng-templates` | 可移植发布清单、ZIP/SHA256、Bundle 回滚、保护标签策略 | Git 历史手术、分支清理脚本、证据归档实现 |
| `engineering-retrospective` | `coding-agent-sessions` 读会话、原生 `/reflect` `/dream` `/remember` `/memory` `/agreements`、`memory-discipline`、`handoff`、`writing-great-skills` | 证据提取、冲突裁决、规则/Skill 更新提案、Owner 审批点 | 第二套反思模型、第二套记忆存储、自动改规则 |

降级原则：

- 如果 Matt 主流程 Skill 缺失，Bundle 写“`SKILL_UNAVAILABLE`，按最小手工流程执行”，不要复制全文。
- 如果原生 `ulw-*` 或 `mass-ulw` 缺失，退回串行执行和 `eng-templates` 的 worktree 命令，不要自建编排器。
- 如果 `review-work` / `exact-sha-review-merge` 缺失，至少保留 `code-review` 双轴和 Git 的 exact SHA 核对。
- 如果记忆类 Skill 缺失，退回 `MEMORY_PROTOCOL.md` 的最小记录格式，不新建记忆系统。

## 3. 现有 OmO Skills

### 3.1 随附的 27 个 Skill（桌面 5.1.84 插件，当前运行面）

路径根：`/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/`

| # | Skill | 直接复用？ | Bundle 中的用途 |
| ---: | --- | --- | --- |
| 1 | `ast-grep` | reuse | 结构搜索/改写，补 CodeGraph 的文本盲区 |
| 2 | `browser` | reuse | 真实浏览器、登录态、表单、截图、Web QA |
| 3 | `coding-agent-sessions` | reuse | 读取历史 Session / 子 Agent 记录，供复盘 |
| 4 | `data-scientist` | reference only | 数据分析，不是 Bundle 主流程 |
| 5 | `debugging` | reuse | 假设驱动的运行时调试，补 `diagnosing-bugs` |
| 6 | `eval-integrity` | reuse | 评估/指标/证据独立性检查 |
| 7 | `frontend` | reference only | UI 实现，不是 Bundle 核心 |
| 8 | `git-master` | reuse | Git 操作、历史搜索、提交整理 |
| 9 | `give-me-tips` | reference only | OmO 使用提示，不是工程流程 |
| 10 | `hyperplan` | reference only | 对抗式规划，可按需用于设计审查 |
| 11 | `init-deep` | reference only | 初始化 AGENTS 知识库，和 Bundle 的短 AGENTS 有重叠 |
| 12 | `lsp-setup` | reuse | 语言服务器配置/诊断 |
| 13 | `mass-ulw` | reuse | 依赖有序的子任务图，并行实现的首选 |
| 14 | `omo-relay` | reference only | 跨设备执行，不是本机 Wave 编排 |
| 15 | `onboarding` | reference only | 新用户上手，不是工程 Skill |
| 16 | `programming` | reuse | 语言实践、测试可失败性、四问测试门 |
| 17 | `refactor` | reuse | 重构/清理的分解 |
| 18 | `remove-ai-slops` | reuse | 清理 AI 生成代码味和垃圾测试 |
| 19 | `review-work` | reuse | 实现后门禁审查，手动 QA + 单一 gate reviewer |
| 20 | `ultimate-browsing` | reuse | 被 WAF/登录挡住的页面取证 |
| 21 | `ultrawork` | reference only | 原生模式指令，Bundle 不复制 |
| 22 | `ulw-execute` | reuse | 执行 `.omo/plans` 计划、Boulder、证据账本、worktree |
| 23 | `ulw-loop` | reference only | 目标循环，和 Bundle 的规模选择重叠但不直接调用 |
| 24 | `ulw-plan` | reuse | 决策完整的计划，COMPLEX 任务前置 |
| 25 | `ulw-research` | reference only | 大 saturation 调研，按需使用 |
| 26 | `visual-qa` | reuse | 视觉/终端/分页面的 QA 和截图证据 |
| 27 | `visualize` | reference only | 内联 HTML 报告，不是工程门禁 |

**版本差异（重要）**：

- 当前桌面 5.1.84 的插件（`/Applications/.../plugin/skills`）是 27 个，包含 `eval-integrity`、`omo-relay`。
- 独立 CLI 5.1.58 的 `~/.omo/binary-runtime/5.1.58/plugin/skills` 是 26 个，多一个 `dag-library`，少 `eval-integrity` 和 `omo-relay`；它不是当前运行面。
- 共同 25 个。Bundle Skill 不能假设“27 个永远都在”，应按名称探测，缺失时走 fallback。
- `dag-library` 只存在 CLI 侧，用途是保存并按名称重跑 DAG；桌面侧对应能力在 `mass-ulw` 里。

### 3.2 用户级 Skill

事实：

- `~/.agents/skills/` 是完整技能库，共 254 个 `SKILL.md`（排除 `node_modules`），分布在 13 个含 `SKILL.md` 的顶层分类里。
- `~/.omo/agent/settings.json` 用 negated glob 关掉了 `~/.agents/skills/**` 的自动发现，实际加载的是 `~/.omo/agent/skills/` 下的逐个软链。
- `~/.omo/agent/skills/` 有 60 个软链：55 个指向 `~/.agents/skills`，3 个指向 `~/.workbuddy/skills`，2 个指向 `~/.codex/skills`。
- 其中 `session-handoff` 被 `settings.json` 单独排除，实际可用 59 个；当前可用 Skill 列表里没有 `session-handoff`。
- `~/.agents` 是本地 Git 仓库，没有 remote；工作树当前有多个未提交修改。Inventory 反映的是工作树，不是 HEAD。

与本任务相关的用户级 Skill（按用途标注）：

| Skill | 路径 | 用途 / 在 Bundle 中的位置 |
| --- | --- | --- |
| `eng-templates` | `~/.agents/skills/software-engineering/eng-templates` | 任务卡、交接包、审查报告、提交信息、worktree 命令模板 |
| `exact-sha-review-merge` | `~/.agents/skills/software-engineering/exact-sha-review-merge` | 同 SHA 独立复审 + ff-only 合并 |
| `test-and-ci-gate-integrity` | `~/.workbuddy/skills/test-and-ci-gate-integrity` | 测试是否真的执行、是否有牙、篡改测试是否会被拒绝 |
| `verified-evidence-archive` | `~/.workbuddy/skills/verified-evidence-archive` | 把易失证据归档并做 SHA-256 校验 |
| `git-workspace-hygiene-cleanup` | `~/.workbuddy/skills/git-workspace-hygiene-cleanup` | 非破坏性工作区清理、删除门禁 |
| `github-workflows` | `~/.agents/skills/devops/github-workflows` | GitHub 认证、PR、issue、Actions 排障 |
| `huashu-mac-use` | `~/.agents/skills/huashu-mac-use` | macOS 原生 app 的取证式操作 |
| `ego-browser` | `~/.agents/skills/productivity/ego-browser` | 默认浏览器操作 |
| `codegraph-integration` | `~/.agents/skills/software-engineering/codegraph-integration` | CodeGraph 接入说明，仅参考，不重装 |
| `typescript-pitfalls` | `~/.agents/skills/software-engineering/typescript-pitfalls` | Bundle 的安装/smoke 脚本若用 TS/JS，引用这些坑 |
| `spike` | `~/.agents/skills/software-engineering/spike` | 一次性实验，可选 |
| `simplify-code` | `~/.agents/skills/software-engineering/simplify-code` | 绿后清理，可选 |
| `deep-research` | `~/.agents/skills/research-ref/deep-research` | 结构化调研，可选 |
| `qa` | `~/.agents/skills/testing/qa` | 口语报 bug 转 issue，项目用 GitHub 时可参考 |
| `to-issues` / `to-prd` | `~/.agents/skills/software-engineering/to-issues`、`.../to-prd` | GitHub 工单/PRD，可选 |
| `ospec` / `ospec-goal` | `~/.codex/skills/ospec`、`~/.codex/skills/ospec-goal` | 另一套文档驱动工作流，reference only |
| `plan` | `~/.agents/skills/productivity/plan` | 写 `.hermes/plans/` 的计划模式，和 Bundle 的 ulw 计划不是同一路径 |
| `session-handoff` | `~/.agents/skills/productivity/session-handoff` | 被 settings 禁用，不要依赖 |
| `ask-omo` | `~/.agents/skills/productivity/ask-omo` | 子代理路由，reference only |

不进入 Bundle 主链的 Skill（避免体积和重复）：

- 前端/设计类：`design-an-interface`、`nextjs-react-patterns`、`api-design-zod`、`database-migrations`、`setup-pre-commit`、`setup-ts-deep-modules`、`migrate-to-shoehorn`。
- 平台/工具类：`mcp-builder`、`opencode-plugin-development`、`ai-coding-cli-delegation`、`ci-cd-and-automation`、`script-execution-workflow`。
- 其他：`personal-kb`、`teach`、`improve-codebase-architecture` 等按需参考。

### 3.3 记忆仓库内的 9 个 Skill

路径根：`~/.omo/memory/agents/livescreen-v3-1117cfae/repo/skills/`

| Skill | 用途 | Bundle 关系 |
| --- | --- | --- |
| `memory-discipline` | 判断一条知识该进 memory、skill 还是 people record | reuse，复盘/Seed 的作用域规则 |
| `cross-branch-merge-rehearsal` | 多分支合并前的冲突演练 | reuse，并行实现的合并预演 |
| `git-repo-consolidation-cleanup` | 交付收尾的分支/worktree 归并和清理 | reuse，发布与恢复 |
| `github-actions-ci-gate-triage` | CI 红/取消/不明的真实 job/step 结论 | reuse，平台验证/审查 |
| `multi-round-spec-revision` | 长 SPEC 多轮修订 | reuse，工程交付 |
| `operator-runbook-verification` | 运维手册逐条对出货二进制验证 | reuse，发布/现场验收 |
| `real-platform-soak-trial-observation` | 多小时/多天真实平台 soak 观测 | reuse，平台验证 |
| `security-finding-triage` | 已合入代码的安全缺陷定性 | reuse，审查修复 |
| `omo-capability-audit` | 本机 OmO 能力的实测盘点 | reference only，调研方法 |

注意：

- 这些是**当前 Memory Identity 内的 Skill**，不是 `~/.agents` 的全局 Skill。换机器或换 Identity 后不一定存在。
- Bundle 只能在“当前 Identity 有该 Skill”时引用；不能把它们当成安装包的一部分复制。若 Bundle 需要通用能力，应在六 Skill 内写最小 fallback，或明确标 `SKILL_UNAVAILABLE`。
- `runtime/memory-usage.json` 和 `runtime/skills-usage.json` 记录过 `verified-evidence-archive` 等路径，但当前 `repo/skills/` 只有上述 9 个，说明使用记录可能指向已移动/已删除的条目。不要把 usage 文件当成当前文件清单。

## 4. Hooks、Extensions 与 Agent/Category 配置

### 4.1 插件扩展

- 入口：`/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/package.json`，`pi.system.extensions` 指向 `./extensions/omo.js`。
- 插件版本：5.1.84；随附 27 个 Skill；扩展目录有 27 个 `.js` / `.mjs` 模块。
- 桌面 5.1.84 的进程参数实际加载了 app plugin 目录和 `omo-member.js`；`session.log` 的 `source=extension` 记录里 `actor` 指向 `/Applications/.../plugin/extensions/omo.js`。
- 关键模块：
  - 记忆：`omo-memory-commands.js`、`omo-memory-sync.js`、`omo-memory-palace.js`、`omo-memory-memfs.js`、`omo-memory-doctor.js`、`omo-recall-store.js`
  - 会话：`omo-session-history.js`
  - 任务/唤醒：`omo-task.js`、`omo-wake.js`
  - 线程/设备：`omo-thread-client.js`、`omo-device-account.js`、`omo-device-service.js`
  - 其他：`omo-computer-use.js`、`omo-feedback.js`、`omo-claim-receipt.js`、`omo-onboarding-scan.js`、`omo-init-deep-advisor.js`、`omo-side-panel.js`、`omo-member.js`、telemetry 系列。
- 源码里能数到 37 个 `.on("<event>")` 事件名。常用或与 Bundle 相关的包括：`session_start`、`session_shutdown`、`session_compact`、`before_agent_start`、`agent_start`、`agent_end`、`agent_settled`、`tool_call`、`tool_result`、`tool_execution_start`、`tool_execution_end`、`turn_start`、`turn_end`、`message_start`、`message_end`、`model_select`、`resources_discover`。
- 这些是插件内部使用的观测事件，不等于“用户可安全依赖的公开 Hook API”。Bundle 若要写 Hook，必须以 Research C 的真实支持结论为准，不能从这张表直接推断。

### 4.2 用户级扩展（`~/.omo/agent/extensions/`）

| 文件 | 注册内容 | 与 Bundle 的关系 | 安全性 |
| --- | --- | --- | --- |
| `agentmemory.ts` | `before_agent_start` 召回；`agent_settled` / `session_shutdown` 后台蒸馏；调用 `~/.agents/scripts/memory_harvest.py` | reference only。说明公共 agentmemory 与原生记忆是两层 | 不要把它的阈值、路径、实现复制进 Bundle |
| `opencode-go.ts` | `registerProvider("opencode-go")`；`before_provider_headers` 写 `x-opencode-session` | reference only。说明模型 provider 可以这样适配 | 不含明文 key；但 `registerProvider` 的细节是机器特定 |
| `antigravity.ts` | `registerProvider("antigravity")`，本地 `http://127.0.0.1:8045/v1`，Claude/Gemini 模型表 | reference only | **文件内含硬编码本地 API key，本文不复述；Bundle 绝不能复制该文件** |
| `zz-payload-capture.ts` | `before_provider_request`，仅在 `OMO_CAPTURE_PAYLOAD=1` 时写 `/tmp/omo-payload-log.jsonl` | reference only，调试用 | 默认 inert；不要打包 |

启用证据：

- 独立 CLI 5.1.58 时期的 `~/.omo/agent/logs/config-reload.log` 有对 `opencode-go.ts` 的 `change_detected` 和 `reload_requested`，证明 `~/.omo/agent/extensions/` 是扩展目录；这不是桌面 5.1.84 的加载证据。
- 桌面 5.1.84 的进程参数只显示 app plugin 和 `omo-member.js`，没有显示这些 `.ts` 文件；`agentmemory.ts` / `antigravity.ts` / `zz-payload-capture.ts` 的桌面运行时加载属于 `UNVERIFIED`。只能确认文件存在，且目录位于 `OMO_CODING_AGENT_DIR=~/.omo/agent` 下。
- 没有 `~/.omo/agent/hooks/` 目录；没有 Claude Code `hooks` 配置（`~/.claude/settings.json` 的 `hooks` 为空）。`git-guardrails-claude-code` 只是一个“如何装”的 Skill，并未在本机 Claude Code 里生效。

### 4.3 MCP 服务

`~/.omo/agent/mcp.json` 当前配置：

| 名称 | 类型 | 用途 | 状态 |
| --- | --- | --- | --- |
| `codegraph` | stdio | 代码图查询 | 已配置；未索引仓库里 inactive |
| `agentmemory` | stdio | 公共记忆 HTTP 服务的 MCP 包装 | 已配置；env 已脱敏 |
| `headroom` | stdio | 上下文压缩/统计 | 已配置 |
| `chrome-devtools` | stdio（npx） | 浏览器 DevTools | 已配置 |
| `lsp` | stdio | 语言服务器 | 已配置；env 已脱敏 |

这些服务在桌面运行时的 `~/.omo/agent/logs/mcp/` 下有对应日志（`codegraph.log`、`agentmemory.log`、`context7.log`、`grep_app.log`、`headroom.log`、`chrome-devtools.log`、`lsp.log`），说明桌面会启动它们；当前会话可直接调用 `agentmemory`、`headroom` 的 MCP 工具，并注入了 `codegraph`、`context7`、`lsp` 的 MCP 说明。`codegraph` 是否对当前工作树可用仍取决于 `.codegraph/`。

插件还自带两个懒加载远程 MCP：

- `context7`：`https://mcp.context7.com/mcp`，库/框架文档。匿名可用，`CONTEXT7_API_KEY` 可选。
- `grep_app`：`https://mcp.grep.app`，GitHub 代码搜索。

Bundle 不应重复声明同名 MCP。用户或项目 `mcp.json` 里的同名条目优先；Bundle 的配置片段只能作为“缺失时补充”的模板，不能覆盖用户已有配置。

### 4.4 Agent 与 Category 配置

`~/.omo/omo.jsonc` 当前内容：

- `model_profiles`：
  - `daily-normal`：`opencode-go/deepseek-v4.1-flash`（max）→ `commandcode/deepseek/deepseek-v4.1-flash`（max）→ `antigravity/claude-sonnet-4-6`（high）
  - `daily-heavy`：`chatgpt-subscription/gpt-6.2-sol`
- `model_profile`：`daily-normal`
- `agents`（7 个）：
  - `plan-consultant`
  - `plan-reviewer`
  - `omo-native-code-reviewer`
  - `omo-native-gate-reviewer`
  - `omo-native-qa-executor`
  - `explore`
  - `librarian`
- `categories`（10 个）：
  - `deep-low`、`deep-high`、`ultrabrain`、`architect`、`unspecified-high`、`unspecified-low`、`quick`、`writing`、`artistry`、`visual-engineering`
- `exclude_models`：排除 9 个指定型号（GPT / Claude / GLM / Kimi 都有），避免内置 fallback 落到这些型号。
- `settings.json`：`defaultProvider=opencode-go`、`defaultModel=deepseek-v4.1-flash`；skills 只启用 `~/.omo/agent/skills` 下的软链（外加排除 `session-handoff`）。本次 `OMO_PROFILE=omo-desktop` 与 `omo.jsonc` 的 `profiles.omo-desktop` 对应，会话模型也与 `settings.json` 的默认值一致。

Bundle 的处理：

- 这些模型链是**本机当前可用性**，不是永久规则。Bundle 的 `preferences/model-routing.md` 应写“按风险选档位 / profile”，具体型号留给目标机器的 `omo.jsonc`。
- 治理仓已经有正确的抽象：`~/Desktop/Projects/agent-engineering-governance/references/skills-and-model-routing.md` 要求 `RISK` 先于 `MODEL_OR_TIER`，`MODEL_OR_TIER` 记录档位/profile，不写死具体型号。Bundle 应引用它，不要复制一份新的模型表。
- `agents` 里的 reviewer / QA executor 是原生独立审查的落点；Bundle 的 `review-repair-acceptance` 可以引用这些 agent 名称，但不要假定每个目标机器都配置了同样的链。

## 5. 现有 Memory Repository

### 5.1 Identity

- 当前 Identity：`livescreen-v3-1117cfae`
- 路径：`~/.omo/memory/agents/livescreen-v3-1117cfae/repo`
- Git 配置：`omo.agentid=livescreen-v3-1117cfae`，`user.name=OmO Agent`，`user.email=livescreen-v3-1117cfae@omo.local`
- 同级目录有 163 个 Identity，命名覆盖 `livescreen-v3`、各 worktree、`fv2-*`、`v31-*` 等。说明 Identity 是**按项目/worktree/任务**生成的，不是全机共享的一个全局仓库。
- `system/identity.md` 不存在；`system/persona.md` 存在并会被投影。Identity 不等于“人格文件”，不要把两者混为一谈。

### 5.2 布局

| 目录 | 内容 | 是否入库 |
| --- | --- | --- |
| `system/` | `persona.md`、`human.md`、`boundaries.md`、`self-aware.md`、`project.md`、`agreements.md` | 是 |
| `people/human/` | `observations.md` | 是 |
| `notes/facts/` | 按月份/主题的事实笔记 | 是 |
| `reference/projects/` | 项目专项参考（LiveScreen 各轮、试验、设计） | 是 |
| `reference/tooling/` | 工具与环境参考（Windows 远程、Codex CLI 等） | 是 |
| `reference/self/` | 自我观察与归档 | 是 |
| `skills/` | 9 个 Memory Skill | 是 |
| `runtime/` | transcripts、facts-queue、reflection、dream、locks、receipts、usage | 否 |

当前规模：`system/` 6 个文件，`people/` 1 个，`notes/` 2 个，`reference/` 24 个，`skills/` 9 个。`system/agreements.md` 有 38 条 active 记录，其中 2 条 `status: needs-human`。

### 5.3 Git 状态

- 有本地 Git 仓库，分支 `main`，工作树干净。
- **没有 remote**：`git remote -v` 为空。不要假设有远端备份或可以 push/pull 同步。
- 记忆变更以本地 commit 形式保存；文件只有在 commit 后才进入下一次投影。

### 5.4 Bundle Seed 如何共存

建议的硬规则：

1. Bundle 不直接写 `~/.omo/memory/agents/<identity>/repo/system/`、`people/`、`skills/` 或 `notes/`。Seed 先放在 Bundle 自己的 `memory/memory-seed/`，由安装步骤或 Owner 审批后导入。
2. 导入目标是**当前 Identity**，不是硬编码的 `livescreen-v3-1117cfae`。安装脚本应先读当前工作目录对应的 Identity，或让用户显式指定。
3. 不覆盖已有文件。遇到 `system/persona.md`、`system/human.md`、`system/project.md`、`system/agreements.md`、`skills/<name>` 已存在时，默认停止并给 diff，不做自动合并。
4. LiveScreen 专属事实（`system/project.md`、`reference/projects/livescreen-*`）不进入 Bundle 的通用 Seed。Bundle 只带走通用工程经验、Owner 偏好和工作流教训。
5. Agreements 只能走提案：`memory/agreements-proposal.md` 列出拟加入条目、作用域、证据 Lesson ID、审批人。现有 38 条与 2 条 `needs-human` 保持不动。
6. 记 Seed 的作用域：Owner 长期偏好、工程经验、项目特殊事实、工作流、失败案例、短期模型可用性分开。短期模型可用性不进永久 Seed。
7. 不把 secrets、Cookie、Token、真实姓名、本机绝对路径、LiveScreen 业务数据写进 Seed。

### 5.5 两套记忆系统要分开

| 系统 | 位置 | 机制 | Bundle 关系 |
| --- | --- | --- | --- |
| 原生 Memory Repository | `~/.omo/memory/agents/<identity>/repo` | git 文件 + 投影 + reflection/dream | 主要复用对象；Seed 的目标 |
| 公共 agentmemory | `http://127.0.0.1:3111`，MCP `agentmemory` + `~/.agents/scripts/memory_harvest.py` | `memory_save` / `memory_recall` / `memory_lesson_save` | 团队共享记忆；reference only，不复制 |
| 插件 memory 子系统 | `omo-memory-*.js` | 命令、sync、palace、memfs、doctor | 原生实现；不重写 |
| 记忆 Skill | `repo/skills/` | Memory Skill | 当前 Identity 可选复用 |

`~/.agents/MEMORY_PROTOCOL.md` 是公共 agentmemory 的协议，不是原生 Memory Repository 的协议。Bundle 的文档必须写清“哪条经验进哪一层”，否则会重复或互相污染。

## 6. 现有工程规则与工作流

### 6.1 文件清单

| 文件 | 大小 / 行数 | 作用 | Bundle 关系 |
| --- | --- | --- | --- |
| `~/.agents/AGENTS.md` | 23,435 B / 169 行 | 团队共同底线：硬底线、Karpathy 四条、记忆、协作、审查、汇报、角色合同 | reference only，权威真源 |
| `~/.omo/agent/AGENTS.md` | 31,985 B / 230 行 | 生成物：OmO 岗位合同 + 开发流程 + 只读审查 + 工程规则 + 团队底线 | reference only，勿手改 |
| `~/.claude/CLAUDE.md` | 780 B / 16 行 | Claude Code 的 CodeGraph 规则 + 导入 `~/.agents/AGENTS.md` | reference only，不是 OmO 加载路径 |
| `~/projects/livescreen-v3/AGENTS.md` | 2,274 B / 21 行 | LiveScreen 项目专属：入口文档、GitHub Issues、独立 worktree、R1-R5、真实证据 | reference only，项目事实不全局化 |
| `~/.agents/engineering/CONTRACT.md` | 9,107 B / 71 行 | Code/Codex/omo 工程契约：角色、worktree、任务卡、并行规模、五步排错、交接包、对抗审查、轮次、合并 | reference only；Bundle 的交付/审查/并行规则应引用它 |
| `~/Desktop/Projects/agent-engineering-governance/RULES.md` | 12,753 B / 75 行 | B 层普适硬不变量 R1-R8：权威、凭据、证据、独立评审、历史、scope、平台注入、最小复杂性 | reference only，不改 |
| `~/Desktop/Projects/agent-engineering-governance/AGENTS.md` | 15,426 B / 140 行 | D 层执行架构：角色、Stage、Ticket Lane、Seam-first、CodeGraph、Review/Repair、STOP、状态持久化 | reference only，不改 |
| `~/Desktop/Projects/agent-engineering-governance/skills/README.md` | 6,372 B | 13 个主线 Skill 的 canonical source / REQUIRED / fallback | reference only，来源表 |
| `~/Desktop/Projects/agent-engineering-governance/references/skills-and-model-routing.md` | 6,125 B | Skill 路由 + 风险优先模型路由 + 派发元数据 | reference only，策略来源 |
| `~/.agents/MEMORY_PROTOCOL.md` | 3,095 B / 65 行 | 公共 agentmemory 的沉淀格式、去重、触发 | reference only，和原生记忆分开 |
| `~/.agents/CONTEXT-SHARING.md` | 20,182 B / 133 行 | 跨 Codex/Claude/omo/Hermes 的上下文共享、acpx、hcom、worktree | reference only，交接时用 |
| `~/.agents/role-skills/code/independent-review-dispatch/SKILL.md` | 43,382 B | Code 角色的独立审查派发流程 | reference only，未在 OmO 启用 |
| `~/projects/livescreen-v3/docs/agents/issue-tracker.md` | 项目文件 | GitHub Issues/PRs 跟踪规则 | project-specific，reference only |
| `~/projects/livescreen-v3/docs/agents/triage-labels.md` | 项目文件 | Matt 五个 triage 标签 | project-specific，reference only |
| `~/projects/livescreen-v3/docs/agents/domain.md` | 项目文件 | 单上下文 `CONTEXT.md` + `docs/adr/` | project-specific，reference only |

### 6.2 目标行为已经有的规则

| Bundle 想保证的行为 | 已有规则 | 结论 |
| --- | --- | --- |
| 小改动不触发重型流程 | 治理 `AGENTS.md` §3 的 LOW/MEDIUM/HIGH；`CONTRACT.md` §4 的小任务定义；`~/.omo/agent/AGENTS.md` 的开发流程 | 规则已有，Bundle 只需做 LIGHT/STANDARD/COMPLEX 的映射 |
| 证据真实，未验证不写通过 | `RULES.md` R3；`~/.agents/AGENTS.md` 硬底线第 3 条；项目 AGENTS.md | 直接引用，不复制 |
| 实现者不等于审查者 | `RULES.md` R4；`~/.agents/AGENTS.md` 硬底线第 5 条；`CONTRACT.md` §1/§7 | 直接引用 |
| 独立审查要 fresh context / exact SHA | `RULES.md` R4；`CONTRACT.md` §1/§7；`exact-sha-review-merge` | 直接引用 |
| 每票独立 worktree、不碰集成分支 | `CONTRACT.md` §2；项目 AGENTS.md；`~/.omo/agent/AGENTS.md` 工程规则 | 直接引用 |
| 危险 Git 操作先授权 | `RULES.md` R5；`CONTRACT.md` §2；`~/.omo/agent/AGENTS.md` 红线 | 直接引用 |
| 不扩 scope、缺合同就停 | `RULES.md` R6；治理 `AGENTS.md` §7 STOP | 直接引用 |
| 长任务状态要持久化 | 治理 `AGENTS.md` §7.1；ULW 的 `boulder.json` / ledger | 直接引用原生 |
| 汇报要结论 + 凭据 | `~/.agents/AGENTS.md` §6；`CONTRACT.md` §10 | 直接引用 |
| 模型按风险选档 | 治理 `references/skills-and-model-routing.md` §2/§4 | 直接引用，不写死型号 |
| CodeGraph 只在需要时用 | 治理 `AGENTS.md` §5；`codegraph-integration` | 直接引用 |
| Fixture ≠ 真实证据 | 项目 AGENTS.md；`review-work` / `real-platform-soak-trial-observation` | 已有原则，Bundle 可做统一检查表 |
| Hooks 只做确定性、低开销约束 | 治理 `AGENTS.md` 与计划 §9；当前只有原生事件和用户扩展 | 先复用原生，不新写 Hook |

### 6.3 规则层的缺口

- 现有规则分散在 `~/.agents`、`~/.omo/agent`、治理仓、项目 AGENTS、`CONTRACT.md` 五处；没有一个“目标机器上最小可用”的索引。Bundle 的 Rules 应做去重索引和优先级说明。
- 现有风险分级是 LOW/MEDIUM/HIGH，Bundle 的目标是 LIGHT/STANDARD/COMPLEX；两者需要一张映射表，而不是第三套等级。
- 现有 `~/.omo/agent/AGENTS.md` 是 31,985 B，超过 Bundle 目标 1,000-2,000 Tokens 的上下文预算；Bundle 需要短 AGENTS 覆盖层，不能把整份复制。
- 现有审查规则强，但“什么时候可以宣布完成”“什么只能标 UNVERIFIED”“业务过滤后哪些 P2/P3 不进本轮”仍散落在多个文件；Bundle 的 `review-repair-acceptance` 需要收束这些判断。
- 现有模型路由有治理抽象，但本机 `omo.jsonc` 是具体型号；Bundle 的 `preferences/model-routing.md` 必须用“档位/profile”语言，避免把一次可用性写成永久规则。

## 7. Reuse / Gap 表

### 7.1 `reuse`：直接调用或直接依赖，不重写

| 项 | 证据 / 路径 | 一句话理由 |
| --- | --- | --- |
| CodeGraph CLI + MCP | `~/.local/bin/codegraph`、`~/.omo/agent/mcp.json` | 已安装、已接线、有多仓索引，Bundle 只需教何时查 |
| Matt `grill-with-docs` / `grill-me` | `~/.agents/skills/productivity/grill-with-docs`、`.../grill-me` | 需求访谈已有成熟流程 |
| Matt `to-spec` / `to-tickets` | `~/.agents/skills/software-engineering/to-spec`、`.../to-tickets` | SPEC 合成和垂直切片已有 |
| Matt `implement` / `tdd` | `~/.agents/skills/software-engineering/implement`、`~/.agents/skills/testing/tdd` | 实现和红绿循环已有 |
| Matt `code-review` | `~/.agents/skills/software-engineering/code-review` | 双轴审查已有，含本地领域清单 |
| Matt `diagnosing-bugs` | `~/.agents/skills/software-engineering/diagnosing-bugs` | 先建会红反馈回路的诊断法 |
| Matt `resolving-merge-conflicts` | `~/.agents/skills/software-engineering/resolving-merge-conflicts` | 真实冲突处置已有 |
| 原生 `ulw-plan` | `plugin/skills/ulw-plan/SKILL.md` | 决策完整计划，COMPLEX 前置 |
| 原生 `ulw-execute` | `plugin/skills/ulw-execute/SKILL.md` | Boulder、ledger、worktree、并行子代理已有 |
| 原生 `mass-ulw` | `plugin/skills/mass-ulw/SKILL.md` | 依赖有序 DAG 执行已有 |
| `eng-templates` | `~/.agents/skills/software-engineering/eng-templates` | 任务卡/交接/审查/提交模板已有 |
| `exact-sha-review-merge` | `~/.agents/skills/software-engineering/exact-sha-review-merge` | 同 SHA 复审 + ff-only 合并已有 |
| `test-and-ci-gate-integrity` | `~/.workbuddy/skills/test-and-ci-gate-integrity` | 测试是否执行、是否有牙已有检查法 |
| `verified-evidence-archive` | `~/.workbuddy/skills/verified-evidence-archive` | 易失证据归档 + SHA 校验已有 |
| `github-workflows` | `~/.agents/skills/devops/github-workflows` | GitHub 认证、PR、issue、Actions 已有 |
| `git-workspace-hygiene-cleanup` | `~/.workbuddy/skills/git-workspace-hygiene-cleanup` | 非破坏清理和删除门禁已有 |
| `git-master` | `plugin/skills/git-master/SKILL.md` | Git 操作和历史搜索已有 |
| `review-work` | `plugin/skills/review-work/SKILL.md` | 实现后 gate review 已有 |
| `coding-agent-sessions` | `plugin/skills/coding-agent-sessions/SKILL.md` | 历史 Session / 子 Agent 读取已有 |
| `memory-discipline` | `repo/skills/memory-discipline/SKILL.md` | 记忆分层和作用域规则已有 |
| `visual-qa` / `browser` / `ultimate-browsing` | `plugin/skills/visual-qa`、`.../browser`、`.../ultimate-browsing` | 真实界面与受限页面取证已有 |
| `huashu-mac-use` | `~/.agents/skills/huashu-mac-use` | macOS 原生 app 取证式操作已有 |
| `eval-integrity` | `plugin/skills/eval-integrity/SKILL.md`（桌面侧） | 评估/指标独立性已有 |
| 原生 Memory Repository | `~/.omo/memory/agents/livescreen-v3-1117cfae/repo` | 文件化、可投影、可 git 化，已是目标记忆底座 |

### 7.2 `reference only`：读它、引用它，但不把它当运行依赖

| 项 | 证据 / 路径 | 一句话理由 |
| --- | --- | --- |
| `agent-engineering-governance` RULES / AGENTS | `~/Desktop/Projects/agent-engineering-governance/RULES.md`、`AGENTS.md` | 跨仓 canonical 治理，Bundle 不改也不复制 |
| 治理 skills 主线表 | `~/Desktop/Projects/agent-engineering-governance/skills/README.md` | canonical source / fallback 的来源表 |
| 治理模型路由 | `.../references/skills-and-model-routing.md` | 风险优先、profile 而非型号的权威说明 |
| `~/.agents/AGENTS.md` | `~/.agents/AGENTS.md` | 团队共同底线真源，Bundle 只引用 |
| `~/.omo/agent/AGENTS.md` | `~/.omo/agent/AGENTS.md` | 生成物，勿手改；Bundle 不覆盖 |
| `~/.claude/CLAUDE.md` | `~/.claude/CLAUDE.md` | Claude Code 的 CodeGraph 规则，不是 OmO 加载路径 |
| `~/projects/livescreen-v3/AGENTS.md` | 项目根 | 项目事实和 R1-R5，不能全局化 |
| `~/.agents/engineering/CONTRACT.md` | `~/.agents/engineering/CONTRACT.md` | 团队工程契约，Bundle 引用其角色/审查/合并规则 |
| `~/.agents/MEMORY_PROTOCOL.md` | `~/.agents/MEMORY_PROTOCOL.md` | 公共 agentmemory 协议，不是原生记忆协议 |
| `~/.agents/role-skills/code/independent-review-dispatch` | `~/.agents/role-skills/code/...` | Code 角色 Skill，未在 OmO 启用 |
| `session-handoff` | `~/.agents/skills/productivity/session-handoff` | 被 settings 禁用，不能依赖 |
| `ospec` / `ospec-goal` | `~/.codex/skills/ospec`、`.../ospec-goal` | 另一套文档驱动工作流，不是 Bundle 主链 |
| `plan` | `~/.agents/skills/productivity/plan` | 写 `.hermes/plans/`，和 ULW plan 不同路径 |
| `codegraph-integration` | `~/.agents/skills/software-engineering/codegraph-integration` | 安装指南；本机已装，不再重装 |
| `ask-matt` | `~/.agents/skills/productivity/ask-matt` | 可选路由，不是权威 |
| `qa` / `to-issues` / `to-prd` | 对应路径 | GitHub 工作流可选，不是 Bundle 必需 |
| `review-agent` / `subagent-driven-development` / `writing-plans` | `~/.agents/skills/...` | 治理 OPTIONAL，本机未启用 |
| 其他 Matt 词汇层 Skill | `domain-modeling`、`codebase-design`、`improve-codebase-architecture` | 按需参考，不进入每个任务 |
| Memory 9 Skill 之外的 Identity Skill | `~/.omo/memory/agents/*/repo/skills` | 不属于当前 Identity，不能假设存在 |

### 7.3 `config adaptation`：已有资产需要小改或包装

| 项 | 现状 | 需要的适配 |
| --- | --- | --- |
| CodeGraph MCP 路径 | `~/.omo/agent/mcp.json` 用绝对 home 路径 | Bundle 模板用 `codegraph` 或 `${HOME}` 占位符；安装时检测，不覆盖已有条目 |
| `omo.jsonc` 模型链 | 具体 provider/model 型号 | Bundle 只写 profile/档位；具体型号由目标机器配置 |
| `settings.json` 技能发现 | 关闭 `~/.agents/skills/**` 自动发现 | 安装必须写 `~/.omo/agent/skills` 软链或插件包，不能把 Skill 丢进 `~/.agents/skills` 等自动加载 |
| `handoff` 名称 | 本地是压缩版，Lock 是 resume 版 | Bundle 明确写“压缩用 `software-engineering/handoff`，恢复用 `productivity/handoff`”，不要只写 `/handoff` |
| 桌面 27 vs CLI 26 | 桌面多 `eval-integrity` / `omo-relay`，CLI 多 `dag-library` | Bundle Skill 按名称探测，缺失时 fallback |
| 治理主线 13 vs 本机启用 10 | 3 个 OPTIONAL 未启用 | Bundle 引用时标“可选/缺失”，不假设安装 |
| 未索引仓库的 CodeGraph | `omo-bundle` 没有 `.codegraph/` | LIGHT 跳过；STANDARD/COMPLEX 先 `status`，按项目授权决定是否 `init` |
| Memory Identity | 每项目/worktree/任务一个 | Seed 导入当前 Identity，不硬编码 `livescreen-v3-1117cfae` |
| `antigravity.ts` | 含硬编码本地 key | 不复制；如需要 provider 模板，用 env/placeholder 重写 |
| 插件自带 MCP | `context7`、`grep_app` | Bundle 不重复声明；用户/项目同名配置优先 |
| 两套记忆 | 原生 repo + 公共 agentmemory | Bundle 文档明确分层，Seed 只进原生 repo，公共记忆走 `memory_save` |
| 记忆 Skill 可用性 | 只在当前 Identity 的 `repo/skills` | 条件引用，缺失时用 Bundle 最小 fallback |

### 7.4 `new in bundle`：确实需要 Bundle 新建

| 项 | 为什么现有能力不够 | 最小实现 |
| --- | --- | --- |
| LIGHT / STANDARD / COMPLEX 选择器 | 现有 LOW/MEDIUM/HIGH 是治理风险级，不是任务规模入口；用户要的是一个短判断 | `AGENTS.md` 里 3 行判据 + 一张映射表 |
| 六个编排 Skill | Matt/ULW 各有能力，但没有“选择、组合、验收”的薄层 | `engineering-delivery`、`parallel-implementation`、`review-repair-acceptance`、`native-platform-validation`、`release-and-recovery`、`engineering-retrospective` |
| 短 AGENTS 覆盖层 | 现有 `~/.omo/agent/AGENTS.md` 31,985 B，太大 | 1,000-2,000 Tokens 的原则 + 路由 + 停止条件 |
| 可移植 Memory Seed | 现有记忆是 Identity 专属，不能直接搬 | `memory/memory-seed/` + frontmatter + Lesson ID + `agreements-proposal.md` |
| 安装 / 卸载 / 回滚 / 冲突检查 | 现有 Skill 是手工软链，没有 Bundle 级安装器 | `install/` dry-run 默认，`--apply` 才写，备份 + 冲突 diff |
| 可移植发布清单 / SHA / 回滚 | 现有 release 经验在 LiveScreen Memory Skill 里，项目专属 | `release-and-recovery` 的通用清单 + ZIP/SHA256 + 保护标签 |
| 跨运行时兼容探测 | Desktop 27 / CLI 26 / Memory Skill 不稳定 | `MANIFEST.json` + Skill 按名探测 + `SKILL_UNAVAILABLE` fallback |
| 8 类历史失败回放 | 现有规则是原则，没有回放判定 | `tests/scenarios/` 每类写输入、错误做法、正确适度处理、判定 |
| Fixture / 真实 / 生产证据分类 | 原则散落在项目 AGENTS 和 review 技能 | `native-platform-validation` 的统一证据表和“不得宣称通过”条件 |
| Bundle 自身验收 | 现有 ULW/审查能验收项目，不验收 Bundle | smoke + native load + 17 项验收 + 独立 gate |
| Owner 偏好 / 模型路由的可移植版 | 现有偏好在本机 Memory/omo.jsonc | `preferences/owner-preferences.md`、`preferences/model-routing.md`，按档位写 |

## 8. 不重建边界

Bundle 明确不做：

- 不重建 CodeGraph，不打包图数据库，不新建图服务，不 fork CLI。
- 不复制 Matt Pocock Skill 的正文，不重写 `ask-matt` 的主流程，不把 `grill-with-docs` / `to-spec` / `to-tickets` / `implement` / `tdd` / `code-review` 再实现一遍。
- 不重建 OmO 插件、ULW、Boulder、Goal、Memory、Reflection、Dream、Facts、Agreements、Task、Wake、Thread、Device Service。
- 不新建第二套记忆系统、第二套反思模型、第二套任务数据库、第二套 DAG 引擎。
- 不新建常驻服务或外部数据库；不新增需要长期维护的 Hook 框架。
- 不复制 `~/.omo/agent/mcp.json` 里的全部 MCP；只按需补充缺失条目。
- 不复制 `~/.omo/agent/extensions/` 的用户扩展；尤其不复制 `antigravity.ts` 的 key。
- 不修改 `agent-engineering-governance`、`~/.agents`、`~/.omo/agent`、Memory Repository 或任何现有 Skill。
- 不把 LiveScreen 的项目事实、真实凭据、业务数据、历史 Session 原文打包进 Bundle。

## 9. 假设与未验证

假设：

- “随附 27 个 Skill”以当前桌面 5.1.84 的 app plugin 路径 `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/` 为准；独立 CLI 5.1.58 的 26 个是兼容性差异，不是当前运行面。
- 在运行中的 desktop session 内执行 `$OMO_BIN --help` 会报 `internal_key_unavailable` 并 kill 子进程；因此本文没有采用 app 二进制的 `--help` 输出，版本与加载面改用 `--version`、进程参数、日志和注入的 skill_roots 验证。
- “启用”按 `~/.omo/agent/skills` 软链、`~/.omo/agent/settings.json` 的排除项和当前可用 Skill 列表判断，不等同于每个 Skill 都实际运行过。
- `~/.agents` 工作树中的未提交修改是用户当前状态；本文不把它们当成已提交的上游事实。
- 记忆仓库的 Identity 由项目/worktree/任务决定，这是从 163 个同级目录和 `omo.agentid` 观察到的；具体生成算法以 Research A 的原生记忆实验为准。
- CodeGraph 的 `status` 计数是当前数据库状态；它不显示 commit，索引相对 HEAD 的新鲜度未验证。

`UNVERIFIED`：

- `agentmemory.ts`、`antigravity.ts`、`zz-payload-capture.ts` 的桌面运行时加载没有单独日志证据；只确认文件存在、目录位于 `OMO_CODING_AGENT_DIR` 下。`opencode-go.ts` 的 reload 记录属于独立 CLI 5.1.58 时期。
- 没有逐个执行 27 个随附 Skill 或 60 个用户 Skill；它们“可用”是安装/加载层面的结论，不是行为验收。
- 没有验证 `mass-ulw` / `dag-library` 在当前插件版本下的实际调用差异；只确认文件存在和描述。
- 没有验证 `codegraph sync` 后索引与当前 HEAD 的一致性；只确认 `status` 可读。
- 没有验证 Memory Seed 导入当前 Identity 的实际投影效果；这属于 Todo 7/27 的隔离实验。
- 没有测试 `session-handoff` 被排除后的真实加载行为；只确认 settings 有排除项且当前可用列表没有它。
- 没有测试所有用户扩展的 Hook 事件在目标版本上的稳定性；事件名来自源码扫描。

## 附录 A：60 个已启用用户 Skill 的路径

说明：`M` 表示 `.skill-lock.json` 里有 Matt 来源同名条目；`W` 表示 `~/.workbuddy`；`C` 表示 `~/.codex`；其余为 `~/.agents`。

| Skill | 实际路径 | 源 | Bundle 用法 |
| --- | --- | --- | --- |
| `ai-coding-cli-delegation` | `~/.agents/skills/ai-agents/ai-coding-cli-delegation` |  | reference |
| `api-design-zod` | `~/.agents/skills/software-engineering/api-design-zod` |  | not core |
| `ask-matt` | `~/.agents/skills/productivity/ask-matt` | M | reference |
| `ask-omo` | `~/.agents/skills/productivity/ask-omo` |  | reference |
| `ci-cd-and-automation` | `~/.agents/skills/devops/ci-cd-and-automation` |  | reference |
| `code-review` | `~/.agents/skills/software-engineering/code-review` | M | reuse |
| `codebase-design` | `~/.agents/skills/software-engineering/codebase-design` | M | reference |
| `codegraph-integration` | `~/.agents/skills/software-engineering/codegraph-integration` |  | reference |
| `database-migrations` | `~/.agents/skills/software-engineering/database-migrations` |  | not core |
| `deep-research` | `~/.agents/skills/research-ref/deep-research` |  | reference |
| `design-an-interface` | `~/.agents/skills/frontend/design-an-interface` | M | not core |
| `diagnose` | `~/.agents/skills/software-engineering/diagnose` |  | reference |
| `diagnosing-bugs` | `~/.agents/skills/software-engineering/diagnosing-bugs` | M | reuse |
| `domain-modeling` | `~/.agents/skills/software-engineering/domain-modeling` | M | reference |
| `ego-browser` | `~/.agents/skills/productivity/ego-browser` |  | reuse（平台验证） |
| `eng-templates` | `~/.agents/skills/software-engineering/eng-templates` |  | reuse |
| `exact-sha-review-merge` | `~/.agents/skills/software-engineering/exact-sha-review-merge` |  | reuse |
| `git-guardrails-claude-code` | `~/.agents/skills/devops/git-guardrails-claude-code` | M | reference |
| `git-workspace-hygiene-cleanup` | `~/.workbuddy/skills/git-workspace-hygiene-cleanup` | W | reuse |
| `github-workflows` | `~/.agents/skills/devops/github-workflows` |  | reuse |
| `grill-me` | `~/.agents/skills/productivity/grill-me` | M | reuse |
| `grill-with-docs` | `~/.agents/skills/productivity/grill-with-docs` | M | reuse |
| `grilling` | `~/.agents/skills/productivity/grilling` | M | reuse |
| `handoff` | `~/.agents/skills/software-engineering/handoff` | M | reuse（本地压缩版） |
| `huashu-mac-use` | `~/.agents/skills/huashu-mac-use` |  | reuse（平台验证） |
| `implement` | `~/.agents/skills/software-engineering/implement` | M | reuse |
| `improve-codebase-architecture` | `~/.agents/skills/software-engineering/improve-codebase-architecture` | M | reference |
| `mcp-builder` | `~/.agents/skills/ai-agents/mcp-builder` |  | not core |
| `migrate-to-shoehorn` | `~/.agents/skills/software-engineering/migrate-to-shoehorn` | M | not core |
| `nextjs-react-patterns` | `~/.agents/skills/software-engineering/nextjs-react-patterns` |  | not core |
| `opencode-plugin-development` | `~/.agents/skills/devops/opencode-plugin-development` |  | reference |
| `ospec` | `~/.codex/skills/ospec` | C | reference |
| `ospec-goal` | `~/.codex/skills/ospec-goal` | C | reference |
| `personal-kb` | `~/.agents/skills/productivity/personal-kb` |  | not core |
| `plan` | `~/.agents/skills/productivity/plan` |  | reference |
| `prototype` | `~/.agents/skills/frontend/prototype` | M | reference |
| `qa` | `~/.agents/skills/testing/qa` | M | reference |
| `research` | `~/.agents/skills/research-ref/research` | M | reuse（调研） |
| `resolving-merge-conflicts` | `~/.agents/skills/software-engineering/resolving-merge-conflicts` | M | reuse |
| `script-execution-workflow` | `~/.agents/skills/ai-agents/script-execution-workflow` |  | reference |
| `session-handoff` | `~/.agents/skills/productivity/session-handoff` |  | disabled |
| `setup-matt-pocock-skills` | `~/.agents/skills/productivity/setup-matt-pocock-skills` | M | reuse（前置） |
| `setup-pre-commit` | `~/.agents/skills/devops/setup-pre-commit` | M | not core |
| `setup-ts-deep-modules` | `~/.agents/skills/devops/setup-ts-deep-modules` | M | not core |
| `simplify-code` | `~/.agents/skills/software-engineering/simplify-code` |  | reference |
| `spike` | `~/.agents/skills/software-engineering/spike` |  | reference |
| `tdd` | `~/.agents/skills/testing/tdd` | M | reuse |
| `teach` | `~/.agents/skills/productivity/teach` | M | not core |
| `test-and-ci-gate-integrity` | `~/.workbuddy/skills/test-and-ci-gate-integrity` | W | reuse |
| `to-issues` | `~/.agents/skills/software-engineering/to-issues` |  | reference |
| `to-prd` | `~/.agents/skills/software-engineering/to-prd` |  | reference |
| `to-spec` | `~/.agents/skills/software-engineering/to-spec` | M | reuse |
| `to-tickets` | `~/.agents/skills/software-engineering/to-tickets` | M | reuse |
| `triage` | `~/.agents/skills/software-engineering/triage` | M | reference |
| `typescript-pitfalls` | `~/.agents/skills/software-engineering/typescript-pitfalls` |  | reference |
| `ubiquitous-language` | `~/.agents/skills/software-engineering/ubiquitous-language` | M | reference |
| `verified-evidence-archive` | `~/.workbuddy/skills/verified-evidence-archive` | W | reuse |
| `wayfinder` | `~/.agents/skills/productivity/wayfinder` | M | reference |
| `web-data-acquisition` | `~/.agents/skills/research-ref/web-data-acquisition` |  | reference |
| `writing-great-skills` | `~/.agents/skills/productivity/writing-great-skills` | M | reuse（改 Skill 时） |

注：表中 60 行对应 60 个软链；`session-handoff` 被 settings 排除，实际可用 59 个。

## 附录 B：27 个随附 Skill 的完整路径

根路径：`/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/`

| Skill | `SKILL.md` 路径 |
| --- | --- |
| `ast-grep` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/ast-grep/SKILL.md` |
| `browser` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/browser/SKILL.md` |
| `coding-agent-sessions` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/coding-agent-sessions/SKILL.md` |
| `data-scientist` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/data-scientist/SKILL.md` |
| `debugging` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/debugging/SKILL.md` |
| `eval-integrity` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/eval-integrity/SKILL.md` |
| `frontend` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/frontend/SKILL.md` |
| `git-master` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/git-master/SKILL.md` |
| `give-me-tips` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/give-me-tips/SKILL.md` |
| `hyperplan` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/hyperplan/SKILL.md` |
| `init-deep` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/init-deep/SKILL.md` |
| `lsp-setup` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/lsp-setup/SKILL.md` |
| `mass-ulw` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/mass-ulw/SKILL.md` |
| `omo-relay` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/omo-relay/SKILL.md` |
| `onboarding` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/onboarding/SKILL.md` |
| `programming` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/programming/SKILL.md` |
| `refactor` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/refactor/SKILL.md` |
| `remove-ai-slops` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/remove-ai-slops/SKILL.md` |
| `review-work` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/review-work/SKILL.md` |
| `ultimate-browsing` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/ultimate-browsing/SKILL.md` |
| `ultrawork` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/ultrawork/SKILL.md` |
| `ulw-execute` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/ulw-execute/SKILL.md` |
| `ulw-loop` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/ulw-loop/SKILL.md` |
| `ulw-plan` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/ulw-plan/SKILL.md` |
| `ulw-research` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/ulw-research/SKILL.md` |
| `visual-qa` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/visual-qa/SKILL.md` |
| `visualize` | `/Applications/OmO.app/Contents/Resources/omo-runtime/darwin-arm64/plugin/skills/visualize/SKILL.md` |

独立 CLI 5.1.58 根路径：`~/.omo/binary-runtime/5.1.58/plugin/skills/`

- 共同 25 个同名目录。
- CLI 独有：`dag-library`。
- 桌面独有：`eval-integrity`、`omo-relay`。

## 附录 C：本次盘点的关键命令

| 命令 | 关键结果 |
| --- | --- |
| `$OMO_BIN --version` | `omo 5.1.84 (engine: senpi 2026.11.23) [account-adopt=omo-account-v1]` |
| `~/.local/bin/omo --version` | `omo 5.1.58 (engine: senpi 2026.11.2-1; scheme nodef)` |
| `ps -axo pid,ppid,etime,command` | 桌面 RPC host 参数含 `--extension .../plugin` 和 `--extension .../plugin/extensions/omo-member.js` |
| `codegraph --version` | `1.0.1` |
| `codegraph --help` | 列出 `init/index/sync/status/query/explore/node/...`；`install` 支持 Claude Code、Cursor、Codex CLI、opencode、Hermes Agent，不含 OmO |
| `codegraph status`（livescreen-v3） | 113 files / 5,219 nodes / 25,423 edges / 22.23 MB |
| `codegraph status`（livescreen-v3-fv2） | 113 files / 5,219 nodes / 26,556 edges / 17.43 MB |
| `codegraph status`（douyin-livescreen-monitor） | 23 files / 1,448 nodes / 8,916 edges / 9.31 MB |
| `codegraph status`（omo-bundle） | `Not initialized` |
| `python3 ~/.agents/scripts/build-agents-md.py --check` | `ROLE_CONTRACT_OK targets=9`，exit 0 |
| `git -C ~/.omo/memory/agents/livescreen-v3-1117cfae/repo remote -v` | 空输出 |
| `git -C ~/.omo/memory/agents/livescreen-v3-1117cfae/repo log --oneline -6` | `d42b4b2` 等；本地 `main` |
| `find ~/.omo/agent/skills -maxdepth 1 -type l \| wc -l` | 60 个软链 |
| `ls plugin/skills` | 27 个目录 |
| `ls /Applications/.../plugin/skills` | 27 个目录（当前桌面 5.1.84） |
| `ls ~/.omo/binary-runtime/5.1.58/plugin/skills` | 26 个目录（独立 CLI） |
| `ls ~/.omo/agent/logs/mcp` | `codegraph`、`agentmemory`、`context7`、`grep_app`、`headroom`、`chrome-devtools`、`lsp` 等日志 |
| `ls ~/.omo/agent/extensions` | 4 个 `.ts`：`agentmemory`、`antigravity`、`opencode-go`、`zz-payload-capture` |
| `python3` 解析 `.skill-lock.json` | 41 个 Matt 来源条目；29 个启用同名 |
| `grep` 插件 `omo.js` 的 `pi.on` | 37 个不同事件名 |
