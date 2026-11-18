# Kami Design skills

Kami Design is a family of five AI-agent skills for design work: choose an entry, produce or inspect the right artifact, and keep human decisions explicit. It is **not a mandatory pipeline**. Each skill is independently invocable when the request clearly belongs to it.

Start with the [root README skill inventory and installation instructions](../../README.md#skills). This page explains how the members relate and which one to reach for.

## What it does

The family separates four kinds of work that otherwise collapse into one vague “design” request:

- **Routing** — identify the owning discipline and the next useful action.
- **Structure** — decide which pages and journeys a website needs before styling it.
- **Visual exploration** — build a private sandbox so a design direction can be seen and discussed.
- **Application tokens** — inspect, propose, review, and apply authored token changes; compile derived output.

A routing guide helps choose an entry, and a conditional setup skill prepares missing token/CSS prerequisites.

## When to reach for it

| What you have                                                               | Reach for                                 | Why                                                                          |
| --------------------------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------- |
| A new website idea, or “which pages do we need?”                            | [Site plan](kami-design-site-plan.md)     | Goals, sitemap, page types and journeys need confirmation before visual work |
| A reference screenshot, a style direction, or a page idea to see            | [Prototype](kami-design-prototype.md)     | Build an independent sandbox and react to a real artifact                    |
| A palette, contrast problem, dark mode, token migration, or raw-hex cleanup | [Tokens](kami-design-tokens.md)           | Authored JSON is the authority and the engine measures contrast              |
| No token build, no style tooling, or an existing token compiler to replace  | [Token setup](kami-design-token-setup.md) | Prepare the project with one reviewed, project-local engine                  |
| Several possible next steps, a returning project, or an unclear handoff     | [Guide](kami-design-guide.md)             | Read the owned artifacts and route without claiming project state            |

If the request clearly matches one row, invoke that skill directly. The guide is optional.

## How the skills compose

There are two common flows, plus independent use:

```text
Structure → style
Site plan → Prototype
   confirmed structural plan ─────┘

Prerequisites → authoring
Token setup → Tokens
   project-local engine ──────────┘
```

- **Planning can stop.** A confirmed site plan is useful without a prototype. If the human only wanted structure, the flow ends there.
- **Prototyping does not adopt tokens.** A sandbox can use its own authored token sources and session trials. Production adoption remains a separate token workflow.
- **Token setup is conditional.** It is for missing toolchain, formatter/linter, engine, or token seeds. A project with a working engine and authored token tree can go directly to Tokens.
- **The guide owns no plan or token state.** It reads the project, hands off, and stops. On an explicit request it may also open its read-only workspace explorer, which displays indexed artifacts and skill handoffs without executing anything or recording approval.

A project may use the optional design workspace at `.kami-design/workspace.md` to index the canonical plan, prototype records, handoffs, and native application paths. The workspace is an index, not a replacement for the artifacts. See the [workspace template](../../src/shared/templates/design-workspace/workspace.md) and [handoff template](../../src/shared/templates/design-workspace/handoff.md).

## Three decisions, not one

Keep these human decisions separate:

1. **Structural approval** — the sitemap, page inventory, and journeys are the agreed scope.
2. **Style acceptance** — a visual direction is accepted for the prototype.
3. **Adoption authorization** — accepted evidence may become application token values through the owning token workflow.

A successful build, a passing audit, a preview, or a style trial does not supply any of them. The [glossary](../../GLOSSARY.md) owns the definitions.

## Illustrative requests

These are documentation examples, not recorded evaluation results.

**A returning project.** “I’m back on the storefront. We confirmed the plan last month, but I don’t remember what to do next.” The guide should read the workspace and the named plan, identify the owning discipline, and hand off with linked inputs. It should not rediscover the sitemap or rewrite approved structure.

**A bounded revision.** “The plan says the account area has no deletion journey; add it.” The owning planner should revise only the affected goals/journeys and reopen decisions those changes touch. Unrelated confirmations stay intact.

**An unclear request that is already owned.** “Make the buttons more modern on the prototype.” The guide routes to the prototype owner as a bounded revision; it does not create a plan, change application tokens, or invoke setup.

## Common questions

**Do I have to start with the guide?** No. It is an optional, hand-invoked entry for unclear situations. Every skill is independently invocable.

**Do I need all five skills?** No. A project that only needs a structural plan can use site planning alone. A project that already has a working token engine can use Tokens without setup. Prototype work needs neither application token setup nor production adoption.

**Does prototype work authorize production changes?** No. The sandbox is independent. Moving a design or token decision into the application is a separate, explicitly authorized step.

**Where do slash commands come from?** They are a harness convenience, not a universal interface. If your agent supports skill invocation, use its mechanism; otherwise describe the task and let the owning skill trigger.

## It's working if

Expected by contract:

- You can name the owning skill, the artifact it will produce or inspect, and the human decision that ends the step.
- A confirmed plan is reused rather than rediscovered.
- An accepted visual direction keeps its acceptance unless a material decision changes.
- A sandbox build or passing audit is not reported as design acceptance or adoption approval.
- The guide returns a scoped handoff rather than making the change itself.

These are contract expectations. They are not a measured reliability claim.

## Where it fits

- [Kami Design Guide](kami-design-guide.md) — optional routing.
- [Kami Design Site Plan](kami-design-site-plan.md) — structure before style.
- [Kami Design Prototype](kami-design-prototype.md) — sandbox and visual review.
- [Kami Design Token Setup](kami-design-token-setup.md) — one-time prerequisites.
- [Kami Design Tokens](kami-design-tokens.md) — authored token authority and compilation.

Supplemental diagrams: [skill relationships](../diagrams/skill-workflow.html) and [human/agent/engine interaction](../diagrams/design-tokens-interaction.html). The skill contracts remain the authority if a diagram drifts.
