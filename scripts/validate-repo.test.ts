import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { validateRepo } from "./validate-repo.ts";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const withTempRepo = (files: Record<string, string>, fn: (dir: string) => void): void => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agents-validate-"));
  try {
    for (const [relPath, content] of Object.entries(files)) {
      const absPath = path.join(dir, relPath);
      fs.mkdirSync(path.dirname(absPath), { recursive: true });
      fs.writeFileSync(absPath, content, "utf8");
    }
    fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
};

test("current repository passes all checks", () => {
  assert.deepEqual(validateRepo(REPO_ROOT), []);
});

test("catches broken relative markdown links and missing anchors", () => {
  withTempRepo(
    {
      "README.md": "# Title\n\nSee [missing](docs/nope.md) and [bad anchor](#does-not-exist).\n",
    },
    (dir) => {
      const rules = validateRepo(dir).map((i) => i.rule).sort();
      assert.deepEqual(rules, ["markdown-anchor", "markdown-link"]);
    },
  );
});

test("catches skill frontmatter name mismatch and missing description", () => {
  withTempRepo(
    {
      "skills/demo/SKILL.md": "---\nname: wrong-name\n---\n# Demo\n",
    },
    (dir) => {
      const rules = validateRepo(dir).map((i) => i.rule).sort();
      assert.deepEqual(rules, ["skill-description", "skill-name"]);
    },
  );
});

test("catches disable-model-invocation and allow_implicit_invocation drift", () => {
  withTempRepo(
    {
      "skills/demo/SKILL.md": "---\nname: demo\ndescription: test\ndisable-model-invocation: true\n---\n",
      "skills/demo/agents/openai.yaml":
        'interface:\n  display_name: "Demo"\n  short_description: "Test"\n  default_prompt: "Use $other"\n',
    },
    (dir) => {
      const rules = validateRepo(dir).map((i) => i.rule).sort();
      assert.deepEqual(rules, ["openai-yaml-prompt-ref", "skill-invocation-policy"]);
    },
  );
});

test("catches paired agent definition drift", () => {
  withTempRepo(
    {
      "agents/reviewer.agent.md": "---\nname: reviewer\n---\n\nReview carefully.\n",
      "agents/reviewer.toml": 'name = "reviewer"\ndeveloper_instructions = """\nDifferent instructions.\n"""\n',
    },
    (dir) => {
      const rules = validateRepo(dir).map((i) => i.rule);
      assert.deepEqual(rules, ["agent-body-parity"]);
    },
  );
});

test("catches machine-specific user paths", () => {
  withTempRepo(
    {
      "skills/demo/SKILL.md": "---\nname: demo\ndescription: test\n---\nSee /Users/alice/project.\n",
    },
    (dir) => {
      const rules = validateRepo(dir).map((i) => i.rule);
      assert.deepEqual(rules, ["personal-path"]);
    },
  );
});
