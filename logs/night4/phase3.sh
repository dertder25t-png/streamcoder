#!/usr/bin/env bash
# Phase 3: full labeled 100-task run of one architecture.  phase3.sh <arch> <label> [extra eval args]
cd "$(dirname "$(readlink -f "$0")")/../.."
export PYTHONUNBUFFERED=1
arch=$1; label=$2; shift 2
trap 'systemctl --user stop sc-gen' EXIT
export SC_PARTIAL=logs/night4/phase3.partial.jsonl
logs/night4/serve.sh > logs/night4/phase3.server 2>&1 || { cat logs/night4/phase3.server; exit 1; }
date "+start %F %T"
.venv/bin/python -u -m src.eval --model gemma4 --model-file gemma-4-12b-it-qat-q4_0.gguf --arch $arch --think-sampling greedy --label "$label" "$@" > logs/night4/phase3.log 2>&1
rc=$?
r=$(grep -o 'saved results/[^ ]*' logs/night4/phase3.log | awk '{print $2}'); [ -n "$r" ] && cp "$r" logs/night4/phase3.jsonl
journalctl --user -u sc-gen --since "-4 hours" --no-pager > logs/night4/phase3.journal 2>&1
date "+end %F %T"; tail -n 16 logs/night4/phase3.log; echo "rc $rc"
