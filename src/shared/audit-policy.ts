/**
 * Single source for audit contrast policy: the requested WCAG/APCA floors
 * that evidence must satisfy. Callers supply a spec only when they
 * intentionally loaded one; a recipe that merely exists on disk never raises
 * the execution policy.
 */
import type { StyleSpec } from './types.js';

export interface AuditPolicy {
  minRatio: number;
  minApca: number;
}

/** Default WCAG 2.1 contrast-ratio floor when no spec or flag overrides it. */
export const DEFAULT_MIN_RATIO = 4.5;
/** Default APCA lightness-contrast floor when no flag overrides it. */
export const DEFAULT_MIN_APCA = 60;

/** Resolve explicit floors, then an intentionally supplied spec, then defaults. */
export function resolveAuditPolicy(options?: {
  spec?: StyleSpec;
  minRatio?: number;
  minApca?: number;
}): AuditPolicy {
  const specFloor = options?.spec?.targets?.minWcagRatio;
  const minRatio =
    options?.minRatio ?? (typeof specFloor === 'number' ? specFloor : DEFAULT_MIN_RATIO);
  const minApca = options?.minApca ?? DEFAULT_MIN_APCA;
  if (!Number.isFinite(minRatio) || !Number.isFinite(minApca)) {
    throw new RangeError('audit policy floors must be finite numbers');
  }
  return { minRatio, minApca };
}
