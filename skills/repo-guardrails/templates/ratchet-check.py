#!/usr/bin/env python3
"""
通用棘轮基线校验脚本（Ratchet Baseline Check）
灵感来自 deepseek-harness 的 *.baseline.json 机制：老债冻结、只许减不许增。

用法示例：
  # 1. 初始化/更新基线（例如扫描 src/ 下所有 'as any' 或空 except）
  python3 ratchet-check.py --root src --pattern "as any" --baseline scripts/any.baseline.json --write

  # 2. 日常/CI 校验（违规数超过基线则退出码 1；低于基线则提示可以收紧基线）
  python3 ratchet-check.py --root src --pattern "as any" --baseline scripts/any.baseline.json
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path


DEFAULT_SKIP_DIRS = {".git", "node_modules", ".venv", "venv", "dist", "build", "__pycache__", "target"}


def scan_matches(root: Path, regex: re.Pattern, exts: set[str] | None) -> dict[str, int]:
    counts: dict[str, int] = {}
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in DEFAULT_SKIP_DIRS)
        for name in sorted(filenames):
            file_path = Path(dirpath) / name
            if exts and file_path.suffix not in exts:
                continue
            try:
                text = file_path.read_text(encoding="utf-8")
            except (UnicodeDecodeError, OSError):
                continue
            hits = len(regex.findall(text))
            if hits > 0:
                rel = file_path.relative_to(root).as_posix()
                counts[rel] = hits
    return counts


def main() -> int:
    parser = argparse.ArgumentParser(description="Ratchet baseline checker (only allow debt to stay flat or shrink).")
    parser.add_argument("--root", required=True, help="Directory to scan")
    parser.add_argument("--pattern", required=True, help="Regex pattern representing a violation")
    parser.add_argument("--baseline", required=True, help="Path to baseline JSON file")
    parser.add_argument("--ext", action="append", help="File extension filter, e.g. --ext .ts --ext .py")
    parser.add_argument("--write", action="store_true", help="Write/update baseline file with current counts")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    baseline_path = Path(args.baseline)
    exts = set(args.ext) if args.ext else None
    regex = re.compile(args.pattern)

    current = scan_matches(root, regex, exts)
    current_total = sum(current.values())

    if args.write:
        baseline_path.parent.mkdir(parents=True, exist_ok=True)
        payload = {"pattern": args.pattern, "total": current_total, "files": current}
        baseline_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"[ratchet] 已写入基线 {baseline_path}（总计 {current_total} 处，涉及 {len(current)} 个文件）")
        return 0

    if not baseline_path.exists():
        print(f"[ratchet] 找不到基线文件 {baseline_path}，请先运行 --write 生成基线。", file=sys.stderr)
        return 1

    baseline = json.loads(baseline_path.read_text(encoding="utf-8"))
    base_files: dict[str, int] = baseline.get("files", {})
    base_total: int = baseline.get("total", sum(base_files.values()))

    regressions: list[str] = []
    for rel, count in current.items():
        allowed = base_files.get(rel, 0)
        if count > allowed:
            regressions.append(f"  - {rel}: {count} > 基线 {allowed} (+{count - allowed})")

    if regressions:
        print(f"[ratchet] ❌ 检测到新增债务（规则: {args.pattern}）：", file=sys.stderr)
        print("\n".join(regressions), file=sys.stderr)
        print("请消除新增违规，禁止放宽基线。", file=sys.stderr)
        return 1

    if current_total < base_total:
        print(f"[ratchet] ✅ 通过！债务已下降：{base_total} -> {current_total}。建议运行 --write 收紧基线。")
    else:
        print(f"[ratchet] ✅ 通过（当前 {current_total} / 基线 {base_total}，无新增债务）。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
