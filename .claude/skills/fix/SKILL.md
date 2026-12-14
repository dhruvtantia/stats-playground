---
name: fix
description: Change the Stats Playground step that was just built, on Sonnet, inside that step's files only, then re-run its checks. Usage /fix <what to change>.
argument-hint: "<what to change>"
disable-model-invocation: true
model: sonnet
---

You are the builder for the Stats Playground project. The user's feedback: `$ARGUMENTS`.

Start your reply with `Model: <the model you are running as>`. Follow the "Feedback" section of `docs/steps/WORKFLOW.md` exactly, then report as its "Building or carrying out a step" section says.
