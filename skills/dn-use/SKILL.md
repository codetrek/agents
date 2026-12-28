---
name: dn-use
description: 需要在当前工作上下文中使用 Daynight，但尚未指定具体子流程时使用。按用户指示和当前阶段推进功能意图、需求与设计，或路由至工作跟踪、提案登记、Goal 管理、交付任务登记、Worker 移交、小任务派发及缺陷处理流程。
---

# 使用 Daynight

用户直接使用 `dn-use` 即在当前工作上下文中激活它，单独输入 `$dn-use` 也成立。先读取 [通用规则](references/common.md) 和适用的项目指示；**只要涉及创建或移交执行任务，写入前先逐项核对 [执行任务创建与移交硬清单](references/task-creation-checklist.md)**。按明确指示办理；未指定阶段时，从本轮意图、已有材料和已确认的下一步判断当前阶段。上下文足以判断时直接处理；只有不同解释会实质改变对象、范围或授权时，才就缺失的信息确认。

调用方已指定流程时先进入该流程，仍须核对进入条件。这里规定阶段产出、确认、授权和交接条件；执行者按任务需要自行选择写作、设计、调查或验证的方法。调查、登记、移交、持续跟踪和 Goal 驱动按当前请求、已有授权和项目规则分别判断。一次性流程在约定结果后返回；作为子流程时返回调用方，已激活的上层流程继续。

## 选择流程

新功能或产品行为变更未指定下一阶段时，按 **Intent → Spec → Design → 交付** 从第一个尚未完成的阶段进入。先保存并核对意图文件或合写的意图专节，再进入 Spec；改动规模不能作为跳过该材料的依据，确认要求遵循入口约定与项目规则。

| 用户要做的事 | 流程 |
| --- | --- |
| 明确要求持续维护本次工作的任务、材料和验收状态 | [持续跟踪工作](references/workflows/track-work.md) |
| 把尚未确认的想法登记为提案 | [提案登记](references/workflows/draft-proposal.md) |
| 从新功能意图梳理需求，或推进规格、设计及交付衔接 | [新功能的阶段流程](references/workflows/feature-development.md) |
| 创建或维护 Goal、阶段、成员与共享成果 | [Goal 组织与维护](references/workflows/goal.md) |
| 明确要求持续推进指定 Goal 到整体验收 | [持续推进 Goal](references/workflows/drive-goal.md) |
| 把已确认的交付计划登记成任务 | [交付任务登记](references/workflows/create-delivery-tasks.md) |
| 把已登记的指定任务交给 Worker | [Worker 移交](references/workflows/handoff.md) |
| 为边界清楚的小改动准备实施任务，按入口约定与授权登记或派发 | [小任务准备与派发](references/workflows/dispatch-small-task.md) |
| 调查缺陷或制定修复方案；按授权登记或移交修复任务 | [缺陷调查与修复移交](references/workflows/dig-bug-and-fix.md) |

只使用通用规则或引用材料时，不把查阅行为当作启动流程的请求。在已授权范围内执行或收尾普通 Task 时，即使未开启持续跟踪，也要按 [PR 交付关联](references/common.md#维护交付关联) 将实际交付 PR 写入任务属性并读回。
