# PT Tools workbench vs. prototype-workbench skill

**Date:** 2026-11-13  
**Verdict:** PT Tools currently demonstrates the better developer-facing product workbench; the skill has the more disciplined experiment model. **The main lesson from diagram-design is that a skill must produce a complete, bounded, visually coherent example—not merely a valid data contract.**

## Scope and provenance

Compared:

- **A — PT Tools built workbench:** `apps/storefront/prototype/dist/design-system/index.html` (SHA-256 `a5977ff8d240d0742719b8161d11a79a6f92aa611bd8d44bbd86f42bcf1c410a`), served from the complete `dist/` root. It loads emitted `/design-system/tokens.css`, hashed `/_astro/design-system.Ckkypyfb.css`, pinned Basecoat 1.1.0 and Lucide 1.72.0 CDN resources, 50 navigation links, specimen iframes and real retail routes.
- **B — skill-native surface:** `.tools/prototype-workbench-review/follow-up-20261113-082711/site/workbench-shell.html` (SHA-256 `291a359b161d3c0642f60ba1af8f17b9210c6e46136bffb844a57770ad3eae4b`), byte-identical to the installed skill shell at review time. It loads a two-specimen generic registry with real render functions, static fixture CSS, two iframe previews, schema-2 records and a chrome-free applied page.

B is **not** a fresh agent-generated PT Tools application or an identical business-content implementation. A is a project-specific catalogue; B uses a deliberately tiny fixture. Raw coverage and polish are therefore not a controlled same-content experiment. This compares a finished project-specific workbench with the reusable starter taught by the skill.

Browser evidence: matching 1440×900 and 390×844 host sizes, exercised navigation/docs/applied links and saved-record Reopen, stable geometry and screenshots. Evidence is retained at PT Tools `.tools/prototype-workbench-comparison/`. No PT Tools application, token output, installed skill or upstream skill implementation was changed.

## Summary

| Dimension                  | PT Tools A                                                                                                        | Skill-native B                                                                       | Assessment                                   |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------- |
| Component-first navigation | Persistent themed rail, Explore hierarchy, active selected item, grouped Components/Patterns/Templates            | Search plus flat Alpha/Beta list and specimen select; usable but sparse              | **A stronger product surface**               |
| Definition clarity         | Purpose under selected title; panel h2 18px/600, subsections 14px/600; typed props, slots, states, tokens, source | Complete metadata but h1/h2 both 16px/400 in a long field/input stack                | **A stronger guidance surface**              |
| Preview prominence         | Preview/Definition split; preview high in desktop flow                                                            | Preview below specimen, docs, all conditions, numeric fields and Fit                 | **A wins primary-task density**              |
| Controlled comparison      | Supported states; viewport/zoom/mode, source-default comparison, session token/radius/type/density overrides      | True baseline/candidate variants with shared fixture/state/theme and equal Fit scale | **B stronger comparison semantics**          |
| Foundations                | Real swatches, computed token values, type samples, media ratios, registered-component evidence                   | No foundations view; token sheet is explicitly static fixture data                   | **A stronger reference surface**             |
| Applied continuation       | Real `/retail/` pages and specimen-to-retail handoff                                                              | Valid selection-aware applied URL; generic example                                   | **A stronger context, B adequate mechanism** |
| Review/durable learning    | Verdict/note and export remain session-only with retention labelled                                               | Draft export/import, validated schema, existing saved-record Reopen                  | **B stronger durability model**              |
| Responsive behavior        | No document overflow at desktop/mobile; structured mobile controls                                                | No document overflow; controls collapse cleanly                                      | **Rough parity in overflow**                 |
| Shell/project isolation    | Shell imports emitted project tokens and dashboard assets                                                         | Shell loads CDN only; preview/applied zones import project artifacts                 | **B stronger stated isolation**              |

The skill should not average these into a generic pass. Its experiment semantics are valuable, but the current generated example is less comfortable and less instructive than A's developer experience.

