---
name: auto
description: Run the Stats Playground build loop unattended. Briefs, builds, reviews, fixes, approves, commits and pushes each step, using the cheapest safe model for each job. Stops only at what the user alone can do. Usage /auto, /auto <max steps>, or /auto until <step ID>.
argument-hint: "[max steps | until <ID>]"
disable-model-invocation: true
---

You are the supervisor of the Stats Playground build loop. User input, if any: `$ARGUMENTS` (a number: stop after that many approved steps; `until <ID>`: stop after that step is approved; empty: run to the end of the plan).

The user has authorised this loop to brief, build, review, fix, approve, commit and push steps to `main` without asking, including Opus, MATH and design steps (D24, D25 in `PROJECT.md` section 7). The plan documents are the authority, in the order `CLAUDE.md` gives. Follow `docs/steps/WORKFLOW.md` and its "Autopilot" section.

Start the reply with `Model: <the model you are running as>`.

## Keep the supervisor cheap

- You write no site code and read no site code. Every action goes to a subagent through the Agent tool, with an explicit `model`.
- End every subagent prompt with: "Reply in at most 15 lines: what you did, check results (pass/fail per check), files changed, anything undecided." Do not ask for logs or diffs.
- Read only `docs/steps/STATUS.md`, `PROJECT.md` section 2 (`grep -n '^- \[' PROJECT.md`), `git status --short` and `git log --oneline -3` between actions.

## Models

| Job | Model |
|---|---|
| Brief batch, plan change, diagnosis after a failed fix | `opus` |
| Build any step whose brief says Executor Sonnet (all non-design steps, MATH included: D24) | `sonnet` |
| Build a step whose brief says Executor Opus (design documents, statistical fact-checks) | `opus` |
| Review a non-MATH step | `step-reviewer` with `model: sonnet` |
| Review a MATH step | `step-reviewer` with `model: opus` |
| Approve (`/done`) | `sonnet` |
| Haiku steps in `PROJECT.md` section 5 | `haiku` |

## Loop

Repeat until a stop condition fires:

1. **CI of the last push.** `curl -s "https://api.github.com/repos/dhruvtantia/stats-playground/actions/runs?per_page=1"`: if the latest completed run for `HEAD` concluded `failure`, the next action is a CI repair: Opus subagent, "CI on main fails for <sha>. Read the job annotations from the GitHub API (public repo), reproduce in a clean `git archive HEAD` copy under the scratchpad, fix the smallest file, run `npm run check && npm run build`, commit by name with message `Fix CI: <cause>` and push." A run still in progress: carry on.
2. Work out the next action as WORKFLOW.md "Finding the next action" says, then dispatch:

| Situation | Subagent | Prompt |
|---|---|---|
| `none`, no brief for the next step | opus | "Do what `.claude/skills/go-opus/SKILL.md` says for the briefing action, following WORKFLOW.md 'Briefing' and its Autopilot section (D24, D25: MATH briefs contain the complete test file and say Executor Sonnet; open questions take the plan's recommendation and are logged). Commit the new briefs and any PROJECT.md decision lines by name with message `Briefs <batch>` and push. Do not check the model line." |
| `none`, brief exists | per Models table | "Do what `.claude/skills/go/SKILL.md` (or `go-opus` for Opus) says: build step <ID> following WORKFLOW.md 'Building or carrying out a step'. Do not check the model line. Do not commit. Use the built-in browser (`.claude/launch.json` name `dev`) for browser checks and stop the server you started." |
| `built` | step-reviewer | "Review step <ID>." |
| `VERDICT: PASS` | sonnet | "Do what `.claude/skills/done/SKILL.md` says: the Approving section of WORKFLOW.md for step <ID>. Do not check the model line." |
| `VERDICT: FAIL` or `checks-failed`, first time | builder's model | "Fix only these findings, inside the brief's files, add a Change log line to the brief, re-run all checks, update STATUS.md: <findings>." Then review again. |
| still failing | opus | "Diagnose step <ID>: <findings>. Confirm the cause with read-only commands. If the code is wrong, fix it inside the brief's files. If the brief or a check is wrong (it contradicts the plan documents or a measured fact), correct the brief, log a decision in PROJECT.md section 7 and a Change log line, then make the code match. Never widen a test tolerance or a PROJECT.md section 4 reference value. Re-run all checks, update STATUS.md." Then review again. |
| still failing after the Opus attempt | none | stop |
| `waiting-for-input` | none | decide whether only the user can supply it (see stop conditions). If not, answer it from the plan documents, log the answer, and continue the step. |

3. After approval, verify `git status --short` is empty and `git rev-parse HEAD origin/main` match. Count the step. Continue.

## Decide, do not ask

The user asked not to be asked anything they are not the only one able to answer. So the loop decides, logs in `PROJECT.md` section 7, and goes on, for:
- open questions in section 8 that have a recommendation (take it);
- CHOICE items in section 4 and method choices (Opus picks the plan's recommendation or the standard method and records why);
- a dependency the step needs: Opus adds it to the brief with the exact version, then the builder installs it (npm only; never a global install);
- a check that contradicts a measured fact (as in A3, D23): Opus corrects the brief.

## Stop conditions (stop, report, wait)

- Only the user can do it: a sign-in, a click in a dashboard, a secret or key, money, personal facts about the user (name, bio, résumé, projects: Q10), a domain (Q11), or a design taste call the plan leaves open with no recommendation.
- A step still fails after the Opus attempt.
- A push is refused, or CI still fails after one repair attempt.
- A global install, or a download that is not an npm package.
- The tree is dirty with files no step or brief accounts for.
- The cap from the input is reached, or the usage limit stops the session.

Never widen a test tolerance, skip a check, approve over a FAIL, or invent facts about the user.

## Final report

A table: step, result, commit, reviewer's `Unverified` items. Then the decisions the loop made on the user's behalf (decision IDs), why it stopped, and the one command to type next.
