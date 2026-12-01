#!/usr/bin/env bash
# Coder model server on the eGPU (Vulkan1), port 8080, inside the memory fence.
#   setup/gen_server.sh [gguf file in models/]      default: qwen2.5-coder-7b-instruct-q4_k_m.gguf
#   MEM=7G setup/gen_server.sh ...                  override the host-RAM cap (default 6G)
# -lm dio (no mmap, direct IO): weights are copied to VRAM and not kept mapped in host RAM (the 2026-11-27 crash had
# llama-server at ~8.7 GB host RSS). Stop: systemctl --user stop sc-gen   Logs: journalctl --user -u sc-gen
set -euo pipefail
cd "$(dirname "$0")/.."
setup/caps.sh
FILE="${1:-qwen2.5-coder-7b-instruct-q4_k_m.gguf}"
MEM="${MEM:-6G}"
[ -f "models/$FILE" ] || { echo "no models/$FILE"; exit 1; }
systemctl --user stop sc-gen 2>/dev/null || true
systemctl --user reset-failed sc-gen 2>/dev/null || true
systemd-run --user --quiet --collect --unit=sc-gen --slice=streamcoder.slice \
  -p MemoryMax="$MEM" -p MemorySwapMax=0 -p TasksMax=256 -p RuntimeMaxSec=12h \
  --working-directory="$PWD" \
  ./llama.cpp/build/bin/llama-server -m "models/$FILE" -lm dio \
  --device Vulkan1 -ngl 99 -c 8192 -ctk q8_0 -ctv q8_0 --port 8080
for i in $(seq 1 180); do
  if curl -sf http://127.0.0.1:8080/health >/dev/null; then echo "sc-gen up ($FILE, cap $MEM)"; exit 0; fi
  systemctl --user is-active --quiet sc-gen || { echo "sc-gen died:"; journalctl --user -u sc-gen -n 15 --no-pager; exit 1; }
  sleep 1
done
echo "sc-gen not healthy after 180 s; stopping it"; systemctl --user stop sc-gen; exit 1
