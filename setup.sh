#!/usr/bin/env bash
set -e

HOME_DIR="${HOME:?HOME is not set}"
BASEDIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)
AGENTS_DIR="$HOME_DIR/.agents"
CODEX_DIR="${CODEX_HOME:-$HOME_DIR/.codex}"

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
    local entry='*/15 * * * * PATH="/opt/homebrew/bin:/usr/local/bin:$PATH" GIT_TERMINAL_PROMPT=0 GIT_SSH_COMMAND="ssh -o BatchMode=yes -o ConnectTimeout=20" git -C "$HOME/.agents" -c credential.interactive=false -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=20 pull --ff-only >/dev/null # codetrek-agents:git-pull'
    local current updated

    if ! command -v crontab >/dev/null 2>&1; then
        echo "ERROR: crontab is required to configure automatic updates." >&2
        return 1
    fi

    if ! current=$(LC_ALL=C crontab -l 2>&1); then
        case "$current" in
            'no crontab for '*|'crontab: no crontab for '*) current= ;;
            *) printf '%s\n' "$current" >&2; return 1 ;;
        esac
    fi

    if [[ -z "$current" ]]; then
        updated=$entry
    else
        updated=$(ENTRY="$entry" awk '
            !/^[[:space:]]*#/ && / # codetrek-agents:git-pull$/ {
                if (!installed++) print ENVIRON["ENTRY"]
                next
            }
            { print }
            END { if (!installed) print ENVIRON["ENTRY"] }
        ' <<< "$current")
    fi

    if [[ "$updated" != "$current" ]]; then
        printf '%s\n' "$updated" | crontab -
    fi
}

######################
# .agents
if ! [[ "$BASEDIR" -ef "$AGENTS_DIR" ]]; then
    symlnk "$BASEDIR" "$AGENTS_DIR"
fi

######################
# .codex
mkdir -p "$CODEX_DIR"
if [[ "$CODEX_DIR" == "$HOME_DIR/.codex" ]]; then
    symlnk ../.agents/AGENTS.md "$CODEX_DIR/AGENTS.md"
    symlnk ../.agents/agents "$CODEX_DIR/agents"
else
    symlnk "$AGENTS_DIR/AGENTS.md" "$CODEX_DIR/AGENTS.md"
    symlnk "$AGENTS_DIR/agents" "$CODEX_DIR/agents"
fi

######################
# .claude
mkdir -p "$HOME_DIR/.claude"
symlnk ../.agents/AGENTS.md "$HOME_DIR/.claude/CLAUDE.md"
symlnk ../.agents/skills "$HOME_DIR/.claude/skills"

######################
# .copilot
mkdir -p "$HOME_DIR/.copilot"
symlnk ../.agents/skills "$HOME_DIR/.copilot/skills"
symlnk ../.agents/agents "$HOME_DIR/.copilot/agents"

install_git_pull_cron

######################
# Finally
echo Done!
