# Original engines, browser adaptation

The original repositories are not changed. Four pinned public upstream files are retained under upstream/ and verified by extract.py. The Connect Four state-based drop, win, terminal, evaluation, depth-six Negamax and root selection bodies are extracted. Only the root method's desktop-state/AI-player input is replaced with explicit parameters. The original scoring (including asymmetric opponent penalty and draw treatment) is retained rather than silently improved. C++ owns the live game state.

Chess retains original magic lookup tables, bit iteration, state move generator, evaluation and recursive Negamax. The new root adapter uses the state-string generator, not the desktop grid generator; analysis is limited to depth 1–3 and curated positions. This is NOT a fully legal chess game. Check filtering, castling, promotion, en passant, checkmate/stalemate and repetition require later changes and validation. The original source's full desktop project is not compiled.

Build locally with Python 3, Clang, Node and activated Emscripten 3.1.64:
`bash native/build.sh`
The script verifies upstream Git hashes, runs native tests, generates a single JS file containing actual WASM and runs Node WebAssembly smoke tests. GitHub Actions builds and tests browser behavior before committing the generated asset to develop (never main). Missing asset fails closed; no recreated AI fallback.

Source: https://github.com/Mani4141/Connect-4/blob/main/classes/Connect4.cpp (blob 848250645f92ae19066f883f1be2fb928a0999d0)
Chess: https://github.com/Mani4141/Chess-with-Ai/blob/main/classes/Chess.cpp (blob 47cf8ff0b4bf19e8ecd69a4892a5f8da4ad37a41)
MagicBitBoard.h: cb65fcb1fd30a3ddee3d994dd922c95be2219ef7
bitboard.h: 02457ed75fca8ca765ac2eac804212a73e080fe9

## V0.4 legal play extension
Desktop audit: Chess.cpp lines 234–402 checks ownership, geometry and blockers, but not king safety; lines 975–983 are terminal stubs; FENtoBoard loads placement only. Original state generator and evaluator are still extracted unchanged. legal-chess.h adds a position (turn, rights, EP, clocks), legal filtering using original magic attack lookups, special moves, mate/stalemate, common insufficient-material draws, 75-move/fivefold automatic draws, current-position 50-move/threefold claims, undo and iterative full-state Negamax with a 200k node budget. Original pseudo-legal analysis stays separate. Not a claim of complete FIDE adjudication: intended-move draw claims and rare dead positions are not implemented. Tests include start-position perft through depth 4, Kiwipete and endgame perft through depth 3, special moves, terminal positions and AI legality. Original desktop repos untouched.
