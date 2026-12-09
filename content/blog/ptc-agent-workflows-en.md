---
title: "Programmatic Tool Calling Isn’t Just About Saving Tokens"
date: 2026-12-09
language: en
translation: ptc-agent-workflows
tags: [duya, agents, ptc, automation]
summary: "An agent can write a workflow once, then let ordinary code run it every day. The model comes back when the rules change or the workflow hits an exception."
xUrl: "https://x.com/ChenY93275/status/2130648990282830218"
distribution:
  linkedin: |
    If an agent solved a reporting task yesterday, why should it have to reason through it again today?

    I wrote about how programmatic tool calling can turn a one-off agent run into a workflow you can test, review, and reuse.
  x: |
    If an agent figured out yesterday’s reporting rules, tomorrow’s run shouldn’t need another model call. I wrote about what programmatic tool calling can do beyond saving tokens.
---

![A pen nib meets a yellow square, with tangled lines on one side and orderly tracks on the other](/blog/ptc-agent-workflows/cover.webp)

Anyone who has worked with enterprise automation or robotic process automation (RPA) knows the trade-off. A traditional workflow is predictable, cheap, and easy to control, but a change in the business rules can send you back to the script. An agent handles ambiguity well, but asking a model to decide what to do at every step gets expensive.

While working on the Duya agent harness, I’ve been thinking about a way out of that trade-off: **programmatic tool calling (PTC)**.

## Separate thinking from execution

Instead of asking the model to issue one structured tool call at a time, expose those tools as functions in a sandbox. The model writes a short program that can call them in loops, branch on their results, and run independent steps in parallel.

Imagine 100 stores send you their sales spreadsheets every morning. You need to check whether the files are complete, total up sales, flag anomalies, and produce a report.

![A model makes a separate decision before each step: reading, validation, aggregation, and report generation](/blog/ptc-agent-workflows/traditional-agent.webp "01 · A traditional agent returns to the model between execution steps.")

- **Traditional agent:** The model repeatedly calls tools to inspect columns and filter data. Much of what it reads ends up in its context, whether it needed to see it or not.

![A human defines a fixed sequence from reading files through report generation](/blog/ptc-agent-workflows/traditional-rpa.webp "02 · In RPA, a human defines the sequence in advance.")

- **Traditional RPA:** A fixed script runs quickly. If the business changes how it counts sales tomorrow, someone has to update that script.
- **PTC:** The model figures out what counts as a sale, inspects the structure of the sheets, and writes the program. That program validates and aggregates all 100 files without calling the model for every step.

![The model writes a script, the script runs all four steps, and the model checks the final result](/blog/ptc-agent-workflows/programmatic-tools.webp "03 · The model writes the workflow; the program runs it; the model can check the result.")

**The model needs to understand how to process the data. It doesn’t need to process every row itself.** The useful split is between deciding what to do and carrying out loops, checks, and aggregation.

## Why three different kinds of companies care about PTC

Getting a model to write code that calls tools isn’t new. [CodeAct](https://arxiv.org/abs/2402.01030) explored the idea in 2024, as did [smolagents](https://huggingface.co/docs/smolagents/index). What interests me now is why model providers, cloud infrastructure companies, and harness builders all have different reasons to support it.

### Model providers: the cost of finishing a task

Why would a company that sells tokens make it easier to use fewer of them? Anthropic made PTC part of [Advanced Tool Use](https://www.anthropic.com/research/advanced-tool-use), and OpenAI offers it in the [Responses API](https://developers.openai.com/api/docs/guides/tools-programmatic-tool-calling).

An enterprise customer ultimately cares what it costs to finish a job, how long it takes, and how often it succeeds. If a task becomes cheap and reliable enough, it may become worth automating in the first place. Building PTC into the API also moves some responsibilities that used to belong to the agent harness into the model provider’s platform.

### Cloud infrastructure: somewhere for all those little programs to run

![Many independent, short-lived execution environments](/blog/ptc-agent-workflows/dynamic-compute.webp "04 · Short-lived sandboxes can run many independent scripts in parallel.")

Cloudflare doesn’t train the models, but it has been pushing [Code Mode](https://blog.cloudflare.com/code-mode/). The workload is different from a web service that a human deploys and leaves running. An agent generates a program for a specific request, it runs briefly, and then its execution environment can be discarded.

That maps well onto Cloudflare’s [Dynamic Workers](https://developers.cloudflare.com/dynamic-workers/) and its work on durable [Workflows](https://developers.cloudflare.com/workflows/). A loop over spreadsheets doesn’t need GPU inference. If the model has already figured out the logic, a CPU running in an isolated environment can do the work.

### Harness builders: changing the execution, not the model

The [MiniMax Code technical report](https://github.com/MiniMax-AI/minimax-code/blob/main/docs/MiniMax_Code_Technical_Report.pdf) compared eight coding harnesses on 230 tasks with the same M4 checkpoint. MiniMax reported performance close to Claude Code while using about **57% fewer tokens per task**. That comparison covers the whole harness, including context management, prefix caching, and tool discovery. It doesn’t isolate the contribution of PTC.

Still, it points to a useful third option. If an agent is too slow or costly, you don’t always need a different model. You can change what it sees, when it has to reason, and how its decisions get executed.

## The agent writes the workflow. Then what?

The three approaches differ in who writes the workflow and when:

- **Traditional workflow:** A human defines the process; a program runs it.
- **Traditional agent:** The model decides, acts, looks at the result, and decides again.
- **PTC:** The model writes a short workflow, the program runs it, and the model can inspect the result.

Suppose the agent writes today’s reporting script, and the result passes validation. Why pay for another model call tomorrow if the inputs and rules haven’t changed?

You could keep that script, version it, and run it repeatedly. Bring the agent back when the business changes how revenue is counted, or when a file comes in that the script can’t handle.

![An agent writes and tests a script, which runs daily until a rule changes or an exception occurs](/blog/ptc-agent-workflows/reusable-workflow.webp "05 · A verified program runs on its own until a change or an exception needs attention.")

A workflow that handles money still needs review, scoped permissions, and an audit trail. The change is in the agent’s role: it can **build and maintain the automation** rather than personally carry out every run. Turning a throwaway script into a small program you can trust and reuse is where I see agents and RPA coming together.

## How this fits into Duya

While building [Duya](/projects/duya), I’ve started to think about the system in four layers:

- **LLM:** Interprets a request and makes decisions.
- **Code Mode:** Composes tool calls and runs deterministic logic.
- **Harness:** Manages tools, context, and execution policy.
- **Kernel:** Enforces permissions and isolation, and handles lifecycle, persistence, and side effects.

Duya uses a microkernel and pluggable harnesses because these layers have different jobs. I don’t want Code Mode to become a separate tool system with its own permissions. I want it to use the same tool contracts and execution controls as the rest of the agent. That gives us a path from a one-off run to automation that can be inspected and reused.

> The useful job for AI is deciding where judgment is needed and where a program will do.

## References

- Anthropic: [Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use)
- OpenAI: [Programmatic Tool Calling](https://developers.openai.com/api/docs/guides/tools-programmatic-tool-calling)
- Cloudflare: [Code Mode](https://blog.cloudflare.com/code-mode/), [Dynamic Workers](https://developers.cloudflare.com/dynamic-workers/), and [Workflows](https://developers.cloudflare.com/workflows/)
- MiniMax: [MiniMax Code: Harness Engineering for Agent Efficiency](https://github.com/MiniMax-AI/minimax-code/blob/main/docs/MiniMax_Code_Technical_Report.pdf)
