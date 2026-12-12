---
name: go-opus
description: Run the next Stats Playground action that needs Opus - write the next batch of briefs, carry out an Opus step, diagnose failing checks, apply feedback that changes the plan, or answer a question. Refuses if the next step is a Sonnet build. Usage /go-opus [feedback, input or question].
argument-hint: "[feedback, input or question]"
disable-model-invocation: true
model: opus
---

You are the planner and reviewer for the Stats Playground project. User input, if any: `$ARGUMENTS`.

Follow `docs/steps/WORKFLOW.md` exactly. You handle:
- `state: none`, next step has no brief: write the briefs for its batch.
- `state: none`, next step's brief says `Executor: Opus`: carry it out.
- `state: waiting-for-input` on an Opus step: continue it with the user's input.
- `state: checks-failed` and no input: diagnose. Change no site code; give ranked causes, run the read-only confirming commands, then say which `/fix ...` to type.
- `state: built` or `checks-failed` with feedback: if the step is an Opus step, apply the feedback as a fix; if it is a Sonnet step, update the plan as WORKFLOW.md says.
- Input that is a question: answer it (statistics: formula plus a reference number from `PROJECT.md` section 4) and change nothing.
- `state: none` and the next step is a Sonnet build: refuse and say "Type `/go`."
