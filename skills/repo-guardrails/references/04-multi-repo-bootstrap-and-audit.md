# 新项目初始化与存量项目底座巡检工作流

本指南用于把一套**极轻、可控、团队与 CI 都能直接执行**的最小硬底座，按项目实际形态落地到单仓或 Multi-Repo Workspace。

## 0. 核心边界（防止失控与重复造轮子）

- **绝不往项目里复制通用 SOP Skill**：日常如何拆需求、如何并行开发、如何做独立 Review，统一由全局 Skill（`parallel-dev`、`smart-verify`、`code-review`）提供，不在每个仓库复制 `xxx-parallel-dev` / `xxx-code-review`。
- **项目仓库内只落 3 样必须进 Git / CI 的最小硬底座**：
  1. **入口与路由**：精简的 `AGENTS.md`（+ 多仓时的 `repos/<repo>/{overview,setup,test}.md`）；
  2. **本项目踩坑本与 CR 模板**：`docs/development/defensive-patterns/`（`README.md` 索引 + `core.md` 编号规则 + `cr-commit-template.md` 3 段极简对账模板）；
  3. **可执行的机械硬门禁 + 负向测试**：`scripts/check-workspace.mjs`（或项目级 `verify-*` / `baseline.json` 棘轮），以及业务仓 `git config rerere.enabled true`。

---

## 1. 探查现状（先看事实，不拍脑袋）

动手前只读检查以下 5 项：
1. **形态判断**：单仓业务项目，还是 Multi-Repo Workspace（含 `repos/.repo-list` / `repos/.source/`）？
2. **文档与入口**：现有 `AGENTS.md` / `CLAUDE.md` 是否同源（软链）？体积是否膨胀？`docs/` 是否已有结构？
3. **测试与校验命令**：每个仓真实的 `typecheck` / `lint` / `test` / `build` / `verify` 命令是什么？有没有缺测试入口的仓？
4. **并行状态与 Git 配置**：是否已有多个 worktree？`git config --get rerere.enabled` 是否开启？
5. **存量债务基线**（若要引入棘轮）：统计 `as any/unknown`、空 `catch`、测试中 `setTimeout/sleep` 等真实基线数字。

---

## 2. 按项目形态量体裁衣

### 场景 A：Multi-Repo Workspace
只落地以下最小集合：
1. **业务仓路由卡**：为每个活跃仓建立 `repos/<repo>/overview.md`、`setup.md`、`test.md`（基于真实 `package.json` 与源码，每篇控制在 1 屏以内，写清跨仓依赖与最小验证命令）。
2. **防御清单读写闭环**：
   - 复制 [defensive-patterns-readme.md](../templates/defensive-patterns-readme.md) 到 `docs/development/defensive-patterns/README.md`；
   - 复制 [cr-commit-template.md](../templates/cr-commit-template.md) 到 `docs/development/defensive-patterns/cr-commit-template.md`；
   - 新建 `docs/development/defensive-patterns/core.md`，只写入**本项目已真实观察到或高频发生的 3~6 条编号规则**（`## R1：<标题>`，每条必须包含 `### 原因`、`### 反例`、`### 正例`、`### 检查方式`），绝不硬凑空洞条款。
3. **最小硬门禁 + 负向测试**：
   - 复制 [check-workspace.mjs](../templates/check-workspace.mjs) 与 [check-workspace.test.mjs](../templates/check-workspace.test.mjs) 到 `scripts/`（遵循单引号等常见 Lint 规范，零外部依赖，仅需 Node.js）；
   - 如仓库有 `docs/development/index.md`，同步补上防御清单入口链接。
4. **`AGENTS.md` 最小增量路由**：
   - 只追加 5~10 行“防御清单读写闭环 + 独立审查 + 本地门禁命令”指针，**不把规则正文塞进 `AGENTS.md`**。
5. **Git 并行护栏**：
   - 对各活跃业务仓执行 `git config rerere.enabled true`（不改业务代码、不设 `rerere.autoUpdate`）。

### 场景 B：单仓业务项目
- 跳过 `repos/<repo>/`，聚焦：
  1. 精简 `AGENTS.md` + `CLAUDE.md -> AGENTS.md` 软链；
  2. `docs/development/defensive-patterns/`（若已有 `docs/`）与 3 段 CR 模板；
  3. 针对该仓语言/框架补齐最小硬门禁（如 `baseline.json` 棘轮 + 负向测试）与 `rerere.enabled=true`。

---

## 3. 验收与巡检升级（闭环才算完成）

1. **跑硬门禁与负向测试**：
   - `node scripts/check-workspace.mjs`（确认全仓 Markdown 无断链、防御清单格式与索引完整）
   - `node --test scripts/check-workspace.test.mjs`（确认全部正负向控制测试 PASS）
   - `git diff --check`（无尾随空格或冲突标记）
2. **独立只读 Subagent 复核**：
   - 按 `code-review`（`02-independent-review-and-defensive-loop.md`）启动独立只读 Subagent 审查本次新增/修改的文件，修复所有阻塞项后再汇报完成。
3. **后续增量升级**：
   - 当全局 Skill 吸收了新实践时，在任意已有项目执行“对照 `repo-guardrails` 巡检差异”，仅做增量补齐，不推倒重来。
