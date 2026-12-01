# CR / Commit 正文极简对账模板

在 GitHub PR / Gerrit / 代码评审体系中，commit message 正文或 PR 描述用于让人与独立 Reviewer 快速对账。除纯文档/拼写微调外，统一采用以下 3 段结构（2 分钟填完）：

```text
<issue-or-card-id> [Story|Bug] <type>(<scope>): <一句话行为摘要>

改动面：<涉及的模块/目录，或直接粘贴改动面摘要>
契约与兼容：<无接口变更 | 新增可选字段向后兼容 | 涉及跨仓联动的上下游仓说明>
验证：<实际执行的命令与 PASS/FAIL/UNRUN 结论；UI 改动附渲染/交互证据>
```

## 约束

- **禁止虚构验证**：未运行的检查标明 `UNRUN` 及原因，不用“本地应该没问题”代替结果。
- **独立审查留痕**：非纯文档改动推送前，由独立只读 Subagent 对照本项目 `defensive-patterns/core.md` 完成审查，确认无阻塞项后再推送。
