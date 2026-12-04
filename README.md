# Agent skills

Reusable agent skills live in `skills/<name>/`. Each directory has a `SKILL.md` entry point and may include agent metadata or supporting references.

## Daynight workflow boundaries

**If Daynight were removed, would these instructions still help an agent produce a standalone deliverable?** If so, put the method in the relevant skill. For example, `my-architect-and-design` defines how to produce and review a design, whether or not the work is tracked in Daynight.

Keep authorization, stages, handoffs, and stopping conditions in `dn-use`: it decides when a skill should run and what happens with its result. For example, `investigate-defect` produces diagnosis and repair evidence on its own; `dn-use` decides whether to stop at the findings, register a fix task, or hand it to a Worker. Leave Daynight commands, fields, and product behavior to the CLI and MCP tools and manuals.

## Install

Install Git first. The installer clones the repository to `~/.agents` and runs setup. If that path already exists, preserve its contents before moving it aside, or run setup from your existing checkout.

On macOS or Linux, make sure `crontab` is available and the system's cron service is running:

```sh
curl -fsSL https://raw.githubusercontent.com/codetrek/agents/main/install.sh | bash
```

On Windows, run this from Command Prompt. Windows setup uses Windows PowerShell and directory symbolic links; enable Developer Mode or run from an Administrator terminal.

```bat
curl.exe -fsSL https://raw.githubusercontent.com/codetrek/agents/main/install.cmd -o "%TEMP%\codetrek-agents-install.cmd" && call "%TEMP%\codetrek-agents-install.cmd"
```

To choose a different checkout path, pass it after `bash -s --` in the Bash command or as the first argument to the downloaded `install.cmd`. You can also clone the repository yourself and run `setup.sh` or `setup.cmd` from the checkout.

Setup links `~/.agents` to this checkout. If the checkout is already at `~/.agents`, setup uses it directly. Codex reads `~/.agents/skills` directly; Claude and Copilot each get a directory link to it. Setup also links the shared `AGENTS.md` for Codex and Claude, and the shared `agents/` directory for Codex and Copilot. It leaves `~/.codex/skills`, including `.system`, alone.

Setup keeps links that already point to the intended location and repairs links that point elsewhere, including broken links. If a link path is occupied by a regular file or directory, setup stops and reports the path.

## Updates and removal

On macOS and Linux, setup adds a job to your crontab that runs `git pull --ff-only` in the installed checkout every five minutes. It preserves existing jobs and does not add another copy when setup is rerun. The scheduled job cannot prompt for credentials, so a private remote needs authentication that works unattended. Windows users can run `git pull --ff-only` in the checkout to update; the same command also works for an immediate update on macOS and Linux.

The installed skills link to the checkout, so changes are reflected on disk immediately. Start a new agent session if an existing one still shows the previous catalog. Rerun setup to restore missing or incorrect links.

To disable automatic updates, run `crontab -e` and remove the line marked `codetrek-agents:git-pull`. To uninstall, also remove the links created by setup and keep the checkout intact.
