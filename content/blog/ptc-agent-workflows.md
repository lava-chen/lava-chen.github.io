---
title: "PTC 不是为了省 Token：从工具调用到「Agent 生产工作流」"
date: 2026-12-09
language: zh-CN
translation: ptc-agent-workflows-en
tags: [duya, agents, ptc, automation]
summary: "模型负责理解规则，代码负责确定性执行。PTC 更值得关注的地方，是它能把一次性的 Agent 编排变成可复用的工作流。"
xUrl: "https://x.com/ChenY93275/status/2130648990282830218"
distribution:
  published:
    xiaohongshu: true
    wechat: true
  linkedin: |
    If an agent solved the same reporting task yesterday, why should it have to reason through it again today?

    Imagine 100 stores sending spreadsheets every morning. The model should figure out the rules. A script should validate, aggregate, and flag exceptions. Once verified, that script can run tomorrow without calling the model at all.

    That's what interests me about Programmatic Tool Calling. It's less about saving tokens than about turning an agent's one-off work into a reusable process.

    I wrote about this while building Duya.
  x: |
    PTC 不是为了省 Token。100 家门店交 Excel 时，模型应该理解统计口径，代码负责执行。只要规则没变，明天就不必再问一次模型。
  xiaohongshu: |
    100 家门店每天交一张 Excel，真的要让 AI 一张张读吗？

    我的想法是：让 AI 学会业务口径，写出能验证的脚本。后面每天自动跑；只有规则变了、脚本处理不了，再找 AI。

    这就是我在做 Duya 时对 PTC（程序化工具调用）的一个理解：AI 的价值不只在帮你做事，也在帮你留下能反复使用的流程。
---

![钢笔笔尖伸向黄色方块，黑色线条在笔尖周围散开](/blog/ptc-agent-workflows/cover.webp)

做过企业自动化或 RPA 的人都绕不开一个取舍：**传统工作流确定、便宜、可控，但极其脆弱**——只要业务规则变一点，就得改脚本；**Agent 灵活、能自主决策，但代价高昂**——每走一步都要拉起模型推理。

最近在折腾 Agent Harness 时，我越来越觉得 **PTC（Programmatic Tool Calling，程序化工具调用）** 正在打破这个二元对立。

## 一、把「思考」和「执行」拆开

PTC 的做法很直接：不让 Agent 通过 JSON 一次次调用工具，而是把工具映射成编程接口，放进隔离沙箱，让模型直接写一段脚本，用循环、分支和并发去编排工具。

拿一个典型的财务场景来说：100 家门店每天交一份 Excel 销售表，需要校验完整性、统计销售额、筛异常并汇总。

![传统 Agent：读文件、校验、统计、生成报表，每个步骤都要调用模型](/blog/ptc-agent-workflows/traditional-agent.webp "01 · 传统 Agent 每执行一个步骤，都要回到模型做下一步判断。")

- **传统 Agent**：反复调工具读表、看列名、筛数据，大量原始行直接灌进上下文，又慢又贵。

![传统 RPA：由人工提前定义读取、校验、统计和生成报表的流程](/blog/ptc-agent-workflows/traditional-rpa.webp "02 · 传统 RPA 把所有步骤提前写进固定流程。")

- **传统 RPA**：脚本跑得很快，但第二天业务方只要改一下统计口径，整条流水线就得返工。
- **PTC**：模型只负责理解口径、看清表结构、写出处理脚本；遍历 100 个文件、校验、聚合全交给代码执行，中间不再反复呼叫模型。

![PTC：模型理解并编写脚本，程序完成各步骤，模型检查最后结果](/blog/ptc-agent-workflows/programmatic-tools.webp "03 · PTC 让模型写流程，程序执行，模型只验收结果。")

**我们真正需要大模型理解的，是如何处理数据，而不是让大模型亲自处理每一条数据。**

PTC 的本质，是把 Agent 的**认知过程**与**确定性执行**拆开了——模型保留规划的灵活性，代码接管批量、条件判断和数据聚合的脏活累活。

## 二、为什么三类完全不同的公司，都在推 PTC？

