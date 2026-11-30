# 开源项目档案：DeepSeek Harness (`deepseek-ai/deepseek-harness`)

- **仓库地址**：https://github.com/deepseek-ai/deepseek-harness
- **调研基线**：2026-11-29 快照（2026-06-10 ~ 2026-11-28，30,122 commits，24,539 files）
- **核心定位**：基于 Cordis 微内核、"万物皆插件"的开源 Agent Runtime；同时是一套极其硬核的 **Agent Native 工程化标杆仓库**（第一条 commit 即建立 `AGENTS.md` + `CLAUDE.md` 软链）。

---

## 16 大可借鉴工程机制全景索引

| # | 方向 | DSH 核心实现 | 对应源码路径（DSH 仓内） | 本 Playbook 归属 Skill |
|---|---|---|---|---|
| 01 | 需求对齐与决策账本 | Agent Notes 按 `proposed/ → implemented/ → archived/ \| rejected/` 生命周期流转，归档后脚本永久冻结 | `.agents/notes/README.md`、`scripts/verify-archived-agent-notes.ts` | `parallel-dev-verify` |
| 02 | 并行开发与分支协作 | 独立 Git Worktree + GitHub 原生 Stacked PR + `rebase` 默认开启 `rerere` + 禁用裸 `--force` | `.agents/notes/implemented/process/2026-11-19-prefer-rebase-with-rerere.md`、`.agents/skills/dsh-merging-stacked-prs/SKILL.md` | `parallel-dev-verify` |
| 03 | 精准验证、测试隔离与快照 | `change-scope` 算改动面 + 最小必要验证 + 端口/目录/全局状态原子隔离 + 243 个无 Key Session 快照回放 | `scripts/change-scope.ts`、`.agents/skills/dsh-pre-push-checks/SKILL.md`、`.agents/skills/dsh-ci-test-reliability/SKILL.md`、`snapshots/` | `parallel-dev-verify` |
| 04 | 团队协作与 AI 透明度 | PR 必填模块依赖变动表 + `AI Usage` 声明等级 + 基于 `git blame` 的加权审批 + Issue 生命周期自动化 | `.agents/skills/dsh-pr-description/SKILL.md`、`.github/review-ownership/`、`.github/issue-management/` | `parallel-dev-verify` |
| 05 | AI Review 与代码减脂 | "先读规范原文再审 diff" + 区分机器门禁 vs 语义审查 + 专职删死义务/假抽象的简化工作流 | `.agents/skills/dsh-code-review/SKILL.md`、`.agents/skills/dsh-find-simplifications/SKILL.md`、`docs/defensive-patterns/` | `code-review-anti-slop` |
| 06 | 去 AI 味与技术写作规范 | 清理思维链泄漏（8 类判定 + HEAD 自洽测试）+ 保留完整契约删掉过程叙事 + 具体词校验 | `.agents/skills/dsh-trim-cot-leakage/SKILL.md`、`.agents/skills/dsh-prose-standard/SKILL.md`、`scripts/verify-concrete-terms.ts` | `code-review-anti-slop` |
| 07 | 文档体系与代码强同步 | 分层 `AGENTS.md` + 字数预算 + Markdown TS 真编译（`doc-typecheck`/`type-equiv`）+ 18 个 `gen-*` + 中英 `.i18n.yaml` 章节 hash 对齐 | `docs/AGENTS.md`、`scripts/doc-budgets.manifest.json`、`scripts/verify-translation-pairing.ts` | `repo-guardrails-docs` |
| 08 | 自动化门禁与棘轮治债 | `lefthook` + `oxlint` 本地极速卡点 + 54 个 `verify-*` 脚本（均配单测）+ `*.baseline.json` 棘轮基线 + 持久层类型变更强制确认 | `lefthook.yml`、`.oxlintrc.json`、`scripts/no-unknown-casts.baseline.json`、`docs/persistence-changes/` | `repo-guardrails-docs` |
| 09 | 事故复盘与进化闭环 | `Postmortem`（事故）→ `Defensive Patterns`（审查规则）→ `verify-*`（机械门禁）三段进化飞轮 | `docs/postmortem/`、`docs/defensive-patterns/`、`docs/core-guidelines/` | `code-review-anti-slop` |
| 10 | Agent 系统架构与插件化 | 微内核 + 插件扩展点（不改主循环）、能力接缝三分法（定义/提供/消费）、模型可见 ⟺ 必入 Session 日志 | `AGENTS.md`、`docs/architecture.md`、`docs/subsystems/` | `agent-system-design` |
| 11 | Prompt、工具 Schema 与评测 | `P.1` 工具描述归 Schema 不塞系统提示词 + 系统提示词模块化贡献 + 模型体验校验 + 多端上下文一致守卫 | `docs/core-guidelines/prompt.md`、`docs/cookbook/contributing-system-messages.md`、`packages/preset/agent-preset/skills/dsh-doc/references/tool-design.md` | `agent-system-design` |
| 12 | Skill 自身的设计与维护 | 渐进披露（`SKILL.md` + `references/`）+ `user-invocable` / `disable-model-invocation` 权限控制 + Skill 防腐维护手册 | `.agents/skills/`、`docs/cookbook/maintaining-dsh-code-review.md` | `agent-system-design` |
| 13 | 安全边界、沙箱与错误处理 | `HarnessError` 结构化错误 + 禁止静默 `catch-and-continue` + 严格信任边界（进程内信类型、外部输入必校验）+ 进程沙箱 | `.agents/skills/dsh-error-handling/SKILL.md`、`SAFETY.md`、`packages/sandbox/` | `agent-system-design` |
| 14 | AI 辅助 UI 开发与视觉验收 | UI/响应式规范 + 文案强制国际化（`verify-client-ui-i18n`）+ PR 预览 + 改 UI 强制录真机 GIF 贴 PR | `.agents/skills/dsh-client-ui-ux/SKILL.md`、`.agents/skills/record-browser-gif/SKILL.md`、`docs/cookbook/reviewing-ui-design.md` | `parallel-dev-verify` / 联动 `design-library` |
| 15 | 性能基准与回归门禁 | 针对长会话、流式重连、终端 IO、内存压力的合成压测基准并接入 CI | `benchmarks/`、`.agents/skills/dsh-speed-up-perf/SKILL.md` | `agent-system-design` |
| 16 | 依赖治理、Vendoring 与发布 | 优先成熟库不乱造轮子 + `vendor/` 锁定清单 + 发布 tarball 隔离安装实测 + 破坏性变更升级指南 | `vendor/README.md`、`scripts/release/`、`.agents/skills/dsh-create-upgrade-guide/SKILL.md` | `repo-guardrails-docs` |

---

## 按项目体量裁剪建议（避免过度工程）

- **个人 / 小型项目必选**：分层 `AGENTS.md`、Git Worktree 并行、改动面最小验证、测试资源隔离（`listen(0)` / `mkdtemp`）、去思维链泄漏、3~5 条核心门禁 + 棘轮基线。
- **中大型多人协作仓再上**：36 个 CI workflow、中英 `.i18n.yaml` 章节 hash、`git blame` 加权审批、单文件 100% 覆盖率、Cloudflare PR 预览。
