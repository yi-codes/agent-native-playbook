# 02 · Git Worktree 物理隔离 + 堆叠分支 + Rebase & Rerere

> 来源：`deepseek-harness`（`2026-11-19-prefer-rebase-with-rerere.md`、`dsh-merging-stacked-prs`）

## 一、Git Worktree：并行开发的物理隔离底座

**痛点**：在同一个仓库目录里同时干需求 A 和需求 B（或开两个 Agent 窗口），互相覆盖未提交文件、污染 `git status`、改坏正在跑的 dev server。

**标准做法**：主目录保持干净（常驻 `main`），每个并行需求开一个独立 worktree：

```bash
# 1. 为需求 A 开独立工作树（自动新建分支 feat/task-a）
git worktree add ../wt-task-a -b feat/task-a main

# 2. 同时为需求 B 开另一个独立工作树
git worktree add ../wt-task-b -b feat/task-b main

# 3. 查看当前所有活跃工作树
git worktree list

# 4. 需求合并后清理工作树与分支
git worktree remove ../wt-task-a
git branch -d feat/task-a
```

**关键细节**：
- 同一份 `.git` 底层对象库被所有 worktree 共享，建新 worktree 几乎秒开、不重复占磁盘；
- **每个 worktree 必须有独立的运行端口/临时目录**（见 `04-parallel-test-isolation.md`），否则两个分支同时起服务还是会撞端口。

---

## 二、开启 `rerere`：彻底告别"反复解同一处冲突"

**痛点**：并行开发频繁 `rebase` 主干或同步堆叠分支时，同一处冲突要手动解三四遍，又烦又容易解歪。

**一次性配置（每个本地 clone 跑一次，所有关联 worktree 自动共享 `rr-cache`）**：

```bash
git config rerere.enabled true
# 注意：刻意【不要】开启 rerere.autoUpdate！
# 让 Git 自动回放冲突解法，但保持在 unstaged 状态，方便你（或 Agent）检查一眼确认没变味再 git add。
```

**更新分支标准流程**：
1. 优先用 `git rebase origin/main` 保持线性历史（Reviewer 只看本分支干净的 commit，不被一堆 merge commit 干扰）；
2. 只有在需求作者**明确要求保留大冲突解决检查点**时，才用 `merge-forward`；
3. 推送改写后的分支，**严禁裸 `git push --force`**，一律带租约保护：

```bash
git push --force-with-lease
# 或更严格地指定观察到的远端 commit：
# git push --force-with-lease=<branch>:<observed-oid>
```

---

## 三、有依赖的需求怎么并行？（Stacked Branches / 堆叠分支）

**场景**：需求 B 依赖需求 A 的代码，但 A 还在 Review 没合入 `main`。

**做法（A ← B ← C 链式推进）**：
1. 基于 `feat/a` 拉出 `feat/b`（单独开 worktree）：
   ```bash
   git worktree add ../wt-task-b -b feat/b feat/a
   ```
2. 当 A 收到 Review 意见做了修改后，用 `--onto`（或 GitHub 原生 `gh stack sync`）把 B 干净地挪到新的 A 上：
   ```bash
   # 如果用 GitHub 原生堆叠 PR：
   gh stack sync

   # 如果用纯 Git（Git 2.38+ 推荐 --update-refs 一次性级联 rebase 整条栈）：
   git rebase --update-refs origin/main
   ```
3. **改写后必做二次校验**：
   - Rebase 会改变 commit OID，必须重新检查受影响层的最小验证集（见 `03-change-scope-and-verification.md`），**不要直接盲合**。
   - 合入顺序永远**自底向上**（先合 A，再把 B 的 base 切到 `main` 并验证，再合 B）。
   - 删除已合并的底层分支前，先确认**没有其他未合并的 PR/分支还以它为 base**。
