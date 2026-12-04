---
name: dn-use
description: 在当前工作上下文中使用 Daynight；按用户指示或上下文意图选择工作跟踪、提案登记、Goal 组织和推进、交付任务登记、Worker 移交、小任务派发或缺陷处理流程。
---

# 使用 Daynight

用户直接使用 `dn-use` 即在当前工作上下文中激活它，单独输入 `$dn-use` 也成立。先读取 [通用规则](references/common.md)。有明确指示时按指示办理；否则根据本轮话题、前文已经确定的下一步、相关任务或材料推断用户意图，并选择下表的流程。上下文足以判断时直接处理；只有仍无法确定意图，或不同解释会实质改变对象、操作范围或授权时，才就缺失的信息确认。

其他 `dn-*` skill 已指定流程时直接使用该流程。流程之间按需查阅或衔接，不重新加载入口。直接激活 `dn-use` 表示在当前上下文中应用 Daynight 流程；调查、登记、移交、持续跟踪和 Goal 驱动的范围仍按当前请求、已有授权和项目规则分别判断。一次性流程在约定结果后返回；作为子流程时返回调用方，已激活的上层流程继续。

| 用户要做的事 | 流程 |
| --- | --- |
| 明确要求持续维护本次工作的任务、材料和验收状态 | [持续跟踪工作](references/workflows/track-work.md) |
| 把尚未确认的想法登记为提案 | [提案登记](references/workflows/draft-proposal.md) |
| 创建或维护 Goal、阶段、成员与共享成果 | [Goal 组织与维护](references/workflows/goal.md) |
| 明确要求持续推进指定 Goal 到整体验收 | [持续推进 Goal](references/workflows/drive-goal.md) |
| 把已确认的交付计划登记成任务 | [交付任务登记](references/workflows/create-delivery-tasks.md) |
| 把已登记的指定任务交给 Worker | [Worker 移交](references/workflows/handoff.md) |
| 为边界清楚的小改动准备任务，按授权登记或派发 | [小任务准备与派发](references/workflows/dispatch-small-task.md) |
| 调查缺陷或制定修复方案；按授权登记或移交修复任务 | [缺陷调查与修复移交](references/workflows/dig-bug-and-fix.md) |

涉及意图、规格、设计或交付计划时，读取 [开发材料规范及示例](references/documents.md)，确认当前阶段要产出什么、由哪个 skill 负责，以及下一阶段需要哪一版。只使用通用规则或引用材料时，不把查阅行为当作启动流程的请求。
