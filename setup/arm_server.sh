#!/usr/bin/env bash
# Single-slot (-np 1) server for one 2026-12-02 shootout arm, inside the memory fence (via gen_server.sh).
#   setup/arm_server.sh <arm> [extra llama-server flags]
#   NP=4 CTX=32768 setup/arm_server.sh gemma4-mtp      pinned domain brains (one slot per domain, 8k each)
set -euo pipefail
cd "$(dirname "$0")/.."
ARM="$1"; shift
dr() { echo "--spec-draft-model models/$1 --spec-draft-device Vulkan1 --spec-draft-ngl 99"; }
case "$ARM" in
  14b)             F=qwen2.5-coder-14b-instruct-q4_k_m.gguf; S="" ;;
  14b-draft)       F=qwen2.5-coder-14b-instruct-q4_k_m.gguf; S="--spec-type draft-simple $(dr qwen2.5-coder-0.5b-instruct-q8_0.gguf) --spec-draft-n-max 6 --spec-draft-p-min 0.4" ;;
  qwen35)          F=qwen3.5-9b-mtp-ud-q4_k_xl.gguf; S="" ;;
  qwen35-mtp)      F=qwen3.5-9b-mtp-ud-q4_k_xl.gguf; S="--spec-type draft-mtp" ;;
  qwen35-dflash)   F=qwen3.5-9b-mtp-ud-q4_k_xl.gguf; S="--spec-type draft-dflash $(dr qwen3.5-9b-dflash-q4_k_m.gguf)" ;;
  gemma4)          F=gemma-4-12b-it-qat-q4_0.gguf; S="" ;;
  gemma4-mtp)      F=gemma-4-12b-it-qat-q4_0.gguf; S="--spec-type draft-mtp $(dr mtp-gemma-4-12b-it-qat-q4_0.gguf)" ;;
  mellum)          F=mellum2.1-12b-a2.5b-thinking-q4_k_m.gguf; S="" ;;
  *) echo "unknown arm $ARM"; exit 1 ;;
esac
CTX="${CTX:-8192}" EXTRA="-np ${NP:-1} --jinja $S $*" setup/gen_server.sh "$F"
