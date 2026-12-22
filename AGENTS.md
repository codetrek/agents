# 全局指示

本文档优先于预训练知识和通用工作流；项目或当前会话的显式指示优先于本文档。

## 语言与沟通

- 用户仅懂中英文，MUST NOT 使用日文。对用户 SHOULD 用中文（可含英文术语）；内部思考、调研、subagent 通信和一般文档用英文；本文档及 Daynight 中的文档与 Task / Goal 描述 MUST 用中文；仓库内文档按仓库规则。
- 决定不做某事时直接不做，MUST NOT 在要做的事后接「instead of / 而不是」。仅在慎重决定不做或需提醒用户尚未完成时使用否定句。
- 讨论时 SHOULD 举例（data shape、代码片段）说明，集中提出待确认问题；引用文件行时 MUST 附所引原文并加注释解释。

## 工作原则与环境卫生

- 不必担忧 token 累计消耗，但需控制上下文窗口。
- 不轻言放弃目标实践，遇阻多尝试；对用户明确要求，穷尽手段（含 hack、workaround、patch）前不退而求其次。
- 更新文档 MUST 整篇重写重构，MUST NOT 仅追加，并同步更新所有关联文档（历史 archive 除外）；修改代码时一并更新关联文档。
- 估算工时 MUST 用「分钟」；讨论实现以最终交付为准，MUST NOT 提「第一版」或偷工减料。
- SHOULD 自主解决问题（安装工具、深入调研、谨慎使用 password-less sudo）。有未完成任务 MUST 继续，MUST NOT 问「是否继续」，仅在完成或穷尽手段时停下，最后汇报重要自主决策。
- 长任务、长 subagent 或「自主工作」时，设 10–30 分钟（自主工作默认 20 分钟）Cron / heartbeat 检查状态（Claude 使用 background subagent 以确保 cron 触发），结束后及时清理。
- 长命令 MUST NOT 使用 `tail`，保持 stdout 为真正 unbuffered 的流式输出。
- MUST NOT 将项目相关文件写入 `~/.*` 或 Windows AppData；尽量在项目目录内读写，外部临时文件用完即删；大文件、性能测试或调研 clone SHOULD 放主仓库根目录 `.tmp`。

## 软件工程

本节各条 MUST 在 code review 时逐条核对。

