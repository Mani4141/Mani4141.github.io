# Original engines

Connect Four: pinned original source and extracted state-based methods; only root desktop input is adapted. No changes to original scoring.

Chess: all rules, legal state, search and evaluation are owned by the [Chess-with-Ai repository](https://github.com/Mani4141/Chess-with-Ai). The build fetches the immutable commit in chess-revision.txt into ignored chess-source/, verifies the original algorithm bodies and links engine/ChessEngine.cpp. No chess rules or evaluation source lives in this portfolio. The C++ file here provides only WebAssembly bindings and the existing Connect Four adapter. The original pseudo-legal analysis remains separate from playable chess.

Build with Python 3, Git, Clang, Node, activated Emscripten 3.1.64:
`bash native/build.sh`
Tests run natively, in Node WASM, and in Chromium CI before the generated asset is published to develop. No backend or paid service; no JavaScript fallback.

Chess limitations: current-position draw claims only, common insufficient-material cases, no rare dead-position adjudication. Maximum eight plies, default five on the website, 5 million browser nodes. See upstream engine/README.md.

Custom legal FEN analysis runs in its own worker and returns White-perspective scores, legal best moves for the actual turn and hypothetical opposite turn, depth, nodes and terminal status. Five million nodes per side, max depth eight. Original pseudo-legal exports retained for legacy regression checks.
