/**
 * Strict, declaration-driven CLI flag parser shared by skill command entries
 * and plain-Node repo scripts. Declarations are the single source: every
 * unknown, duplicated, or mis-valued flag is a `UsageError` the caller maps
 * to exit code 2. This module is imported directly by `scripts/*.mjs` under
 * Node type stripping, so it keeps zero runtime imports and erasable syntax
 * only.
 */
export interface FlagSpec {
  flag: string;
  /** Value placeholder rendered after the flag; omit for boolean flags. */
  arg?: string;
  /** Mandatory flag: rendered without brackets. */
  required?: true;
  /** The value may be omitted (`--package [name]`); a bare flag then parses as present with no value. */
  optionalValue?: true;
  /** Closed set of accepted values. */
  choices?: readonly string[];
}

/** A command-line usage mistake; callers map it to exit code 2. */
export class UsageError extends RangeError {}

export interface ParsedFlags {
  /** True when the flag was passed, with or without a value. */
  has(flag: string): boolean;
  /** The flag's value; undefined when absent, boolean, or an optional-value flag passed bare. */
  get(flag: string): string | undefined;
  /** Bare arguments in order; empty unless `positionals` is enabled. */
  positionals: readonly string[];
}

export function parseFlags(
  argv: readonly string[],
  flags: readonly FlagSpec[],
  options?: { command?: string; positionals?: boolean },
): ParsedFlags {
  const declared = new Map<string, FlagSpec>();
  for (const spec of flags) declared.set(spec.flag, spec);
  const values = new Map<string, string | true>();
  const positionals: string[] = [];

  for (let index = 0; index < argv.length; index++) {
    const token = argv[index] as string;
    if (!token.startsWith('-')) {
      if (options?.positionals === true) {
        positionals.push(token);
        continue;
      }
      throw new UsageError(`unexpected argument: ${token}`);
    }
    const eq = token.indexOf('=');
    const flag = eq === -1 ? token : token.slice(0, eq);
    const inline = eq === -1 ? undefined : token.slice(eq + 1);
    const spec = declared.get(flag);
    if (spec === undefined) throw new UsageError(`unknown option: ${token}`);
    if (values.has(flag)) throw new UsageError(`duplicate option: ${flag}`);
    if (spec.arg === undefined) {
      if (inline !== undefined) throw new UsageError(`option ${flag} takes no value`);
      values.set(flag, true);
      continue;
    }
    let value: string;
    if (inline !== undefined) {
      if (inline === '') throw new UsageError(`missing value for ${flag}`);
      value = inline;
    } else {
      const next = argv[index + 1];
      if (next === undefined || next.startsWith('-')) {
        if (spec.optionalValue === true) {
          values.set(flag, true);
          continue;
        }
        throw new UsageError(`missing value for ${flag}`);
      }
      index++;
      if (next === '') throw new UsageError(`missing value for ${flag}`);
      value = next;
    }
    if (spec.choices !== undefined && !spec.choices.includes(value)) {
      throw new UsageError(
        `${flag} must be one of ${spec.choices.join(', ')}, got ${JSON.stringify(value)}`,
      );
    }
    values.set(flag, value);
  }

  for (const spec of flags) {
    if (spec.required === true && !values.has(spec.flag)) {
      const label = spec.arg === undefined ? spec.flag : `${spec.flag} ${spec.arg}`;
      throw new UsageError(
        options?.command === undefined
          ? `${label} is required`
          : `${options.command} requires ${label}`,
      );
    }
  }

  const declaredFlag = (flag: string): void => {
    if (!declared.has(flag)) throw new Error(`flag not declared: ${flag}`);
  };
  return {
    has: (flag: string) => {
      declaredFlag(flag);
      return values.has(flag);
    },
    get: (flag: string) => {
      declaredFlag(flag);
      const value = values.get(flag);
      return value === true ? undefined : value;
    },
    positionals,
  };
}
