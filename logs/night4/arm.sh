#!/usr/bin/env bash
# arm.sh <name> <arm> <model key> [extra server flags]  : 20-task slice, diagnostic (no stats row)
cd "$(dirname "$(readlink -f "$0")")/../.."
export PYTHONUNBUFFERED=1 SC_NO_STATS=1
name=$1; arm=$2; k=$3; shift 3
trap 'systemctl --user stop sc-gen' EXIT
setup/arm_server.sh $arm "$@" > logs/night4/$name.server 2>&1 || { echo "$name SERVER FAILED"; cat logs/night4/$name.server; journalctl --user -u sc-gen -n 40 --no-pager > logs/night4/$name.journal; exit 1; }
cat /sys/class/drm/card*/device/mem_info_vram_used | sort -n | tail -1 | awk '{print "idle VRAM MB", int($1/1048576)}'
.venv/bin/python -u -m src.eval --model $k --only "$(cat logs/night4/slice.txt)" --label "slice $name" --abort-slow 25 > logs/night4/$name.log 2>&1
rc=$?
journalctl --user -u sc-gen --since "-30 min" --no-pager > logs/night4/$name.journal 2>&1
r=$(grep -o 'saved results/[^ ]*' logs/night4/$name.log | awk '{print $2}'); [ -n "$r" ] && cp "$r" logs/night4/$name.jsonl
tail -n 12 logs/night4/$name.log; echo "rc $rc"
