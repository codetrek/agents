import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type ValidationIssue = {
  rule: string;
  file: string;
  line?: number;
  message: string;
};

const IGNORED_DIRS = new Set([".git", ".tmp", ".worktrees", "eval", "node_modules"]);
const SKILL_ROOTS = ["skills", ".agents/skills"];
const PERSONAL_PATH_RE = /(?:\/Users\/[A-Za-z0-9._-]+|C:\\Users\\[A-Za-z0-9._-]+)/;
const MD_LINK_RE = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

const toPosix = (p: string): string => p.split(path.sep).join("/");

const walkFiles = (rootDir: string, relDir = ""): string[] => {
  const absDir = path.join(rootDir, relDir);
  if (!fs.existsSync(absDir)) {
    return [];
  }
  const entries = fs.readdirSync(absDir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) {
        continue;
      }
      files.push(...walkFiles(rootDir, path.join(relDir, entry.name)));
    } else if (entry.isFile()) {
      files.push(toPosix(path.join(relDir, entry.name)));
    }
  }
  return files.sort();
};

const githubSlug = (heading: string): string => {
  const plain = heading
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim()
    .toLowerCase();
  const kept = [...plain].filter((ch) => /[\p{L}\p{N} _-]/u.test(ch)).join("");
  return kept.replace(/\s+/g, "-");
};

const extractAnchors = (content: string): Set<string> => {
  const anchors = new Set<string>();
  const counts = new Map<string, number>();
  let inCode = false;
  for (const line of content.split(/\r?\n/)) {
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      continue;
    }
    const match = line.match(/^#{1,6}\s+(.+?)(?:\s+#+)?\s*$/);
    if (!match) {
      continue;
    }
    const slug = githubSlug(match[1]);
    const count = counts.get(slug) ?? 0;
    counts.set(slug, count + 1);
    anchors.add(count === 0 ? slug : `${slug}-${count}`);
  }
  return anchors;
};

const checkMarkdownLinks = (rootDir: string, mdFiles: string[]): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];
  const anchorsByFile = new Map<string, Set<string>>();

  for (const relFile of mdFiles) {
    const content = fs.readFileSync(path.join(rootDir, relFile), "utf8");
    anchorsByFile.set(relFile, extractAnchors(content));
  }

  for (const relFile of mdFiles) {
    const content = fs.readFileSync(path.join(rootDir, relFile), "utf8");
    let inCode = false;
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.trim().startsWith("```")) {
        inCode = !inCode;
        continue;
      }
      if (inCode) {
        continue;
      }
      for (const match of line.matchAll(MD_LINK_RE)) {
        const rawTarget = match[1];
        if (/^(?:https?:|mailto:|daynight:)/.test(rawTarget)) {
          continue;
        }
        const hashIdx = rawTarget.indexOf("#");
        const pathPart = hashIdx === -1 ? rawTarget : rawTarget.slice(0, hashIdx);
        const rawFragment = hashIdx === -1 ? "" : rawTarget.slice(hashIdx + 1);
        const fragment = rawFragment ? decodeURIComponent(rawFragment) : "";
        const resolved = pathPart
          ? toPosix(path.normalize(path.join(path.posix.dirname(relFile), pathPart)))
          : relFile;
        const absTarget = path.join(rootDir, resolved);

        if (!fs.existsSync(absTarget)) {
          issues.push({
            rule: "markdown-link",
            file: relFile,
            line: i + 1,
            message: `Broken relative link "${rawTarget}" (target "${resolved}" does not exist). Fix the path or remove the stale reference.`,
          });
          continue;
        }
        if (fragment && anchorsByFile.has(resolved) && !anchorsByFile.get(resolved)!.has(fragment)) {
          issues.push({
            rule: "markdown-anchor",
            file: relFile,
            line: i + 1,
            message: `Broken anchor "#${fragment}" in "${resolved}". Update the fragment to match an existing heading in "${resolved}".`,
          });
        }
      }
    }
  }
  return issues;
};

const parseFrontmatter = (content: string): Record<string, string> | null => {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    return null;
  }
  const fields: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) {
      fields[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "");
    }
  }
  return fields;
};

