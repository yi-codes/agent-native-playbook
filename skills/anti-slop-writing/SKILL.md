---
name: anti-slop-writing
description: Use when writing, editing, or auditing technical documentation, READMEs, design docs, tech blogs, JSDoc, code comments, or diagnostics to remove AI slop, chain-of-thought leakage, change narration, filler clichés, and vague buzzwords while preserving complete technical contracts.
---

# 去 AI 味与技术写作规范（Anti-Slop Writing）

> 核心理念：**保留完整契约与真实信息，删掉思维链废话、过程叙事和 AI 八股文。** 既用于"改掉已有文档的 AI 味"，也用于"从头写出干净、人话、信息密度高的技术文档与注释"。

## 场景路由（按需读取）

| 你现在在干什么 | 读取参考文件 |
|---|---|
| **清理代码注释、文档、笔记里的思维链泄漏（8 类判定 + 防误删清单）** | [01-trim-cot-leakage.md](references/01-trim-cot-leakage.md) |
| **写/改技术文档、README、博客、接口说明（契约覆盖 + 中文去八股文清单）** | [02-prose-and-chinese-anti-slop.md](references/02-prose-and-chinese-anti-slop.md) |

## 5 条常驻铁律

1. **一条黄金测试（HEAD 自洽）**：站在当前版本问——*一个没看过本次对话、没看过 PR 评论、没看过草稿的读者，能不能独立读懂并验证这段话？* 不能的，全是思维链泄漏。
2. **写当前事实，不写修改历史**：技术文档、README、注释只陈述"现在是什么、怎么工作、会怎么失败"，把"以前是 X、本次改成 Y、下一个 PR 再补"留给 Git commit 和变更日志。
3. **保留完整命题，禁止暴力删短**：去 AI 味不是比谁字数少！删废话前必须核对：主体、触发时机、强弱模态（必须/允许/禁止）、边界条件、失败后果和实测数据不能丢。
4. **用具体词替代空泛黑话**：写"返回 JSON 字段"别写"响应形态"；写"校验失败返回 400"别写"建立校验边界"；少用"赋能、闭环、抓手、全面提升、无缝衔接"。
5. **注释不复述代码**：代码本身已经写明的步骤不要用中文翻译一遍；只写代码表达不出来的**不变量、时序约束、所有权、外部协议坑和反直觉设计理由**。
