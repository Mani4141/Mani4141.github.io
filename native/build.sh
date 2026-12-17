#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
revision="$(tr -d '\r\n' < native/chess-revision.txt)"
[[ "$revision" =~ ^[a-f0-9]{40}$ ]]
if [ ! -d native/chess-source/.git ]; then
  git init native/chess-source
  git -C native/chess-source remote add origin https://github.com/Mani4141/Chess-with-Ai.git
fi
test "$(git -C native/chess-source remote get-url origin)" = "https://github.com/Mani4141/Chess-with-Ai.git"
test -z "$(git -C native/chess-source status --porcelain)"
git -C native/chess-source fetch --depth 1 origin "$revision"
git -C native/chess-source checkout --detach "$revision"
test "$(git -C native/chess-source rev-parse HEAD)" = "$revision"
python3 native/chess-source/engine/verify_original.py
python3 native/extract.py
mkdir -p native/generated
clang++ -std=c++17 -O2 -DNATIVE_TEST native/engine.cpp native/chess-source/engine/ChessEngine.cpp -o native/generated/engine-test
native/generated/engine-test
em++ -std=c++17 -O2 native/engine.cpp native/chess-source/engine/ChessEngine.cpp --no-entry \
  -sMODULARIZE=1 -sEXPORT_NAME=createPortfolioEngine -sENVIRONMENT=web,worker,node \
  -sSINGLE_FILE=1 -sALLOW_MEMORY_GROWTH=1 -sEXPORTED_RUNTIME_METHODS='["cwrap"]' \
  -o assets/native-engine.js
node native/test-wasm.cjs
