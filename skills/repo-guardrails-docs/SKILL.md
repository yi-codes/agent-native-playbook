---
name: repo-guardrails-docs
description: Use when initializing or auditing an Agent-Native repository or multi-repo workspace, designing layered AGENTS.md with word budgets, setting up doc-code synchronization, adding local git hooks and mechanical verify scripts with negative tests, introducing baseline ratchet debt controls, or verifying release/packaging hygiene.
---

# 文档同步、门禁与工程底座（Repo Guardrails & Docs）

> 核心理念：**通用 SOP 留在全局 Skill（只维护 1 份），项目仓库内只落“必须进 Git / CI 的最小硬底座”**。每建一个新项目或改造老项目，按需裁切落地，不再把长篇流程和重复 Skill 拷贝到每个仓库。

## 场景路由（按当前任务按需读取）

| 你现在在干什么 | 读取哪个参考文件 | 配套模板/脚本 |
|---|---|---|
| **初始化新项目 / 巡检改造老项目底座**（单仓或多仓 Workspace） | [01-bootstrap-and-audit-workflow.md](references/01-bootstrap-and-audit-workflow.md) | [check-workspace.mjs](templates/check-workspace.mjs)、[check-workspace.test.mjs](templates/check-workspace.test.mjs)、[defensive-patterns-readme.md](templates/defensive-patterns-readme.md)、[cr-commit-template.md](templates/cr-commit-template.md) |

## 五大核心支柱

### 1. 分层 `AGENTS.md` + 字数预算（One Home Per Fact）
- 根 `AGENTS.md` 只放每次会话都必须常驻上下文的铁律与路由指针（每条 1~3 行 + 指向归属文档的链接），**绝不堆故事、长示例、长篇防御清单正文或重复 SOP**。
- 局部规则下沉到对应子目录 `AGENTS.md` 或 `repos/<repo>/`；给核心文档设字数上限，超限先搬家/精简，防止上下文膨胀。
- `CLAUDE.md` 与 `AGENTS.md` 必须通过软链保持单点同源，禁止双份拷贝漂移。

### 2. 文档与代码强同步
- **能从源码生成的绝不手写**：工具目录、配置表、CLI 帮助、依赖图优先用脚本生成并校验新鲜度。
- **文档链接与结构可验证**：用机械脚本校验 Markdown 相对路径断链、防御清单编号/索引/必填小节、Skill frontmatter；坏链或漏索引直接 `exit 1`。
- **多语言文档一致性（中大型项目）**：按章节对中英文正文算 hash（跳过代码块与生成区）存入 `.i18n.yaml`，只改一边提交即报警。

### 3. 棘轮基线治债（Ratchet / `baseline.json`）
- 面对历史代码里的存量债务（如 `as any/unknown`、裸空 `catch`、超大文件、硬编码文案），**把存量清单冻结进 `baseline.json`**。
- 校验脚本要求：新提交的违规数**只能小于等于基线**，老债慢慢还，新债一条都不许进；旧债清零后同步收缩基线。

### 4. 本地极速卡点 + 机械门禁负向测试
- `pre-commit` 只跑毫秒~秒级检查（`git diff --check`、增量 lint、棘轮门禁、workspace 结构检查），`pre-push` 跑 `typecheck` 或受影响模块单测，全量矩阵交给 CI。
- **每条重要的自定义 `verify-*` / `check-*` 门禁脚本，都必须配负向单元测试**，证明“故意违规时确实会 `exit 1`”，防止静默漏检。
- 所有活跃业务仓统一开启 `git config rerere.enabled true`（不设 `rerere.autoUpdate`），避免并行 worktree 反复解相同冲突。

### 5. 依赖与发布产物验收
- 优先成熟维护库，不为了省一个依赖手写复杂基础设施。
- 发布类项目必须做**打包产物隔离安装实测**（证明打出来的包真能装能跑，而不只是 `src/` 跑得通），破坏性变更同步写升级指南。

## 后续扩展模块（规划）
- `references/02-doc-code-sync-and-i18n.md`
- `references/03-ratchet-baseline-and-hooks.md`
- `references/04-dependency-and-release-hygiene.md`
