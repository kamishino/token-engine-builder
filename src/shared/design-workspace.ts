/**
 * design-workspace — the programmatic definition of the design-workspace
 * formats: the hub index's file name, section and table titles, the review
 * block markers, and the loose acceptance test every descriptor reader shares.
 * The rendered source of truth is src/shared/templates/design-workspace/;
 * site-plan writes, the guide reads, both spell the format from here.
 */

/** File name of the hub index inside a design workspace. */
export const WORKSPACE_INDEX_NAME = 'workspace.md';

/** `##` section titles of the hub index template, in template order. */
export const WORKSPACE_SECTIONS = {
  applicationTarget: 'Application target',
  structuralPlan: 'Structural plan',
  prototypes: 'Prototypes',
  handoffs: 'Handoffs',
  archive: 'Archive',
  reviews: 'Reviews',
  rules: 'Rules',
} as const;

/** Bullet labels of the Application target section, in template order, with the role each one records. */
export const APPLICATION_TARGET_FIELDS = [
  { label: 'Status', role: 'status', kind: 'text' },
  { label: 'Authored token root', role: 'token-root', kind: 'path' },
  { label: 'Token engine', role: 'token-engine', kind: 'path' },
  { label: 'Build command', role: 'build-command', kind: 'text' },
  { label: 'Derived outputs', role: 'derived-outputs', kind: 'path' },
  { label: 'Styles root', role: 'styles-root', kind: 'path' },
  { label: 'Bootstrap recipe (optional)', role: 'bootstrap-recipe', kind: 'path' },
] as const;
export type ApplicationTargetRole = (typeof APPLICATION_TARGET_FIELDS)[number]['role'];

/** Bullet labels of the Structural plan section. */
export const STRUCTURAL_PLAN_FIELDS = ['Primary plan', 'Additional briefs'] as const;
/** Column titles of the Prototypes table. */
export const PROTOTYPE_COLUMNS = ['Name', 'Source', 'Record', 'Bound plan', 'Status'] as const;
/** Column titles of the Handoffs table. */
export const HANDOFF_COLUMNS = ['Handoff', 'From', 'To', 'Outcome'] as const;

/** Delimiters of one review's block in the hub index. */
export function reviewBlockMarkers(name: string): { start: string; end: string } {
  return {
    start: `<!-- sitemap-review:${name}:start -->`,
    end: `<!-- sitemap-review:${name}:end -->`,
  };
}

/** Review name when the line carries a review block start marker. */
export function reviewBlockStart(line: string): string | undefined {
  return /<!--\s*sitemap-review:([A-Za-z0-9_-]+):start\s*-->/.exec(line)?.[1];
}

/** True when the line carries a review block end marker. */
export function isReviewBlockEnd(line: string): boolean {
  return /<!--\s*sitemap-review:[A-Za-z0-9_-]+:end\s*-->/.test(line);
}

/** File name, kind and schema version of a review root descriptor. */
export const REVIEW_DESCRIPTOR_NAME = 'review.json';
export const REVIEW_DESCRIPTOR_KIND = 'sitemap-review-workspace';
export const REVIEW_DESCRIPTOR_SCHEMA_VERSION = 1;

/** The two links every reader of a review descriptor needs, relative to the review root. */
export interface ReviewDescriptorLinks {
  planPath: string;
  workspacePath: string;
}

/** The descriptor's links when `value` is a review descriptor of the supported kind and version, else undefined. */
export function reviewDescriptorLinks(value: unknown): ReviewDescriptorLinks | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  if (
    record['kind'] !== REVIEW_DESCRIPTOR_KIND ||
    record['schemaVersion'] !== REVIEW_DESCRIPTOR_SCHEMA_VERSION ||
    typeof record['planPath'] !== 'string' ||
    typeof record['workspacePath'] !== 'string' ||
    record['planPath'] === '' ||
    record['workspacePath'] === ''
  ) {
    return undefined;
  }
  return { planPath: record['planPath'], workspacePath: record['workspacePath'] };
}
