/**
 * One alias grammar and one chain walker for whole-value DTCG aliases
 * (`{path.to.token}`). Composite values are searched recursively; partial
 * strings never count as aliases.
 */

/** Maximum `{alias}` hops followed before a chain is treated as unresolvable. */
export const MAX_ALIAS_DEPTH = 16;

const ALIAS = /^\{([^}]+)\}$/;

/** Target path of a whole-value `{path.to.token}` alias (surrounding whitespace ignored), else undefined. */
export function aliasTarget(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  return ALIAS.exec(value.trim())?.[1];
}

/** True when the value is a whole-value alias. */
export function isAlias(value: unknown): value is string {
  return aliasTarget(value) !== undefined;
}

/** True when the value, or any nested member of a composite value, is an alias. */
export function containsAlias(value: unknown): boolean {
  if (typeof value === 'string') return ALIAS.test(value.trim());
  if (value !== null && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).some((entry) => containsAlias(entry));
  }
  return false;
}

export type AliasChainEnd = 'value' | 'missing' | 'cycle' | 'depth';

export interface AliasChain {
  chain: string[];
  end: AliasChainEnd;
}

/**
 * Follow alias hops from `start`. `chain` lists every path visited, `start` first.
 * 'value': the last path holds a non-alias value. 'missing': the last path is not in `tokens`.
 * 'cycle': the last path repeats an earlier one. 'depth': MAX_ALIAS_DEPTH hops were followed without resolving.
 */
export function followAliasChain(
  start: string,
  tokens: { get(path: string): { value: unknown } | undefined },
): AliasChain {
  const chain = [start];
  const seen = new Set<string>([start]);
  for (let hops = 0; ; hops++) {
    const last = chain[chain.length - 1] as string;
    const entry = tokens.get(last);
    if (entry === undefined) return { chain, end: 'missing' };
    const target = aliasTarget(entry.value);
    if (target === undefined) return { chain, end: 'value' };
    chain.push(target);
    if (seen.has(target)) return { chain, end: 'cycle' };
    if (hops + 1 >= MAX_ALIAS_DEPTH) return { chain, end: 'depth' };
    seen.add(target);
  }
}
