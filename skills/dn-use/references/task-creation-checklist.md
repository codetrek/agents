# 执行任务创建与移交硬清单

本清单适用于**普通实施/执行任务**（待确认想法走 [提案登记](workflows/draft-proposal.md)，Goal 走 [Goal 组织与维护](workflows/goal.md)）。创建或开启 `allowAgents=true` 前逐项核对，任一项未满足不得放行。Daynight 内新写或更新的描述与附件一律用中文（见 [文档语言](documents.md#文档语言)），项目解析与工具发现遵循 [通用规则](common.md#确定连接和已有工作)。

## A. 建单与就绪前（放行前必须全部满足）

- [ ] **查重与边界** — 搜索相关未完成与历史任务并 `task_show(view: "full")` 核对完整定义（必要时读附件），不重复创建、不接管活跃执行、不重开或追加范围到终态任务。
- [ ] **粒度与归属** — 按单 PR 可独立审查与验证拆分。直属 Goal 的实施任务默认直接挂到 Goal（`parentId = goalId`），不套空壳协调父 Task；仅在无 Goal 的多 PR 整体交付，或确需独立子验收边界/主任务 Worker 统筹时，按 [主任务与子任务规则](common.md#主任务与子任务subtask) 使用「主任务 + 少量 Subtask」。
- [ ] **`description` 只讲「本次任务是什么」（≤ 1K 字）** — 控制在约 1000 字以内，只写：目标与核心原则、范围边界与关键约束、PR 交付与合并责任（按 [PR 交付关联](common.md#维护交付关联) 将写入并读回 `pullRequests` 属性列为交回条件；持续驱动 Goal 默认 Worker 提 PR 交回、Driver 验收合并）、附件路径与章节索引。仅几句话即可说清的极简任务才全部内联。
- [ ] **附件写成可独立执行的任务规格（如 `plan.md`）** — 假定接手者无当前会话上下文且执行模型较弱，基于真实代码基线按 [开发材料规范](documents.md) 与 [实施任务规格附件骨架](documents.md#实施任务规格附件骨架) 组织附件（展开版分存，紧凑版合写保留独立专节；涉及数据/API 变更必设「数据与接口变更」专节；无副作用/无需新增观测写明理由），写清事实边界、已定技术决策与隐性职责排查、反捷径 Non-goals、实施步骤与验证样本、可勾选 DoD 及交付报告契约；缺少具体「怎么做」方案不得放行。单任务验收关闭前按 [验收报告规范](documents.md#各文件的用途) 上传 `acceptance-report.md` 并读回。
- [ ] **平台、执行档位与前置** — `requiredPlatform` 仅按实际实施与验证所需的操作系统设置（不限则在 `task_create` 中省略，更新清除传 `null`；限定时选 `windows`、`linux` 含 WSL 或 `macos`），不按当前主机选择；多系统验证写明如何通过 CI 或受控环境取得证据；需要区分任务复杂度时可选设 `executionTier`（`frontier` / `balanced` / `efficient` / `null`）；前置依赖仅登记真实代码或契约输入。

## B. 写入与读回（创建后、移交前）

- [ ] **初始状态与权限** — 已确认实施任务显式设为 `status=todo`，新建保持 `allowAgents=false`。主子结构中，主任务描述写清主任务执行者的统筹与组合验收职责，所有子任务保持 `allowAgents=false` 且不得对主任务建立 `dependsOn`。
- [ ] **有附件时上传、读回并回写索引** — `task_create` 拿到 `taskId` 后，用 `task_attachment_put` 上传方案附件并用 `task_attachment_read(action: "inline")`（大文件走 chunked 读取）读回正文核对，再用 `task_update`（附准确 `ifVersion`）在 `description` 中写入真实附件路径与章节索引。
- [ ] **完整读回核对** — 调用 `task_show(view: "full")` 读回最终任务（涉及普通父子关系时显式传 `taskParentView: "v1"`），核对内容、Parent、状态、平台、依赖图与权限。

## C. 移交放行（仅已获授权开启 Worker 时）

- [ ] **独立核对责任人** — 通过 `team_query(team: "personal")` 确认当前认证账号 UUID 与非空 `assignedTo` 一致；身份不匹配或未知时禁止启用权限，不自行重新分配。
- [ ] **按精确版本启用并读回** — 确认任务为 `todo` 且 `allowAgents=false` 后，使用最终读回的精确 `version` 启用 `allowAgents=true`（主子结构仅启用主任务），再调用 `task_show` 读回确认。

遇到版本冲突、超时、响应丢失或部分成功时，查阅 [写入安全与异常恢复](write-safety.md)。
