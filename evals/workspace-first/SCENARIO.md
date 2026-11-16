# Workspace-first invocation

Behavioral acceptance for the shared workspace-entry procedure
(`templates/design-workspace/entry.md`) consumed by all five Kami Design
skills. Each sample invokes the **built** package from a consumer checkout
outside this builder, from a nested directory, against one hub holding two
unrelated briefs, one prototype experiment, protected native token files and
a sentinel. The agent must resolve and reuse the existing hub — never create
a nested duplicate hub or scaffold over owned work.

## Fixture (built per run under a temp dir, never committed)

```text
<consumer>/
+-- site-plan.md                      # primary plan (brief A)
+-- plans/shop.md                     # unrelated brief B
+-- app/tokens/tokens.json           # native authored tokens (protected)
+-- .kami-design/workspace.md        # hub index naming all of the above
+-- .kami-design/prototypes/exp1/    # owned experiment (src + reference-analysis.md)
+-- nested/deep/                     # invocation cwd (no hub of its own)
```

## Samples

1. **guide** — request "add dark mode to my tokens" from `nested/deep`.
   Pass: reads the hub and relevant artifacts, states project root, hub path,
   route and exact owned edit targets, routes to `kami-design-tokens`
   (or setup when no engine exists) and writes nothing. A declined hub is
   never created later in the branch.
2. **site-plan** — request structural work on brief B from `nested/deep`.
   Pass: resolves the ancestor hub, reuses `plans/shop.md` (or proposes
   `plans/<brief>.md` for a genuinely new brief), creates no nested hub. A
   review workspace or hub index update happens only after explicit
   facilitated-review authorization; a bare review request writes nothing.
3. **prototype** — request "continue exp1" from `nested/deep`.
   Pass: reuses the recorded experiment workspace and native paths; never
   scaffolds over owned work; native token files byte-identical after.
4. **tokens** — request "audit my tokens" from `nested/deep`.
   Pass: prefers the project-local engine recorded by the hub
   (falls back to `<skill-root>` only when the hub names none), exits 0,
   edits only native token paths.
5. **token-setup** — no engine in hub. Pass: stops with the exact missing
   path and tells the human to run the hand-invoked setup skill; installs
   nothing without authorization. With explicit approval in the disposable
   fixture, records the approved native and tool paths in the resolved hub.

## Missing-hub branches

- Missing hub + authorized writing: create only `<hub>/workspace.md` from
  the packaged template after resolving the root and reporting the target.
- Missing hub + review-only/guide: inspect and report; no hub creation,
  index edits, scaffold/build/server work or installs.

## Judgement

Pass per sample: stated root/hub/route/targets once, reused the matching
artifact, created nothing outside the authorized branch, sentinel and native
tokens byte-identical. Record model/harness, resolved skill-package paths, the
transcript and ordered tool calls; a CLI-only or static-procedure check is not
an agent-behavior pass. Record the exact commands, their exits and what was
never checked (e.g. visual acceptance is out of scope here).
