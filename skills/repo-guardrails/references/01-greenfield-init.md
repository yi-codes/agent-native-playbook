# 01 · 新项目从 0 初始化 SOP（Greenfield）

> 来源：`deepseek-harness` 早期 0→1 提交演进节奏 + 轻量项目裁剪

开新项目时最容易犯两个极端：**要么什么规范都不建，两周后被 Agent 写成屎山；要么第一天就折腾 20 个 CI workflow，业务代码一行没写。**

按下面 **3 个阶段** 渐进搭建，成本最低、收益最高：

---

## 阶段一：Day 0（建仓第一天，15 分钟搞定，必做）

1. **立住 Agent 入口（第一条 commit 就建）**：
   - 拷贝 [templates/AGENTS.template.md](../templates/AGENTS.template.md) 到根目录 `AGENTS.md`（控制在 80~120 行内）；
   - 创建 `ln -s AGENTS.md CLAUDE.md`，让 Antigravity / Codex / Claude Code 读同一份真相。
2. **明确目录职责与运行命令**：
   - 在 `AGENTS.md` 里写清 `src/`、`tests/`、`docs/`、`scripts/` 各自放什么，以及最常用的 4 条命令（安装、测试、类型/编译检查、启动）。
3. **开启基础防呆**：
   - 配置 `.gitignore`（严禁把 `.env`、密钥、本地数据库、临时产物提交进仓）；
   - 执行一次 `git config rerere.enabled true`；
   - 配极速 `pre-commit`（至少检查 `git diff --cached --check` 尾随空白 + 增量 lint/format）。

---

## 阶段二：Day 7~14（跑出第一个核心模块后，按需开启）

1. **把测试隔离规矩钉死**：
   - 约定所有测试端口用 `listen(0)`、临时目录用 `mkdtemp`，趁测试用例还少就把并行隔离习惯立住（配合 `smart-verify`）。
2. **引入改动面验证脚本**：
   - 把 `smart-verify/templates/change-scope.sh` 放到项目 `scripts/`，让 Agent 每次提交前先看改动面再选测试。
3. **落第 1~2 个高价值机械门禁**：
   - 选你们语言/业务最容易踩的 1~2 个坑（例如：禁止裸空 `catch`、禁止硬编码密钥/URL、公共导出必须有文档注释），写成小脚本挂到 CI。
4. **轻量决策账本（可选）**：
   - 如果项目会持续演进数月，建 `docs/decisions/`（或 `.agents/notes/`），重大架构取舍用 30 行记下"为什么这么选、放弃了什么"。

---

## 阶段三：Day 30+（多人协作 / 多模块 / 对外发布时再加）

- 子目录拆分局部 `AGENTS.md` + 给核心文档加字数上限；
- 自动生成文档目录（CLI 帮助 / 配置表 / API 目录），避免手写文档过期；
- 如果有双语文档需求，引入按章节 hash 对齐的校验；
- 对外发布包/二进制时，加**打包产物隔离安装实测**（证明发布出来的包能直接装上跑通，而不只是本地源码能跑）。
