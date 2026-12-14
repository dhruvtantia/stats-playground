# Workflow rules for the project commands

The user types only `/go`, `/go-opus`, `/fix <feedback>`, `/done`, `/next` and `/auto`. They never type a step ID. Every command follows this file. Which model does which job: `PROJECT.md` section 5 (the single source).

## The status file

`docs/steps/STATUS.md` holds exactly these lines (commands rewrite them; never add others):

```
step: <ID or none>
state: <none | built | checks-failed | waiting-for-input>
executor: <Sonnet | Opus | ->
updated: <YYYY-MM-DD HH:MM>
note: <one line: what is waiting, or the last result>
```

- `none`: no step in progress. The next step is the first unticked `- [ ]` line in `PROJECT.md` section 2.
- `built`: the step is built and every check passed. Waiting for the user to review (`/done` or `/fix`).
- `checks-failed`: the step is built but at least one check failed.
- `waiting-for-input`: the step stopped to wait for something from the user (a URL, answers to questions). The user replies with `/go <input>` (Sonnet steps) or `/go-opus <input>` (Opus steps).

## Finding the next action (all commands)

1. Read `docs/steps/STATUS.md`, `PROJECT.md` section 2, and `git status --short`.
2. If `state` is not `none`, the action concerns `step`. Do not start another step.
3. If `state` is `none`:
   - If `git status --short` is not empty, stop: list the files and say "There are uncommitted changes that belong to no step. Tell me what they are before we continue." Never start a step on a dirty tree.
   - The next step is the first unticked line in section 2. Never skip it, even if the user asks for a later one; say which step comes first.
   - No `docs/steps/<ID>.md`: the action is "write the briefs for the batch containing <ID>" (batches in `PROJECT.md` section 5). Executor: Opus.
   - Brief says `Executor: Sonnet`: the action is "build <ID>". Executor: Sonnet.
   - Brief says `Executor: Opus`: the action is "carry out <ID>". Executor: Opus.

## Refusing the wrong command

Each command first prints `Model: <model you are running as>`. Then:

