# Overnight report 2026-12-01 (branch overnight/2026-12-01)

<!-- MORNING SUMMARY goes here at the end -->

Started: see logs/overnight/.start (epoch). Logs: logs/overnight/*.log (git-ignored).

---

## Step 2 (done early, code audit): what `sec/task` measures
| | plain run (src/eval.py) | --tdd run (src/tdd.py `solve`) |
|---|---|---|
| counts | LLM HTTP wall-clock of the answer call + the repair call (if `repair_retry` fired) | gen wall-clock + tsc + self-test vitest + repair (LLM + vitest) |
| excludes | the `compile_alone` tsc check that triggers the repair, ALL vitest, hidden grading | hidden grading (and diagnostic grading of every candidate) |
| fields | `seconds`, `tokens_per_sec`, `vram_mb` only | + `t_llm`, `t_tsc`, `t_vitest`, `t_other` |
- **Not measured identically.** The 14B's 15.2 s is pure model time (27/100 tasks had a repair call); the 7B --tdd numbers also pay tsc + vitest (~11 s/task on tdd-fast). An apples-to-apples comparison must either add the tsc/vitest time to plain runs or subtract it from --tdd.
- **LLM time in multi-slot runs is wall-clock per task**, not summed across slots (`t_llm = time.time() - t0` around the parallel batch). Note that k=4 candidates + 2 self-test suites = 6 concurrent requests on 4 slots (-np 4), so two queue.
- **14B prompt_eval vs eval split: not in the logs** (results/20261201-1330_14b.jsonl has only seconds/tokens_per_sec/vram). Cannot be derived without a rerun; see Step 3.

## Step 1: --tdd-fast React diagnosis (done; diagnostic, not on the stat sheet)
Old full run (results/20261201-1248, 100 tasks, 25%): impl cap hits **0/400** (0/140 React). That build did not log self-test cap hits, cut-off code or self-test timeouts, so I added `suite_capped` (src/tdd.py) and `SC_NO_STATS=1` (src/eval.py) and re-ran the 35 React tasks with the same flags (results/20261201-1829, `SC_NO_STATS`).
| React rerun (35) | value |
|---|---|
| pass | 8/35 (23%); oracle 9/35; picker misses: 1 tie-break |
| impl cap hits (1536) | 0/140 (0%) |
| self-test generation cap hits (1536) | 2/70 (2.9%) |
| cut-off code (unbalanced brackets) | 1/140 (false alarm, text balanced) |
| self-test batch timeouts / hung candidates | 2/35 tasks (react-18, react-29) / 7 candidates |
| sec/task: llm / tsc / vitest / other | 52.6: 41.7 / 1.0 / 9.9 / 0.0 (old run 39.9: 27.0 / 1.0 / 11.9) |
Cap hits are <= 5% for both impl and self-test calls, so no 2048 rerun. Instead: 5 failed React tasks (08, 18, 19, 20, 29) re-run with raw candidates saved (0/5 pass again) and classified by a Sonnet subagent:
| task | root cause |
|---|---|
| react-08 | logic: effect fires on every keystroke / rebuilt `rules` object, not on validity transitions |
| react-18 | logic: cleanup effect with `[pendingDeletions]` deps cancels earlier timers; self-test timeouts secondary |
| react-19 | **mechanical TS**: `catch (error) { error.name }` on `unknown` (TS18046) in all 4 candidates, tsc fails before any test runs |
| react-20 | logic: injected `now()` clock mishandled, wrong lap/pause maths |
| react-29 | logic: header checkbox wipes/ignores other pages' selection; self-test timeouts secondary |
Verdict: 0 premature `\n```` stops, 2 self-test-hang cases (secondary), 4 logic/hook, 1 shared mechanical strict-TS mistake. In all five, oracle = 0, so a better picker could not have helped. Anomaly: this rerun was 30-100 s/task, slower than the earlier run on the same flags (the 5-task rerun spent 39.8 s/task in vitest because of hung self-tests).
Possible follow-up (not done tonight, outside the queue): a one-line strict-TS rule ("in `catch`, narrow `unknown` with `instanceof Error`") for the format rules; react-19 is the clearest candidate.
