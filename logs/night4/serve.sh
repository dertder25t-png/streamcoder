#!/usr/bin/env bash
# champion server for Phase 2+: gemma4 + MTP, 16k context (the synthesis turn needs the room)
cd "$(dirname "$(readlink -f "$0")")/../.."
CTX=16384 setup/arm_server.sh gemma4-mtp -ctk f16 -ctv f16
