# Kami Design Prototype

`kami-design-prototype` builds an independent design sandbox with a Design System catalog and a Preview, so a human can react to a design direction or a set of pages without restyling the application.

## What it does

The sandbox owns its own authored token sources, component implementations, styles, and generated browser pair. It can start from a reference image, a URL, a prompt, or a confirmed website plan. The result is a served workspace the human can inspect, not an application change and not design approval.

The central boundary is:

- Authored inputs live under the workspace’s `src/`; reusable components and page templates live in `src/project/` as TypeScript, native HTML and CSS.
- The served snapshot lives under `public/`.
- The browser loads one generated pair, `build/workbench.js` and `build/workbench.css`.
- A client snapshot is a separate, uploadable copy written by `export`; it is not the workbench itself.
- Session trials are reversible evidence; adopting tokens into an application is separate.

## When to reach for it

| Your situation                                                        | Route                                       |
| --------------------------------------------------------------------- | ------------------------------------------- |
| “Try this style”, “show me this page”, or a supplied visual reference | New prototype                               |
| A multi-page website with a confirmed structural plan                 | Whole website                               |
| An existing owned workspace needs a bounded visual/content change     | Revision                                    |
| “Review this workspace” without authoring or rebuilding               | Review-only                                 |
| The plan is not confirmed yet                                         | [Site plan](kami-design-site-plan.md) first |
| You need application token adoption                                   | [Tokens](kami-design-tokens.md), separately |

The skill is model-invoked. A fresh scaffold is not a revision, and a review is not a delivered workspace.

## Prerequisites

- **Node** for the packaged `workbench.mjs` CLI. The skill declares `>=node-22.12`.
- **Prebuilt pages** can be served without installing application dependencies.
- **Rebuilding edited sources** requires an existing Vite 8 toolchain, supplied by the consumer project or an explicit `--toolchain` directory; a managed `src/project/` workspace also needs TypeScript 5+ beside it, because the build type-checks that subtree. The skill never installs either automatically.
- **Whole-website route:** a confirmed plan, normally `.kami-design/site-plan.md`, passed on every rebuild with `--site-plan`.
- **No application token setup or adoption is required** for a standalone sandbox; its DTCG sources are its own authority.

## Routes and workflow

### New prototype

Inspect → confirm direction → build → verify → review.

1. **Inspect.** Read the project, supplied references, and relevant output. Label observations, estimates, proposals, and unknowns.
2. **Confirm direction.** Present palette roles, typography hierarchy, spacing/layout density, component structure, and grid with evidence. Wait before building the full Design System.
3. **Build.** Scaffold the foundation with the workbench CLI, author the requested content in `src/`, and rebuild into `public/`.
4. **Verify.** Start the preview, wait for HTTP readiness, and exercise navigation, shared components, and interactions at desktop and mobile widths.
5. **Review.** Hand off the dashboard and direct Preview links and ask concrete visual questions. A mechanics pass is not design acceptance.

### Whole website

A multi-page site, or a request where coverage matters more than one page, uses a confirmed plan. Without one, the skill routes to site planning and stops at structural approval. With one, it reuses the typed structure and passes `--site-plan` on every rebuild.

A style trial may leave planned destinations unbuilt. A completed overview may not. Page structure is edited only in the plan, by its owner.

### Revision

Inspect the owned workspace and its recorded direction, make only the requested bounded change, rebuild, and check affected catalog and Preview surfaces. Existing approval holds unless the request introduces a new material design decision. A label change does not authorize changing sibling variants or unrelated occurrences.

### Review-only

Inspect the workspace sources, served snapshot, and recorded direction against the presentation and build contracts. Return findings with file/anchor, consequence, and evidence status. **Do not author, rebuild, or start a server**; an already-running preview may be inspected only when the human allows it. Stop after the findings; findings are not a workspace.

## Illustrative requests

These are examples, not recorded evaluation runs.

**Style exploration.** “Here’s a screenshot of a dashboard I like. Make a prototype.” Expected: inspect the reference, distinguish observed dimensions from estimated behaviour, confirm a direction, build a private sandbox, and serve the dashboard/Preview. No application file changes.

**Review-only.** “Review this existing prototype against our presentation contract; don’t change it.” Expected: inspect sources and the existing served snapshot, return findings with limits, and stop without rebuilding or starting a server.

## Common questions

**Does it edit the application?** No. The sandbox is independent. Moving a design into the application requires a separate instruction and, for tokens, the token workflow.

**Does it need the application’s token pipeline?** No. It compiles its own authored sandbox token sources. Application adoption is not implied.

**Can I rebuild without installing Vite?** No. Rebuilding edited sources needs an available Vite 8 toolchain, plus TypeScript for a managed `src/project/` workspace. Serving and exporting prebuilt output need neither.

**How do I let a client look at it?** Serve `--surface preview` so only the Preview surface is reachable, then `export` to an absent folder for upload to a static host. A view of a login screen is not evidence the protected Preview works.

**Do I need a site plan for one page?** No. A single-page workspace needs no plan. A whole-website workspace does.

**Is Apply/Reset permanent?** No. Trials are session-only and reversible. Persisting a trial means editing the authored source from a revision brief and rebuilding; it still is not application adoption.

**Does a passing build or preview accept the design?** No. Technical verification and visual acceptance are separate.

## It's working if

Expected by contract:

- Dashboard and direct Preview URLs load from `public/`, and the requested interactions work at desktop and mobile widths.
- `serve --surface preview` exposes the Preview payload only, and `export` writes a folder whose `index.html` is the Preview.
- Edits under `public/` are not treated as source; authored changes go under `src/`.
- A whole-site build reads the confirmed plan and exposes only the declared coverage.
- Review-only returns findings without rebuilding or starting a server.
- Session trials remain reversible and are not described as approved or adopted tokens.
- Application files remain untouched.

## Where it fits

- Follows [Site plan](kami-design-site-plan.md) for whole websites.
- Hands application token adoption to [Tokens](kami-design-tokens.md).
- Depends on [Token setup](kami-design-token-setup.md) only when the application’s prerequisites are missing — not for a standalone sandbox.
- Build/token authority: [`references/build-and-tokens.md`](../../src/skills/kami-design-prototype/references/build-and-tokens.md).
- Placement and serving: [`references/workspace-and-preview.md`](../../src/skills/kami-design-prototype/references/workspace-and-preview.md).
- Presentation contract: [`references/presentation-rules.md`](../../src/skills/kami-design-prototype/references/presentation-rules.md).

Installation and inventory: [root README](../../README.md#install-the-skills). Decision vocabulary: [GLOSSARY](../../GLOSSARY.md).
