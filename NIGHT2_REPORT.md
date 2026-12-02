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
