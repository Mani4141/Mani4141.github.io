# Manvir Sohi — Engineering Lab / V0.1.1

A dependency-free, local-first prototype of a personal engineering portfolio. It uses semantic HTML, custom CSS, SVG and browser-native JavaScript. No API keys, tracking, backend or paid service is required. This is a review build, not a public deployment.

## Preview

Extract this ZIP into its own folder. The website files are directly inside that folder (there is no nested project folder). On Windows, double-click `Open Portfolio.bat` to open the homepage directly, or double-click `index.html`.

Open `index.html` in your browser, or open this directory in VS Code and run:

```powershell
python -m http.server 8000
```

Visit http://localhost:8000 . `resume.html` is the printable online résumé; `resume.pdf` is an intentionally condensed public-safe draft. Review both before publishing.

## Structure

- `index.html` — layout, styles, curated project data, project and note dialogs, timeline, and five browser-based lab experiments.
- `resume.html` / `resume.pdf` — public résumé draft with the phone number omitted and the unverified user count removed. Includes the chess project.
- `DESIGN.md` — visual design rules and implementation choices.
- `PROJECT_CONTEXT.md` — source mapping, verification status and roadmap.
- `TEST_REPORT.md` — browser checks for this build.

## Editing

The `projects`, `archive`, `notes` and `events` arrays in `index.html` control the content. Replace the portrait placeholder with an approved image and descriptive alt text. Replace conceptual diagrams with approved project assets as they become available. Keep simulation labels on synthetic visualizations. All résumé metrics are self-reported; verify before publishing.

## Hosting

Deploy only `index.html`, `resume.html`, `resume.pdf` and approved public assets; keep project planning documentation local. The static files can be hosted without a build process on GitHub Pages or Vercel (subject to their free-plan conditions). No repository has been created or modified and no deployment has been performed. Review public content and permissions first. Never copy AutoJob runtime data, profiles, credentials, private logs or unpublished research into this project.

Future migration to Astro is optional. V0.1 deliberately avoids framework setup to make review frictionless; preserve these design and content choices during any migration.
