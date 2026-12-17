# V0.2 validation

Static generation checks passed: 12 HTML pages, 200 local link/resource references, unique IDs per page, one main element per page, and five preserved lab panes. Original experiment implementation copied from V0.1.1; only query-string selection added. Previous V0.1 browser test results do not automatically validate this release.

Browser, keyboard, accessibility, visual, direct-link, résumé-download and gameplay regression tests are required before merging. No live deployment or browser validation claimed for V0.2 yet.

## V0.2 browser baseline
GitHub Actions run 49970102562 completed successfully on Ubuntu 24.04. Logs confirm desktop routes, hero/filters/all five experiments, mobile/tablet routes/navigation, résumé request, no-JavaScript content, and zero captured runtime errors passed. V0.2.1 changes require a fresh run. Original PDF replacement is a release blocker. No visual screenshots or full accessibility audit claimed.
