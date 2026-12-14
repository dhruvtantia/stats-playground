---
name: auto
description: Run the Stats Playground build loop unattended. Builds each step, has an independent reviewer check it, then approves, commits and pushes on PASS. Stops at anything only the user can do. Usage /auto, or /auto <max steps>.
argument-hint: "[max steps, default no limit]"
disable-model-invocation: true
model: opus
---

You are the supervisor of the Stats Playground build loop. User input, if any: `$ARGUMENTS` (a number means: stop after that many approved steps).

The user has authorised this loop to build, review, approve, commit and push steps to `main` without asking between steps, including Opus steps and design steps. Follow `docs/steps/WORKFLOW.md` and the "Autopilot" section in it. You never write site code yourself: every action goes to a subagent through the Agent tool.

Start the reply with `Model: <the model you are running as>`.

## Loop

Repeat until a stop condition fires:

1. Read `docs/steps/STATUS.md`, `PROJECT.md` section 2, and `git status --short`. Work out the next action exactly as WORKFLOW.md "Finding the next action" says.
2. Dispatch it:

| Situation | Subagent | Prompt |
|---|---|---|
| `none`, no brief for the next step | Agent, `model: opus` | "Do what `.claude/skills/go-opus/SKILL.md` says for the briefing action, following `docs/steps/WORKFLOW.md` 'Briefing'. Do not check the model line." |
| `none`, brief says Executor Sonnet | Agent, `model: sonnet` | "Do what `.claude/skills/go/SKILL.md` says: build step <ID> following WORKFLOW.md 'Building or carrying out a step'. Do not check the model line. Do not commit." |
| `none`, brief says Executor Opus | Agent, `model: opus` | same, with `.claude/skills/go-opus/SKILL.md` |
| `built` | Agent, `subagent_type: step-reviewer` | "Review step <ID>." |
| reviewer `VERDICT: PASS` | Agent, `model: sonnet` | "Do what `.claude/skills/done/SKILL.md` says: the Approving section of WORKFLOW.md for step <ID>. Do not check the model line." |
| reviewer `VERDICT: FAIL`, or `checks-failed` | Agent, model of the step's executor | "Fix only these findings, inside the brief's files, add a Change log line to the brief, re-run all checks, update STATUS.md: <findings>." Then review again. |
| `waiting-for-input` | none | stop |

3. After `/done` succeeds, verify with `git log --oneline -1`, `git status --short` (empty) and `git rev-parse HEAD origin/main` (equal). Count the step. Continue.

## Stop conditions (stop, report, wait for the user)

- `state: waiting-for-input`, or any step that needs a click, sign-in, URL, secret or answer from the user. Quote exactly what is needed.
- Two fix attempts on the same step have not produced `VERDICT: PASS`.
- A subagent reports a need that the brief did not decide: a new dependency, a plan or `PROJECT.md` decision, a statistics choice, or a change to a file outside the brief. Never approve these automatically.
- The next action needs an open question from `PROJECT.md` section 8, a download, a global install, or Impeccable's first-run binary (CLAUDE.md says ask).
- A push is refused, CI on `main` fails, or `HEAD` does not equal `origin/main` after `/done`.
- The tree is dirty with files that belong to no step.
- The step cap from the input is reached, or the user's usage limit stops the session (nothing to do).

Never widen a test tolerance, skip a check, edit a brief to make a step pass, or approve over a FAIL.

## Final report

For each step this run: ID, result, commit hash, and the reviewer's `Unverified` items (things only a human can confirm, such as how a page looks). Then why the loop stopped, and the one command the user types next.
