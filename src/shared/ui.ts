/**
 * Node-side loader for the shared Kami presentation resource.
 * Reads authored source (`src/shared/templates/kami-ui/` in this checkout,
 * installed `templates/kami-ui/` in a published skill) and binds text or
 * trusted fragments into templates. No evaluation, loops, conditionals or
 * recursive includes.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { templatePath } from './paths.js';

export interface KamiUiResources {
  /** Directory the resources were read from. */
  root: string;
  /** Raw `components.html` source. */
  componentsHtml: string;
  /** Raw `presentation.css` source. */
  presentationCss: string;
  /** Pinned vendor directory. */
  vendorDir: string;
  /** Raw vendored vendor files, keyed by file name. */
  vendor: Record<string, string>;
}

const VENDOR_FILES = [
  'basecoat.cdn.min.css',
  'basecoat.min.js',
  'sidebar.min.js',
  'tabs.min.js',
] as const;

function readText(abs: string, what: string): string {
  try {
    return readFileSync(abs, 'utf8');
  } catch (error) {
    throw new Error(`shared UI resource missing: ${what} (${abs})`, { cause: error });
  }
}

/** Load the shared Kami presentation resource from an explicit directory. */
export function readKamiUiResources(root?: string): KamiUiResources {
  const resolved = root ?? templatePath(import.meta.url, 'kami-ui');
  const vendorDir = join(resolved, 'vendor', 'basecoat-1.1.0');
  const vendor: Record<string, string> = {};
  for (const file of VENDOR_FILES) {
    vendor[file] = readText(join(vendorDir, file), `vendor/${file}`);
  }
  return {
    root: resolved,
    componentsHtml: readText(join(resolved, 'components.html'), 'components.html'),
    presentationCss: readText(join(resolved, 'presentation.css'), 'presentation.css'),
    vendorDir,
    vendor,
  };
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Bind a template with `{{text:name}}` (HTML-escaped) and `{{html:name}}`
 * (trusted, already-rendered source fragment) markers. Unknown or missing
 * markers throw naming the marker; nothing is silently emitted.
 */
export function renderKamiTemplate(
  template: string,
  text: Readonly<Record<string, string>>,
  fragments: Readonly<Record<string, string>> = {},
): string {
  return template.replace(/\{\{([A-Za-z]+):([A-Za-z0-9_-]+)\}\}/g, (match, kind, name) => {
    if (kind !== 'text' && kind !== 'html') {
      throw new Error(`shared UI template marker unknown: ${match}`);
    }
    if (kind === 'text') {
      const value = text[name];
      if (value === undefined) throw new Error(`shared UI template marker missing: ${match}`);
      return escapeHtmlText(value);
    }
    const value = fragments[name];
    if (value === undefined) throw new Error(`shared UI template marker missing: ${match}`);
    return value;
  });
}