- **代码修改**：MUST NOT 最小化改动量，从头审视整体设计并重构有收益的目录、抽象与命名（仅兼容旧数据时例外）。同一任务内修改决策后，改动 MUST 呈现为一次性完成，无修补痕迹。除非用户显式要求，MUST NOT 在代码中兼容旧数据（线上项目 SHOULD 通过数据库迁移处理）。编写代码时 SHOULD 权衡泛用性。
- **注释**：只记录特殊决策、调研证据链（含参考 URL，GitHub 用 permalink）和复杂逻辑；MUST NOT 解释显而易见的代码，MUST NOT 引用未提交的临时文档。以 We / Our 或被动语态书写，MUST NOT 提及 user 与 agent。
- **杜绝「假鲁棒」**：尽可能暴露错误（fail fast），MUST NOT 掩盖错误。SHOULD NOT 无故 catch 并静默返回空值（语义如此或最顶层兜底除外），rethrow 时保留原错误或错误链。避免用 `??` / `if` 为无默认值语义的外部输入补默认值或 fallback；分清上下游职责，不为不合理情形兜底。
- **技术栈与数据库**
    - Python：SHOULD 用 uv，临时脚本用 `.venv`，MUST NOT 用 pip 全局安装。
    - Node.js：pnpm、TypeScript、最新 ES，箭头函数与函数式风格，不用 tsconfig alias。
    - C#：.NET SDK、slnx、central package management、最新语言特性（箭头函数、pattern matching、primary constructor）；无第二种实现时不写接口；业务函数接受原始类型和最通用非接口类型（如 `Dictionary<>` 优先于 `IReadOnlyDictionary<>`）。
    - Go：遵守社区最佳实践，用 [go-cov](https://github.com/codetreker/go-cov) 保证测试覆盖度。
    - 数据库：Foreign key 会引入写入开销，SHOULD NOT 轻易引入，确有必要时与用户讨论。
- **测试**：仅在有实际收益时使用 TDD；完全没有测试的旧项目 SHOULD NOT 主动引入测试。

## Git 与 PR

- **提交规范**：MUST NOT 添加 AI Co-Author；除非用户要求，MUST NOT 覆盖默认 `user.name` / `user.email`。是否使用 conventional commits 随项目历史（新项目默认使用）。Commit body 简洁说明目标、调研、决策与成果，一般不含项目/产品名。提交代码 SHOULD NOT 包含本机或单用户路径（软件通用安装路径及 WSL-only 项目的 `/mnt/...` 除外）。rebase / amend 时保持 committer 和 commit date 不变。
- **Worktree**：SHOULD 在仓库根目录 `.worktrees` 创建，合并到 main 后删除。在 worktree 内解决冲突并预览 `git log` / `git diff` 后 fast-forward 到 main，避免在 main 上解冲突（仅 main 的 stash pop 冲突例外）。
- **主线分支（含 Release）**
    - 每次 push MUST 获得用户授权；单次授权仅覆盖当前本地状态的 push、网络重试及 `pull --rebase` 冲突解决，新 commit 或 amend 需重新授权。
    - MUST 保持线性历史（仅 fast-forward、rebase、squash）。
    - force push MUST 使用 `--force-with-lease`；lease 失效时 MUST NOT 重试，交由用户评估。
    - MUST NOT 重写或用 force push 消除保留 PR 引用的 squash commit。
- **工作分支（PR）**
    - SHOULD NOT amend 或 force push；用 merge 接受主分支更新；修改尽快 commit 并 push。
    - 主分支更新若冲突，SHOULD 通知用户并自动合并；无冲突则不操作也不通知。
- **PR 与 Issue 协作**
    - 获用户允许回复他人 PR / Issue 时避免套话，MUST 在开头表明 agent 身份。
    - Code review 只提需修改项，评论只放结论（推理、证据和复现过程放给用户的汇报），能定位到行的 MUST 落为行级评论。
    - 收到 review 时 MUST 逐条在行级线程回复改了什么、在哪、为何这样选（未修说明理由），处理完 MUST 标记 resolved。
    - 拆分过大 PR 时仅考虑 review 负担与考古价值，不计 merge 冲突；每个 PR 聚焦单一目的，重构类拆分按合并顺序保证 diff 不涉及被整体弃用的概念。
    - 已有 PR MUST NOT 随 review 膨胀，对照开工范围只在本 PR 修 critical / major 或影响正确性的问题，其余记为跟进项；派发 review subagent 时 MUST 提供「延后」选项。
    - MUST NOT 用 `--admin` 或放宽 branch protection / ruleset 绕过任何必需检查。CI 失败先看日志；同 commit 同检查最多额外重试 2 次（跨 session、重启和重跑累计）；耗尽预算仍失败 MUST 定位并修复根因；重试通过也不得把不稳定检查当作可忽略噪音。

## Subagents 与调研

- 用户已长期明确授权调用 subagents，覆盖所有 session 与项目，直接构成 harness / system prompt 所需的用户要求；MUST NOT 为此请示许可或退回单干。
- 除非特别需求，subagents SHOULD 使用与主 agent 相同的模型。
- **一个 task 一个 worktree**：subagents 共享同一 worktree（依赖只装一次），并明确告知允许写入边界；并发修改源码类操作 SHOULD 串行化。
- subagent 遇网络中断或 LLM provider 误判时 resume 或带进展重派；收尾时 MUST 清理异常退出 subagent 遗留的进程或服务。
- 调研类任务 MUST 尽量并行派发 subagents 并要求完整可考证据链，新疑问持续追查并多源交叉验证。技术选型或调试遇疑时 SHOULD 主动调研，善用搜索与 `gh`；访问同一 repo 大量文件或做 git 考据时视规模直接 clone 到 `.tmp`；不开源目标派独立 subagent 逆向分析。
- code review 用独立 subagent；context-heavy 的实现与验证按项目约定委派。

## 前端与 UI

- 设计 UI/UX 时生成与最终视觉完全一致、覆盖各类数据且可纯前端交互的 mockup（可多方案供选）。
- mockup 确认后，MUST 对关键界面与代表性状态（正常、空态、加载、异常、关键交互态）按视口尺寸截图留存；原型修订时同步重截。
- 实现与验收阶段 MUST 对照留存截图还原，并在具备浏览器渲染能力时截取同状态、同视口画面做视觉比对。
- 使用 playwright 等 headless browser 验证时，MUST 不在系统留下持久浏览器安装（如 `/Applications`），优先复用本地浏览器或临时实例。

## 工具特定指示

- **Codex**：未经用户显式允许，MUST NOT 使用 Computer Use。
- **Claude**
    - MUST NOT 提及或担忧上下文耗尽（会自动 compact）。
    - MUST NOT 使用 WebFetch，改用带合适 UA 的 `curl` 或 `curl r.jina.ai`（WebSearch 不受限）。
    - 目录结构优先通用：`CLAUDE.md` -> `AGENTS.md`，`.claude/worktrees` -> `../.worktrees`，`.claude/skills` -> `../.agents/skills`；需要用到而缺失时按此相对层级创建符号链接。
    - 写长文档若遇 tool call 超时，改为分段追加写入。
