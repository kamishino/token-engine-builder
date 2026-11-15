# Documentation Index

Entry point to `docs/`. Every entry is classified by what it can be trusted for:

- **Maintained guidance** — current references. Read them as present-tense authority.
- **Dated evidence** — observations recorded on a specific date. Useful context; never proof of current behavior.
- **Frozen archive** — dated feedback, superseded proposals and old receipts kept for provenance. Do not treat archived claims as current behavior, and do not "fix" them: history is what makes them useful.

For the current skill inventory and commands, use [`README.md`](../README.md), [`ARCHITECTURE.md`](../ARCHITECTURE.md) and `package.json` rather than a snapshot in this directory.

## Maintained guidance

- [Kami Design skill guides](skills/README.md) — task-based entry selection, prerequisites, review surfaces and expected artifacts for the five skills.
- [Architecture](../ARCHITECTURE.md) — module contracts, tier rules and the build pipeline.
- [Glossary](../GLOSSARY.md) — domain vocabulary.
- [Roadmap](ROADMAP.md) — current horizon, trigger-gated work, and selected shipped milestones.
- [ADR-0001: Port style-detection knowledge](adr/0001-port-style-detection-knowledge.md) — cluster knowledge and later-shipped DESIGN.md/visualizer/profile work.
- [ADR-0002: Palette-first style spec](adr/0002-palette-first-style-spec.md) — palette schema, ramp expansion, and naming/catalog scope.
- [ADR-0003: Configurable baseline and audit matrix](adr/0003-configurable-baseline-and-full-audit-matrix.md) — baseline, expanded roles, pair count, and contrast floors.
- [ADR-0004: Durable remediation and verified gate](adr/0004-durable-remediation-and-verified-gate.md) — spec overrides, audit stamps, cluster bounds, and DESIGN.md ingestion.
- [ADR-0005: Kami Design naming and workspace](adr/0005-kami-design-naming-and-workspace.md) — the five-skill namespace, the project-local hidden hub, and the identities that deliberately stay unchanged.
- [ADR-0006: Authored token ownership](adr/0006-authored-token-ownership.md) — generated proposals, engine-only compilation, sparse theme overlays and the Sass bridge.
- [Human, agent, and engine: kami-design-tokens interaction](diagrams/design-tokens-interaction.html) — Human decisions, agent orchestration, and deterministic engine handoffs. Open the HTML file in a browser; GitHub may display it as source.
- [Five skills and the token workflow](diagrams/skill-workflow.html) — routing, authored-token ownership, the local engine, and derived output. Open the HTML file in a browser.

## Evaluations

- [Agent evaluation cases](../evals/README.md) — behavioral acceptance scenarios, their layout and reporting contract.

## Dated evidence

- [Design tokens simplification evidence](research/design-tokens-simplification-evidence.md) — 2026-11-12 user decisions corrected by current contrast/spec workflow.
- [DESIGN.md vs. design system](research/design-md-vs-design-system.md) — derived-export framing and current foreign-frontmatter evidence path.
- [Design systems vs. style guides](research/design-systems-vs-style-guides.md) — NN/g taxonomy and current token/documentation mapping.
- [Matt Pocock skills architecture](research/matt-pocock-skills-architecture.md) — upstream lifecycle/execution study and current local comparison.
- [Stitch skills architecture](research/stitch-skills-architecture.md) — upstream plugin/MCP study and current local comparison.
- [Skill categorization and style detection](research/skill-categorization-and-style-detection.md) — lifecycle/audience axes and current route/evidence model.
- [Design skills survey](research/design-skills-survey.md) — 2026-10-17 comparison of four upstream design repositories.
- [Design-tokens/Pocock concept alignment](research/design-tokens-pocock-alignment.md) — 2026-11-12 rubric score for conceptual alignment; not an effectiveness benchmark.
- [Kami Design documentation research](research/kami-design-documentation-research.md) — upstream manual anatomy, local documentation coverage and the maintained guide map.
- [Kami Design Patterns of Work checklist](research/kami-design-work-patterns-checklist.md) — 13-pattern applicability and evidence checklist; explicitly not a score or CI gate.
- [Kami Design structure audit](research/kami-design-skill-structure-audit.md) — authored/published resource map, confirmed drift and candidate conventions for later discussion.
- [Kami Design skill behavioral baseline](research/kami-design-skill-baseline-20261115T173619Z.md) — one interactive five-skill sample with trace-backed evidence and explicit limits.
- [Architecture audit](security/architecture-audit.md) — dated findings with source-reviewed remediation limits.

