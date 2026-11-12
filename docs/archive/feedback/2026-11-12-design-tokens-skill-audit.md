# Audit Review: `src/skills/design-tokens/` & Matt Pocock Skill Concept

> Historical evidence (archived 2026-11-12): observations and results from this document's original date — not present-tense guidance for the current implementation. See the [documentation index](../../README.md) and [ARCHITECTURE.md](../../../ARCHITECTURE.md) for current context.

**Date:** 2026-11-12  
**Review Target:** `src/skills/design-tokens/` (flagship cognitive skill)  
**Evaluator:** Agent Audit Reviewer (under `code-review`, `domain-modeling`, and Matt Pocock benchmark guidelines)  
**Deliverable Status:** Independent audit report with observed vs. inferred findings; no code or skill mutations applied.

> **Historical status (2026-11-12 cleanup)**: This audits the pre-simplification skill and is not the current remediation checklist. F7 (removing explicit `policy.allow_implicit_invocation: true`) and the `--format none` recommendation are rejected — see [current simplification evidence](../../research/design-tokens-simplification-evidence.md). The measured visualizer failures were selector replacement and guide-metadata loss, not universal observed application styling loss. The §5 glossary is audit-only, not active terminology. Its paired evaluation is [archived here](2026-11-12-design-tokens-simplification-evaluation.md) and remains bounded to one run per configuration.

---

## 1. Verdict

`src/skills/design-tokens/` successfully achieves the **core conceptual objective** of Matt Pocock’s AI skill architecture: it decouples high-leverage cognitive reasoning (aesthetic dialogue, semantic role assignment, codebase modernization, and visual proof) from procedural mathematics (OKLCH color conversion, APCA/WCAG contrast calculation, and AST compilation) by placing deterministic calculations behind a clean, zero-dependency CLI interface (`token-engine`).

However, the skill suffers from **operational contract defects and documentation drift** that degrade runtime reliability:
1. **Critical Scope Destruction (P1):** The Step 5 visualizer compilation command (`build --tokens tokens --out build/engine --theme all --visualizer --force`) silently overwrites production CSS with `:root`-only scoping, destroying Shadow DOM `:host` selectors established in Step 3 and stripping brand guide metadata from `DESIGN.md`.
2. **Mathematically Invalid Contrast Guarantees (P2):** The documented "Quick $\Delta L$ check" in `references/contrast.md` claiming $\Delta L \ge 0.45$ guarantees WCAG AA $\ge 4.5:1$ is mathematically false (reproduced: $L=0.50$ on $L=0.05$ yields only $3.49:1$ and APCA 24).
3. **Execution-State Mismatches (P2/P3):** Step 2 brownfield extraction prematurely writes `tokens.config.json` before user approval and halts on pre-existing specs without `--force`; review-only requests are trapped in Step 1/Pre-Yield checklist dead-ends; and reference documentation claims starter seeds fail audit when canonical seeds pass cleanly with exit 0.

Overall, the architectural foundation is strong and defensible, but execution instructions require surgical alignment with the underlying CLI contract.

---

## 2. Scope & Evidence

### Reviewed Files
- **Primary Instruction & Metadata:**
  - `src/skills/design-tokens/SKILL.md` (lines 1–95)
  - `src/skills/design-tokens/agents/openai.yaml` (lines 1–5)
  - `src/skills/design-tokens/assets/tokens.config.example.json` (lines 1–42)
- **Reference Documentation:**
  - `src/skills/design-tokens/references/contrast.md` (lines 1–40)
  - `src/skills/design-tokens/references/engine-and-build.md` (lines 1–105)
  - `src/skills/design-tokens/references/diagnose-and-report.md` (lines 1–154)
  - `src/skills/design-tokens/references/discovery-and-evidence.md` (lines 1–125)
  - `src/skills/design-tokens/references/token-system.md` (lines 1–160)
  - `src/skills/design-tokens/references/palette.md` (lines 1–146)
