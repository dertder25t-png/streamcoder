#!/usr/bin/env bash
# Phase 2, second pass: same drafts and probes as lab_v1, generic mechanical fixes (probe retry, rewrite retry, USE A/B) + hybrid
cd "$(dirname "$(readlink -f "$0")")/../.."
export PYTHONUNBUFFERED=1 SC_NO_STATS=1
trap 'systemctl --user stop sc-gen' EXIT
logs/night4/serve.sh > logs/night4/phase2b.server 2>&1 || { cat logs/night4/phase2b.server; exit 1; }
.venv/bin/python -u tools/moonlab.py logs/night4/lab_v2.jsonl --ids "$(cat logs/night4/slice.txt)" --reuse logs/night4/lab_v1.jsonl > logs/night4/lab_v2.log 2>&1
echo "lab v2 done $(date +%T) rc $?"
grep -A8 "^20 tasks" logs/night4/lab_v2.log
journalctl --user -u sc-gen --since "-60 min" --no-pager > logs/night4/phase2b.journal 2>&1
