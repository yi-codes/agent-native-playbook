---
name: smart-verify
description: Use after editing code or before committing/pushing to compute exact change scope, select minimal necessary verification checks without blind full-suite runs, write parallel-safe isolated tests (preventing flaky CI/worktree collisions), build keyless snapshot replay for Agent/LLM projects, or verify UI behavior with concrete evidence.
---

# 精准验证与测试隔离（Smart Verify）

> 核心理念：本地验证追求**快、准、不互撞、交实证**；把全量耗时矩阵留给 CI。

## 场景路由（按需读取）

| 你现在在干什么 | 读取参考文件 | 模板/脚本 |
|---|---|---|
| **代码改完了，选最小必要验证 / 搭无 Key 快照回放 / UI 验收** | [01-change-scope-and-verification.md](references/01-change-scope-and-verification.md) | [change-scope.sh](templates/change-scope.sh) |
| **写测试或排查偶发失败（Flaky Test）**（多进程/多 worktree 互撞） | [02-parallel-test-isolation.md](references/02-parallel-test-isolation.md) | — |

## 5 条常驻铁律

1. **先算改动面，再选验证集**：运行 `change-scope.sh`（或等价命令）看全 `committed + staged + unstaged + untracked`，只跑覆盖受影响表面的最小验证，不盲目全量跑、也不重复跑刚通过且未失效的检查。
2. **资源原子分配，绝不先查后占**：网络端口一律 `listen(0)`，临时目录一律 `mkdtemp`，数据库/Socket 一律独立命名空间。
3. **用状态信号同步，严禁固定 `sleep`**：等显式就绪事件/握手/文件落盘，清理必须 `await` 到彻底静默（`close()`/`kill()` 不 `await` = 没清理干净）。
4. **必须有负向验证**：修 bug 先看复现测试红灯再变绿；加门禁/校验先塞非法输入确认真能拦住。
5. **诚实交证据**：只报告你实际执行并看到输出的命令；改了 UI 必须提供真实渲染/交互验证（截图/录屏/端到端断言），不能只靠单测通过宣称 UI 正常。
