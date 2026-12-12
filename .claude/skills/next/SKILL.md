---
name: next
description: Say where the Stats Playground build is and the one command to type next. Usage /next.
disable-model-invocation: true
model: haiku
---

Read `docs/steps/STATUS.md`, `PROJECT.md` section 2, the list of `docs/steps/`, `git status --short` and `git log --oneline -3`. Use the rules in `docs/steps/WORKFLOW.md` to work out the next action. Change nothing.

Reply in at most five lines:
- Last approved: the last ticked step.
- Now: the status file's step and state, in plain words.
- Uncommitted files that belong to no step, if any.
- Type: exactly one command (`/done`, `/fix <...>`, `/go`, `/go-opus`, or `/go <input>`), and why in a few words.
