/**
 * kami-design-site-plan review command: `export` and `serve` for the
 * read-only sitemap review (HTML + FreeMind `.mm`).
 *
 * Both commands validate the source plan first and never write the plan,
 * Git state, or the filesystem beyond the explicit export directory.
 */
import { EXIT } from '../../../shared/exit-codes.js';
import { fromCwd, hasFlag, isMainModule, skillRoot } from '../../../shared/paths.js';
import { exportSitemapReview, loadSitemapAssets, SitemapReviewError } from './lib/review.js';
import { startSitemapReview } from './lib/review-server.js';

export const SITEMAP_REVIEW_USAGE = [
  'Usage: sitemap-review.mjs <export|serve|--help> [options]',
  '',
  'Commands:',
  '  export --plan <file> --out <dir>',
  '      Validate the plan and write sitemap.html + sitemap.mm into <dir>.',
  '      <dir> must not exist or must be an empty directory; the write is',
  '      staged and renamed into place so a failed run leaves no partial',
  '      output. --plan and --out are resolved from the current directory.',
  '  serve --plan <file> [--open]',
  '      Serve a live local review on 127.0.0.1 with an OS-assigned port and',
  '      print the URL. Revisiting / revalidates; Server-Sent Events push',
  '      revision changes. --open asks the calling agent to open the printed',
  '      URL in a real browser tab and request a human reaction; this command',
  '      starts no browser on its own.',
  '',
  'Exit codes: 0 success/help, 2 usage, 3 refusal (unsafe output, symlink',
  'escape, non-empty directory), 5 unreadable or invalid plan, 1 runtime failure.',
  '',
].join('\n');

/**
 * Strict flag scan: each known flag exactly once, `--flag value` form only,
 * unknown flags and positionals are usage errors.
 */
function parseOptions(rest: string[], allowed: { valued: string[]; boolean: string[] }): Map<string, string | true> {
  const seen = new Map<string, string | true>();
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i]!;
    if (allowed.valued.includes(arg)) {
      if (seen.has(arg)) throw new RangeError(`duplicate option: ${arg}`);
      const value = rest[i + 1];
      if (value === undefined || value.startsWith('-') || value === '') {
        throw new RangeError(`missing value for ${arg}`);
      }
      seen.set(arg, value);
      i++;
    } else if (allowed.boolean.includes(arg)) {
      if (seen.has(arg)) throw new RangeError(`duplicate option: ${arg}`);
      seen.set(arg, true);
    } else {
      throw new RangeError(`unknown option: ${arg}`);
    }
  }
  return seen;
}

function requiredOption(parsed: Map<string, string | true>, flag: string, command: string): string {
  const value = parsed.get(flag);
  if (typeof value !== 'string') throw new RangeError(`${command} requires ${flag} <${flag === '--plan' ? 'file' : 'dir'}>`);
  return value;
}

export async function runSitemapReview(argv: string[] = process.argv.slice(2)): Promise<number> {
  const [command, ...rest] = argv;

  if (
    command === undefined ||
    command === '--help' ||
    command === '-h' ||
    hasFlag(argv, '--help')
  ) {
    console.log(SITEMAP_REVIEW_USAGE);
    return EXIT.OK;
  }
  if (command === 'export') {
    let parsed: Map<string, string | true>;
    try {
      parsed = parseOptions(rest, { valued: ['--plan', '--out'], boolean: [] });
    } catch (error) {
      console.error(error instanceof RangeError ? error.message : String(error));
      return EXIT.USAGE;
    }
    let plan: string;
    let out: string;
    try {
      plan = requiredOption(parsed, '--plan', 'export');
      out = requiredOption(parsed, '--out', 'export');
    } catch (error) {
      console.error(error instanceof RangeError ? error.message : String(error));
      return EXIT.USAGE;
    }
    try {
      const result = exportSitemapReview({
        planPath: fromCwd(plan),
        outDir: fromCwd(out),
        assets: loadSitemapAssets(skillRoot(import.meta.url)),
      });
      console.log(`sitemap review exported (revision ${result.planRevision}) -> ${result.htmlPath}, ${result.mmPath}`);
      return EXIT.OK;
    } catch (error) {
      if (error instanceof SitemapReviewError) {
        console.error(error.message);
        return error.code;
      }
      console.error(error instanceof Error ? error.message : String(error));
      return EXIT.GENERIC;
    }
  }

  if (command === 'serve') {
    let parsed: Map<string, string | true>;
    try {
      parsed = parseOptions(rest, { valued: ['--plan'], boolean: ['--open'] });
    } catch (error) {
      console.error(error instanceof RangeError ? error.message : String(error));
      return EXIT.USAGE;
    }
    let plan: string;
    try {
      plan = requiredOption(parsed, '--plan', 'serve');
    } catch (error) {
      console.error(error instanceof RangeError ? error.message : String(error));
      return EXIT.USAGE;
    }
    const open = parsed.has('--open');
    let server: Awaited<ReturnType<typeof startSitemapReview>>;
    try {
      server = await startSitemapReview({
        planPath: fromCwd(plan),
        assets: loadSitemapAssets(skillRoot(import.meta.url)),
      });
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
      return EXIT.VALIDATION;
    }
    console.log(`sitemap review live at ${server.url}`);
    if (open) {
      console.log('Open the printed URL in a real browser tab and request a human reaction to the last-valid revision.');
    }
    const running = new Promise<never>(() => undefined);
    const stop = (code: number): void => {
      void server.close().then(
        () => process.exit(code),
        () => process.exit(EXIT.GENERIC),
      );
    };
    process.once('SIGINT', () => stop(EXIT.OK));
    process.once('SIGTERM', () => stop(EXIT.OK));
    await running;
    return EXIT.OK;
  }

  console.error(`unknown command: ${command}\n${SITEMAP_REVIEW_USAGE}`);
  return EXIT.USAGE;
}

if (isMainModule(import.meta.url, 'sitemap-review.mjs', 'sitemap-review.ts')) {
  runSitemapReview().then(
    (code) => {
      process.exitCode = code;
    },
    (error: unknown) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = EXIT.GENERIC;
    },
  );
}
