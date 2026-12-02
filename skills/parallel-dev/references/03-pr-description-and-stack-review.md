# 03 · PR 描述规范、AI 使用度声明与堆叠分支修 Review

> 来源：`deepseek-harness`（`dsh-pr-description`、`docs/cookbook/responding-to-pr-review-on-a-stack.md`）

## 一、高质量 PR 描述的 5 个核心块

Reviewer（无论是人还是 AI）最怕面对"改了 30 个文件、描述只有一行 `fix bug`"的 PR。一个能秒懂的 PR 描述包含：

1. **Problem / Motivation**：一句话说清要解决什么问题，关联对应 Issue（`Closes #123`）。
2. **Summary of Changes**：按行为而非按文件名列出核心改动（避免流水账）。
3. **Module Responsibilities & Dependency Edges**（跨模块改动必写）：
   - 列出受影响模块的职责与**新增/删除的依赖边**（例如 `pkg-a -> pkg-b`），帮 Reviewer 一眼看出有没有引入反向依赖或循环依赖。
4. **Verification Evidence**：
   - 只写你**实际跑过并观察到结果**的命令；
   - 涉及 UI 改动附截图或录屏 GIF；涉及 Agent 行为附快照 diff 说明。
5. **AI Usage Declaration（AI 参与度声明）**：
   - 坦诚标注 AI 参与的阶段与程度，帮助 Reviewer 决定审查重点：
     - `None`：纯人工完成
     - `Assisted`：人工设计主导，AI 辅助补全/写单测/润色
     - `Co-authored`：人机共同拆解并迭代实现，人工逐行复核关键逻辑
     - `Agent-driven`：主要由 Agent 生成，人工基于规范与验证证据验收（Reviewer 需重点盯架构边界、生命周期与过度抽象）

---

## 二、堆叠分支（A ← B ← C）收到 Review 意见怎么修？

**核心铁律：永远在「引入该问题的最底层 PR」修复，然后自底向上传播，绝不在顶层 PR 打补丁掩盖底层缺陷。**

标准操作顺序：
1. 切到问题所属的底层分支（如 `feat/a`）对应 worktree；
2. 做最小修复并跑通该层的精准验证；
3. 向上传播修改：
   - 如果用 GitHub 原生堆叠 PR：`gh stack sync`；
   - 如果用纯 Git（2.38+）：在最顶层分支执行 `git rebase --update-refs origin/main`（开启 `rerere` 后历史冲突会自动回放）；
4. **传播后必做二次检查**：因为 commit OID 已变，对每个受影响的上层分支重跑一次改动面验证，确认上游修复没有破坏下游假设。
5. 回复 Review 线程时，写清修复所在的 commit / 改动点，避免空泛的"已修改"。
