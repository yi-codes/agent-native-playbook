#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_SRC="${REPO_DIR}/skills"

# 默认探测常见的 Agent 技能目录；也支持通过参数传入自定义目标目录
TARGETS=()
if [[ $# -gt 0 ]]; then
  TARGETS=("$@")
else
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

for target in "${TARGETS[@]}"; do
  mkdir -p "${target}"
  echo "==> 安装到: ${target}"
  for skill_dir in "${SKILLS_SRC}"/*; do
    [[ -d "${skill_dir}" ]] || continue
    skill_name="$(basename "${skill_dir}")"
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
