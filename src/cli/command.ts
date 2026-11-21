/**
 * One entry path for every token-engine command: `--help` handling, strict
 * flag parsing against the declared spec, and UsageError → EXIT.USAGE mapping.
 */
import { COMMANDS, usageText, type CommandKey } from '../shared/cli-flags.js';
import { parseFlags, UsageError, type ParsedFlags } from '../shared/cli-parse.js';
import { EXIT } from '../shared/exit-codes.js';

/** URL of the CLI module; `<skill-root>` placeholders in printed commands resolve against it. */
export const CLI_URL = import.meta.url;

export type CommandHandler<T extends number | Promise<number>> = (flags: ParsedFlags) => T;

function reportUsageError(error: UsageError, key: CommandKey): number {
  console.error(error.message);
  console.error(usageText(key));
  return EXIT.USAGE;
}

/**
 * One entry path for every command: `--help` prints usageText(key) and returns EXIT.OK;
 * otherwise argv is parsed against COMMANDS[key].flags and the handler runs. A UsageError
 * from parsing or thrown/rejected by the handler prints `error.message` then usageText(key)
 * to stderr and yields EXIT.USAGE. Any other error propagates.
 */
export function runCommand<T extends number | Promise<number>>(
  key: CommandKey,
  argv: readonly string[],
  handler: CommandHandler<T>,
): T | number {
  if (argv.includes('--help')) {
    console.log(usageText(key));
    return EXIT.OK;
  }
  let flags: ParsedFlags;
  try {
    flags = parseFlags(argv, COMMANDS[key].flags);
  } catch (error) {
    if (error instanceof UsageError) return reportUsageError(error, key);
    throw error;
  }
  try {
    const result = handler(flags);
    if (result instanceof Promise) {
      return result.catch((error: unknown) => {
        if (error instanceof UsageError) return reportUsageError(error, key);
        throw error;
      }) as T;
    }
    return result;
  } catch (error) {
    if (error instanceof UsageError) return reportUsageError(error, key);
    throw error;
  }
}
