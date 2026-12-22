---
name: maintain-repo-instructions
description: 维护与更新本仓库的 AGENTS.md 和 skills/ 文档。用于根据真实 agent 执行问题调整规则、精简全局指示、同步关联 skill 与元数据，并核查重复、冲突、冗余和断链。
---

# 维护本仓库的指令与 Skills

本 skill 仅用于维护本仓库自身的 `AGENTS.md` 与 `skills/`。更新规则时以「高信号密度、单一权威来源、零冲突零断链」为目标。

## 1. 先定位根因，再决定改哪里

- 遇到实际执行偏差（如任务描述过长、过度使用 Subtask、移交任务缺少具体实现方案）时，先读取真实任务/会话案例核实具体现象，再用 `rg` 检索 `AGENTS.md` 与 `skills/` 找出造成引导偏差的原文。
- 对照底层工具手册（如 Daynight 的 `daynight://manuals/*.md`），确认规则与产品机制一致，不把 CLI/MCP 字段说明或命令细节抄进 skill。
- 遵守 [README.md](../../../README.md) 的职责边界：脱离 Daynight 仍有独立价值的通用方法放对应方法 skill，授权、阶段产出、移交与停止条件放 `dn-use`，跨项目常驻硬约束才放 `AGENTS.md`。

## 2. 单一权威来源与精简写作

- **一条规则只在一处完整展开**。例如实施任务就绪标准集中在 `skills/dn-use/references/delivery-checks.md`，材料归属集中在 `skills/dn-use/references/documents.md`；其他入口文件只保留一句门禁提示并链接到对应锚点，不在多个文件里重复展开同一组细节清单。
- **整篇重构，不打补丁**。新增或修改规则时同步清理同一段落的旧铺垫、重复举例和情绪化说教；修改 `AGENTS.md` 时保持全局常驻文档精炼，定期淘汰针对旧模型或旧环境的过时 workaround。
- 仓库自用维护 skill 放在 `.agents/skills/`，不放入会全局安装的根目录 `skills/`。

## 3. 同步关联文件与元数据

- 修改任何规则或重命名章节标题前，先 `rg` 全仓库找出所有引用该概念或锚点的文档，一并同步语义与链接，避免跨文档冲突（如 `drive-goal.md`、`goal.md`、`create-delivery-tasks.md`、`handoff.md`、`common.md` 之间的联动）。
- 核心职责发生变化时，同步检查对应入口的 `SKILL.md` frontmatter `description` 与 `agents/openai.yaml` 的 `short_description`。

## 4. 改完后四维自查与链接校验

提交前对本次改动及受影响文档做四维检查，确保没有：

1. **重复**：同一条约束或举例在相邻段落或不同文件里反复展开。
2. **冲突**：新规则与旧段落、相邻流程或跨文档约定互相打架。
3. **冗余**：无约束力的空话、低频场景占驻全局文档、过时环境补丁。
4. **错误**：断链、失效的 `#anchor` 锚点、与真实工具行为不符的描述。

修改标题或链接后，运行脚本校验受影响 Markdown 文件的相对路径和 `#anchor` 全部解析有效。

## 5. 提交卫生

- 只 stage 本次变更涉及的文件，避免把工作区中未跟踪的实验或临时目录（如 `eval/`、`.tmp/`）带入提交。
- 遵循本仓库非 conventional commits 的既有风格，标题简洁概括改动，body 列出核心调整点；推送 `main` 前确认已获当次 push 授权。