## Frozen archive

### Evaluations

- [Skills evaluation](archive/evaluations/skills-evaluation.md) — 2026-10-21 seven-skill audit and dated findings.
- [Smoke evaluation](archive/evaluations/smoke-evaluation.md) — 2026-10-21 pre-remediation smoke baseline and follow-up results.
- [Design-tokens skill evals (incomplete)](archive/evaluations/design-tokens-skill-evals.incomplete.json) — historical prompt/expectation fixture whose four referenced case directories no longer exist; no runner consumes it, so it is not runnable as archived.

### Agent feedback and audits

- [Design-tokens smoke report](archive/feedback/2026-10-25-design-tokens-skill-smoke-test-report.md) — post-consolidation smoke evidence from 2026-10-25.
- [Token-* agent feedback](archive/feedback/2026-10-25-token-skills-agent-feedback.md) — consumer-project experience with four legacy micro-skills.
- [Token-* architecture feedback](archive/feedback/2026-10-25-token-skills-audit-architecture-feedback.md) — companion audit critique and shipped dual-audit proposal.
- [Skill update smoke report](archive/feedback/2026-10-27-skill-update-smoke-evaluation-report.md) — commit-specific canonical-template/visualizer validation.
- [Design-tokens skill audit](archive/feedback/2026-11-12-design-tokens-skill-audit.md) — pre-simplification audit; rejected recommendations and corrections remain recorded.
- [Simplification evaluation](archive/feedback/2026-11-12-design-tokens-simplification-evaluation.md) — four paired cases with single-run and mechanical-subset limits; see also [simplification evidence](research/design-tokens-simplification-evidence.md).
- [Prototype Workbench skill review](archive/feedback/2026-11-13-prototype-workbench-review.md) — evidence-backed review of the pre-simplification implementation, including targeted starter-asset reproductions and verification limits.
- [PT Tools workbench vs. kami-design-prototype skill](archive/feedback/2026-11-13-pt-tools-vs-skill-workbench-comparison.md) — comparison against that implementation, with diagram-design organization translated into workbench requirements.
- [Prototype Workbench agent reading](archive/feedback/prototype-workbench-agent-reading.html) — HTML explainer of how an agent read the earlier workbench; superseded.

### Superseded research and proposals

- [Prototype Workbench skill brief](archive/research/prototype-workbench-skill-brief.md) — authoring brief for the archived full implementation; the shipped skill now follows its own `SKILL.md` and `references/`. Superseded as an authoring instruction.
- [Prototype Workbench usage](archive/feedback/prototype-workbench-usage.html) — HTML walkthrough of the earlier workbench; superseded.
- [Agent skill development roadmap](archive/research/agent-skill-development-roadmap.md) — 2026-10-20 lifecycle and governance study.
- [Agent skill intelligence](archive/research/agent-skill-intelligence-and-creativity.md) — exploration of AX/DX and generative skill design.
- [Usage scenarios and iteration](archive/research/agent-usage-scenarios-and-iteration.md) — proposals for the retired five-skill pipeline.
- [Architecture flowcharts](archive/research/architecture-flowcharts.md) — diagrams for the retired pipeline; `ARCHITECTURE.md` is authoritative.
- [Dependency update check](archive/research/deps-update-check-2026-10.md) — October 2026 package HOLD observations.
- [Scriptless cognitive skills](archive/research/scriptless-cognitive-skills.md) — exploratory scriptless agent reasoning model.
- [SKILL.md best practices](archive/research/skill-md-best-practices.md) — v0.3.0–v0.4.0 comparison recorded for provenance.
- [Skills architecture comparison](archive/research/skills-architecture-comparison.md) — pre-test-suite Pocock/Stitch reflection.
- [StyleSpec design contract](archive/research/style-spec-design-contract.md) — proposal for the superseded `style-spec.json` contract.

### Prototype Workbench snapshot

- [Prototype Workbench archived snapshot](archive/prototype-workbench/SNAPSHOT.md) — frozen source, built package, and dedicated smoke harness from before the single-file simplification.
