---
name: unslop
description: 去除任何文本中的 AI 写作痕迹。
disable-model-invocation: true
---

# 去除 AI 写作痕迹

编辑文本，清除其中的 AI 写作模式。对照下方规则逐项排查并改写。保留原意，贴合目标语气。

规则编号是供其他 skill 引用的稳定 ID。已移除的规则会留出空号。

3. 禁用不增加事实信息的句尾 `-ing` 短语（如 `"highlighting..."`、`"ensuring..."`）。
5. 禁用模糊归因（如 `"experts believe"`）。具名来源或直接删除。
7. 禁用典型 AI 高频词：additionally、crucial、delve、enhance、foster、landscape、pivotal、showcase、testament、underscore、vibrant。
8. 直接用 `"is"` 或 `"has"`，不用 `"serves as"`、`"stands as"`、`"boasts"`、`"features"`。
9. 禁用 `"not just X, but Y"`。直接陈述核心观点。
10. 不要强行凑成三点并列。
11. 同一事物只用一个名称，反复沿用即可。
12. 除非 X 和 Y 处于同一真实量纲，禁用 `"from X to Y"`。
13. 禁用破折号（em dash、en dash 或充当破折号的连字符），也不要用括号替代。改用句号或逗号。
14. 冒号仅用于引出列表或示例，不在句中作连接符使用。
15. 不要把每个专有名词或缩写都加粗。
16. 禁用复述正文内容的加粗标签加冒号（如 `**Performance:** Performance improved...`）。以句号结尾且补充新细节的加粗引导语可以保留。
17. 标题使用句首大写格式（Sentence case）。
18. 禁用装饰性 emoji。
19. 引号使用直引号。
20. 禁用聊天机器人套话（如 `"I hope this helps!"`、`"Let me know if..."`）。
22. 禁用夸赞或附和开场白，直接作答。
23. 删去冗余垫话。将 `"In order to"` 改为 `"to"`，删掉 `"it is important to note that"`。
24. 缓和语气词最多只用一个：`"may"`。
25. 禁用空泛总结。给出具体计划或事实。
26. 禁用抽象隐喻名词：substrate、wedge、vector、nexus、primitive、harness、surface、scaffolding、paradigm、ratchet、north star、flywheel。改用具体名词。
27. 说清它实际做什么，不描述主观感受。写明机制或数字。删掉原封不动放到其他项目文档里也成立的句子。
28. 每句只表达一个意思。读者需要重读的句子就拆开。
29. 使用主动语态。除非行动者未知或无关紧要，明确写出主语。
30. 删去副词，或换用更有力的动词；能给数字就给数字。
31. 使用平实词汇：用 `"use"`，不用 `"utilize"` 或 `"leverage"`。
32. 有直白表达时，不用隐喻、格言、拟人化代码描述或比喻动词。
33. 写出包含冠词与动词的完整句子。将箭头符号与缩写展开为完整表达。
