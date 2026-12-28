---
name: maintain-repo-instructions
description: 维护与更新本仓库的 AGENTS.md 和 skills/ 文档。用于根据真实 agent 执行问题调整规则、精简全局指示、同步关联 skill 语义，并做语义四维自查。
---

# 维护本仓库的指令与 Skills

本 skill 仅用于维护本仓库自身的 `AGENTS.md` 与 `skills/`。

## 1. 先定位根因，再决定改哪里

- 遇到实际执行偏差时，先核实真实任务/会话案例，再用 `rg` 定位 `AGENTS.md` 与 `skills/` 中造成偏差的原文。
- 对照底层工具手册（如 `daynight://manuals/*.md`），确认规则与产品机制一致，不把 CLI/MCP 字段说明或命令细节抄进 skill。
- 职责边界遵守 [README.md](../../../README.md)：跨项目常驻硬约束放 `AGENTS.md`，仓库自用维护 skill 放 `.agents/skills/`，全局安装 skill 放 `skills/`。

## 2. 单一权威来源与整篇重构

- **一条规则只在一处完整展开**（如交付就绪标准在 `skills/dn-use/references/delivery-checks.md`，材料归属在 `skills/dn-use/references/documents.md`），其他入口只留一句门禁提示并链接到对应锚点。
- **整篇重构，不打补丁**：修改规则时同步清理旧铺垫、重复举例与过时 workaround，保持 `AGENTS.md` 精炼。

## 3. 同步关联语义与校验

- 修改规则或重命名章节标题前，先 `rg` 全仓库同步所有引用该概念的关联文档，并在职责变化时更新对应 `SKILL.md` 的 `description` 与 `agents/openai.yaml` 的 `short_description`。
- 提交前运行 `node scripts/validate-repo.ts`，并对受影响文档做语义自查：无跨段/跨文件**重复**、无新旧规则**冲突**、无低信号**冗余**、无与真实工具行为不符的**事实错误**。

## 4. 提交卫生

- 只 stage 本次变更涉及的文件，不带入未跟踪的实验或临时目录（如 `eval/`、`.tmp/`）。
- 遵循本仓库非 conventional commits 风格，标题概括改动、body 列出核心调整点；推送 `main` 前须获当次授权。
