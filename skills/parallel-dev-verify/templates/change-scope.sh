#!/usr/bin/env bash
# 零依赖 Git 改动面探测脚本（灵感来自 deepseek-harness/scripts/change-scope.ts）
# 特点：使用 GIT_OPTIONAL_LOCKS=0 避免与并行 worktree / IDE 争抢 .git/index.lock
# 用法：./change-scope.sh [base-branch]   默认 base-branch 为 origin/main（不存在则回退 main/master）

set -euo pipefail

BASE_REF="${1:-}"
GIT_CMD=(env GIT_OPTIONAL_LOCKS=0 LANG=C LC_ALL=C git -c core.fsmonitor=false)

if [[ -z "${BASE_REF}" ]]; then
  for candidate in origin/main origin/master main master; do
    if "${GIT_CMD[@]}" rev-parse --verify --quiet "${candidate}" >/dev/null 2>&1; then
      BASE_REF="${candidate}"
      break
    fi
  done
fi

if [[ -z "${BASE_REF}" ]]; then
  echo "无法自动定位默认基线分支，请手动传入，例如：./change-scope.sh origin/main" >&2
  exit 1
fi

REPO_ROOT="$("${GIT_CMD[@]}" rev-parse --show-toplevel)"
HEAD_SHA="$("${GIT_CMD[@]}" rev-parse --short HEAD)"
MERGE_BASE="$("${GIT_CMD[@]}" merge-base "${BASE_REF}" HEAD)"
MERGE_BASE_SHORT="$("${GIT_CMD[@]}" rev-parse --short "${MERGE_BASE}")"

echo "=== Change Scope Report ==="
echo "Repo:       ${REPO_ROOT}"
echo "Base:       ${BASE_REF} (merge-base: ${MERGE_BASE_SHORT})"
echo "Head:       ${HEAD_SHA}"
echo ""

print_section() {
  local title="$1"
  shift
  echo "--- ${title} ---"
  local out
  out="$("$@" || true)"
  if [[ -z "${out}" ]]; then
    echo "(none)"
  else
    echo "${out}"
  fi
  echo ""
}

print_section "Committed (merge-base..HEAD)" "${GIT_CMD[@]}" diff --name-only "${MERGE_BASE}..HEAD"
print_section "Staged"                     "${GIT_CMD[@]}" diff --cached --name-only
print_section "Unstaged"                   "${GIT_CMD[@]}" diff --name-only
print_section "Untracked"                  "${GIT_CMD[@]}" ls-files --others --exclude-standard