const checkSkills = (rootDir: string): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];
  const seenNames = new Map<string, string>();

  for (const skillRoot of SKILL_ROOTS) {
    const absRoot = path.join(rootDir, skillRoot);
    if (!fs.existsSync(absRoot)) {
      continue;
    }
    const entries = fs
      .readdirSync(absRoot, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      const relSkillDir = toPosix(path.join(skillRoot, entry.name));
      const relSkillMd = `${relSkillDir}/SKILL.md`;
      const absSkillMd = path.join(rootDir, relSkillMd);

      if (!fs.existsSync(absSkillMd)) {
        issues.push({
          rule: "skill-entry",
          file: relSkillDir,
          message: `Skill directory "${relSkillDir}" is missing SKILL.md. Add SKILL.md or remove the empty directory.`,
        });
        continue;
      }

      const content = fs.readFileSync(absSkillMd, "utf8");
      const fm = parseFrontmatter(content);
      if (!fm) {
        issues.push({
          rule: "skill-frontmatter",
          file: relSkillMd,
          message: `Missing YAML frontmatter in "${relSkillMd}". Add frontmatter with "name: ${entry.name}" and a non-empty "description".`,
        });
        continue;
      }

      if (fm.name !== entry.name) {
        issues.push({
          rule: "skill-name",
          file: relSkillMd,
          message: `Frontmatter name "${fm.name ?? ""}" does not match directory "${entry.name}". Set "name: ${entry.name}".`,
        });
      }

      if (!fm.description) {
        issues.push({
          rule: "skill-description",
          file: relSkillMd,
          message: `Missing non-empty frontmatter "description" in "${relSkillMd}".`,
        });
      }

      if (fm.name) {
        const prev = seenNames.get(fm.name);
        if (prev) {
          issues.push({
            rule: "skill-duplicate-name",
            file: relSkillMd,
            message: `Duplicate skill name "${fm.name}" (already defined in "${prev}"). Rename one skill or remove the duplicate.`,
          });
        } else {
          seenNames.set(fm.name, relSkillMd);
        }
      }

      const disableModelInvocation = fm["disable-model-invocation"] === "true";
      const relYaml = `${relSkillDir}/agents/openai.yaml`;
      const absYaml = path.join(rootDir, relYaml);
      if (!fs.existsSync(absYaml)) {
        continue;
      }

      const yamlText = fs.readFileSync(absYaml, "utf8");
      const allowImplicitFalse = /^\s*allow_implicit_invocation:\s*false\s*$/m.test(yamlText);
      if (disableModelInvocation !== allowImplicitFalse) {
        issues.push({
          rule: "skill-invocation-policy",
          file: relYaml,
          message: disableModelInvocation
            ? `"${relSkillMd}" sets "disable-model-invocation: true", so "${relYaml}" must set "policy.allow_implicit_invocation: false".`
            : `"${relYaml}" sets "allow_implicit_invocation: false", so "${relSkillMd}" must set "disable-model-invocation: true".`,
        });
      }

      if (/^interface:\s*$/m.test(yamlText)) {
        for (const key of ["display_name", "short_description", "default_prompt"]) {
          const fieldMatch = yamlText.match(new RegExp(`^\\s*${key}:\\s*(.+)$`, "m"));
          const value = fieldMatch ? fieldMatch[1].trim().replace(/^["']|["']$/g, "") : "";
          if (!value) {
            issues.push({
              rule: "openai-yaml-interface",
              file: relYaml,
              message: `Missing non-empty "interface.${key}" in "${relYaml}".`,
            });
          }
        }
        const promptMatch = yamlText.match(/^\s*default_prompt:\s*"([^"]+)"/m);
        if (promptMatch) {
          const refs = [...promptMatch[1].matchAll(/\$([a-z0-9-]+)/g)].map((m) => m[1]);
          if (refs.length > 0 && !refs.includes(entry.name)) {
            issues.push({
              rule: "openai-yaml-prompt-ref",
              file: relYaml,
              message: `"default_prompt" references ${refs.map((r) => "$" + r).join(", ")} instead of "$${entry.name}". Update default_prompt to reference "$${entry.name}".`,
            });
          }
        }
      }
    }
  }

  return issues;
};

