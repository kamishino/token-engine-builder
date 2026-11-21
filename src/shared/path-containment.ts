/**
 * Path containment helpers shared by project-owned runtime capabilities
 * (scaffold, static server, client export). They canonicalize through the
 * deepest existing ancestor so a not-yet-created destination is still checked
 * against its real parent.
 */
import { realpathSync } from 'node:fs';
import { basename, dirname, join, resolve, sep } from 'node:path';

function foldCase(path: string): string {
  return process.platform === 'win32' || process.platform === 'darwin' ? path.toLowerCase() : path;
}

/**
 * Canonicalize a path by resolving symlinks in its deepest existing
 * ancestor and appending any remaining segments unchanged.
 */
export function canonicalize(path: string): string {
  const abs = resolve(path);
  let current = abs;
  const suffix: string[] = [];
  for (;;) {
    try {
      const real = realpathSync(current);
      return suffix.length > 0 ? join(real, ...suffix.reverse()) : real;
    } catch {
      const parent = dirname(current);
      if (parent === current) return abs;
      suffix.push(basename(current));
      current = parent;
    }
  }
}

/** True when `child` is `parent` or beneath it, case-folded on Windows/macOS. */
export function isWithin(child: string, parent: string): boolean {
  const c = foldCase(child);
  const p = foldCase(parent);
  if (c === p) return true;
  const prefix = p.endsWith(sep) ? p : `${p}${sep}`;
  return c.startsWith(prefix);
}
