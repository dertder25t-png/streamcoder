"""Phase 2 lab (diagnostic, never a stat-sheet row): run-and-inspect and differential synthesis on the SAME drafts and the
SAME probe, so every difference between them and the plain draft is paired.   Needs a Gemma server with --jinja, -c 16384.
  python tools/moonlab.py <out.jsonl> --ids id,id,... [--think-sampling greedy|card]
Hidden tests grade the stages only after all model calls for the task are finished.
"""
import argparse
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from src import eval as ev, llm, moonshot as m, telemetry  # noqa: E402
from src.guard import ensure_capped  # noqa: E402
from src.tdd import is_type_only  # noqa: E402

MODEL = "gemma4"


def lab(t, samp):
    d1 = m.draft(t, MODEL)
    d2 = m.draft(t, MODEL, m.DIFF_BUDGET, samp)
    probe = r1 = r2 = B = None
    if not is_type_only(t):
        probe = m.make_probe(t, MODEL)
        r1 = m.run_probe(t, d1["code"], probe["body"], "d1")
        r2 = m.run_probe(t, d2["code"], probe["body"], "d2")
        B = m.inspect(t, MODEL, d1, probe, r1, samp)
    C = m.probe_both(t, MODEL, d1, d2, probe, r1, r2, samp)
    codes = {"base": d1["code"], "draft2": d2["code"], "inspect": B["code"] if B else d1["code"], "diff": C["code"]}
    graded = {}
    for c in codes.values():
        if c not in graded:
            graded[c] = ev.run_tests_cat(t, c)
    sec = lambda x: x["meta"]["secs"] if x else 0  # noqa: E731
    p_s, r1_s, r2_s = sec(probe), (r1 or {}).get("wall", 0), (r2 or {}).get("wall", 0)
    syn = C["synth"]
    return dict(
        id=t["id"], topic=t["topic"],
        passed={k: graded[c][0] for k, c in codes.items()}, error={k: graded[c][1] for k, c in codes.items()},
        t_base=d1["wall"], t_draft2=d2["wall"], t_probe_gen=p_s, t_run1=r1_s, t_run2=r2_s,
        t_inspect=B["wall"] if B else 0, t_synth=syn["wall"] if syn else 0,
        inspect_s=round(d1["wall"] + p_s + r1_s + (B["wall"] if B else 0), 2),
        diff_s=round(d1["wall"] + d2["wall"] + p_s + r1_s + r2_s + (syn["wall"] if syn else 0), 2),
        verdict=B["verdict"] if B else "type-only", diff_verdict=C["verdict"], agreed=C["agreed"],
        calls=dict(base=d1["calls"], draft2=d2["calls"], probe=[probe["meta"]] if probe else [],
                   inspect=[B["meta"]] if B else [], synth=[syn["meta"]] if syn else []),
        codes=codes, probe=probe and probe["body"], probe_d1=r1 and m.render(r1), probe_d2=r2 and m.render(r2),
        inspect_reply=B["reply"] if B else None)


def summary(rows):
    n = len(rows)
    avg = lambda k: sum(r[k] for r in rows) / n  # noqa: E731
    cnt = lambda k: sum(r["passed"][k] for r in rows)  # noqa: E731
    flips = lambda k: (sum(r["passed"][k] and not r["passed"]["base"] for r in rows),  # noqa: E731
                       sum(r["passed"]["base"] and not r["passed"][k] for r in rows))
    v = lambda k: {x: sum(r[k] == x for r in rows) for x in sorted({r[k] for r in rows})}  # noqa: E731
    think = lambda k: [c["think_tokens"] for r in rows for c in r["calls"][k]]  # noqa: E731
    mean = lambda xs: round(sum(xs) / len(xs)) if xs else 0  # noqa: E731
    print(f"\n{n} tasks")
    print(f"  base          {cnt('base')}/{n}  {avg('t_base'):.1f} s")
    print(f"  thinking d2   {cnt('draft2')}/{n}  {avg('t_draft2'):.1f} s  (+{flips('draft2')[0]}/-{flips('draft2')[1]})  think tok {mean(think('draft2'))}")
    print(f"  run+inspect   {cnt('inspect')}/{n}  {avg('inspect_s'):.1f} s  (+{flips('inspect')[0]}/-{flips('inspect')[1]})  {v('verdict')}")
    print(f"  diff+synth    {cnt('diff')}/{n}  {avg('diff_s'):.1f} s  (+{flips('diff')[0]}/-{flips('diff')[1]})  {v('diff_verdict')}")
    print(f"  oracle(2 drafts) {sum(r['passed']['base'] or r['passed']['draft2'] for r in rows)}/{n}  agreement {sum(r['agreed'] is True for r in rows)}/{n}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--ids", required=True)
    ap.add_argument("--think-sampling", default="greedy", choices=["greedy", "card"])
    a = ap.parse_args()
    keys = a.ids.split(",")
    tasks = [t for t in ev.load_tasks() if t["status"] == "ready" and any(t["id"].startswith(k) for k in keys)]
    print(telemetry.get().describe())
    rows = []
    out = Path(a.out)
    out.write_text("")
    for t in tasks:
        llm.require_up(MODEL)
        t0 = time.time()
        r = lab(t, a.think_sampling)
        rows.append(r)
        with out.open("a") as f:
            f.write(json.dumps(r) + "\n")
        p = r["passed"]
        print(f"{r['id'][:34]:<34} base {int(p['base'])} d2 {int(p['draft2'])} inspect {int(p['inspect'])} ({r['verdict']}) "
              f"diff {int(p['diff'])} ({r['diff_verdict']})  {time.time() - t0:.0f}s", flush=True)
    summary(rows)


if __name__ == "__main__":
    ensure_capped()
    main()
