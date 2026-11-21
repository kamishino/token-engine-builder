# Grid Systems

Read when a reference shows multiple columns or the Layout chapter needs measurable grid evidence.

Use this guide when a reference shows multiple columns or the Layout chapter needs measurable geometry. It explains grid math; the consumer specimen documents the actual selected grid.

## Choose the system

1. Reuse a suitable existing framework first: keep its actual version, container, breakpoint and gutter conventions, and document its width, columns, gutter and calculated column width. Never silently replace an existing framework on a future project.
2. Otherwise propose Bootstrap 5.3-compatible geometry implemented locally, without installing Bootstrap: a border-box `.page-grid` with width 100%, centered max-width, padding-inline 0.75rem (12px at root 16px) and 12 equal CSS-grid tracks with column-gap 1.5rem (24px). Container max widths: below 576px fluid; min-width 576px → 540px; 768px → 720px; 992px → 960px; 1200px → 1140px; 1400px → 1320px. This is equivalent content alignment, not imported Bootstrap flexbox classes; keep values owned by primitive → semantic → component token aliases, with media thresholds as structural constants.
3. Choose a custom grid only when the framework geometry does not fit a confirmed requirement. For a vanilla workspace, propose a measured custom grid and let the human select it.

## Geometry

Overall Width `W` is the content-box width, excluding outer gutters and padding. For `N` equal columns and gutter `G`:

```text
W = N × C + (N − 1) × G
C = (W − (N − 1) × G) / N
```

For one column there are no internal gaps even if a gutter token exists. Document the selected grid once: its identity (recorded system name plus compatibility reference, never an imported-framework claim), content width, column count, actual column widths and gap in ONE measurement table. Keep specimens visual, without repeated measurement cards. Show the equation and fluid-sizing explanation once below the table. The catalog is measured at its available width, labeled `Measured at available catalog width`; it never claims the Preview viewport. Composition examples are integer spans of the same tracks (halves 6+6, thirds 4+4+4, quarters 3+3+3+3), not separate grid systems; below 768px they stack full-span while the twelve alignment tracks remain. As an illustration, 1080px content with 24px gutters gives 528px two-column, 344px three-column and 252px four-column tracks; compute the tracks for the width you actually measured, and never present one column width as shared by different layouts.

The Bootstrap-compatible page grid is distinct from internal component layout: region children span all 12 tracks by default, while component internals keep their own layout. At root 16px, with the preview's runtime viewport presets (1440×900, 768×1024, 390×844): 1440 → outer 1320, usable 1296 = 12×86 + 11×24; 768 → outer 720, usable 696 = 12×36 + 11×24; 390 → outer 390, usable 366 = 12×8.5 + 11×24. Read the current preset control instead of assuming another width. Keep twelve alignment tracks on phones; region children span 12, not twelve narrow content items. Always distinguish outer container, usable width, actual tracks and gutters; never label an outer width as exact content width.

Use the skill's calculation aid with the geometry you selected:

```text
node <skill-root>/scripts/workbench.mjs grid --width <W> --columns <N> --gutter <G>
```

Example invocations, not defaults: a three-column 1080px layout (`--width 1080 --columns 3 --gutter 24`) returns a 344px column; the twelve-column page grid at 1140px returns 73px; an eight-column 960px layout at 16px gutters returns 106px. Invalid or missing values fail rather than producing a silent layout. This is a behind-the-scenes geometry aid, not a mandatory cloned calculator UI.

Fractional widths are valid in responsive CSS. At intermediate viewports, report the browser's actual track widths (a fractional width is fluid, not an error) and build CSS with `grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px` — never hardcode a calculated fractional column width.

Guidelines are one continuous page-height layer tinting the measured columns of the assembled page's actual marked content grids; it carries no text inside the page and never intercepts input. If marked regions disagree by more than 1px, report the guide unavailable instead of painting a false grid. Component outer boxes use integer grid spans; internal control layout stays independent. A twelve-column diagram is not proof that a page uses twelve columns.

On a marked page region, keep column geometry owned by the grid: local rhythm uses `row-gap` or an inner wrapper. A `gap` shorthand that overrides the shared column gutter is a geometry bug even when the intended row spacing is correct; internal component grids stay separate from `data-page-grid` regions.

Keep Preview presets at real CSS-pixel sizes. At constrained window widths collapse developer navigation or allow stage-local scrolling; never shrink/zoom the page while labeling it 1440px.
