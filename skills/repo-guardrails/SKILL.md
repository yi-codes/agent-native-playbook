---
name: repo-guardrails
description: Use when initializing a new Agent-Native repository from scratch (greenfield), upgrading an existing legacy repository without breaking ongoing work (brownfield), designing layered AGENTS.md with word budgets, setting up doc-code synchronization, adding local git hooks and mechanical verify scripts, introducing baseline ratchet debt controls, or verifying release/packaging hygiene.
---

# 仓库工程底座、初始化与老项目改造（Repo Guardrails）

> 核心理念：**把口头规范编译成机器门禁，按项目阶段渐进上护栏，不搞一刀切过度工程。**

## 场景路由（按需读取）

| 你现在在干什么 | 读取参考文件 | 模板/脚本 |
|---|---|---|
| **从 0 初始化一个新项目**（Day 0 → Day 7 → Day 30 分阶段清单） | [01-greenfield-init.md](references/01-greenfield-init.md) | [AGENTS.template.md](templates/AGENTS.template.md) |
| **把一个已有老项目改造成 Agent Native**（零侵入体检 → 棘轮止血 → 逐项加护栏） | [02-brownfield-migration.md](references/02-brownfield-migration.md) | [ratchet-check.py](templates/ratchet-check.py) |
| **设计分层 `AGENTS.md`、文档代码强同步、本地 Hooks 与发布验收** | [03-doc-sync-and-guardrails.md](references/03-doc-sync-and-guardrails.md) | — |
| **Multi-Repo Workspace / 单仓最小硬底座巡检与落地**（不复制通用 Skill，只落 3 样硬底座） | [04-multi-repo-bootstrap-and-audit.md](references/04-multi-repo-bootstrap-and-audit.md) | [check-workspace.mjs](templates/check-workspace.mjs) / [check-workspace.test.mjs](templates/check-workspace.test.mjs) / [cr-commit-template.md](templates/cr-commit-template.md) / [defensive-patterns-readme.md](templates/defensive-patterns-readme.md) |

## 5 条常驻铁律

1. **新项目别一步到位上 30 个门禁**：Day 0 只建最薄的骨架（精简 `AGENTS.md` + `CLAUDE.md` 软链 + 极速 pre-commit），随着代码量长出来再按痛点加门禁。
2. **老项目改造绝不一口气清零历史债务**：先用**棘轮基线（`baseline.json`）**把存量债务冻结，做到"老债慢慢还、新债一条不许进"，绝不阻断正常业务开发。
3. **一个事实只有一个家 + 字数预算**：根 `AGENTS.md` 只放每次对话必读的短规则（建议 ≤150 行），细节下沉到子目录 `AGENTS.md` 或 `docs/` 并链接引用。
4. **能机器校验的绝不靠口头提醒**：重复踩过 2 次以上的坑，优先写成 50 行以内的 `verify-*` 脚本，并给脚本配一条"故意违规必报错"的负向测试。
5. **本地卡点必须极速**：`pre-commit` 只检查本次暂存（staged）改动，秒级完成；耗时全量矩阵交给 CI。
