#!/usr/bin/env bash
# Links every skill in skills/ into Claude Code, Codex and agy, and builds the shared rules into Codex's and agy's global rules files.
# Safe to rerun: it replaces only symlinks and the rules files it built itself, and skips (with a warning) any other real file or folder.
set -euo pipefail

REPO="$(cd "$(dirname "$0")" && pwd)"

link() { # link <target> <destination>
  local target="$1" dest="$2"
  mkdir -p "$(dirname "$dest")"
  if [ -e "$dest" ] && [ ! -L "$dest" ]; then
    echo "skip $dest (exists and is not a symlink)"
    return
  fi
  ln -sfn "$target" "$dest"
  echo "link $dest -> $target"
}

for skill in "$REPO"/skills/*/; do
  name="$(basename "$skill")"
  link "$REPO/skills/$name" "$HOME/.agents/skills/$name"            # Codex
  link "../../.agents/skills/$name" "$HOME/.claude/skills/$name"    # Claude Code
  link "$REPO/skills/$name" "$HOME/.gemini/config/skills/$name"     # agy
  [ -d "$HOME/.claude-slack/skills" ] && link "../../.agents/skills/$name" "$HOME/.claude-slack/skills/$name"  # hydra sessions
done

# rtl lives in the gh-rtl repo, not here; link it for Claude Code and hydra sessions when that checkout exists.
if [ -d "$HOME/angellist/gh-rtl/skills/rtl" ]; then
  link "$HOME/angellist/gh-rtl/skills/rtl" "$HOME/.agents/skills/rtl"
  link "../../.agents/skills/rtl" "$HOME/.claude/skills/rtl"
  [ -d "$HOME/.claude-slack/skills" ] && link "../../.agents/skills/rtl" "$HOME/.claude-slack/skills/rtl"
fi

# Git runs this script after every commit, pull and rebase here, so the built rules files never go stale.
git -C "$REPO" config core.hooksPath hooks

# Codex and agy do not expand Claude's @include, so each gets the rules as one built file. Rerun this script after editing rules/.
MARK='<!-- built by agent-skills install.sh: edit rules/*.md, then rerun it -->'
build_rules() { # build_rules <destination>
  local dest="$1"
  if [ -e "$dest" ] && [ ! -L "$dest" ] && ! grep -qF "$MARK" "$dest"; then
    echo "skip $dest (exists and was not built by this script)"
    return
  fi
  mkdir -p "$(dirname "$dest")"
  rm -f "$dest" # a symlink here would otherwise be written through into the rules file it points to
  { echo "$MARK"; cat "$REPO/rules/code-rules.md"; echo; cat "$REPO/rules/working-rules.md"; } > "$dest"
  echo "build $dest"
}
build_rules "$HOME/.gemini/config/AGENTS.md" # agy
build_rules "$HOME/.codex/AGENTS.md"         # Codex

cat <<EOF

One manual step for Claude Code: in your CLAUDE.md, under "Code Rules", add this line so the rules load:

@$REPO/rules/code-rules.md
EOF
