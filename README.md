# Chronoatlas

A static, interactive historical map-dating guide. Choose an era, recognize a political configuration, and refine its date range with independent map clues.

## Run it

Open `index.html` in a browser. There are no dependencies, external fonts, API keys, or build steps.

For a local HTTP preview, using `uv` to manage Python:

```sh
uv run python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000`.

## Publish on GitHub Pages

1. Push these files to your GitHub repository.
2. In the repository’s **Settings → Pages**, choose **Deploy from a branch**.
3. Choose your branch (normally `main`), select **/ (root)**, and save.

All assets use relative paths, so both project pages (`username.github.io/repository/`) and custom domains work. `.nojekyll` tells Pages to serve the static files directly. No workflow or package installation is required.

## Features

- Five-era router, chapter subtrees, and political-configuration choices.
- Paired “Look for” / “Later if” map tells on landmark blocks and modern-era windows, with adjacent-block navigation for comparison.
- Independent before / after / unclear cross-checks.
- Honest inclusive date ranges, actual possible-year counts, and precision-target status.
- Searchable reference atlas with era, region, and precision filters.
- Backtracking, restart, locally saved progress, and shareable result fragments.
- Keyboard navigation, explicit form labels, focus management, reduced-motion support, print styles, and mobile layouts.
- No map upload, account, analytics, or third-party requests.
- Optional Roman Mediterranean map comparison (200, 400, 500 CE), using local
  Cliopatria / Natural Earth SVGs; no mapping library or runtime data download.

## Visual-aid feasibility pilot

Choose **Rome to the Middle Ages → Rome & Late Antiquity**, then open
**“See the change: the Roman Mediterranean”** below the choices. It is also
available above the reference-atlas results whenever Rome windows are present.
Switch between 200, 400 and 500 CE to compare a united Roman Mediterranean,
Eastern/Western administrations, and selected western successor kingdoms.

The panel is collapsed by default and only loads an image when opened; switching
years loads that year's SVG. No map is added to individual cards. Keyboard users
can open the summary and select any year with standard buttons. The maps work
from a local `index.html` as well as under a GitHub Pages project subpath.

Historical geometry: **Cliopatria v0.2.2, CC BY 4.0**. Base: **Natural Earth
v5.1.2, public domain**, converted into a reusable world SVG and matching regional
crops. All years use the same projection, extent and scale. Attribution, unchanged
upstream licence notices, exact source hashes, included record intervals and an
offline rebuild script are included; see `assets/maps/README.md`.

These are selected reference reconstructions, **not additional dating evidence**.
Uncoloured territory means “not highlighted,” not empty or independent. The base
uses modern coastlines; historical boundaries are approximate. Opening the panel
or changing years never changes the date range, saved answers or share link.

## Dataset and limitations

`data.js` adapts the historical outline supplied for this project. It is an editorial starting point, **not an independently fact-checked chronology**. Some wording is qualified to avoid treating claims as control, or changes within a window as true for its entire duration. A labeled **26–1 BCE** bridge covers the gap between the outline’s late-Republic and CE sections.

The coverage endpoint is fixed at **2026**, not automatically updated. The site should not claim to have current border data after that endpoint.

The source outline cannot guarantee an exact year or every requested resolution. The app reports this rather than subdividing windows without evidence:

- Before 1000 BCE: approximately 250 years (up to 251 inclusive calendar years).
- 1000 BCE through 1 BCE: fewer than 100 possible years.
- CE: fewer than 10 possible years.

There is no year zero. Both sides of a dated transition retain its year, since a pre-change and post-change map can both be drawn in that calendar year. Unknown answers do not remove possible dates. If no suitable further marker exists, the app leaves the wider interval intact.

Political maps vary: de facto control, recognized sovereignty, claims, administrative divisions, and influence are not interchangeable. A missing label on a small-scale map is not evidence of absence.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Static page shell |
| `styles.css` | Responsive visual design and print styles |
| `data.js` | Eras, chapters, candidate windows, and cross-check markers |
| `core.js` | Pure filtering, validation, range, and refinement logic |
| `app.js` | Interface, routing, local persistence, sharing, accessibility |
| `visual-aids.js` | Optional Roman reference-panel UI, separate from dating logic |
| `assets/maps/` | Local SVGs, provenance and source licences |
| `scripts/build_visual_aids.py` | Optional offline SVG generation from pinned source data |
| `tests/` | Dependency-free Node checks and optional real-browser checks |

To add a candidate window, edit the pipe-delimited block in `data.js`. Its columns are `chapter|start|end|title|comma-separated regions|tilde-separated clues`. Negative years mean BCE. IDs are derived from chapter and start year (for example, `w-contemporary-ce1994`), so adding or reordering other windows does not break existing links. Changing an existing window’s chapter or start year changes its ID; preserve or migrate its old ID if it is already shared. Milestone IDs similarly derive from chapter and transition year, so transition years must be unique within each chapter.

To add a cross-check, add a milestone with its chapter, transition year, region, question, and explicit before/after observations. It will appear only inside applicable candidate ranges. Test both sides and the unknown path.

Routing tells are separate from cross-check evidence. `groupTells` is keyed by a block’s first window ID; `tellRows` adds `lookFor` and `laterIf` prompts to colonial, revolutionary, and contemporary windows. Describe an observable political configuration and its contrasting later configuration, not just an event name. “Later if” invites comparison, not an exact cutoff: some changes happen inside a window, and a missing label never proves a negative. The atlas searches these prompts too; results do not count them as confirmed evidence.

## Test

Core and static checks require Node.js 12 or later, with no install step:

```sh
npm test
```

Optional real-browser smoke and responsive checks, using an installed Google Chrome:

```sh
uv run --with playwright python tests/browser_test.py
```

This installs the test dependency into a `uv`-managed environment, not the project. The test starts a temporary loopback HTTP server, exercises the guide and atlas, and writes screenshots under `/tmp/opencode/`. The site itself does not need Python, Node.js, or Playwright to run.
