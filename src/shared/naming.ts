/** Lowercase kebab-case identifier: a-z, 0-9, single hyphens between segments. */
export const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** camelCase path segment → kebab-case (`bgHover` → `bg-hover`), digits untouched. */
export function kebabCase(segment: string): string {
  return segment.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}
