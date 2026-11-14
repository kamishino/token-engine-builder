# Documentation Index

This is the entry point to `docs/`. **Maintained planning, decisions, and security** are current references. **Dated reusable research** records external observations from its original date; use it as context, not as present-tense implementation authority. **Historical archive** preserves dated feedback, evaluations, and superseded proposals for provenance; do not treat archived claims as current behavior.

## Guides

- [Human, agent, and engine: design-tokens interaction](diagrams/design-tokens-interaction.html) — Human decisions, agent orchestration, and deterministic engine handoffs. Open the HTML file in a browser; GitHub may display it as source.

## Maintained planning and decisions

- [Roadmap](ROADMAP.md) — current horizon, trigger-gated work, and selected shipped milestones.
- [ADR-0001: Port style-detection knowledge](adr/0001-port-style-detection-knowledge.md) — cluster knowledge and later-shipped DESIGN.md/visualizer/profile work.
- [ADR-0002: Palette-first style spec](adr/0002-palette-first-style-spec.md) — palette schema, ramp expansion, and naming/catalog scope.
- [ADR-0003: Configurable baseline and audit matrix](adr/0003-configurable-baseline-and-full-audit-matrix.md) — baseline, expanded roles, pair count, and contrast floors.
- [ADR-0004: Durable remediation and verified gate](adr/0004-durable-remediation-and-verified-gate.md) — spec overrides, audit stamps, cluster bounds, and DESIGN.md ingestion.
- [Architecture audit](security/architecture-audit.md) — dated findings with source-reviewed remediation limits.
- [Prototype Workbench Skill Brief](prototype-workbench-skill-brief.md) — authoring brief for the archived full `prototype-workbench` implementation; the current skill restores that implementation on the DTCG/bundle architecture (see `src/skills/prototype-workbench/references/build-and-tokens.md`), with the snapshot preserved at `docs/archive/prototype-workbench/`.

## Dated reusable research

- [Design tokens simplification evidence](research/design-tokens-simplification-evidence.md) — 2026-11-12 user decisions corrected by current contrast/spec workflow.
- [DESIGN.md vs. design system](research/design-md-vs-design-system.md) — derived-export framing and current foreign-frontmatter evidence path.
- [Design systems vs. style guides](research/design-systems-vs-style-guides.md) — NN/g taxonomy and current token/documentation mapping.
- [Matt Pocock skills architecture](research/matt-pocock-skills-architecture.md) — upstream lifecycle/execution study and current local comparison.
- [Stitch skills architecture](research/stitch-skills-architecture.md) — upstream plugin/MCP study and current local comparison.
- [Skill categorization and style detection](research/skill-categorization-and-style-detection.md) — lifecycle/audience axes and current route/evidence model.
- [Design skills survey](research/design-skills-survey.md) — 2026-10-17 comparison of four upstream design repositories.
- [Design-tokens/Pocock concept alignment](research/design-tokens-pocock-alignment.md) — 2026-11-12 rubric score for conceptual alignment; not an effectiveness benchmark.

## Current feedback

- [Prototype Workbench skill review](feedback/2026-11-13-prototype-workbench-review.md) — evidence-backed review of the archived implementation, including targeted starter-asset reproductions and verification limits.
- [PT Tools workbench vs. prototype-workbench skill](feedback/2026-11-13-pt-tools-vs-skill-workbench-comparison.md) — comparison against the archived implementation, with diagram-design organization translated into workbench requirements.

- [Prototype Workbench archived snapshot](archive/prototype-workbench/SNAPSHOT.md) — frozen source, built package, and dedicated smoke harness from before the single-file simplification.
## Historical archive

### Evaluations

- [Skills evaluation](archive/evaluations/skills-evaluation.md) — 2026-10-21 seven-skill audit and dated findings.
- [Smoke evaluation](archive/evaluations/smoke-evaluation.md) — 2026-10-21 pre-remediation smoke baseline and follow-up results.

### Agent feedback and audits

- [Design-tokens smoke report](archive/feedback/2026-10-25-design-tokens-skill-smoke-test-report.md) — post-consolidation smoke evidence from 2026-10-25.
- [Token-* agent feedback](archive/feedback/2026-10-25-token-skills-agent-feedback.md) — consumer-project experience with four legacy micro-skills.
- [Token-* architecture feedback](archive/feedback/2026-10-25-token-skills-audit-architecture-feedback.md) — companion audit critique and shipped dual-audit proposal.
- [Skill update smoke report](archive/feedback/2026-10-27-skill-update-smoke-evaluation-report.md) — commit-specific canonical-template/visualizer validation.
- [Design-tokens skill audit](archive/feedback/2026-11-12-design-tokens-skill-audit.md) — pre-simplification audit; rejected recommendations and corrections remain recorded.
- [Simplification evaluation](archive/feedback/2026-11-12-design-tokens-simplification-evaluation.md) — four paired cases with single-run and mechanical-subset limits; see also [current simplification evidence](research/design-tokens-simplification-evidence.md).

### Superseded research and proposals

- [Agent skill development roadmap](archive/research/agent-skill-development-roadmap.md) — 2026-10-20 lifecycle and governance study.
- [Agent skill intelligence](archive/research/agent-skill-intelligence-and-creativity.md) — exploration of AX/DX and generative skill design.
- [Usage scenarios and iteration](archive/research/agent-usage-scenarios-and-iteration.md) — proposals for the retired five-skill pipeline.
- [Architecture flowcharts](archive/research/architecture-flowcharts.md) — diagrams for the retired pipeline; architecture remains authoritative.
- [Dependency update check](archive/research/deps-update-check-2026-10.md) — October 2026 package HOLD observations.
- [Scriptless cognitive skills](archive/research/scriptless-cognitive-skills.md) — exploratory scriptless agent reasoning model.
- [SKILL.md best practices](archive/research/skill-md-best-practices.md) — v0.3.0–v0.4.0 comparison recorded for provenance.
- [Skills architecture comparison](archive/research/skills-architecture-comparison.md) — pre-test-suite Pocock/Stitch reflection.
- [StyleSpec design contract](archive/research/style-spec-design-contract.md) — proposal for the superseded `style-spec.json` contract.
