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
