---
name: parallel-dev
description: Use when starting a new feature/requirement, splitting work across multiple tasks or agents in parallel, isolating branches with Git worktrees, managing stacked PRs with rebase and rerere, or writing structured PR descriptions with module dependency tables and AI usage declarations.
---

# 并行开发与协作（Parallel Dev）

> 聚焦「接需求 → 并行不打架 → 清晰交付 PR」。代码改完后的测试与验证路由由 `smart-verify` 负责。

## 场景路由（按需读取）

| 你现在在干什么 | 读取参考文件 | 模板 |
|---|---|---|
| **接新需求 / 多 Agent 拆活**（防理解偏航、防文件撞车） | [01-spec-and-decision-notes.md](references/01-spec-and-decision-notes.md) | [proposal-note.md](templates/proposal-note.md) |
| **开并行工作区 / 处理有依赖的堆叠分支 / 同步主干** | [02-worktree-and-stacked-branches.md](references/02-worktree-and-stacked-branches.md) | — |
| **写 PR 描述 / 声明 AI 参与度 / 在堆叠分支上修 Review 意见** | [03-pr-description-and-stack-review.md](references/03-pr-description-and-stack-review.md) | — |

## 5 条常驻铁律

1. **先对齐边界再动工**：非机械小改，先用 20~40 行明确「问题、不做什么、改动文件归属、验收标准」。
2. **并行任务物理隔离**：多需求或多 Agent 并行一律用独立 **Git Worktree**，禁止在同一个目录反复 `stash` 切分支。
3. **按文件/模块归属切活**：禁止多个并行分支同时争抢一个集中索引文件（如全局 `INDEX.md`）。
4. **默认 `rebase + rerere`，严禁裸 `--force`**：每个本地 clone 开一次 `git config rerere.enabled true`（不设 `autoUpdate`），冲突只解一次；改写历史推送一律用 `--force-with-lease`。
5. **PR 交代事实与依赖变化**：说明改了什么、模块依赖边有没有变、实际跑过哪些验证、以及 AI 参与程度。
