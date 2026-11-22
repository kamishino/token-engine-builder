/**
 * Project-owned inputs the shell reads at build time, so a project never has
 * to edit a shell file: font links and font trials from
 * `src/project/workbench.json`, and the optional `src/project/icons.ts`.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { KEBAB_CASE } from '../shared/naming.js';

/** Virtual module the shell imports for project fonts and icons. */
export const PROJECT_MODULE = 'virtual:workbench-project';
/** Delimiters of the project font links inside both shell documents. */
export const FONT_REGION_START = '<!-- workbench:fonts:start -->';
export const FONT_REGION_END = '<!-- workbench:fonts:end -->';

const CONFIG_REL = 'src/project/workbench.json';

export interface FontTrial {
  id: string;
  name: string;
  headline: number;
  display: string;
  body: string;
  recommended: boolean;
  note: string;
}

export interface ProjectConfig {
  /** Stylesheet URLs for the project's font families; null keeps the shell defaults. */
  fontLinks: string[] | null;
  /** Pairings the Typography trial offers; null keeps the shell defaults. */
  fontTrials: FontTrial[] | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function onlyKeys(
  record: Record<string, unknown>,
  allowed: readonly string[],
  where: string,
): void {
  for (const key of Object.keys(record)) {
    if (!allowed.includes(key))
      throw new Error(`${CONFIG_REL}: ${where} has unsupported field "${key}"`);
  }
}

function parseFontLinks(value: unknown): string[] {
  if (!Array.isArray(value)) throw new Error(`${CONFIG_REL}: fonts.links must be an array of URLs`);
  return value.map((link, index) => {
    if (typeof link !== 'string' || !link.startsWith('https://') || /["<>\s]/.test(link)) {
      throw new Error(`${CONFIG_REL}: fonts.links[${index}] must be an https:// URL`);
    }
    return link;
  });
}

function parseFontTrials(value: unknown): FontTrial[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`${CONFIG_REL}: fonts.trials must be a non-empty array`);
  }
  const seen = new Set<string>();
  const trials = value.map((entry, index) => {
    const where = `fonts.trials[${index}]`;
    if (!isRecord(entry)) throw new Error(`${CONFIG_REL}: ${where} must be an object`);
    onlyKeys(entry, ['id', 'name', 'headline', 'display', 'body', 'recommended', 'note'], where);
    const { id, name, headline, display, body, recommended, note } = entry;
    if (typeof id !== 'string' || !KEBAB_CASE.test(id)) {
      throw new Error(`${CONFIG_REL}: ${where}.id must be kebab-case`);
    }
    if (seen.has(id)) throw new Error(`${CONFIG_REL}: duplicate font trial id "${id}"`);
    seen.add(id);
    for (const [field, text] of [
      ['name', name],
      ['display', display],
      ['body', body],
      ['note', note],
    ] as const) {
      if (typeof text !== 'string' || text === '') {
        throw new Error(`${CONFIG_REL}: ${where}.${field} must be a non-empty string`);
      }
    }
    if (typeof headline !== 'number' || !Number.isFinite(headline)) {
      throw new Error(`${CONFIG_REL}: ${where}.headline must be a number`);
    }
    if (typeof recommended !== 'boolean') {
      throw new Error(`${CONFIG_REL}: ${where}.recommended must be true or false`);
    }
    return {
      id,
      name: name as string,
      headline,
      display: display as string,
      body: body as string,
      recommended,
      note: note as string,
    };
  });
  const recommendedCount = trials.filter((trial) => trial.recommended).length;
  if (recommendedCount !== 1) {
    throw new Error(
      `${CONFIG_REL}: exactly one font trial must be recommended, found ${recommendedCount}`,
    );
  }
  return trials;
}

/** Read and validate `src/project/workbench.json`; an absent file keeps every shell default. */
export function readProjectConfig(srcDir: string): ProjectConfig {
  const path = join(srcDir, 'project', 'workbench.json');
  if (!existsSync(path)) return { fontLinks: null, fontTrials: null };
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    throw new Error(
      `${CONFIG_REL}: invalid JSON (${error instanceof Error ? error.message : String(error)})`,
      { cause: error },
    );
  }
  if (!isRecord(parsed)) throw new Error(`${CONFIG_REL}: must contain a JSON object`);
  onlyKeys(parsed, ['fonts'], 'the document');
  const fonts = parsed['fonts'];
  if (fonts === undefined) return { fontLinks: null, fontTrials: null };
  if (!isRecord(fonts)) throw new Error(`${CONFIG_REL}: fonts must be an object`);
  onlyKeys(fonts, ['links', 'trials'], 'fonts');
  return {
    fontLinks: fonts['links'] === undefined ? null : parseFontLinks(fonts['links']),
    fontTrials: fonts['trials'] === undefined ? null : parseFontTrials(fonts['trials']),
  };
}

/**
 * Replace the delimited font region of a shell document with the project's
 * links. `links === null` leaves the document as shipped.
 */
export function applyFontLinks(html: string, links: string[] | null, label: string): string {
  if (links === null) return html;
  const start = html.indexOf(FONT_REGION_START);
  const end = html.indexOf(FONT_REGION_END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(
      `${label} has no project font region; run "workbench.mjs upgrade" to refresh the shell before using fonts.links`,
    );
  }
  const newline = html.includes('\r\n') ? '\r\n' : '\n';
  const tags = links.map(
    (link) => `    <link href="${link.replaceAll('&', '&amp;')}" rel="stylesheet" />`,
  );
  return [html.slice(0, start + FONT_REGION_START.length), ...tags, `    ${html.slice(end)}`].join(
    newline,
  );
}

/** Source of the virtual project module: project icons (when authored) and font trials. */
export function projectModuleSource(srcDir: string, config: ProjectConfig): string {
  const iconsPath = join(srcDir, 'project', 'icons.ts');
  const icons = existsSync(iconsPath)
    ? `export { icons } from ${JSON.stringify(iconsPath.replaceAll('\\', '/'))};`
    : 'export const icons = {};';
  return `${icons}\nexport const fontTrials = ${JSON.stringify(config.fontTrials)};\n`;
}
