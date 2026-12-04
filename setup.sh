#!/usr/bin/env bash
set -e

BASEDIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)

# symlnk <src> <dest>
function symlnk() {
    local src=$1
    local target=$2

    if [[ -L "$target" ]]; then
        if [[ $(readlink "$target") == "$src" ]] ||
            (cd "$(dirname "$target")" && [[ "$src" -ef "$(basename "$target")" ]]); then
            return 0
        fi
        unlink "$target"
    elif [[ -e "$target" ]]; then
        echo "ERROR: $target already exists. Move it aside and run setup again!" >&2
        return 1
    fi
    ln -s "$src" "$target"
}

function install_git_pull_cron() {
    local entry='*/15 * * * * PATH="/opt/homebrew/bin:/usr/local/bin:$PATH" GIT_TERMINAL_PROMPT=0 git -C "$HOME/.agents" pull --ff-only >/dev/null # codetrek-agents:git-pull'
    local current updated

    if ! current=$(LC_ALL=C crontab -l 2>&1); then
        case "$current" in
            'no crontab for '*|'crontab: no crontab for '*) current= ;;
            *) printf '%s\n' "$current" >&2; return 1 ;;
        esac
    fi

    if [[ -z "$current" ]]; then
        updated=$entry
    else
        updated=$(awk -v entry="$entry" '
            !/^[[:space:]]*#/ && / # codetrek-agents:git-pull$/ {
                if (!installed++) print entry
                next
            }
            { print }
            END { if (!installed) print entry }
        ' <<< "$current")
    fi

    if [[ "$updated" != "$current" ]]; then
        printf '%s\n' "$updated" | crontab -
    fi
}

######################
# .agents
if ! [[ "$BASEDIR" -ef ~/.agents ]]; then
    symlnk "$BASEDIR" ~/.agents
fi

######################
# .codex
mkdir -p ~/.codex
symlnk ../.agents/AGENTS.md ~/.codex/AGENTS.md
symlnk ../.agents/agents ~/.codex/agents

######################
# .claude
mkdir -p ~/.claude
symlnk ../.agents/AGENTS.md ~/.claude/CLAUDE.md
symlnk ../.agents/skills ~/.claude/skills

######################
# .copilot
mkdir -p ~/.copilot
symlnk ../.agents/skills ~/.copilot/skills
symlnk ../.agents/agents ~/.copilot/agents

install_git_pull_cron

######################
# Finally
echo Done!
