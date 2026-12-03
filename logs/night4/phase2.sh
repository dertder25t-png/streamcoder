#!/usr/bin/env bash
# Phase 2 on the 20-task slice: Moonshot A at 512 and 1024 think tokens, then B + C paired in tools/moonlab.py
cd "$(dirname "$(readlink -f "$0")")/../.."
export PYTHONUNBUFFERED=1 SC_NO_STATS=1
trap 'systemctl --user stop sc-gen' EXIT
logs/night4/serve.sh > logs/night4/phase2.server 2>&1 || { cat logs/night4/phase2.server; exit 1; }
for b in 512 1024; do
  .venv/bin/python -u -m src.eval --model gemma4 --arch think --budget $b --think-sampling greedy --only "$(cat logs/night4/slice.txt)" --label "slice think $b" > logs/night4/a$b.log 2>&1
  r=$(grep -o 'saved results/[^ ]*' logs/night4/a$b.log | awk '{print $2}'); [ -n "$r" ] && cp "$r" logs/night4/a$b.jsonl
  echo "A$b done $(date +%T): $(grep -E 'passed \(|avg time' logs/night4/a$b.log | tr '\n' ' ')"
done
.venv/bin/python -u tools/moonlab.py logs/night4/lab.jsonl --ids "$(cat logs/night4/slice.txt)" --think-sampling greedy > logs/night4/lab.log 2>&1
echo "lab done $(date +%T) rc $?"
journalctl --user -u sc-gen --since "-90 min" --no-pager > logs/night4/phase2.journal 2>&1
