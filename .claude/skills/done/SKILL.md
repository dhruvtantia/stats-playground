---
name: done
description: Approve the Stats Playground step that was just built - re-run its checks, tick it, commit only its files, push, and name the next command. Usage /done.
disable-model-invocation: true
model: sonnet
---

The user has reviewed the current step and approves it. Typing this command is their instruction to commit and push it.

Follow the "Approving" section of `docs/steps/WORKFLOW.md` exactly. Start your reply with `Model: <the model you are running as>`. End with the single "Next: ..." line.
