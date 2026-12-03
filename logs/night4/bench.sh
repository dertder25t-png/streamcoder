#!/usr/bin/env bash
# bench.sh <name> <arm> <model key> [extra server flags] : 6-task speed bench, turn 1 + a retry-shaped turn
cd "$(dirname "$(readlink -f "$0")")/../.."
trap 'systemctl --user stop sc-gen' EXIT
name=$1; arm=$2; key=$3; shift 3
setup/arm_server.sh $arm "$@" > logs/night4/bench_$name.server 2>&1 || { echo "$name SERVER FAILED"; tail -15 logs/night4/bench_$name.server; exit 1; }
journalctl --user -u sc-gen --since "-5 min" --no-pager | grep -iE "spec|draft|error|warn" | head -40 > logs/night4/bench_$name.journal
.venv/bin/python -u tools/spec_bench.py $key logs/night4/bench_$name.json --retry 2>&1 | sed "s/^/$name /" | grep -v guard
journalctl --user -u sc-gen --since "-10 min" --no-pager > logs/night4/bench_$name.journal 2>&1
cat /sys/class/drm/card*/device/mem_info_vram_used | sort -n | tail -1 | awk '{print "   VRAM MB", int($1/1048576)}'
