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

 For one column, there are no internal gaps even if a gutter token exists. Record all four display values—Overall Width, Number of Columns, Column Width and Gutter Width—for every real grid specimen, measured from its computed tracks and gap. Show the equation and rounding residual when there is one. Integral canonical widths take priority for documentation: a 1080px content box with a 24px gutter produces 528px two-column, 344px three-column, and 252px four-column tracks.

 Use the skill's calculation aid when available:

 ```text
 node <skill-root>/scripts/grid.mjs --width 1080 --columns 3 --gutter 24
 node <skill-root>/scripts/grid.mjs --width 1140 --columns 12 --gutter 24
 node <skill-root>/scripts/grid.mjs --width 960 --columns 8 --gutter 16
 ```

 The canonical three-column grid returns a 344px column; the other examples return 73px and 106px. Invalid or missing values fail rather than producing a silent layout. This is a behind-the-scenes geometry aid, not a mandatory cloned calculator UI.

 Fractional widths are valid in responsive CSS. At intermediate viewports, report the browser's actual track widths (a fractional width is fluid, not an error) and build CSS with `grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px` — never hardcode a calculated fractional column width.