- **Engine Implementation & Build Contracts:**
  - `src/cli/index.ts` (CLI argument resolution, `runSync`, `runBuild`, `runExtract`)
  - `src/shared/build.ts` (`compileTokens`, `runBuild`, selector & guide metadata handling)
  - `src/shared/extract.ts` (`runExtract`, `decideWrite`, premature file write)
  - `src/shared/colors.ts` (`contrastWCAG21`, `contrastAPCA`, `checkContrast`)
  - `src/shared/templates/tokens/` (canonical seed token templates)
  - `vite.config.ts` (build pipeline, package mirroring, standalone bundling)
- **Historical Research & Standards:**
  - `docs/research/matt-pocock-skills-architecture.md`
  - `docs/research/scriptless-cognitive-skills.md`
  - `docs/adr/0004-durable-remediation-and-verified-gate.md`

### Primary Sources Consulted (2026-11-12)
- [Matt Pocock Skills Repository (`mattpocock/skills`)](https://github.com/mattpocock/skills)
  - `CLAUDE.md`: Maintainer rules, clean context subagents, prose standards.
  - `.agents/invocation.md`: Model-invoked vs. user-invoked symmetry, dependency calling conventions.
  - `skills/productivity/grilling/SKILL.md`: Fact vs. decision separation, decision frontiers, pre-stated recommendations.
  - `skills/engineering/codebase-design/SKILL.md`: Deep module taxonomy, seam placement, deletion test.
  - `skills/engineering/improve-codebase-architecture/SKILL.md`: Discovery before scanning, HTML reporting, grilling loops.
  - `skills/engineering/domain-modeling/SKILL.md`: Active domain model sharpening, glossary rules, 3-gate ADR discipline.
- [Agent Skills Specification](https://agentskills.io/specification): Frontmatter constraints, progressive disclosure hierarchy.

### Executed Verification Commands
1. `node scripts/smoke-skill-contract.mjs` (PASSED: verified packaged entrypoint resolution and top-level help).
2. Subcommand help checks: `token-engine sync --help`, `build --help`, `extract --help`, `diagnose --help` (PASSED: flag verification).
3. Live color math verification via `./src/shared/colors.ts` (FAILED documented claim: $\Delta L=0.45$ produces $3.49:1$ WCAG and $24$ APCA).
4. Isolated runtime reproduction of Step 5 Visualizer build (FAILED contract: `:host, :root` selector wiped to `:root` only; guide metadata stripped).
5. Isolated runtime audit of canonical starter tokens (RESOLVED contradiction: canonical seeds pass with exit 0).

### Unverified Surfaces
- Live LLM multi-turn conversational steering was not evaluated with human participants.
- Browser rendering of `visualizer.html` across physical display hardware was not visually benchmarked.

---

## 3. Findings: Ranked & Evidence-Backed

### P1 — High Impact: Data Loss & Broken Application Integration

#### F1: Step 5 Visualizer Compilation Overwrites Shadow DOM CSS and Strips Brand Metadata
- **Anchors:** `src/skills/design-tokens/SKILL.md:79`, `src/shared/build.ts:64,96-98,325,334`, `src/cli/index.ts:223-227`
- **Observed / Inferred:** **OBSERVED** (reproduced in isolated execution test).
- **Trigger:** An agent reaches Step 5 in a brownfield Web Component repository and executes the documented visualizer command:
  ```bash
  node <skill-root>/scripts/token-engine.mjs build --tokens tokens --out build/engine --theme all --visualizer --force
  ```
- **Consequence:** In Step 3, `token-engine sync` detected Shadow DOM and compiled `build/engine/tokens.css` with `:host, :root` scoping while binding `tokens.config.json` guide metadata into `build/engine/DESIGN.md`. In Step 5, `runBuild` defaults `--selector` to `:root` and `--spec` to `undefined`. Because `--force` and `--out build/engine` are passed, Step 5 overwrites `tokens.css` with `:root`-only scoping and regenerates `DESIGN.md` without brand guide rules (`overview`, `dos`, `donts`). Custom elements consuming `build/engine/tokens.css` immediately lose all styling inside Shadow DOM boundaries.
- **Recommended Correction:** In `SKILL.md:79`, update the Step 5 build instruction to preserve the selector and spec:
  ```bash
  node <skill-root>/scripts/token-engine.mjs build --tokens tokens --out build/engine --theme all --selector ":host, :root" --spec tokens.config.json --visualizer --force
  ```
  Or omit `--force` on the visualizer pass and specify `--format none` / standalone visualizer artifact paths.

---

### P2 — Medium Impact: Contract Contradictions & Misleading Guarantees

#### F2: Mathematically Invalid "Quick $\Delta L$ Check" Violates WCAG AA Floors
- **Anchors:** `src/skills/design-tokens/references/contrast.md:30-38`, `src/shared/colors.ts:111-146`
- **Observed / Inferred:** **OBSERVED** (empirically calculated with engine's `checkContrast`).
- **Trigger:** An agent or engineer uses the documented heuristic: *"Text on Background: Maintain $\Delta L \ge 0.45$. Guarantees WCAG 2.1 AA $\ge 4.5:1$ (normal text). Guarantees APCA $|Lc| \ge 60$."*
- **Consequence:** OKLCH lightness $L$ is perceptually uniform, whereas WCAG 2.1 calculates physical relative luminance $Y \approx L^3$ with an ambient light offset:
  $$\text{Ratio} = \frac{Y_1 + 0.05}{Y_2 + 0.05}$$
  For a dark canvas at $L=0.05$ and text at $L=0.50$ ($\Delta L = 0.45$), relative luminance yields a contrast ratio of only **$3.49:1$** and an APCA score of **$24$**, failing both WCAG AA ($4.5:1$) and APCA ($|L_c| \ge 60$). Similarly, non-text border at $L=0.35$ on $L=0.05$ ($\Delta L = 0.30$) yields only **$1.85:1$** (documented guarantee: $\ge 3.0:1$). Agents relying on this shortcut will generate failing palettes and stall at the audit gate.
- **Recommended Correction:** Rewrite `references/contrast.md:30-38` to remove the word "guarantees". Clarify that $\Delta L \ge 0.45$ is an optimistic heuristic that fails in dark-theme environments, and reiterate that `token-engine audit` is the sole authoritative gatekeeper.

#### F3: Premature File Creation and Exit 3 Halting in Step 2 Brownfield `extract`
- **Anchors:** `src/skills/design-tokens/SKILL.md:41-47`, `src/shared/extract.ts:730-735,819`
- **Observed / Inferred:** **OBSERVED** (verified by inspecting source code and execution branches).
- **Trigger:** In Step 2, the agent runs the documented extraction command:
  ```bash
  node <skill-root>/scripts/token-engine.mjs extract --root . --out tokens.config.json --audit-baseline
  ```
- **Consequence:**
  1. `SKILL.md:39` instructs: *"The pick is confirmed at the palette read-back checkpoint below before recording into tokens.config.json... Record only after the reaction."* However, `extract.ts:819` immediately calls `writeFileSync(outPath, ...)`, writing the file *before* the agent presents the candidate table and before the user reacts.
  2. If `tokens.config.json` already existed in the workspace, `extract.ts:733` immediately halts with `exit 3` (`EXIT.REFUSAL: output exists: tokens.config.json (pass --force to overwrite)`), aborting the workflow before Socratic synthesis can begin.
- **Recommended Correction:** Document `--dry-run` or staging outputs for extraction in Step 2 (`extract --root . --out .candidate-tokens.config.json` or `--dry-run --json`), and clarify that `tokens.config.json` is formally written only after the user approves the palette read-back.

#### F4: Pre-Yield Checklist Traps Review-Only & Diagnostic Sessions
- **Anchors:** `src/skills/design-tokens/SKILL.md:33-35,87-94`
- **Observed / Inferred:** **OBSERVED** (contractual mismatch between workflow branches).
- **Trigger:** A user invokes the skill with a review-only query (e.g., *"Audit the existing token system"*).
- **Consequence:** Step 1 correctly directs review-only queries to run `token-engine diagnose` and render an HTML report without mutations (`SKILL.md:33`). However, the invariant Pre-Yield Checklist at the bottom of `SKILL.md:87-94` unconditionally mandates:
  - Raw `#hex` literals migrated to `var(--semantic-color-*)`
  - `build/tokens.css` regenerated this run
  - `token-engine sync` exited 0 with a verified audit stamp
  - Human reaction to the visualizer recorded
  An autonomous agent attempting to comply with the checklist is forced into contradictory behavior: either execute unrequested mutations or fail completion checks.
- **Recommended Correction:** Add a distinct review-only section to the Pre-Yield Checklist:
  ```markdown
  ### Pre-Yield Checklist (Review-Only Mode)
  - [ ] Diagnostic report generated at `<tmpdir>/design-system-review-<timestamp>.html`.
  - [ ] Top recommendation presented in chat with exact continuation options (fix now or stop).
  - [ ] Zero source files modified in the workspace.
  ```

#### F5: Unconditional Transition from Step 1 Bypasses Review-Only Mode
- **Anchors:** `src/skills/design-tokens/SKILL.md:34`
- **Observed / Inferred:** **OBSERVED** (prose flow defect).
- **Trigger:** Step 1 finishes context triage for an audit request.
- **Consequence:** `SKILL.md:34` states: *"Pause for correction only when a call is ambiguous... otherwise continue into Step 2 with findings as stated defaults."* Because this rule provides no termination branch for review-only tasks, an agent will proceed directly from the diagnostic report into Step 2 (Socratic Aesthetic Synthesis) and begin questioning the user about brand colors for a new palette.
- **Recommended Correction:** Explicitly state in Step 1 that review-only tasks conclude upon presenting the diagnostic findings and top recommendation, yielding immediately without entering Step 2.

---

### P3 — Low Impact: Documentation Drift & Structural Hygiene

#### F6: Historical Drift Regarding Starter Seed Audit Failures
- **Anchors:** `src/skills/design-tokens/references/engine-and-build.md:66`, `scripts/smoke-design-tokens.mjs:301-309`, `src/shared/templates/tokens/`
- **Observed / Inferred:** **OBSERVED** (reproduced in isolated execution test).
- **Detail:** `references/engine-and-build.md:66` claims: *"Running token-engine audit directly on starter seeds before generation fails with exit 4 / EXIT.AUDIT because starter seeds intentionally omit feedback roles and optional component templates."*
  Reproduction 2 proved that auditing `src/shared/templates/tokens` exits with code 0 (`audit PASS`). The canonical starter seeds currently include all 5 feedback roles and 9 standard component templates. The reference document reflects an earlier development phase prior to template completeness.
- **Recommended Correction:** Update `references/engine-and-build.md` §5 to state that canonical starter seeds pass the 42-pair contrast audit cleanly out of the box.

#### F7: Non-Canonical Model-Invoked Invocation Policy in `openai.yaml`
- **Anchors:** `src/skills/design-tokens/agents/openai.yaml:4-5`, `.agents/invocation.md`
- **Observed / Inferred:** **OBSERVED** (specification divergence).
- **Detail:** `src/skills/design-tokens/agents/openai.yaml` declares:
  ```yaml
  policy:
    allow_implicit_invocation: true
  ```
  Per Matt Pocock’s canonical invocation standard (`.agents/invocation.md:7-8`), model-invoked skills are the default and omit the `policy:` block entirely. Only user-invoked skills declare `policy.allow_implicit_invocation: false` (paired with `disable-model-invocation: true` in `SKILL.md`).
- **Recommended Correction:** Delete lines 4–5 in `src/skills/design-tokens/agents/openai.yaml` to match upstream standards.

#### F8: Obsolete External Skill Handoff Boilerplate in `diagnose-and-report.md`
- **Anchors:** `src/skills/design-tokens/references/diagnose-and-report.md:150`
- **Observed / Inferred:** **OBSERVED** (unmigrated legacy prompt).
- **Detail:** The report template states: *"- **Handoff Action**: invoke `design-tokens` (or `token-engine extract` if code colors exist) to record the proposal into the project root."* When `design-tokens` itself executes this report, telling the user to invoke `design-tokens` is circular and confusing.
- **Recommended Correction:** Update the template text to: *"Proceed to Step 2 (Socratic Aesthetic Synthesis) to record this proposed specification."*

---

## 4. Matt Pocock Skill Concept Alignment

We evaluate `src/skills/design-tokens/` against the transferable principles established in `mattpocock/skills` and `agentskills.io`:

| Dimension | Upstream Principle & Primary Source | Local Implementation Evidence | Alignment Status | Analysis & Boundary |
| :--- | :--- | :--- | :---: | :--- |
| **1. Cognitive vs. Deterministic Split** | Separate creative architectural judgment from procedural computation (`CLAUDE.md`, `improve-codebase-architecture/SKILL.md`). | `design-tokens` owns context discovery and Socratic synthesis; `token-engine` handles color math, APCA/WCAG floors, and Style Dictionary compilation. | **Aligned** | Exemplary execution of the hybrid engine pattern. Cognitive guidance is not bogged down by manual hex math. |
| **2. Progressive Disclosure** | Metadata in frontmatter (~100 tokens), procedural driver <500 lines, detailed references in sibling cards (`agentskills.io/specification`). | `SKILL.md` is 95 lines. 6 focused cards in `references/` loaded on demand (`palette.md`, `contrast.md`, etc.). | **Aligned** | Follows the 3-level progressive disclosure pattern exactly. Working memory remains unpolluted during code refactoring. |
| **3. Fact vs. Decision Separation** | Discover facts from the environment autonomously; present unblocked decisions in structured rounds with recommendations (`grilling/SKILL.md`). | Step 1 discovers maturity, package manager, and runtime via code analysis without asking the user. Step 2 conducts a structured Socratic interview. | **Partially Aligned** | Fact discovery is excellent. However, Step 2 palette questions are presented as freeform prose rather than structured frontier rounds (`❓ Q1 ... ➡️ recommended answer`). |
| **4. Deep Module Architecture** | Emphasize interfaces, depth, locality, leverage, and the deletion test (`codebase-design/SKILL.md`). | Section "Architecture: Seams and Decoupling" in `SKILL.md:13-20` explicitly defines interface, implementation, seam, locality, leverage, and deletion test. | **Aligned** | Accurately adopts the Feathers/Ousterhout vocabulary without conceptual dilution. |
| **5. Invocation Symmetry** | Strict split: user-invoked vs. model-invoked; omit `policy` block for model-invoked tools (`.agents/invocation.md`). | `SKILL.md` omits `disable-model-invocation: true`; `openai.yaml` includes explicit `policy.allow_implicit_invocation: true`. | **Partially Aligned** | Minor formatting divergence in `openai.yaml` (Finding F7). Functionally model-invoked in both harnesses. |
| **6. Skill Dependencies** | Call the Skill tool by name; never use relative paths or bare `/name` (`.agents/invocation.md`). | `design-tokens` acts as the flagship orchestrator; prerequisites (`setup-pre-tokens`) are cited as stated defaults. | **Aligned** | No illegal cross-directory skill references exist. |
| **7. Pure Scriptlessness** | Thought piece claiming skills operate without scripts (`docs/research/scriptless-cognitive-skills.md`). | `SKILL.md:31` requires `scripts/token-engine.mjs` and refuses execution if absent. | **N/A (Local Choice)** | Upstream `mattpocock/skills` does *not* mandate scriptlessness (it contains `wizard/template.sh` and maintainer scripts). Local bundling is an intentional engineering decision for mathematical correctness. |

### Attribution vs. Interpretation Analysis
1. **"Bundling is an anti-pattern in Matt Pocock skills":** **MISATTRIBUTION.** Upstream `mattpocock/skills` ships raw markdown because its skills are engineering guides (TDD, domain modeling, PR reviews) that require no local compiler. Upstream does not forbid bundling; `token-engine-builder` bundles dependencies to ensure standalone execution in air-gapped agent runners without running `npm install`.
2. **"`design-tokens` is a 67-line scriptless cognitive skill":** **FICTIONAL DOCUMENTATION DRIFT.** `docs/research/scriptless-cognitive-skills.md` describes an idealized thought experiment where the model uses native file tools only. In production, `src/skills/design-tokens/` is 95 lines and explicitly requires a 1.3 MB compiled binary. The research doc should be classified as an exploratory whitepaper, not a description of current code.
3. **"Checkpoint / Gate / Narration / Autonomous opt-out":** **LOCAL ADAPTATION.** This governance model was adapted from Kami style-contract patterns. While not present in `mattpocock/skills` (which uses Grilling rounds), it provides robust safeguards for autonomous coding agents.

---

## 5. Domain Modeling & Terminology

Applying the active vocabulary sharpening principles from `domain-modeling/SKILL.md`:

```md
# Design Token Architecture

Domain terminology governing token lifecycle, verification, and compiler boundaries in token-engine-builder.

## Language

**Recorded Spec**:
The human-approved brand contract stored in `tokens.config.json` containing palette anchors, typography ratios, radii, and durable overrides.
_Avoid_: Style spec, token config file, brand JSON.

**Candidate Palette**:
An unconfirmed set of colors and typography extracted from existing code or synthesized from mood clusters, staged for human review before recording.
_Avoid_: Extracted spec, proposed config.

**Generated Token Tree**:
The 3-tier DTCG JSON directory structure (`primitive/`, `semantic/`, `component/`) populated deterministically from the recorded spec.
_Avoid_: Tokens directory, raw tokens.

**Compiler of Record**:
The authoritative toolchain target responsible for emitting production application stylesheets (e.g. the target project's Style Dictionary or the engine's built-in compiler).
_Avoid_: CSS generator, output builder.

**Audit Evidence**:
The cryptographic tree stamp (`.token-engine-audit.json`) and 42-pair contrast delta scorecard proving compliance with WCAG 2.1 AA and APCA floors.
_Avoid_: Test result, lint pass.

**Visual Proof**:
The rendered, browser-openable artifact (`build/engine/visualizer.html`) displaying live swatches, semantic role badges, and component specimens for human review.
_Avoid_: Visual regression test, HTML preview.
```

---

## 6. Scenario Matrix & Verification Results

| Scenario | Input Condition | Allowed Writes | Human Checkpoint | CLI Command Executed | Observable Completion Condition | Verification Outcome |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **S1: Greenfield Creation** | Empty directory, no stylesheets. | `tokens.config.json`, `tokens/**`, `build/engine/**`. | Palette read-back (Step 2), visual review (Step 5). | `token-engine sync --spec tokens.config.json --force --out build/engine --theme all` | `build/engine/tokens.css` exists, visualizer reviewed, stamp written. | **PASS** (standard path). |
| **S2: Brownfield Extraction** | Existing CSS with `:host` Shadow DOM and low contrast. | `tokens.config.json`, `tokens/**`, `build/engine/**`. | Palette read-back, migration preview (Step 4), visual review. | `token-engine extract ...` followed by `sync ...` | Mined colors consolidated, delta scorecard printed, literals migrated. | **FAIL (F3):** Extract prematurely writes spec and halts on existing file without `--force`. |
| **S3: Shadow DOM Visualizer** | Brownfield project using Shadow DOM custom elements. | `tokens/**`, `build/engine/**`. | Visual review (Step 5). | `token-engine build --tokens tokens --out build/engine --theme all --visualizer --force` | `build/engine/tokens.css` retains `:host, :root` selector; `DESIGN.md` retains guide. | **FAIL (F1):** Visualizer pass wipes `:host, :root` back to `:root` only and strips guide metadata. |
| **S4: Review-Only Diagnosis** | Audit request without token mutations. | `<tmpdir>/design-system-review-*.html` only. | Present top recommendation with continuation choice. | `token-engine diagnose --root .` | HTML report rendered in temp directory, 0 files modified in workspace. | **FAIL (F4/F5):** Step 1 falls through to Step 2; checklist traps agent in mutation checks. |
| **S5: Starter Seed Pre-Audit** | Clean project initialized with canonical templates. | None (read-only inspection). | None. | `token-engine audit --tokens src/shared/templates/tokens --theme both` | Exit code 0, 42 pairs pass. | **PASS (F6):** Verified exit code 0; reference doc claim of exit 4 disproved. |
| **S6: Dark Theme Contrast Spot-Check** | Dark background $L=0.05$, text $L=0.50$ ($\Delta L=0.45$). | None (mental math or code edit). | Step 3 audit gate. | `checkContrast('text', {l:0.5, c:0, h:0}, 'bg', {l:0.05, c:0, h:0}, 4.5, 60)` | Audit evaluates $\ge 4.5:1$ and $|L_c| \ge 60$. | **FAIL (F2):** Fails with $3.49:1$ and APCA $24$; $\Delta L \ge 0.45$ guarantee is invalid. |

---

## 7. Prioritized Recommendations

### Immediate Priority (P1)
1. **Fix Step 5 Visualizer Invocation (`SKILL.md:79`):**  
   Update the visualizer build command to explicitly forward the active selector and spec file, or compile the visualizer into a dedicated subfolder to prevent overwriting production CSS:
   ```bash
   node <skill-root>/scripts/token-engine.mjs build --tokens tokens --out build/engine --theme all --selector ":host, :root" --spec tokens.config.json --visualizer --force
   ```

### High Priority (P2)
2. **Correct $\Delta L$ Contrast Documentation (`references/contrast.md:30-38`):**  
   Remove false claims of mathematical guarantees. Reframe $\Delta L \ge 0.45$ as an approximate rule of thumb that does not hold for dark backgrounds ($L < 0.20$), and instruct the agent to run `token-engine audit` for authoritative verification.
3. **Stage Extraction Outputs (`SKILL.md:41-47` & `extract.ts`):**  
   Instruct `extract` to write candidate proposals to a temporary or staging file (`.candidate-tokens.config.json`), copying to `tokens.config.json` only after the user approves the read-back checkpoint. Add `--force` to the brownfield extraction example to prevent unhandled `exit 3` halts.
4. **Decouple Review-Only Mode in Pre-Yield Checklist (`SKILL.md:87-94`):**  
   Add a conditional branch to the Pre-Yield Checklist ensuring review-only invocations exit cleanly once the diagnostic report is generated, without requiring file mutations or token compilation.
5. **Add Explicit Review-Only Exit in Step 1 (`SKILL.md:33-35`):**  
   Clarify that if the task is review-only, the workflow halts after presenting the diagnostic findings and top recommendation, preventing fallthrough into Step 2 palette interviewing.

### Hygiene Priority (P3)
6. **Correct Starter Seed Documentation (`references/engine-and-build.md:66`):**  
   Update §5 to reflect that canonical template seeds pass the 42-pair audit with exit code 0.
7. **Normalize OpenAI Manifest (`agents/openai.yaml`):**  
   Remove lines 4–5 (`policy: allow_implicit_invocation: true`) to align with canonical model-invoked conventions.
8. **Clarify Research Docs (`docs/research/scriptless-cognitive-skills.md`):**  
   Add a preface noting that the document represents an exploratory architectural concept, whereas the production implementation uses the tool-accelerated cognitive engine pattern.
