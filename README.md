# Agent Native Playbook

一套**跨机器、跨 Agent、开箱即用、可持续吸收开源项目优秀实践**的 Agent Native 软件工程技能合集（Playbook）。

支持 Antigravity（Gemini）、Codex、Claude Code 等所有遵循 `SKILL.md` 规范的编程 Agent。既适合个人多机同步，也适合直接分享给团队成员按需安装。

---

## 为什么做这个合集

用 AI Agent 写代码后，写代码本身很快，真正的工程瓶颈会立刻转移到：
- 多需求 / 多 Agent 并行干活时，分支、文件、端口、测试环境互相打架；
- 改完代码验证太慢或漏测，AI 声称"好了"但真机一跑就崩；
- 文档和注释充满 AI 思维链废话与八股文，代码越改越臃肿；
- 新项目不知从哪搭规范，老项目历史债务太重不敢加门禁。

本仓库把一线开源 Agent 工程项目（首期深度提炼自 `deepseek-ai/deepseek-harness` 的 30,000+ 提交实践）拆解成 **6 个触发边界极其清晰的高纯度 Skill**，全部采用「`SKILL.md` 精简路由 + `references/` 完整手册 + `templates/` 零依赖脚本」结构，平时不占上下文，用到才按需加载。

---

## 6 个核心 Skill 一览

| Skill | 什么时候触发它 | 核心能力与配套模板 |
|---|---|---|
| [`parallel-dev`](skills/parallel-dev/SKILL.md) | 接新需求、多 Agent 并行、开 Worktree、堆叠分支、写 PR 描述 | 轻量提案模板、Worktree 物理隔离、`rebase & rerere`、堆叠 PR 修 Review、AI 使用度声明 |
| [`smart-verify`](skills/smart-verify/SKILL.md) | 代码改完选最小验证集、写防碰撞测试、做 Agent 快照回放、UI 验收 | 零依赖 `change-scope.sh`、并行测试原子隔离（`listen(0)`/`mkdtemp`）、无 Key 快照回放、负向验证 |
| [`code-review`](skills/code-review/SKILL.md) | 审 PR / 自查 diff、删假抽象与死代码、事故沉淀门禁 | 先读规范原文再审 diff、8 大语义审查焦点、代码减脂 6 问、Postmortem → 门禁闭环 |
| [`anti-slop-writing`](skills/anti-slop-writing/SKILL.md) | 写/改任何技术文档、README、博客、注释、报错文案 | 清理 8 类思维链泄漏 + 防误删边界、各位置契约覆盖表、中文技术写作去 AI 八股文 |
| [`repo-guardrails`](skills/repo-guardrails/SKILL.md) | **新项目 0→1 初始化**、**老项目渐进式改造**、配 `AGENTS.md` / 文档同步 / 棘轮门禁 | 新项目 Day 0→30 路线、老项目零侵入改造 SOP、`AGENTS.template.md`、零依赖 `ratchet-check.py` 棘轮脚本 |
| [`agent-architecture`](skills/agent-architecture/SKILL.md) | 设计 Agent 系统架构、写 Prompt/工具 Schema、定安全信任边界、做压测 | 微内核插件与能力接缝、模型可见 ⟺ 必入日志、DSH 规则 P.1（工具描述归 Schema）、错误处理与性能基准 |

---

## 一键安装与分享使用

### 1. 安装全部 6 个 Skill（推荐）

```bash
git clone https://github.com/yi-codes/agent-native-playbook.git ~/agent-native-playbook
cd ~/agent-native-playbook
./install.sh
```

`install.sh` 会自动探测本机已存在的 Agent 技能目录（`~/.gemini/config/skills`、`~/.codex/skills`、`~/.claude/skills`）并建立软链接（不会覆盖你已有的非软链同名目录）。

### 2. 按需只装某几个 Skill（分享给朋友/同事时很方便）

```bash
# 例如只安装「去 AI 味写文档」和「深度 Code Review」
./install.sh --only anti-slop-writing --only code-review
```

### 3. 多机器同步更新

```bash
cd ~/agent-native-playbook && git pull
```

---

## 如何持续扩展其他开源项目

仓库预留了 [`sources/`](sources/) 开源项目拆解档案区（首期已建档 [`sources/deepseek-harness.md`](sources/deepseek-harness.md)）：
1. 研究新的优秀开源项目（如 Claude Code、Codex、Superpowers 等）后，在 `sources/<project>.md` 登记其核心机制与源码位置；
2. 把通用精华合并进对应 `skills/<skill>/references/` 或 `templates/`，并标注来源与适用体量；
3. `git push`，所有机器 `git pull` 即可同步升级。
