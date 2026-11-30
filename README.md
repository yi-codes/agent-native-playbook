# Agent Native Playbook

一套**跨机器、跨 Agent、可持续吸收开源项目优秀实践**的 Agent Native 软件工程技能合集（Playbook）。

支持 Antigravity（Gemini）、Codex、Claude Code 等所有遵循 `SKILL.md` 规范的编程 Agent。

---

## 为什么做这个合集

用 AI Agent 写代码后，写代码本身很快，真正的瓶颈会立刻转移到：
- 多需求 / 多 Agent 并行干活时，分支、文件、端口、测试环境互相打架；
- 改完代码验证太慢或漏测，AI 声称"好了"但真机一跑就崩；
- 代码和文档越写越臃肿，充满 AI 思维链废话和过时说明；
- 同一个坑 Agent 反复踩，没有沉淀成可机械校验的护栏。

本仓库把一线开源 Agent 工程项目（首期深度提炼自 `deepseek-ai/deepseek-harness` 的 30,000+ 提交实践）拆解成 **4 个高内聚的场景化 Skill**，按需加载、不撑爆上下文，并预留了 `sources/` 档案区，方便未来持续吸收更多开源项目的优秀设计。

---

## 仓库结构

```text
agent-native-playbook/
├── README.md                           # 本文件
├── install.sh                          # 一键软链安装到本机各 Agent 技能目录
├── sources/                            # 开源项目拆解档案（记录每个模式从哪来）
│   └── deepseek-harness.md             # 首期：DeepSeek Harness 16 大实践全景索引
└── skills/
    ├── parallel-dev-verify/            # Skill 1：并行开发、Worktree 隔离与精准验证（已精装）
    ├── code-review-anti-slop/          # Skill 2：AI Review、代码减脂与去 AI 味（框架就绪）
    ├── repo-guardrails-docs/           # Skill 3：文档同步、自动化门禁与棘轮治债（框架就绪）
    └── agent-system-design/            # Skill 4：Agent 架构、Prompt/评测与安全边界（框架就绪）
```

### 4 个 Skill 与 16 大工程方向映射

| Skill | 触发场景 | 覆盖方向 | 当前状态 |
|---|---|---|---|
| `parallel-dev-verify` | 接新需求、多任务并行、开 Worktree、堆叠分支、改完代码做验证/修 flaky 测试 | 01 需求提案、02 并行开发、03 精准验证与快照、04 协作流程、14 UI 视觉验收 | ✅ 实战精装版 |
| `code-review-anti-slop` | 审 PR / 自查代码、清理文档和注释里的 AI 味、找过度抽象/死代码 | 05 AI Review 与代码减脂、06 去 AI 味与写作规范、09 事故复盘闭环 | 🚧 骨架就绪 |
| `repo-guardrails-docs` | 初始化新项目、整理 `AGENTS.md`、做文档代码同步、配 lint/hooks/棘轮基线 | 07 文档体系与代码同步、08 自动化门禁与棘轮治债、16 依赖与发布验收 | 🚧 骨架就绪 |
| `agent-system-design` | 设计 Agent 架构、写工具 Schema/Prompt、设计评测与安全沙箱、做性能压测 | 10 Agent 微内核架构、11 Prompt/工具与评测、12 Skill 自身治理、13 安全与错误处理、15 性能门禁 | 🚧 骨架就绪 |

---

## 跨机器安装与更新

在新机器上只需克隆一次并执行安装脚本：

```bash
git clone <你的仓库地址> ~/agent-native-playbook
cd ~/agent-native-playbook
./install.sh
```

`install.sh` 会自动探测本机已存在的 Agent 技能目录（`~/.gemini/config/skills`、`~/.codex/skills`、`~/.claude/skills`），并为 `skills/*` 建立软链接（不会覆盖你已有的同名非软链目录）。

后续任何机器同步更新：

```bash
cd ~/agent-native-playbook && git pull
```

---

## 如何扩展吸收新的开源项目

1. 在 `sources/<project-name>.md` 记录该项目的核心工程实践与源码位置；
2. 将可复用的通用模式提炼并合入对应 `skills/<skill>/references/`，在条目旁标注来源（如 `[来源: claude-code]`）与适用项目体量（`个人/小仓必选` vs `中大仓可选`）；
3. `git commit && git push`，其他机器 `git pull` 即可同步生效。
