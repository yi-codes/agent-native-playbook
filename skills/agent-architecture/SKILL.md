---
name: agent-architecture
description: Use when designing an AI Agent runtime or architecture (microkernel, plugins, extension points, replayable session logs), authoring or refactoring LLM Prompts and tool schemas (Model Experience), designing reusable Agent Skills, enforcing error handling/sandbox trust boundaries, or building Agent performance benchmarks.
---

# Agent 系统架构、Prompt/评测与安全边界（Agent Architecture）

> 聚焦**做 AI Agent 产品本身**的架构经验：微内核扩展、模型体验（Model Experience）、可回放日志、安全信任边界与性能门禁。

## 场景路由

- 完整架构原则、Prompt/工具 Schema 规范、错误处理信任边界与合成压测 → [01-microkernel-prompt-and-safety.md](references/01-microkernel-prompt-and-safety.md)

## 5 条常驻铁律

1. **加能力走插件扩展点，不改 Agent 主循环**：保持 Agent Loop 薄而稳，新能力通过声明式/注册式扩展点挂载，拒绝往主循环塞 `if/else` 特判。
2. **模型可见 ⟺ 必入持久化日志**：任何会被拼进大模型请求的内容，都必须能从 Session 日志完整重建，这是排障、审计和无 Key 快照回放的唯一底座。
3. **工具说明归 Schema，不塞系统提示词（DSH P.1）**：单个工具怎么用、参数约束和例子写在工具 Schema 的 `description` 里，系统提示词按能力模块化拼装。
4. **严格区分进程内信任与外部边界**：同进程强类型调用信任静态类型；模型输出 JSON、工具入参、配置、文件、子进程和网络边界一律做运行时校验。
5. **把大模型当一等用户（Model Experience）**：工具报错要结构化、指出错在哪及怎么修；少返回无意义的巨型堆栈和噪音字段，省下宝贵的上下文窗口。
