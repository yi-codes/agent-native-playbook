---
name: agent-system-design
description: Use when designing an AI Agent runtime/architecture (microkernel, plugins, extension points, replayable session logs), authoring or refactoring LLM Prompts and tool schemas (Model Experience), designing reusable Agent Skills, enforcing error handling/sandbox boundaries, or building Agent performance benchmarks.
---

# Agent 架构、Prompt/评测与安全边界（Agent System Design）

> 状态：骨架版（核心原则可直接用；详细架构与 Prompt 实践将从 `deepseek-harness` 及其他开源项目持续补齐）。

## 五大核心设计原则

### 1. 微内核 + 插件化扩展点（加能力不改主循环）
- 把 Agent 主循环（Agent Loop）做薄做稳，新能力通过标准化扩展点/插件接入，不往主循环里塞 `if/else` 特判。
- **能力接缝三分法**：清晰区分 Service Definition（抽象定义）、Service Provider（具体实现）、Consumer（消费方），避免消费方细节反向污染核心接口。
- **模型可见 ⟺ 必入 Session 日志**：任何会被拼进大模型请求的信息，都必须能从持久化 Session 日志完整重建，这是调试、审计与无 Key 回放的底座。

### 2. Prompt、工具 Schema 与模型体验（Model Experience）
- **工具说明归位（DSH 规则 P.1）**：单个工具怎么用、参数约束是什么，写在工具自身的 Schema `description` 里，**不要重复塞进系统提示词**，既省 token 又防止两处漂移。
- **系统提示词模块化拼装**：按插件/能力动态贡献系统提示词片段，而不是把所有规则硬编码成一整坨巨型字符串。
- **把大模型当一等用户**：报错信息要结构化且可行动（告诉模型哪里错了、怎么修），避免返回无意义的堆栈噪音；多端（CLI/Web/SDK）共享一致的模型上下文，有意差异需显式登记。

### 3. Skill 自身的设计与防腐
- **渐进披露**：`SKILL.md` 保持精简做路由与铁律，长参考拆到 `references/`，脚本放 `templates/` 或 `scripts/`。
- **明确触发边界**：区分「允许 Agent 自动触发」与「仅限人工显式调用」的高危/重型 Skill。
- **把 Skill 当代码维护**：代码/流程变了同步更新 Skill，定期删掉过期条款。

### 4. 错误处理与安全信任边界
- 使用结构化错误码，明确谁负责处理、谁负责兜底，**禁止无状态保证的静默 `catch-and-continue`**。
- **严格信任边界**：同进程强类型调用信任静态类型；解析器、配置加载、模型生成的 JSON、工具入参、本地文件、子进程与网络协议边界一律做运行时校验。
- 高危执行能力（Shell/文件/浏览器）明确沙箱边界与最小权限。

### 5. 合成性能基准与回归门禁
- 针对 Agent 真实瓶颈（长会话加载、流式断线重连、终端高频 IO、内存压力）建立可复现的合成压测基准，防止性能随迭代悄悄退化。

## 后续扩展模块（规划）
- `references/01-microkernel-and-session-log.md`
- `references/02-prompt-tool-schema-and-eval.md`
- `references/03-skill-authoring-and-maintenance.md`
- `references/04-error-handling-and-trust-boundaries.md`
- `references/05-agent-perf-benchmarks.md`
