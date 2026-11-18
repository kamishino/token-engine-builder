/**
 * Explanatory model of the five Kami Design skills and their permitted
 * handoffs. Presentation content only: it is not an orchestration schema,
 * a command source, or an approval record.
 */

export type SkillInvocation = 'Model-invoked' | 'Human-invoked';

export interface SkillMapSkill {
  /** Canonical skill slug. */
  readonly id: string;
  readonly title: string;
  readonly purpose: string;
  readonly invocation: SkillInvocation;
  /** Illustrative request that belongs to this discipline. */
  readonly example: string;
  readonly inputs: readonly string[];
  readonly outputs: readonly string[];
  readonly decisions: readonly string[];
  readonly returns: readonly string[];
}

export type SkillMapEdgeKind = 'forward' | 'conditional' | 'return';

export interface SkillMapEdge {
  readonly from: string;
  readonly to: string;
  readonly label: string;
  readonly kind: SkillMapEdgeKind;
}

export interface SkillMap {
  readonly skills: readonly SkillMapSkill[];
  readonly edges: readonly SkillMapEdge[];
}

export const SKILL_MAP: SkillMap = {
  skills: [
    {
      id: 'kami-design-guide',
      title: 'Kami Design Guide',
      purpose:
        'Routes an unclear design request to the owning discipline, or re-orients a returning project from its recorded workspace. It keeps no project state.',
      invocation: 'Human-invoked',
      example: 'I’m back on the storefront. We confirmed the plan last month — what next?',
      inputs: [
        '`.kami-design/workspace.md` when it exists, and only the artifacts the request touches',
        'The recorded plan, prototype record or application paths those artifacts name',
      ],
      outputs: [
        'A scoped design handoff naming the owning skill, inputs, approvals and return point',
        'A precise question when the workspace cannot answer',
      ],
      decisions: ['No decision of its own; it never infers approval or ownership'],
      returns: [
        'The owning skill resumes at its own gate',
        'The optional workspace explorer displays handoffs and indexed artifacts when explicitly requested',
      ],
    },
    {
      id: 'kami-design-site-plan',
      title: 'Kami Design Site Plan',
      purpose:
        'Turns a purpose and the available evidence into a confirmed sitemap, page-type coverage and journeys, or into a separately approved prototype plan for one experiment.',
      invocation: 'Model-invoked',
      example: 'Which pages does this appointment-booking site need before we design it?',
      inputs: [
        'Project routes, navigation, content and any supplied reference',
        'The human’s goals, audience, obligations and confirmed scope',
      ],
      outputs: [
        'Intended-site website plan with one typed structural block',
        'Prototype plan for an experiment whose destinations differ from the intended site',
        'Unapproved amendment proposals and optional sitemap review workspaces and snapshots',
      ],
      decisions: [
        'Structural approval: sitemap, page inventory and journeys are the agreed scope',
        'A prototype plan is approved for that experiment only; it never widens the intended site',
      ],
      returns: [
        'Prototype feedback that changes destinations or journeys returns here',
        'Presentation-only or content-only feedback stays with the prototype',
      ],
    },
    {
      id: 'kami-design-prototype',
      title: 'Kami Design Prototype',
      purpose:
        'Builds an independent Design System and Preview so a visual direction, page composition or interaction can be seen and discussed without changing the application.',
      invocation: 'Model-invoked',
      example: 'Try this dense retail direction on the confirmed catalogue pages.',
      inputs: [
        'A confirmed website plan or prototype plan when the work spans destinations',
        'A supplied visual reference or the human’s design direction',
        'An owned workspace with its recorded direction and audience',
      ],
      outputs: [
        'Reusable component and page sources under the prototype’s `src/project/`',
        'Generated local Catalog/Preview output and a recorded experiment/analysis record',
        'Separate generated client exports for static hosting',
      ],
      decisions: [
        'Direction confirmation and style acceptance belong to the human; a mechanics pass is not acceptance',
        'Adoption into the application is a separate token decision',
      ],
      returns: [
        'Changed destinations or journeys return to the site planner',
        'Accepted visual evidence with adoption authorization goes to the token owner',
      ],
    },
    {
      id: 'kami-design-tokens',
      title: 'Kami Design Tokens',
      purpose:
        'Inspects, proposes, reviews and applies authored application token changes, then verifies the project-local engine’s audit and compilation.',
      invocation: 'Model-invoked',
      example: 'Our dark-mode surfaces fail contrast; fix the semantic aliases and compile.',
      inputs: [
        'Authored DTCG token tree at the application’s native paths',
        'The project-local engine and its recorded compiler/output paths',
        'Accepted design evidence when adoption is being considered',
      ],
      outputs: [
        'Reviewed edits to authored token JSON only',
        'Audited, compiled derived output through the project’s engine',
      ],
      decisions: [
        'Adoption authorization permits accepted evidence to become application token values',
        'A passing audit is not design acceptance',
      ],
      returns: [
        'Missing engine, formatter or compiler prerequisites route to the human-invoked setup skill',
      ],
    },
    {
      id: 'kami-design-token-setup',
      title: 'Kami Design Token Setup',
      purpose:
        'Prepares a project with one reviewed project-local token engine and the formatter, linter, optional Sass/Tailwind structure and seed tokens it needs.',
      invocation: 'Human-invoked',
      example: 'This project has no token build or compiler; set up the prerequisites.',
      inputs: ['Project detection: package manager, styles root, existing compiler and token tree'],
      outputs: [
        'Project-local engine and `tokens:build` script',
        'Formatter/linter configuration and, only when approved, token seeds or a Sass starter',
      ],
      decisions: ['The human confirms the install/seed plan before anything is installed'],
      returns: ['Brand work hands off to the token skill once the engine is verified'],
    },
  ],
  edges: [
    {
      from: 'kami-design-guide',
      to: 'kami-design-site-plan',
      label: 'Structure unclear',
      kind: 'forward',
    },
    {
      from: 'kami-design-guide',
      to: 'kami-design-prototype',
      label: 'Visual exploration or revision',
      kind: 'forward',
    },
    {
      from: 'kami-design-guide',
      to: 'kami-design-tokens',
      label: 'Application token work',
      kind: 'forward',
    },
    {
      from: 'kami-design-guide',
      to: 'kami-design-token-setup',
      label: 'Human invokes missing prerequisites',
      kind: 'forward',
    },
    {
      from: 'kami-design-site-plan',
      to: 'kami-design-prototype',
      label: 'Confirmed bound plan',
      kind: 'forward',
    },
    {
      from: 'kami-design-prototype',
      to: 'kami-design-site-plan',
      label: 'Changed destinations or journeys',
      kind: 'return',
    },
    {
      from: 'kami-design-prototype',
      to: 'kami-design-tokens',
      label: 'Accepted evidence + adoption authorization',
      kind: 'conditional',
    },
    {
      from: 'kami-design-tokens',
      to: 'kami-design-token-setup',
      label: 'Missing application prerequisites — human invokes',
      kind: 'return',
    },
    {
      from: 'kami-design-token-setup',
      to: 'kami-design-tokens',
      label: 'Reviewed local engine and native paths',
      kind: 'forward',
    },
  ],
};
