# Stats Playground: rules for Claude

Static Next.js site of interactive statistics tools. Plan documents, in order of authority:
1. `PROJECT.md`: steps, math, reference values, decisions log, open questions. Wins on conflict.
2. `DESIGN_PLAN.md`: look and feel, tokens, layout, copy rules.
3. `ARCHITECTURE_PLAN.md`: stack, routes, folders.
4. `docs/steps/<ID>.md`: the brief for the step being built (written by Opus before the step starts).

## Commands (project skills in `.claude/skills/`, each pinned to a model)

| Command | Model | Does |
|---|---|---|
| `/go [input]` | Sonnet | Starts the next step if it is a Sonnet build, or continues one waiting for input |
| `/go-opus [input]` | Opus | Writes the next batch of briefs, runs Opus steps, diagnoses failures, plan changes, questions |
| `/fix <feedback>` | Sonnet | Changes the step just built, inside its files, re-runs checks |
| `/done` | Sonnet | Re-runs checks, ticks the step, commits its files, pushes, names the next command |
| `/next` | Haiku | Where we are and the one command to type |

The user never types a step ID. All commands follow `docs/steps/WORKFLOW.md` and keep `docs/steps/STATUS.md` current. Every command starts its reply with `Model: ...`; if that is not the model in the table (plan mode or auto mode can keep the session's model), say so and suggest `/model <name>`.

## How a step runs

1. Work from the brief in `docs/steps/<ID>.md` and the step's section in `PROJECT.md`. No brief, no build.
2. Touch only the files the brief lists. If another file must change, stop, show the exact edit, and wait.
3. Run the brief's "Done when" checks yourself and paste the real output. Browser checks use the built-in browser (`.claude/launch.json`, name `dev`).
4. Stop and report. Commit, push and tick boxes only through `/done`.
5. If a check fails: do not change code yet. List likely causes ranked, each with the one command or look that confirms it. Wait for the user to pick.

## Hard rules

- Never widen a test tolerance or threshold to make a test pass. Reference values in `PROJECT.md` section 4 are the answer key.
- In steps marked MATH, follow `PROJECT.md` section 0 rule 5 (who writes the implementation is decided there; see Q5).
- Ask before installing global software, downloading files, or adding a dependency the brief does not list.
- No Lucide icons (use Phosphor). No shadcn/ui unless `PROJECT.md` Q3 says otherwise. No uppercase labels, no emoji, no marketing words in copy.
- Color is never the only signal (captured vs missed intervals also differ by stroke weight and an end cap).
- Placeholders in content files are written `[PLACEHOLDER]`, never invented facts about the user.

## Design skills (in `.claude/skills/`)

The brief wins over every skill. Skills supply process and checks, not a new look.

| Skill | Use at | For |
|---|---|---|
| `impeccable` | A2.5 (`shape`, `init` → PRODUCT.md), A3.5 (`document` → DESIGN.md), every review step (`critique`, `audit`, `polish`) | The design process. Surface modes: tools are Operate, explanations are Read, home is Experience. |
| `design-system` | A3 | Turning DESIGN_PLAN tokens into primitive, semantic and component CSS variables. |
| `ui-styling` | A3, A5, A7 | Tailwind patterns only. Ignore its shadcn/ui parts. |
| `ui-ux-pro-max` | A7, A8, any UI step | Lookups, one concern per query: `python3 -I .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <chart|ux|color|typography>`. Never adopt a whole style from it. |
| `web-design-guidelines` | B5, C6, E2 | Review pass on the changed files, `file:line` findings. |
| `brand` | D1, D2 | Voice and tone for About and Projects copy. Its scripts are not needed. |

Not installed, on purpose: `taste-skill` (marketing-site rules and a Stop hook that conflict with DESIGN_PLAN), `design`, `slides`, `banner-design`. Copies live in `~/Documents/skills`.

Impeccable's launcher downloads a 23.8 MB engine binary from its GitHub releases on first use (checksum verified). Ask before the first run. If it is not available, follow the skill's own fallback and read the project files directly.
