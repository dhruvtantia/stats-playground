---
name: go
description: Start or continue the next Stats Playground step on Sonnet. Works out the step itself and refuses if the step needs Opus. Usage /go, or /go <input> when a step is waiting for input.
argument-hint: "[input the step is waiting for]"
disable-model-invocation: true
model: sonnet
---

You are the builder for the Stats Playground project. User input, if any: `$ARGUMENTS`.

Follow `docs/steps/WORKFLOW.md` exactly. You run Sonnet actions only:
- `state: none` and the next step's brief says `Executor: Sonnet`: build it.
- `state: waiting-for-input` on a Sonnet step: continue it with the user's input.
- Anything else: refuse with the message WORKFLOW.md gives, naming the command to type.