- `/go` runs Sonnet actions only. If the action needs Opus: "The next action is <action>, which runs on Opus. Type `/go-opus`." Stop.
- `/go-opus` runs Opus actions, diagnoses `checks-failed` steps, applies plan-level feedback, and answers questions. If the action is a Sonnet build: "The next step, <ID>, is a Sonnet build. Type `/go`." Stop.
- If a command is running on a different model from the one in its name (plan mode and auto mode can keep the session's model), say so and tell the user to switch the permission mode to default or type `/model <sonnet|opus>`, then retry. Stop.

## Building or carrying out a step (`/go`, `/go-opus`)

1. Read `CLAUDE.md`, the brief in full, and the step's section of `PROJECT.md` section 3.
2. Run the brief's "Before you start" checks. If one fails, stop and report it.
3. Do the brief's steps in order. Only the files it lists. No design, statistical, dependency or naming decision the brief has not made; use only the fallbacks it gives. If something does not match reality, stop changing things, list likely causes ranked with the command that confirms each, run the read-only ones, report.
4. If the brief says to wait for the user, ask exactly what it says, set `state: waiting-for-input` and stop.
5. Run every "Done when" check yourself and paste the real output, trimmed. Browser checks, in this order of preference:
   - The desktop app's built-in browser (`preview_start` name `dev`); reset the viewport to desktop afterwards.
   - Claude in Chrome (`mcp__claude-in-chrome__*` tools, available when the terminal session was started with `claude --chrome`): start `npm run dev` in the background, open http://localhost:3000 in a new tab, use `resize_window` for phone width and `javascript_tool` for the brief's page checks. Stop the dev server you started when done.
   - Neither available: start `npm run dev` in the background, run every check that `curl` can do, and mark the rest `user`. In "Look at this yourself", list each `user` check as a plain instruction (which URL, what to click, what should be true). Such a step can still reach `state: built`; the user's `/done` confirms they looked.
6. Set `state` to `built` (all passed) or `checks-failed`, with `step`, `executor` and a one-line `note`.
7. Report:

   **Step:** <ID>, <title>. **Result:** all checks passed / N failed
   **Built:** files, one line each
   **Checks:** table: check, pass/fail, evidence
   **Deviations from the brief:** none, or each with the reason
   **Look at this yourself:** one to three things to look at or try, with exact URLs
   **Your move:** if passed: "`/done` to approve and commit, or `/fix <what to change>`." If failed: likely causes ranked, then "`/fix <which cause to try>`, or `/go-opus` for a diagnosis."

8. Never commit, push, tick boxes or start a second step.

## Briefing (`/go-opus` when the next step has no brief)

Write every brief in the batch to `docs/steps/<ID>.md` from `docs/steps/TEMPLATE.md`, to the standard in `PROJECT.md` section 0 rule 7: Sonnet must not have to make any decision. First read the current code and installed versions so briefs match reality. Ask any open `PROJECT.md` section 8 question the batch needs; if unanswered, stop before writing the briefs that depend on it. Briefing changes no site code and leaves `state: none`. Report the briefs written, then: "Type `/go` (or `/go-opus`) to start <first step ID>." The new briefs (and any section 7 decision rows they add) are committed on their own, by name, with message `Briefs batch <N> (<first>-<last>)`, and pushed.

## Feedback (`/fix`, `/go-opus <feedback>`)

- `/fix` needs `state` `built` or `checks-failed` and `executor: Sonnet`. For an Opus step say "Type `/go-opus <your feedback>`." For `state: none` say "No step is waiting for feedback. Type `/next`."
- In scope (inside the brief's files, no change to DESIGN_PLAN.md, PROJECT.md decisions or section 4 statistics): make the change, add a line to the brief's `## Change log` (date, the feedback in the user's or reviewer's words, what changed), re-run all checks, update the status file, report as above with a first line **Feedback applied:**.
- Out of scope: change nothing, explain in two lines, and say "This changes the plan. Type `/go-opus <your feedback>`."
- `/go-opus <feedback>` on a built Sonnet step: update the brief (and later briefs if affected), log the decision in `PROJECT.md` section 7, then say "Type `/fix apply the updated brief`."

## Approving (`/done`)

1. Needs `state: built`. Otherwise: `checks-failed` → "Checks are failing. `/fix` or `/go-opus` first."; `waiting-for-input` → repeat what the step is waiting for; `none` → "Nothing to approve. Type `/next`."
2. Re-run the brief's command checks (not browser or user checks). Any failure: stop, set `checks-failed`.
3. Every file in `git status --short` must be in the brief's file list, `docs/steps/` or `PROJECT.md`. Anything else: stop and list it. (`/done` always edits `PROJECT.md` and `docs/steps/STATUS.md`, even when a brief's "Must not touch" names them; that line binds the builder, not approval.)
4. Tick the step in `PROJECT.md` section 2. Write the brief's "Record" values into section 7 "Recorded values".
5. Set the status file to `step: none`, `state: none`, `executor: -`, with a note naming the approved step.
6. Stage those files by name (never `git add -A` or `git add .`), commit with the brief's commit message, push the current branch to `origin`. Phase A ran on `main`; from phase B each phase has its own branch (D46): never commit a phase B-E step on `main`, and never merge a phase branch into `main` without the user's word.
   If the push is refused for a missing `workflow` token scope, tell the user to run `git push` in their own terminal and follow any browser sign-in. The commit is already made.
7. Report the commit hash, files and push result; if `.github/workflows/check.yml` exists, link https://github.com/dhruvtantia/stats-playground/actions. Then work out the next action (above) and end with exactly one line: "Next: <ID> <title>. Type `/go`." or "... Type `/go-opus`."

## Autopilot (`/auto`)

`/auto` runs the loop above without the user typing between steps (D24, D25). The full loop, model routing and stop conditions are in `.claude/skills/auto/SKILL.md`. In short:

- Every action runs in a subagent on the model `PROJECT.md` section 5 names for that job. The supervisor writes and reads no site code.
- A step is never approved on the builder's word. The `step-reviewer` agent re-runs the checks and returns `VERDICT: PASS` or `FAIL`. Only `PASS` leads to Approving.
- Failures are fixed, not handed to the user: one fix by the builder's model, then one Opus diagnosis that may also correct a brief when a check contradicts the plan or a measured fact (logged in `PROJECT.md` section 7). Only then does the loop stop.
- Under autopilot, Briefing does not stop on an open section 8 question that has a recommendation: it adopts the recommendation and logs it. Steps marked MATH: Opus writes the complete test file into the brief from section 4, Sonnet implements, Opus reviews (D24).
- The loop stops only for what the user alone can do (sign-ins, dashboard clicks, secrets, personal facts, domain), a step still failing after the Opus attempt, a refused push, CI still failing after one repair, or a global install.
- Checks only a human can make (how a page looks) are listed as `unverified` in the final report; they do not block approval.