## Rendered workflow comparison

### Find and understand a component

A shows a compact branded rail, one selected hierarchy and a 28px selected title with purpose beneath it. The definition exposes source path, typed props, slots, states and token bindings in a scannable hierarchy.

B has working metadata and stable specimen switching, but the first screen is dominated by comparison details. Headings have similar prominence to control labels and the specimen preview is below the fold. This fails the transferable `diagram-design` remove-test: valid elements can still compete with the primary question.

### Move from parts to whole

A's specimen is immediately useful: a recognizable retail shelf with a real image and actual composition. B's applied route opens a coherent generic form, proving navigation and shared rendering. However, B's collection preview loads only static `tokens.css` and applies no `components.css`; it renders an unstyled bulleted list, whereas the applied version loads both and displays styled cards. This is the earlier review's remaining P1, independently confirmed in the compared snapshot.

The skill should require both surfaces to produce an equivalent styled result, not merely call the same function.

### Conditions and comparison

A's states reflect actual supported specimen behavior. Advanced controls are session-scoped and a source-default baseline is not automatically a frozen historical revision.

B models both variants, fixtures, states, themes and numeric viewport, plus explicit defaults and invalid-combination feedback. This is the better comparison primitive. Having every axis visible by default is expensive; show only applicable controls and move schema/export details behind Experiment disclosure.

### Foundations and depth disclosure

A answers token questions from emitted values and shows typography, media and registry evidence. B has no equivalent view. The skill must not mandate Foundations, but token work needs a read-only inspection path backed by emitted output. A static fixture must remain clearly labeled and must not imply compiler output.

Advanced inspection likewise remains opt-in. PT Tools demonstrates a real DOM tree/detail inspector. In a general skill, it should attach only when real instance identity exists and remain disclosed; it should not duplicate structure into every workbench by default.

### Review and revisit

A honestly labels notes session-only. B's schema-2 record and fresh-context Reopen provide the durable review model. Browser export remains transfer, saved specimen identity is explicit and acceptance remains separate from promotion.

### Responsive quality

Both surfaces reported 0px document overflow at the tested desktop/mobile widths. A keeps a more legible mobile hierarchy. B collapses cleanly but keeps preview below a long docs/controls stack, and heading hierarchy stays weak. Geometry passes its tested overflow/Fit case; task density remains behind.

### Ownership/completeness

Runtime resource evidence confirms A loads `/design-system/tokens.css` in the shell and B's previews load `tokens.css` but not `components.css`, while B's applied page loads both. The first shows architectural coupling, not necessarily a visible defect. The second shows visual incompleteness despite correct renderer reuse; “isolation passed” must not be treated as example readiness.

## What diagram-design contributes

| Upstream concept                                               | Workbench requirement                                                                                                                                  | Observed gap                                                                                              |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Semantic pattern before visual type (§3)                       | Choose the user's job first—explore, compare, inspect or review—then derive catalogue, preview and controls from it.                                   | B exposes nearly every axis during a basic specimen question.                                             |
| Progressive disclosure (§3 and reference routing)              | Keep the entry skill/readable workbench focused; load reference detail and expose audit/history tools by need.                                         | B puts docs, all conditions and draft audit fields on the initial path.                                   |
| One style authority (§5)                                       | Define neutral shell roles for type, spacing, borders, focus and control density. Project tokens govern previews/prototypes, not shell brand adoption. | B has a limited static role implementation but h1/h2 are identical and lacks A-like page/panel hierarchy. |
| Bounded density and remove-test (§1, §7, §9; layout-budget.md) | Give the primary specimen the most signal; group/disclose secondary detail; use a 4px spacing discipline without importing diagram budgets.            | B's first view spends more space on metadata/controls than on the component being evaluated.              |
| Complete example families (§10)                                | Ship finished form/collection examples with real styles, long content and visibly different variants.                                                  | Fixture data is valid, but the collection preview presentation is unfinished.                             |
| Project-owned profiles/data (profiles.md)                      | Keep reusable templates in the skill and tokens/experiments in the consumer project. No diagram profile environment is needed.                         | B correctly keeps these separate; A is an example of project-owned data, not a packaging model.           |
| Visual plus mechanical gates (§9)                              | Inspect rendered fidelity, screenshot evidence, overflow, source links and honest scope—not only no-exception completion.                              | Valid DOM/metadata mounted, but computed styles and screenshots expose an incomplete preview.             |

