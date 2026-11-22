# Contrast — role floors and remediation

Read during Step 4 (Verify the requested outcome) when interpreting contrast audit failures, and before proposing a remedy for one. Dual gate: WCAG 2.1 ratio via `colorjs.io/fn` `contrastWCAG21` AND real APCA via `contrastAPCA` (absolute |Lc|; APCA is polarity-signed, floors compare the absolute value). Both are computed by the engine's `checkContrast` helper. The metrics diverge in the dark theme in particular — a pair can pass WCAG and fail APCA (dark text on a mid-light action surface is the canonical case).

## Role floors (42 pairs per theme)

Text pairs gate at `--min-ratio` (default 4.5) AND `--min-apca` (default Lc 60). Meaningful borders gate at fixed non-text floors WCAG 3.0 / Lc 30 (printed with a `(border)` suffix). Decorative hairlines are measured and printed with a `(border, decorative)` suffix but never gated — WCAG 1.4.11 contrast requirements cover boundaries needed to identify components, not decorative separators.

| Role | Pairs audited | Count | Floors |
| --- | --- | --- | --- |
| Body/secondary/tertiary/link text | `text.primary` on `bg.canvas`/`surface`/`raised`; `text.secondary` on canvas/surface; `text.tertiary` and `text.link` on canvas | 7 | 4.5:1 + Lc 60 |
| Action | `action.primary-text` on `action.primary` and `action.primary-hover` | 2 | 4.5:1 + Lc 60 |
| Feedback | `feedback.<role>.text` on `feedback.<role>.bg` for success, warning, danger, info and help | 5 | 4.5:1 + Lc 60 |
| Components (text) | `button.text` and `card.text` on their `bg` and `bg-hover`; `input`, `badge`, `alert`, `dialog`, `avatar` and `tooltip` text on their `bg`; `table.header-text` on `header-bg`; `table.row-text` on `row-bg` and `row-hover-bg` | 13 | 4.5:1 + Lc 60 |
| Meaningful borders | `border.strong` and `border.focus` on canvas; `card.border`, `input.border`, `input.focus-border`, `input.error-border`, `dialog.border` and `alert.icon` on their `bg` | 8 | 3.0:1 + Lc 30 |
| Decorative borders | `border.default` on canvas/surface; `border.subtle` on canvas; `badge.border`, `alert.border`, `avatar.border` and `table.border` on their surface | 7 | measured, not gated |

`text.disabled` is recorded in the semantic set but exempt from pairing (WCAG disability exemption). Component disabled states (`button/input.disabled-bg`, `disabled-text`) are likewise tokenized and documented in the generated component specs, exempt from gating; hover, focus, and error state pairs ARE gated (text pairs at text floors, focus/error borders at border floors).

## Reading a marginal pass

Light-cluster systems (anchor lightness ≥ 0.65) land action pairs near ≈4.5:1 by construction — light action surfaces sit two ramp steps below a light anchor. A 4.5–4.8 pass there is expected, not a defect; report it as marginal so the human knows the margin is thin. List marginal pairs at the Step 4 visual-review checkpoint with the option to return to this ladder; never present them as clean passes.

## Remediation ladder

The authored token tree is the authority. A remedy is a reviewed edit to an authored alias or primitive value. Never regenerate the tree to apply one, and never route a remedy through `tokens.config.json`.

1. **Move the failing role one ramp step.** The audit prints a `remedy:` line under each failing pair: the failing role's path and the nearest alias on its own ramp that clears both floors (foreground first, background when no foreground step does). Treat it as a suggestion, not a decision. Propose the alias change (path, old → new, measured ratio and Lc) and wait for the human's review. Then edit that role's alias in the authored file that owns it: the semantic baseline for the default appearance, or `themes/<theme>/semantic/` under the token root for one theme. Re-run the audit.
2. **Checkpoint (ramp shift)**: when no step on the ramp clears the floor, the ramp itself is misplaced. Present the failing pairs, the proposed anchor (old OKLCH → new, Δl ≥ 0.05) and its brand consequence. Compute the replacement ramp with `buildRamp` and check the affected pairs with `checkContrast`. After the human's reaction, edit the authored primitive values for that ramp and re-run the audit. Under autonomous opt-out, state the shift as a default and apply it.
3. **Gate** — **Escalate** with the failing pairs table after 3 loops. Lowering `--min-ratio` or `--min-apca` is the user's call, never a remediation.

Only a fresh-tree proposal (the create route, before any tree exists) is corrected in its recipe: adjust the proposal and show it again before the single reviewed `generate`.

## Quick ΔL check (unreliable heuristic)

Delta lightness can be a rough sanity signal, but it is **not** a guarantee: OKLCH $L$ is perceptual while WCAG/APCA measure relative luminance. A $\Delta L$ of 0.45 on a dark canvas (for example foreground $L=0.50$, background $L=0.05$) measures about 3.49:1 / APCA 24 — below both WCAG 4.5:1 and APCA 60 floors. Do not use $\Delta L$ thresholds as pass criteria; `token-engine audit` is the only authoritative gate.