让模型写代码调工具并不是新概念（2024 年的 [CodeAct](https://arxiv.org/abs/2402.01030) 和后来的 [smolagents](https://huggingface.co/docs/smolagents/index) 都做过探索），但从 2025 年底到 2026 年，这件事明显从论文走向了主流产品。从 Codex、Pi、Goose 到各家云平台，整个生态都在往「用代码组合工具」收敛。

更有意思的是，推动这件事的三类公司处于完全不同的生态位。如果只把 PTC 看作「省 Token 技巧」，就低估了它背后的商业逻辑：

### 1. 模型厂商（Anthropic / OpenAI）：竞争指标正从「单 Token 价格」转向「单任务总成本」

按理说模型厂商靠卖 Token 赚钱，为什么 Anthropic 在 Advanced Tool Use 里主推 PTC，OpenAI 也在 Responses API 中原生内置它？

因为企业客户买单的不是「模型推理了多少次」，而是**跑完一笔业务花多少钱、耗时多久、成功率多高**。单任务开销降下来，原本算不过账的自动化场景才能成立，整个盘子才会变大。同时，把 PTC 塞进模型 API，也意味着模型厂商正在向下吸收一部分原本属于 Agent Harness 的工作。

### 2. 云基础设施（Cloudflare）：争夺智能衍生出的动态计算需求

![一组短生命周期的隔离执行环境，承载大量独立脚本](/blog/ptc-agent-workflows/dynamic-compute.webp "04 · 短生命周期的隔离执行环境，可以并发承载大量脚本。")

Cloudflare 不训大模型，却是推广 Code Mode 最积极的公司之一。因为 Agent 正在改写软件的生命周期：

- 过去：人类写代码 → 部署上线 → 长期运行
- 未来：用户提需求 → Agent 动态生成脚本 → 毫秒级执行 → 销毁

这种高并发、短生命周期、强隔离的动态执行需求，正好撞在 Cloudflare 积累多年的 V8 Isolate（Dynamic Workers）和持久化编排（Dynamic Workflows）上。从某种意义上说，**PTC 正在把一部分原本压在 GPU 推理上的负载，重新交还给传统 CPU 沙箱。**

模型厂商在争夺智能的入口，而 Cloudflare 在争夺智能产生的计算需求。

### 3. Harness 工程（MiniMax Code 等）：同一个模型，换套执行方式就是降维打击

2026 年 12 月 MiniMax 发布的 [Harness 技术报告](https://github.com/MiniMax-AI/minimax-code/blob/main/docs/MiniMax_Code_Technical_Report.pdf)里有一个很说明问题的实验：同样用 M4 模型跑 230 项任务，在 8 种 Coding Harness 上，默认启用 PTC（配合上下文管理、前缀缓存和工具搜索）的 MiniMax Code 拿到了接近 Claude Code 的效果，**相比 Claude Code，平均每项任务少用约 57% 的 Token**。

这个数字来自整套 Harness 的对比，不能单独归因于 PTC。

这打破了一个惯性思维：过去 Agent 不够强就换大参数模型，太贵就换小模型；现在多了第三条路——**不换模型权重，重写执行机制。** 这正是 Harness Engineering 独立成一门工程方向的价值。

## 三、下一步：Agent 不只是执行者，更是工作流的生产者

把视角拉回开头的工作流之争，三种范式的区别其实非常清晰：

- **传统工作流**：人类写流程 → 程序执行
- **传统 Agent**：模型思考 → 执行 → 模型思考 → 执行
- **PTC**：模型写流程 → 程序执行 → 模型验收结果

顺着这条线再往前推一步，才是真正有意思的地方。

假设 Agent 今天为财务报表生成了一段脚本，跑通了，也通过了校验。那明天遇到同样的任务，为什么还要再调一次大模型？

完全可以把这段经过验证的脚本沉淀下来，变成可复用的确定性程序。**只有当业务口径变了、或者遇到脚本兜不住的异常时，才重新唤醒 Agent 来修改和维护它。**

![工作流循环：Agent 理解任务，生成并验证程序；程序每天执行，规则变化或发生异常时才再次唤醒 Agent](/blog/ptc-agent-workflows/reusable-workflow.webp "05 · 验证通过的脚本每天运行；遇到规则变化或异常，再唤醒 Agent。")

高频、稳定、涉及资金的核心链路依然需要经过审核的确定性工作流，但 Agent 的角色变了——它从亲力亲为的「执行者」，升级成了自动化程序的**生产者与维护者**。从一次性 PTC 脚本，演进到带版本管理、权限约束和审计记录的自动化资产，这或许才是 Agent 与 RPA 真正融合的终点。

## 四、四层基础设施，与我在 Duya 里的实践

当模型能力逐渐趋稳，行业重心必然会从「模型本身」转向「如何组织智能、如何安全高效地执行智能产生的代码」。

在开发开源项目 **[Duya](/projects/duya)** 的过程中，我越来越倾向于把 Agent 系统拆成四层：

- **LLM**：提供认知与决策能力。
- **Code Mode**：提供程序化编排与确定性计算。
- **Harness**：负责工具组织、上下文管理与执行策略。
- **Kernel**：负责权限边界、隔离沙箱、生命周期、持久化与副作用治理。

这也是 Duya 采用**微内核 + 可插拔 Harness** 架构的原因。我不希望把 PTC 做成一个外挂式的独立沙箱，而是让它直接长在内核原有的工具契约、权限和执行治理之上——并且能顺理成章地把一次性的 Agent 编排，沉淀成可验证、可复用的自动化能力。

PTC 也许只是演进过程中的一站，但它已经指明了一个很明确的方向：

> **我们不应该让 AI 替代所有确定性的程序，而应该让 AI 决定何时需要智能、何时只需要程序。**

## 参考资料

- Anthropic — [*Introducing advanced tool use*](https://www.anthropic.com/research/advanced-tool-use)
- OpenAI — [*Programmatic Tool Calling*](https://developers.openai.com/api/docs/guides/tools-programmatic-tool-calling)
- Cloudflare — [*Code Mode*](https://blog.cloudflare.com/code-mode/) / [*Dynamic Workers*](https://developers.cloudflare.com/dynamic-workers/) / [*Dynamic Workflows*](https://developers.cloudflare.com/workflows/)
- MiniMax — [*MiniMax Code: Harness Engineering for Agent Efficiency*](https://github.com/MiniMax-AI/minimax-code/blob/main/docs/MiniMax_Code_Technical_Report.pdf)
