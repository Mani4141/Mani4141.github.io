# V0.2 validation

Static generation checks passed: 12 HTML pages, 200 local link/resource references, unique IDs per page, one main element per page, and five preserved lab panes. Original experiment implementation copied from V0.1.1; only query-string selection added. Previous V0.1 browser test results do not automatically validate this release.

Browser, keyboard, accessibility, visual, direct-link, résumé-download and gameplay regression tests are required before merging. No live deployment or browser validation claimed for V0.2 yet.

## V0.2 browser baseline
GitHub Actions run 49970102562 completed successfully on Ubuntu 24.04. Logs confirm desktop routes, hero/filters/all five experiments, mobile/tablet routes/navigation, résumé request, no-JavaScript content, and zero captured runtime errors passed. V0.2.1 browser regression passed in run 49971190286. Owner uploaded the original PDF in 3b5b5a9; verified matching Git blob SHA 5a18444cb3bc8647cddca38347204c9a030dbbb7 and SHA-256 a20b0e0e1a1e3d9ee78953f8593a2ef0a254ff77de8774d98e8e45d8a04d651c. Post-upload run 49972131749 was in progress at verification. No visual screenshots or full accessibility audit claimed.

## V0.3 native engine validation
Native C++ assertions, Node WASM checks and browser regressions added. Build and results pending; no claim of full chess legality. Generated asset must exist before merge.

## V0.4 tests
Added native perft and rules fixtures, WASM gameplay roundtrip, browser play/illegal destination/AI reply/undo checks. Pending CI verification.

## V0.4.1
V0.4 browser run 49974663563 failed at worker initialization (undefined argument passed to zero-argument cwrap function); native and Node checks passed. Fixed dispatch and moved engine source upstream. New native/WASM/browser run required.

V0.4.1 shared core and browser integration passed (run 49975960462); compiled asset published in a60e354. User confirmed desktop gameplay. Budget-only update pins upstream 7076b75; fresh CI pending.

## Production chess interaction hotfix
Added versioned browser asset URLs, explicit loading errors/retry, drag-and-drop and live public-site smoke test. Prior deployed build succeeded; user reported unable to move. Cause not confirmed. New test validates public page and both input modes.

## V0.5 design validation
Previous production live smoke test 49985679877 passed. Cream theme and chess presentation refreshed; new browser test verifies colors, visible original sprites and board sizing, and existing click/drag/undo/AI regressions. Screenshots captured for review by design workflow. Pending results.

## Search allowance upgrade
Shared source pin 095cff0; maximum 8 plies, default 5, browser 5M nodes. Native/WASM build and browser regression required before production. Eight-ply request tested against actual WASM with depth/node/time telemetry; no promise of completing all eight plies.

## Custom position analysis
Editable board, placement palette, FEN import/export, castling, en passant, counters, both-side nonmutating legal analysis, white-perspective score and separate hypothetical recommendation. Tests for invalid FEN, terminal positions, UI editing and original gameplay. Pending compiled build.

## Game evaluation bar
Custom position native/WASM/browser build 49997822578 passed. The playable game reuses the same White-perspective scale, negating the AI's Black-root score; it updates from completed AI searches and terminal results, resets on undo/new game, and avoids extra analysis searches. Pending UI regression.

Final UI run 49998812685 passed custom analysis; stopped at a CSS serialization whitespace assertion (actual width:50%, expected width: 50%). Corrected assertion to compare numeric width. Production publication explicitly requested; full rerun and live checks pending.

## V0.6 logger integration
Pinned original logger development revision 808d501; separate generated logger-engine.js, no modification to chess or Connect Four. Native concurrency/file persistence, Node WASM and browser regression pipeline required before release. Browser events are synthetic and memory-only; actual logging, retention, filter and text formatting are C++.

## V0.7 independent Pewter research concept
Historical commits f6d4d6a and 15664cb linked in case study. No team assets or source reused. Deterministic parser, no live AI. Three-layer grid, finalized selections, atomic diffs and scoped edit history. Pending browser regression; original game and lab repository untouched.

Region demo revision 2: original 2025 discussions recovered, December integration b333d88 inspected, chat-first UI with sample region, separate box conversations, world-coordinate history across overlapping boxes/layers and live snapshots. Example parser remains offline. New regression pending.

Revision 3: original 16px sprite sheet and tile IDs verified against current public Pewter source. Source-linked preview only; no custom art files copied. Expanded 24×14 scene, compact dark editor/chat, fruit and slime commands, historical box-size and tile-ID queries. Artwork fallback if external image unavailable. Production asset permission and browser validation pending.

Revision 3 region and design regressions passed (50015320641, 50015320713). Manvir confirmed permission from the research team. Revision 4 bundles the exact original sprite sheet locally (verified Git blob 030cb519d8398c2482a67de8a05b03737871c62f), updates attribution and tests sprite loading. Production publication explicitly requested; live verification pending.

Revision 5: replaced open-ended editor and command parser with four deterministic, independently reproducible steps based on December recording. Seed four blocks, fill 50 empty cells in the 9×6 box, inspect a 16×11 overlapping box, and retrieve 54 coordinate-matched events. Original sprites preserved; decorative collectibles/enemies are intentionally positioned above platforms or ground. Added research explanations and explicit offline replay disclosure. CI pending.

Revision 6: guided example adapted from the historical tile fill to two grass platforms, three coins, two fruit and two slime enemies within the selection. Every added object has a supporting platform, no terrain collision, and no out-of-box edits. Five seed tile events and twelve new tile events (17 total) verified by new regression assertions. CI pending.

## V0.8 AutoJob workflow showcase
Independently authored four-stage guided example with invented candidate, companies and evidence. Illustrative skill coverage and tag relevance, prewritten grounded draft, simulated readback, unresolved required field, no submission. Private AutoJob repository inspected for architecture only; no private data, code, screenshots, credentials or actual analytics copied. Regression pending.
