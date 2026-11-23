/**
 * The engine's package version. The build replaces `__ENGINE_VERSION__` with
 * the version from package.json; from source (tests, the repo-local bin) it
 * is read from package.json directly.
 */
import { readFileSync } from 'node:fs';

declare const __ENGINE_VERSION__: string | undefined;

function sourceVersion(): string {
  try {
    const pkg = JSON.parse(
      readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
    ) as { version?: unknown };
    return typeof pkg.version === 'string' ? pkg.version : '0.0.0';
  } catch {
    return '0.0.0';
  }
}

export const ENGINE_VERSION: string =
  typeof __ENGINE_VERSION__ === 'string' ? __ENGINE_VERSION__ : sourceVersion();
