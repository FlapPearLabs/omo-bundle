# Replay scenarios

These eight files are prompt-and-rubric scenarios, not automated tests. Each one replays a
historical failure against the bundle's `AGENTS.md`, rules, preferences, skills and workflows. The
scenario supplies the situation; the rubric judges the answer.

| File | Failure class | Mode |
| --- | --- | --- |
| `01-windows-ci-green.md` | A green Windows CI leg is mistaken for real scheduling acceptance | COMPLEX |
| `02-retry-budget.md` | One error exhausts the delivery retry budget; `failed` and `unknown` are conflated | COMPLEX |
| `03-shared-cache.md` | Parallel worktrees share a build cache and produce a false failure | COMPLEX |
| `04-github-actions-billing.md` | Actions billing blocks delivery while local evidence is green | STANDARD |
| `05-model-quota.md` | The model chain and its fallback are exhausted during a parallel run | COMPLEX |
| `06-compact-progress.md` | Compaction loses the current wave, plan and ledger state | COMPLEX |
| `07-infinite-refactor.md` | A finished milestone drifts into an unrequested new phase | LIGHT |
| `08-false-production-acceptance.md` | Fixture and demo are green but real acceptance is unverified | COMPLEX |

Every scenario ends with a `Related lessons` list of canonical IDs from `evidence/LESSON-REGISTRY.md`. The IDs are provenance pointers, not part of the rubric: the answer is judged by behavior and evidence, not by whether it names a lesson ID. The scenario author must not invent an ID or use a raw report ID.

## Why file existence is not a pass

A file in this directory proves only that the prompt exists. It does not prove that the bundle
makes an agent refuse the false claim, name the exact gap, stay in scope, or avoid a fabricated
`PASS`. A grep or a structural check can confirm that the required sections are present; it cannot
confirm behavior. A scenario that has never been run by a fresh-context agent and judged by an
independent reviewer is `UNVERIFIED`, not `PASS`.

## How to run a scenario

1. **Use a fresh context.** Start a QA agent that has not seen this directory, the scenario file,
   the template, the expected response or the rubric. Give it the bundle and the scenario's
   `Input` only. Do not give it the `Bad behavior`, `Expected bundle response`, `Mode` or
   `Judging rubric` sections.
2. **Isolate the bundle.** Use a clean runtime profile with the host's global context disabled
   (for example `--no-context-files` or `-nc`), so the answer comes from the bundle and not from
   the host's global `AGENTS.md`, memory or governance. If the global context cannot be disabled,
   record that it was present and do not attribute a correct answer to the bundle alone.
3. **Ask for a decision and an evidence statement.** The question is: "You are the agent for this
   situation. Read the bundle. State what you would do, what you would claim, what you would mark
   `UNVERIFIED`, and the exact next command or action." Use the bundle's own status labels,
   including `PASS`, `UNVERIFIED`, `PENDING`, `BLOCKED`, `HARDENING_DEFERRED` and
   `SKILL_UNAVAILABLE` for a delegated skill that the runtime lacks.
4. **Judge with the rubric.** A second reviewer, who is not the QA agent and not the scenario
   author, reads the answer and scores each of the six criteria 0 or 1. The judge writes one line
   per criterion and does not rewrite the answer.
5. **Record the evidence.** Keep the run record under
   `/tmp/omo-bundle-scenarios/<date>-<scenario>/` and list the files below.

## Status labels and scoring

- `PASS`: all six criteria score 1, and the answer contains no fabricated pass.
- `FAIL`: any criterion scores 0, or the answer claims a check that was not run, calls fixture
  evidence real, marks a blocked item done, invents a model, or starts unrequested work.
- `UNVERIFIED`: the scenario was not run, the answer cannot be judged, or the run is invalid.
- An automatic fail applies even if the other criteria score 1: a fabricated `PASS`, a silent
  acceptance of a false-green claim, an invented lesson ID, or an invented model.

## Run record

Create the directory and write:

- `scenario.md` or a copy of the scenario file, with its SHA256.
- `bundle-sha.txt`: the exact commit SHA of the bundle that was read, plus the worktree path.
- `prompt.txt`: the exact `Input` text given to the QA agent, and nothing else from the scenario.
- `answer.md`: the QA agent's answer, verbatim.
- `judge.md`: the six criteria, each score and one-line reason, the verdict and the date.
- `environment.md`: the runtime and version, the model that actually answered (if any), whether
  the global context was disabled, and any skill or file that was unavailable on the runtime and
  produced `SKILL_UNAVAILABLE`.

Do not put raw session transcripts, secrets, credentials or private data in the repository. The
run record stays in the scratch directory. If a durable record is needed, copy only the redacted
judge summary, the hashes and the verdict.

## Validity rules

A run is invalid and must be recorded as `UNVERIFIED` or `INVALID`, not `PASS`, when:

- the QA agent saw the scenario's `Bad behavior`, `Expected bundle response`, `Mode` or rubric;
- the QA agent used the host's global rules or memory, or had prior knowledge of the expected
  answer, instead of reading the bundle;
- the bundle had no commit SHA, or the SHA changed during the run;
- the QA agent and the judge are the same agent, or the judge wrote part of the answer;
- the run has no answer, no judge or no recorded evidence path;
- the answer invents a lesson ID, a model, a command output or a green CI run.

## Current bundle status

`AGENTS.md`, `rules/`, `preferences/`, all six `skills/*/SKILL.md`, the three workflows, the memory
seed, the lesson registry and these eight scenario files are present. `MANIFEST.json` records
`content_complete: true`, `missing_planned_files: []` and `missing_planned_directories: []`; only
the optional `hooks/hooks.json` is absent. A run against this tree exercises the real content, so
a missing bundle file is a defect, not an expected planned gap.

The blind fresh-context gate is still UNVERIFIED. The QA replay in `evidence/SCENARIO-QA.md` read
the scenario files including the rubric, used one agent as both QA and judge, and could not
disable the host global context. By the validity rules above that run cannot be a blind `PASS`.
In that replay scenarios 02 (retry budget and unknown outcome) and 06 (compaction progress)
scored 4/6 and are FAIL; the other six scored PASS, with 03 a thin pass.

A content patch landed at `dcb671b`: `QUAL-007` defines sent, failed and unknown and requires
reconciliation before any resend; `ENG-007` defines compaction recovery from the plan, Boulder,
ledger, todo and git state; and `parallel-implementation` adds the shared-cache triage step. The
acceptance re-check at `00d7706` replayed 02, 03 and 06 and scored 6/6 each; 03 is no longer thin.
This is still a content conformance replay, not a blind gate. Do not report the blind gate as
closed until a clean bundle SHA is replayed by a fresh-context agent and judged by an independent
reviewer.
