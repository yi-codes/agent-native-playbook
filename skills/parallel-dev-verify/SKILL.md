---
name: parallel-dev-verify
description: Use when starting a new feature/requirement, running multiple tasks or agents in parallel (Git worktrees, stacked branches, rebase with rerere), selecting minimal verification checks before commit/push, writing isolated parallel-safe tests, or verifying Agent/UI behavior with concrete evidence instead of blind full-suite runs.
---

# 并行开发与精准验证（Parallel Dev & Verify）

> 核心理念：AI 时代写代码很快，真正的瓶颈是**并行不打架**和**验证快且准**。本 Skill 是路由与铁律入口，具体操作按场景读取 `references/` 对应模块。

## 场景路由（按当前阶段按需读取）

| 你现在在干什么 | 读取哪个参考文件 | 配套模板/脚本 |
|---|---|---|
| **刚接新需求 / 多任务要拆边界**（怕写偏、怕多 Agent 撞文件） | [01-spec-and-decision-notes.md](references/01-spec-and-decision-notes.md) | [proposal-note.md](templates/proposal-note.md) |
| **要并行开多个需求 / 处理有依赖的分支 / 同步主干防反复解冲突** | [02-worktree-and-stacked-branches.md](references/02-worktree-and-stacked-branches.md) | — |
| **代码改完了，准备验证 / 提交 / 提 PR**（不知道测什么、嫌全量慢、UI/Agent 怎么验） | [03-change-scope-and-verification.md](references/03-change-scope-and-verification.md) | [change-scope.sh](templates/change-scope.sh) |
| **写测试或排查偶发失败（Flaky Test）**（多进程/多 worktree 并行跑测试互撞） | [04-parallel-test-isolation.md](references/04-parallel-test-isolation.md) | — |

## 6 条常驻铁律

1. **先对齐边界再写代码**：非机械小改，先用 10~30 行明确「问题、边界、改动文件归属、验收标准」，避免 Agent 写完 500 行才发现理解偏差。
2. **并行任务物理隔离**：同时推进多个需求或多 Agent 协作时，每个独立任务用单独的 **Git Worktree**，禁止在同一个工作目录反复 `stash`/切分支互踩。
3. **更新分支默认 `rebase + rerere`，严禁裸 `--force`**：每个仓库开一次 `git config rerere.enabled true`（不设 `rerere.autoUpdate`），冲突只解一次；推送改写历史一律用 `--force-with-lease`。
4. **先算改动面，再选最小必要验证**：推送或汇报完成前，先看真实改动范围（`committed + staged + unstaged + untracked`），只跑覆盖受影响面的精准验证，**不盲目全量跑、也不重复跑刚通过且未失效的检查**。
5. **并行测试零共享状态**：端口一律 `listen(0)` 原子分配，临时目录一律 `mkdtemp`，异步清理必须 `await` 到彻底静默，严禁用固定 `sleep` 当同步信号。
6. **行为验收必须交证据**：只报告你**实际运行并看到结果**的命令；改了 UI 必须提供实际渲染/交互验证（截图、录屏 GIF 或端到端断言），改了 Agent Prompt/工具必须提供回放或快照对比。
