# Project context / V0.2

The portfolio is public at mani4141.github.io and hosted by GitHub Pages from main. Work on develop, review before merging. Keep zero-cost static hosting.

## Scope
Light laboratory, professional/personal balance, authentic portrait later, interactive demos, notes, playground, career timeline and public GitHub links.

## Sources
Owner-provided Manvir-Sohi-Resume(3).pdf is the current source of truth. Online résumé reproduces its full experience, project and skills sections; phone omitted from public HTML by default. Original PDF replaced by owner in commit 3b5b5a9 and verified byte-for-byte against the supplied attachment. It includes the owner's phone number. User-reported metrics retained in résumé and attributed in case studies. GitHub account Mani4141: 24 repositories inventoried previously, selected README/source review rather than exhaustive validation. Public repositories used: Chess-with-Ai, Chess-with-FEN, bot, Imgui-Debugger, Connect-4, Game_with_llm, D3-Game, D2-game, D1-Game. Private AutoJob repository is summarized only; no runtime artifacts, credentials, application history or private source copied. LinkedIn URL supplied in résumé.

## V0.2
Four flagship static dossiers, six selected repository links, three static engineering notes, dedicated journey and laboratory pages, interactive hero alpha-beta walkthrough. Existing lab markup and logic retained; direct experiment links via query parameter. Shared CSS and JS. No-JS content navigation and project descriptions; interactive demos require JS. V0.2.1 synchronizes the online résumé with the new source and expands the case studies. PDF replacement complete. Chess screenshot copied byte-for-byte from public Chess-with-Ai repository.

## Pending
Owner portrait and hobbies, approved project images and research paper, deeper personal contribution details and benchmark verification. Original C++ chess browser port (requires correctness testing and WebAssembly feasibility work), real public activity integration, complete cross-browser/accessibility/performance audit. Preserve public source boundaries and label conceptual visuals. No invented results.

## V0.3 original-code migration
Connect Four original depth-six Negamax extracted and adapted, chess original magic bitboards/state move generation/evaluation/Negamax exposed in limited analysis preview. JavaScript game recreation removed. Original repositories unchanged. Full chess legality and browser compilation/CI verification remain release gates. See native/README.md.

## V0.4
Playable chess adaptation added on develop, preserving original analysis and Connect Four. Rules and search changes are in native/legal-chess.h, with browser worker and legal move highlighting. Original repositories untouched. Build/test gate pending.

## V0.4.1
Moved legal chess implementation to Chess-with-Ai develop/legal-chess. Portfolio deletes local legal-chess.h and chess source copies, and builds against pinned upstream shared core. Original evaluation and search bodies verified upstream. Fixed browser worker calling zero-argument WASM functions with undefined. CI pending.

Budget-only update: chess desktop 5M nodes, WASM 1M nodes; max depth five and original evaluation unchanged. User requested deferring further engine optimization.