const checkAgents = (rootDir: string): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];
  const absAgentsDir = path.join(rootDir, "agents");
  if (!fs.existsSync(absAgentsDir)) {
    return issues;
  }

  const entries = fs.readdirSync(absAgentsDir).sort();
  const baseNames = new Set<string>();
  for (const name of entries) {
    if (name.endsWith(".agent.md")) {
      baseNames.add(name.slice(0, -".agent.md".length));
    } else if (name.endsWith(".toml")) {
      baseNames.add(name.slice(0, -".toml".length));
    }
  }

  for (const base of [...baseNames].sort()) {
    const relMd = `agents/${base}.agent.md`;
    const relToml = `agents/${base}.toml`;
    const absMd = path.join(rootDir, relMd);
    const absToml = path.join(rootDir, relToml);

    if (!fs.existsSync(absMd) || !fs.existsSync(absToml)) {
      const missing = !fs.existsSync(absMd) ? relMd : relToml;
      issues.push({
        rule: "agent-pair",
        file: missing,
        message: `Agent "${base}" is missing paired definition "${missing}". Keep Copilot (.agent.md) and Codex (.toml) definitions paired.`,
      });
      continue;
    }

    const mdContent = fs.readFileSync(absMd, "utf8");
    const tomlContent = fs.readFileSync(absToml, "utf8");
    const fm = parseFrontmatter(mdContent);
    const tomlNameMatch = tomlContent.match(/^name\s*=\s*"([^"]+)"/m);
    const tomlName = tomlNameMatch ? tomlNameMatch[1] : "";

    if (!fm || fm.name !== base) {
      issues.push({
        rule: "agent-name",
        file: relMd,
        message: `Frontmatter name "${fm?.name ?? ""}" in "${relMd}" must match "${base}".`,
      });
    }
    if (tomlName !== base) {
      issues.push({
        rule: "agent-name",
        file: relToml,
        message: `TOML name "${tomlName}" in "${relToml}" must match "${base}".`,
      });
    }

    const mdBody = mdContent.replace(/^---\r?\n[\s\S]*?\r?\n---\s*/, "").replace(/\*\*/g, "").trim();
    const tomlBodyMatch = tomlContent.match(/developer_instructions\s*=\s*"""\r?\n([\s\S]*?)\r?\n"""/);
    const tomlBody = tomlBodyMatch ? tomlBodyMatch[1].replace(/\*\*/g, "").trim() : "";

    if (!tomlBody || mdBody !== tomlBody) {
      issues.push({
        rule: "agent-body-parity",
        file: relToml,
        message: `Instructions in "${relToml}" drifted from "${relMd}". Synchronize both files so Copilot and Codex receive identical agent instructions.`,
      });
    }
  }

  return issues;
};

const checkPersonalPaths = (rootDir: string, files: string[]): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];
  for (const relFile of files) {
    if (relFile === "scripts/validate-repo.ts" || relFile === "scripts/validate-repo.test.ts") {
      continue;
    }
    const content = fs.readFileSync(path.join(rootDir, relFile), "utf8");
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      if (PERSONAL_PATH_RE.test(lines[i])) {
        issues.push({
          rule: "personal-path",
          file: relFile,
          line: i + 1,
          message: `Machine-specific user path found in "${relFile}:${i + 1}". Replace with a relative path, "~", or an environment variable.`,
        });
      }
    }
  }
  return issues;
};

export const validateRepo = (rootDir: string): ValidationIssue[] => {
  const files = walkFiles(rootDir);
  const mdFiles = files.filter((f) => f.endsWith(".md"));
  return [
    ...checkMarkdownLinks(rootDir, mdFiles),
    ...checkSkills(rootDir),
    ...checkAgents(rootDir),
    ...checkPersonalPaths(rootDir, files),
  ];
};

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const issues = validateRepo(rootDir);
  if (issues.length > 0) {
    for (const issue of issues) {
      const loc = issue.line ? `${issue.file}:${issue.line}` : issue.file;
      console.error(`[${issue.rule}] ${loc}: ${issue.message}`);
    }
    process.exit(1);
  }
  console.log(`OK: validated ${rootDir}`);
}
