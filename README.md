# Manvir Sohi — Engineering Lab / V0.2.1

Static, dependency-free personal portfolio hosted with GitHub Pages. Production uses main; review work uses develop.

## Run locally

From the repository root, run `python -m http.server 8000` and open http://localhost:8000. The home page, project pages, lab, notes, journey and résumé work without a build step.

## Structure

- index.html — homepage and interactive minimax illustration
- projects/ — static project index and four individual dossiers
- lab/index.html — five existing browser experiments
- notes/ — static note index and three technical notes
- journey/index.html — experience and education
- assets/site.css — common design and responsive layout
- assets/site.js — navigation, project filters, diagrams and hero demonstration
- assets/lab.js — original lab logic, plus direct experiment links
- resume.html — synchronized with latest owner-provided résumé; resume.pdf — exact latest owner-provided PDF, verified against original Git blob SHA. The PDF contains the owner's phone number; HTML omits it.

No API keys, paid services, tracking or private AutoJob artifacts. Do not copy private research or data into the public repository. Maintain the illustrative/synthetic labels. See DESIGN.md and PROJECT_CONTEXT.md for design and verification notes.

## Original C++ engines (V0.3)
See native/README.md for pinned source, build and limitations. Connect Four uses the original state-based C++ engine after WebAssembly build; chess has an experimental analysis page (not full legal gameplay). Run the site through HTTP; generated assets are committed after CI succeeds.

## V0.4 playable chess
Open lab/play-chess.html after the tested generated WebAssembly asset is updated. The original generator and evaluator are reused, with a new C++ rules/state layer and full-state Negamax adaptation. See native/README.md for limitations.

## Shared chess source (V0.4.1)
The chess repository now owns the engine. The portfolio links a pinned commit in native/chess-revision.txt, not a local rules fork. No build needed for users after CI publishes the compiled asset.
