/**
 * compiler-dictionary — Resolved token shape and the dotted-path value map
 * shared by transforms, formats, documentation and the visualizer model.
 */
export interface ResolvedToken {
  $value?: unknown;
  value?: unknown;
  $type?: string;
  $description?: string;
  type?: string;
  name: string;
  path: string[];
  original?: { $value?: unknown; value?: unknown };
  $extensions?: Record<string, unknown>;
}
export type SdToken = ResolvedToken;

export class ResolvedDictionary {
  readonly tokens: readonly ResolvedToken[];
  readonly values: Map<string, string>;

  constructor(tokens: readonly ResolvedToken[]) {
    this.tokens = tokens;
    const map = new Map<string, string>();
    for (const token of tokens) {
      map.set(token.path.join('.'), String(tokenValue(token)));
    }
    this.values = map;
  }

  optional(path: string, fallback: string): string {
    return this.values.get(path) ?? fallback;
  }

  require(path: string, formatName: string): string {
    const val = this.values.get(path);
    if (!val) {
      throw new Error(`format ${formatName}: missing required token "${path}"`);
    }
    return val;
  }
}

export function tokenValue(token: ResolvedToken): unknown {
  return token.$value ?? token.value ?? token.original?.$value ?? token.original?.value;
}

export function extractAllTokens(dictionary: unknown): SdToken[] {
  if (dictionary && typeof dictionary === 'object' && 'allTokens' in dictionary) {
    const list = dictionary.allTokens;
    if (Array.isArray(list)) return list as SdToken[];
  }
  return [];
}
