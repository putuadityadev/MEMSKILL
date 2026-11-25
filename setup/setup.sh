#!/usr/bin/env bash
# One-time (and re-runnable) setup of the MEMSKILL orchestrator for every AI agent
# used in this workspace. Safe to run again after `git pull`: every step is idempotent.
#
# Usage: bash MEMSKILL/setup/setup.sh [--agents claude,antigravity] [--no-graph]
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORKSPACE="$(dirname "$SKILL_DIR")"
SKILL_FOLDER="$(basename "$SKILL_DIR")"
AGENTS="claude,antigravity"
BUILD_GRAPH=1
BEGIN_MARK="<!-- MEMSKILL:BEGIN (managed by MEMSKILL/setup/setup.sh, edit setup/workspace-rules.md instead) -->"
END_MARK="<!-- MEMSKILL:END -->"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --agents) AGENTS="$2"; shift 2 ;;
    --no-graph) BUILD_GRAPH=0; shift ;;
    -h|--help) sed -n 2,6p "$0"; exit 0 ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done

has_agent() { [[ ",$AGENTS," == *",$1,"* ]]; }
say() { printf '\n== %s\n' "$1"; }

say "Workspace: $WORKSPACE"
for repo in membership-api membership-vue; do
  [[ -d "$WORKSPACE/$repo" ]] || echo "warning: $repo not found next to $SKILL_FOLDER (clone it into $WORKSPACE)"
done

# Skill discovery. A relative symlink keeps every agent on the same copy, so a
# `git pull` in MEMSKILL updates all of them. Falls back to a copy where symlinks
# are unavailable (e.g. Git Bash on Windows without developer mode).
link_skill() {
  local base="$1" name="$2" target_rel="$3"
  local dest="$WORKSPACE/$base/$name"
  mkdir -p "$WORKSPACE/$base"
  if [[ -L "$dest" ]]; then
    ln -sfn "$target_rel" "$dest"
  elif [[ -e "$dest" ]]; then
    echo "skip: $base/$name already exists and is not a MEMSKILL link"
    return
  elif ! ln -s "$target_rel" "$dest" 2>/dev/null; then
    cp -R "$WORKSPACE/$base/$target_rel" "$dest"
    echo "copied (symlink unavailable): re-run this script after every git pull"
    return
  fi
  echo "linked: $base/$name -> $target_rel"
}

say "Registering skills"
if has_agent claude; then
  link_skill .claude/skills membership-fullstack-standards "../../$SKILL_FOLDER"
  link_skill .claude/skills lean-feature-spec "../../$SKILL_FOLDER/feature-spec"
  link_skill .claude/skills membership-sprint-planning "../../$SKILL_FOLDER/sprint-planning"
fi
if has_agent antigravity; then
  # .agents/skills is read by Antigravity and by other Agent-Skills compatible tools.
  link_skill .agents/skills membership-fullstack-standards "../../$SKILL_FOLDER"
  link_skill .agents/skills lean-feature-spec "../../$SKILL_FOLDER/feature-spec"
  link_skill .agents/skills membership-sprint-planning "../../$SKILL_FOLDER/sprint-planning"
fi

# Always-on rules. AGENTS.md covers Codex, Cursor, Copilot, Windsurf and Antigravity;
# GEMINI.md covers Antigravity/Gemini CLI; CLAUDE.md covers Claude Code. Only the
# managed block is replaced, anything else in these files is preserved.
upsert_rules() {
  local file="$WORKSPACE/$1"
  local block
  block="$(printf '%s\n%s\n%s' "$BEGIN_MARK" "$(cat "$SKILL_DIR/setup/workspace-rules.md")" "$END_MARK")"
  if [[ -f "$file" ]] && grep -qF "MEMSKILL:BEGIN" "$file"; then
    BLOCK="$block" python3 -I -c '
import os, re, sys
path = sys.argv[1]
text = open(path, encoding="utf-8").read()
text = re.sub(r"<!-- MEMSKILL:BEGIN.*?<!-- MEMSKILL:END -->", lambda _: os.environ["BLOCK"], text, flags=re.S)
open(path, "w", encoding="utf-8").write(text)
' "$file"
    echo "updated: $1"
  elif [[ -f "$file" ]]; then
    cp "$file" "$file.bak"
    { printf '%s\n\n' "$block"; cat "$file.bak"; } > "$file"
    echo "prepended to: $1 (backup: $1.bak)"
  else
    printf '%s\n' "$block" > "$file"
    echo "created: $1"
  fi
}

say "Writing always-on rules"
upsert_rules AGENTS.md
has_agent antigravity && upsert_rules GEMINI.md
has_agent claude && upsert_rules CLAUDE.md

# Knowledge graph (graphify). Code is parsed locally with tree-sitter: no LLM call,
# nothing leaves the machine.
if [[ $BUILD_GRAPH -eq 1 ]]; then
  say "Knowledge graph (graphify)"
  export PATH="$HOME/.local/bin:$PATH"
  if ! command -v graphify >/dev/null; then
    if command -v uv >/dev/null; then uv tool install graphifyy
    elif command -v pipx >/dev/null; then pipx install graphifyy
    else
      echo "graphify not installed: install uv or pipx, then re-run. Agents fall back to grep meanwhile."
      BUILD_GRAPH=0
    fi
  fi
fi
if [[ $BUILD_GRAPH -eq 1 ]]; then
  if [[ ! -f "$WORKSPACE/.graphifyignore" ]]; then
    cp "$SKILL_DIR/setup/graphifyignore.template" "$WORKSPACE/.graphifyignore"
    echo "created: .graphifyignore (secrets, vendor and node_modules excluded)"
  else
    echo "kept existing .graphifyignore (compare with setup/graphifyignore.template)"
  fi
  (cd "$WORKSPACE" && graphify update .)
  if has_agent claude; then
    # Adds PreToolUse hooks that steer Claude Code to the graph before grep/read.
    (cd "$WORKSPACE" && graphify claude install)
  fi
fi

# Keep graph artifacts out of the product repos without touching their tracked
# .gitignore (info/exclude is local to each clone, so no commit noise in feature branches).
say "Git excludes for product repos"
for repo in membership-api membership-vue; do
  exclude="$WORKSPACE/$repo/.git/info/exclude"
  [[ -f "$exclude" ]] || continue
  for pattern in graphify-out/ .graphifyignore; do
    grep -qxF "$pattern" "$exclude" || printf '%s\n' "$pattern" >> "$exclude"
  done
  echo "excluded graphify artifacts in: $repo"
done

say "Optional: ponytail plugin"
cat <<'MSG'
The lean ladder is already built into MEMSKILL (references/lean-ladder.md), so this
is optional. The plugin adds a cost/token band and /ponytail-* slash commands.
  Claude Code : send these as two separate prompts
                  /plugin marketplace add DietrichGebert/ponytail
                  /plugin install ponytail@ponytail
  Antigravity : agy plugin install https://github.com/DietrichGebert/ponytail
MSG

say "Done"
echo "Open the workspace root ($WORKSPACE) in your agent and start prompts with @$SKILL_FOLDER/SKILL.md"
