#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_SRC="${REPO_DIR}/skills"

# 旧版 4-skill 名称列表（用于自动清理指向本仓库的旧软链）
LEGACY_SKILLS=(
  "parallel-dev-verify"
  "code-review-anti-slop"
  "repo-guardrails-docs"
  "agent-system-design"
)

ONLY_SKILLS=()
TARGETS=()

while [[ $# -gt 0 ]]; do
  case "$1" in
    --only)
      [[ $# -ge 2 ]] || { echo "参数错误：--only 需要指定 skill 名称" >&2; exit 1; }
      ONLY_SKILLS+=("$2")
      shift 2
      ;;
    -h|--help)
      echo "用法: ./install.sh [--only <skill-name>]... [target-dir]..."
      echo "示例:"
      echo "  ./install.sh                                      # 自动安装全部 skill 到本机已检测的 Agent 目录"
      echo "  ./install.sh --only anti-slop-writing --only code-review"
      echo "  ./install.sh ~/.gemini/config/skills              # 指定安装目录"
      exit 0
      ;;
    *)
      TARGETS+=("$1")
      shift
      ;;
  esac
done

if [[ ${#TARGETS[@]} -eq 0 ]]; then
  for candidate in \
    "${HOME}/.gemini/config/skills" \
    "${HOME}/.codex/skills" \
    "${HOME}/.claude/skills"; do
    parent_dir="$(dirname "${candidate}")"
    if [[ -d "${parent_dir}" ]]; then
      TARGETS+=("${candidate}")
    fi
  done
fi

if [[ ${#TARGETS[@]} -eq 0 ]]; then
  echo "未检测到 ~/.gemini/config、~/.codex 或 ~/.claude 目录。"
  echo "你可以手动指定目标目录，例如：./install.sh ~/.gemini/config/skills"
  exit 1
fi

should_install() {
  local name="$1"
  if [[ ${#ONLY_SKILLS[@]} -eq 0 ]]; then
    return 0
  fi
  for wanted in "${ONLY_SKILLS[@]}"; do
    [[ "${wanted}" == "${name}" ]] && return 0
  done
  return 1
}

for target in "${TARGETS[@]}"; do
  mkdir -p "${target}"
  echo "==> 安装到: ${target}"

  # 自动清理指向本仓库的旧版 4-skill 软链，避免残留失效链接
  for legacy in "${LEGACY_SKILLS[@]}"; do
    legacy_path="${target}/${legacy}"
    if [[ -L "${legacy_path}" ]]; then
      dest="$(readlink "${legacy_path}")"
      if [[ "${dest}" == "${REPO_DIR}/"* ]]; then
        rm "${legacy_path}"
        echo "  [清理旧软链] ${legacy}"
      fi
    fi
  done

  for skill_dir in "${SKILLS_SRC}"/*; do
    [[ -d "${skill_dir}" ]] || continue
    skill_name="$(basename "${skill_dir}")"
    should_install "${skill_name}" || continue
    link_path="${target}/${skill_name}"

    if [[ -L "${link_path}" ]]; then
      ln -sfn "${skill_dir}" "${link_path}"
      echo "  [更新软链] ${skill_name} -> ${skill_dir}"
    elif [[ -e "${link_path}" ]]; then
      echo "  [跳过] ${link_path} 已存在且不是软链接，避免覆盖你的本地文件"
    else
      ln -s "${skill_dir}" "${link_path}"
      echo "  [新建软链] ${skill_name} -> ${skill_dir}"
    fi
  done
done

echo ""
echo "安装完成。后续只需在 ${REPO_DIR} 执行 git pull 即可同步全部更新。"