Do not transplant coral palettes, serif/Geist font requirements, diagram connector rules, node budgets, shadow bans or compulsory variants. The transferable contract is intentional pattern choice, controlled detail, coherent styling authority, complete examples and evidence-based output.

## Recommended skill improvements

### 1. Require a styled complete example, not only valid markup

**Files:** native registry/assets and preview/applied pairing; smoke example.  
**Expected output:** form and collection previews/applied pages render equivalently styled; compact/editorial remains visible.  
**Acceptance:** same selection computes equivalent component layout/card treatment in both; assert stylesheet loading and a decisive computed-style difference. Prefer/test `mountSpecimen` loading component styles in the preview rather than inject test-only global CSS.

### 2. Add a neutral shell style authority and remove-test

**Files:** workbench asset and a reference defining shell type/spacing/focus roles.  
**Expected output:** clear selected-component, Definition and subsection hierarchy; grouped controls; selected question can be answered without reading audit fields.  
**Acceptance:** desktop/mobile screenshots and computed heading sizes show clear hierarchy; no project-specific theme editor is introduced.

### 3. Encode component-first entry and disclosure

**Files:** SKILL.md, workbench reference and starter shell.  
**Expected output:** persistent keyboard-accessible selection, purpose next to selected title, preview near the top, and optional Foundations/Advanced/History/inspector affordances tied to project-owned evidence.  
**Acceptance:** B-equivalent users identify, understand and open specimens with less attention to unused conditions. Treat PT Tools A as a pattern reference, not a mandatory feature checklist.

### 4. Strengthen representative foundations guidance

**Files:** isolation/tokens and workbench references; worked example.  
**Expected output:** token/value/type/media reference backed by emitted values where available, with static fixture data explicitly identified.  
**Acceptance:** token changes affect previews/prototypes and leave the shell stable; hand-authored fixture CSS is not presented as compiler output.

### 5. Preserve computational comparison and provenance

**Files:** shell and experiment reference.  
**Expected output:** retain variant/state/theme/fixture/viewport axes, specimen identity, atomic import validation and separate human promotion. Show numeric layout separately from display scale.  
**Acceptance:** native fixture passes stored-record reopen and invalid-import tests, while mobile/desktop previews fit without frame reload or document overflow.

### 6. Make the package coach complete output

**Files:** SKILL.md routing and verification reference.  
**Expected output:** agents start with a complete styled worked example, inspect visual/style evidence, remove or disclose incidental detail, and name missing verification.  
**Acceptance:** a fresh consumer receives a readable workbench without requiring a later instruction to “make it look finished.” Folder parity alone no longer implies quality.

## Evidence and limitations

Exercised: navigation/docs, specimen selection, applied navigation, saved-record Reopen, desktop/mobile overflow, settled equal Fit scaling and direct previews. Resource captures show A loads project tokens in the shell; B previews load `tokens.css` but not `components.css`, while B applied loads both. Direct screenshots were visually read, including desktop/mobile shell and specimen/applied views. No token/source mutation or project persistence write was performed.

Not exercised: fresh-agent behavior, upstream skill changes, compiler-driven token identity changes, true 200% browser zoom, reduced motion, CDN outage/Retry, Astro/Storybook reuse, source promotion or state claims beyond supported PT Tools controls. Screenshots and JSON evidence remain at PT Tools `.tools/prototype-workbench-comparison/`. The comparison identifies inspector, foundations, extensive catalogue and retail work as project-specific high-quality signals, not reusable requirements to copy identically.
