---
name: code-review-anti-slop
description: Use when reviewing a pull request or local diff, auditing comments/docs/notes for AI chain-of-thought leakage ("AI slop"), hunting unnecessary abstractions or dead code to simplify, or turning a bug postmortem into durable review guardrails.
---

# AI Review、代码减脂与去 AI 味（Code Review & Anti-Slop）

> 状态：骨架版（核心原则可直接用；详细参考模块将持续从 `deepseek-harness` 及其他开源项目扩充）。

## 三大核心工作流

### 1. 先读规范原文，再审 Diff（拒绝凭记忆审查）
- **先定改动面**：审查前先看真实 diff 范围，把触及的模块规范、接口契约或设计文档打开读一遍，**绝不靠记忆审 diff**。
- **分工明确**：格式、lint、类型、链接错误交给自动化门禁；AI Review 专注抓机器查不出来的**语义缺陷**：
  - 生命周期与资源清理（是否静默泄漏、异常路径是否释放）；
  - 异步并发竞态与错误兜底（拒绝无依据的 `catch-and-continue`）；
  - 接口契约与边界校验（进程内信任类型，外部/模型 JSON/文件/网络边界必校验）；
  - 测试强度（断言是否真能抓回归，还是只在复述实现）。
- **报告原则**：每条发现写清「缺陷、位置、影响、证据」，区分阻塞项与建议项，少废话、不客套。

### 2. 去 AI 味与清理思维链泄漏（Anti-Slop）
- **一条黄金测试**：站在当前 `HEAD` 问自己——*一个没看过本次对话记录、没看过 PR 评论、没看过未提交草稿的读者，能不能独立读懂并验证这段话？*
- **重点清理对象**：
  - 死引用：`(decision 3)`、`方案二`、`见上文讨论`；
  - 过程叙事：`以前是 X，现在改成 Y`、`本次 PR 新增`、`下一个提交再修`；
  - 对着 Reviewer 辩解：`这里强转是安全的，因为……`（改成直接陈述不变量，或删掉）；
  - 复述控制流：`先读 A，再遍历 B，然后返回 C`；
  - 模糊敷衍：`暂时应该够用`、`后续优化`（要么升级成明确 `TODO`，要么写清真实边界）。
- **防过度删减**：删除废话时必须保留完整契约（前置条件、失败行为、所有权、负向保证、实测数据、Issue 编号）。

### 3. 代码减脂与事故进化闭环
- **代码减脂**：每次加新字段/新适配器/新配置项前，先追问"有没有真实消费者？能不能删掉整个概念而不是挪个位置？"。
- **进化闭环**：踩过的线上/测试大坑按「事故复盘 → 提炼防御性审查条目 → 能脚本化的就固化成自动化门禁」沉淀，防止 Agent 反复踩同一个坑。

## 后续扩展模块（规划）
- `references/01-semantic-code-review.md`（来自 `dsh-code-review` + `docs/defensive-patterns/`）
- `references/02-trim-cot-leakage.md`（来自 `dsh-trim-cot-leakage` + `dsh-prose-standard`）
- `references/03-find-simplifications.md`（来自 `dsh-find-simplifications`）
- `references/04-postmortem-to-guardrail.md`（来自 `docs/postmortem/`）
