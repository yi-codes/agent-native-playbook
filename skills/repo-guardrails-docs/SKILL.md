---
name: repo-guardrails-docs
description: Use when initializing or auditing an Agent-Native repository, designing layered AGENTS.md with word budgets, setting up doc-code synchronization, adding local git hooks and mechanical verify scripts, introducing baseline ratchet debt controls, or verifying release/packaging hygiene.
---

# 文档同步、门禁与工程底座（Repo Guardrails & Docs）

> 状态：骨架版（核心原则可直接用；脚本模板与详细参考将从 `deepseek-harness` 及其他开源项目持续补齐）。

## 五大核心支柱

### 1. 分层 `AGENTS.md` + 字数预算（One Home Per Fact）
- 根 `AGENTS.md` 只放每次会话都必须常驻上下文的铁律（每条 1~3 行 + 指向归属文档的链接），**绝不堆故事、长示例或重复说明**。
- 局部规则下沉到对应子目录 `AGENTS.md`；给核心文档设字数上限，超限先搬家/精简，防止上下文膨胀。

### 2. 文档与代码强同步
- **能从源码生成的绝不手写**：工具目录、配置表、CLI 帮助、依赖图优先用脚本生成并校验新鲜度。
- **文档代码块可验证**：文档里的关键类型或示例跑编译/一致性校验，代码改了文档没同步直接红灯。
- **多语言文档一致性（中大型项目）**：按章节对中英文正文算 hash（跳过代码块与生成区）存入 `.i18n.yaml`，只改一边提交即报警。

### 3. 棘轮基线治债（Ratchet / `baseline.json`）
- 面对历史代码里的存量债务（如 `as unknown`、裸空 `catch`、硬编码文案），**把存量清单冻结进 `baseline.json`**。
- 校验脚本要求：新提交的违规数**只能小于等于基线**，老债慢慢还，新债一条都不许进。

### 4. 本地极速卡点 + 机械门禁负向测试
- 用 `lefthook` 等工具在 `pre-commit` 只跑毫秒~秒级检查（增量 lint、空白符、关键一致性校验），`pre-push` 跑 `typecheck`，全量矩阵交给 CI。
- 每条重要的自定义 `verify-*` 门禁脚本，都要配一个单元测试证明"故意违规时确实会报错"。
- 涉及持久化数据/数据库/文件格式变更，加硬卡点强制显式确认与迁移记录。

### 5. 依赖与发布产物验收
- 优先成熟维护库，不为了省一个依赖手写复杂基础设施；
- 发布类项目必须做**打包产物隔离安装实测**（证明打出来的包真能装能跑，而不只是 `src/` 跑得通），破坏性变更同步写升级指南。

## 后续扩展模块（规划）
- `references/01-layered-agents-and-budgets.md`
- `references/02-doc-code-sync-and-i18n.md`
- `references/03-ratchet-baseline-and-hooks.md`
- `references/04-dependency-and-release-hygiene.md`
- `templates/`（`AGENTS.md` 骨架、通用棘轮校验脚本、`lefthook.yml` 模板）
