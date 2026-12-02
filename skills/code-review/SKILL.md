---
name: code-review
description: Use when reviewing a pull request or local diff, auditing code for lifecycle/concurrency/error-handling/contract bugs, hunting over-abstractions or dead code to simplify, or turning a bug postmortem into durable review rules.
---

# 深度语义 Code Review 与代码减脂（Code Review）

> 核心理念：**先读规范原文再看 diff；只盯自动化门禁查不出来的语义坑；一份抓出 1 个真实阻塞缺陷的短审查，远胜 20 条格式吹毛求疵。**

## 场景路由

- 完整语义审查清单、6 问代码减脂法与「事故→防御模式→门禁」飞轮 → [01-semantic-review-and-simplification.md](references/01-semantic-review-and-simplification.md)
- **写与审物理分离**（独立只读 Subagent 审查流程 + `defensive-patterns/core.md` 编号规则读写闭环）→ [02-independent-review-and-defensive-loop.md](references/02-independent-review-and-defensive-loop.md)
- 如本次 diff 包含大量文档/注释写作质量审计 → 联动 `anti-slop-writing`

## 5 条常驻铁律

1. **先读规范原文，再看 diff**：把 diff 触及的模块契约、`AGENTS.md` 或设计文档打开读一遍，绝不凭记忆审查。
2. **机器能查的不人工唠叨**：格式、lint、类型、死链交给自动化门禁；AI Review 专注抓**生命周期、并发竞态、错误兜底、边界校验、多余抽象、测试强度**。
3. **追问"必要性"而非只看"写得对不对"**：新加的字段、适配器、配置透传、状态机，先查有没有真实消费者；挪动不必要概念的位置不是简化，删掉才是。
4. **验证测试真能抓回归**：高覆盖率不等于测对了行为；检查断言是否验证了外部状态/事件/落盘/释放，而不是在复述实现或信组件自报。
5. **汇报讲证据、不客套**：每条发现写清「缺陷、精确位置、影响、证据」，分清阻塞项（Blocker）与建议项（Suggestion）；收到反驳时以技术事实核实，不做迎合式妥协。
