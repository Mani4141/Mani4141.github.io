#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 native/extract.py
mkdir -p native/generated
clang++ -std=c++17 -O2 -DNATIVE_TEST native/engine.cpp -o native/generated/engine-test
native/generated/engine-test
em++ -std=c++17 -O2 native/engine.cpp --no-entry \
  -sMODULARIZE=1 -sEXPORT_NAME=createPortfolioEngine -sENVIRONMENT=web,worker,node \
  -sSINGLE_FILE=1 -sALLOW_MEMORY_GROWTH=1 -sEXPORTED_RUNTIME_METHODS='["cwrap"]' \
  -o assets/native-engine.js
node native/test-wasm.cjs
