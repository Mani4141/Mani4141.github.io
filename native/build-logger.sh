#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
revision="$(tr -d '\r\n' < native/logger-revision.txt)"
[[ "$revision" =~ ^[a-f0-9]{40}$ ]]
if [ ! -d native/logger-source/.git ]; then
  git init native/logger-source
  git -C native/logger-source remote add origin https://github.com/Mani4141/Imgui-Debugger.git
fi
test "$(git -C native/logger-source remote get-url origin)" = "https://github.com/Mani4141/Imgui-Debugger.git"
test -z "$(git -C native/logger-source status --porcelain)"
git -C native/logger-source fetch --depth 1 origin "$revision"
git -C native/logger-source checkout --detach "$revision"
test "$(git -C native/logger-source rev-parse HEAD)" = "$revision"
mkdir -p native/generated
clang++ -std=c++17 -O2 -pthread -I native/logger-source native/logger-source/Logger.cpp native/logger-source/tests/logger_test.cpp -o native/generated/logger-test
native/generated/logger-test
em++ -std=c++17 -O2 native/logger-bindings.cpp native/logger-source/Logger.cpp --no-entry -sMODULARIZE=1 -sEXPORT_NAME=createPortfolioLogger -sENVIRONMENT=web,worker,node -sSINGLE_FILE=1 -sALLOW_MEMORY_GROWTH=1 -sEXPORTED_RUNTIME_METHODS='["cwrap"]' -o assets/logger-engine.js
node native/test-logger.cjs
