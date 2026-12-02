# Night 2 report (branch overnight/2026-12-01, plan: "second night prompt.md")

## Step 1: new canonical 7B baseline on the new harness (stats row "new harness (TS 7.0.2 + 8s/3s self-test caps): tdd-fast + repair")
`--tdd --tdd-fast --tdd-repair`, 100 tasks, server `-np 4 -c 32768 -cram 512`, f16 KV, TS 7.0.2 `tsc`, 8 s/3 s self-test caps. Compared with the previous row (2026-12-01 12:48, old harness).
| | old harness (12:48) | new harness | change |
|---|---:|---:|---:|
| pass rate | 25% | **26%** | +1 pt (within the ~±4 pt sampling noise) |
| sec/task | 34.4 | **33.9** | -0.5 |
| llm / tsc / vitest / other (s) | 23.5 / 1.1 / 9.8 / 0.0 | 28.0 / 0.2 / 5.7 / 0.0 | tsc+vitest 10.9 -> 5.9 (**-5.0 s**), llm +4.5 s |
| by topic | TS 11, React 6, Node 8 | TS 12, React 6, Node 8 | |
| cap hits (impl) / selftest-gen cap hits / hung candidates | 0/400 / n.a. / n.a. | 1/400 / 5/200 / 12 | |
| oracle / picker accuracy | n.a. | 32% / 81% (6 misses: 2 self-test, 4 tie-break) | |
Wall-clock for the 100 tasks ~ 56 min. Commentary: the harness change delivered exactly what was measured offline (-5.0 s tsc+vitest per task, tsc 1.1 -> 0.2 s, vitest 9.8 -> 5.7 s), but the LLM part grew by about the same amount in this run (28.0 vs 23.5 s: GPU/session variance, same flags, not investigated), so the headline sec/task is flat. The pass rate did not move beyond noise. Still ~2.2x the 14B's 15.2 s (and the 14B figure excludes tsc/vitest, see OVERNIGHT_REPORT Step 2). This row is the new canonical 7B baseline.

## Step 2: mixed Qwen + Granite candidate pool (offline, 30 stratified frozen tasks; diagnostic, not a stat-sheet row)
No new generation: Qwen cand0 (temp 0) + cand1 (temp 0.7, seed 1) from `data/frozen`, Granite `low_effort` cand2/cand3 (temp 1.0, seeds 1/2) from `data/frozen_granite`. All pools scored through the standard picker (self-test count from the 2 Qwen-written suites, tie-break: tsc lines, console errors, unhandled, index). Hidden tests only grade the pick.
| pool (30 tasks) | picked passes | pool oracle (ceiling) | capture | top ties |
|---|---:|---:|---:|---:|
| Qwen k=4 (current pipeline) | 9 (30%) | 9 | 100% | 21 |
| Qwen k=2 (cand0, cand1) | 9 | 9 | 100% | 17 |
| Granite low_effort k=2 | 7 | 7 | 100% | 14 |
| Granite k=4 (2 plain + 2 low) | 7 | 9 | 78% | 21 |
| **Mixed: 2 Qwen + 2 Granite-low** | **11 (37%)** | **13 (43%)** | 85% | 21 |
| Mixed + Granite's own suite as a 3rd suite | 11 | 13 | 85% | 20 |
Answer to the question: the mixed pool captures 11 of its own 13-task ceiling and 11 of the 14-task 4+4 union (47%). It is +2 tasks (+6.7 pts) over Qwen k=4 on this slice, and Qwen k=2 already equals Qwen k=4 here (9), so Qwen's cand2/3 were adding nothing on these 30. n=30 only, one frozen sample, Granite at temp 1.0: treat +2 as a signal, not a result.
**Cost estimate for a live hybrid pipeline (not built or run):** Granite's two low_effort candidates average 1,725 tokens/task (Qwen's two: 621); the Granite freeze generated at ~54 tok/s aggregate (77.1 s mean for 4 cands + 1 suite on 4 slots) and Qwen's frozen set took 35.8 s mean for 4 cands + 2 suites + drivers. On one shared GPU that is roughly ~32 s (Granite part) + ~20 s (Qwen 2 cands + 2 suites) + ~6 s harness = **~55-60 s/task**, about 1.7x the new 7B tdd-fast baseline (33.9 s) and ~4x the 14B's 15.2 s. Also unverified: a 7B (6.3 GB) and Granite (10.5 GB at -np 4 -c 32768) servers do not fit in 12 GB together at those context sizes; a live version needs smaller contexts or sequential model swaps. Verdict: promising ceiling gain, far outside the latency budget; do not build until the budget question (15.2 s excludes tsc/vitest) is settled.
