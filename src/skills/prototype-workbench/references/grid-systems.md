# Grid Systems

Use this guide when a reference shows multiple columns or the Layout chapter needs measurable geometry. It explains grid math; the consumer specimen documents the actual selected grid.

## Choose the system

1. Inspect the project's existing framework, container, breakpoint and spacing conventions. Reuse a suitable framework grid and document its width, columns, gutter and calculated column width.
2. For a vanilla workspace, propose a measured custom grid and let the human select it. Do not silently substitute a framework grid.
3. Keep reference geometry, responsive behavior and proposed unseen-width behavior separate. A screenshot does not prove the breakpoint at which its grid changes.

## Geometry

Overall Width `W` is the content-box width, excluding outer gutters and padding. For `N` equal columns and gutter `G`:

```text
W = N × C + (N − 1) × G
C = (W − (N − 1) × G) / N
```

For one column there are no internal gaps even if a gutter token exists. Document shared container/gutter rules once and collect each layout's content width, column count, actual column widths and gap in ONE comparison table. Keep specimens visual, without repeated measurement cards. Show the equation and fluid-sizing explanation once below the table. Canonical1080px content with24px gutters gives528px two-column,344px three-column and252px four-column tracks; never present one column width as shared by different layouts.

Use the skill's calculation aid when available:

```text
node <skill-root>/scripts/grid.mjs --width 1080 --columns 3 --gutter 24
node <skill-root>/scripts/grid.mjs --width 1140 --columns 12 --gutter 24
node <skill-root>/scripts/grid.mjs --width 960 --columns 8 --gutter 16
```

The canonical three-column grid returns a 344px column; the other examples return 73px and 106px. Invalid or missing values fail rather than producing a silent layout. This is a behind-the-scenes geometry aid, not a mandatory cloned calculator UI.

Fractional widths are valid in responsive CSS. At intermediate viewports, report the browser's actual track widths (a fractional width is fluid, not an error) and build CSS with `grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px` — never hardcode a calculated fractional column width.

The starter also demonstrates six and twelve columns:1080px content/24px gaps gives160px and68px tracks. These are demonstration layouts, not a reason to replace a consumer's existing grid. Guidelines overlay measured column/gutter regions without changing layout or intercepting input. Page guidelines follow the assembled page's actual marked content grids, including responsive changes; a twelve-column diagram is not proof that a page uses twelve columns.

Keep Preview presets at real CSS-pixel sizes. At constrained window widths collapse developer navigation or allow stage-local scrolling; never shrink/zoom the page while labeling it1440px.
