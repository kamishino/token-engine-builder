/**
 * kami-design-site-plan review command: `scaffold`, `build`, `serve` and
 * `export` for an organized sitemap review workspace.
 *
 * Scaffold copies editable presentation sources, build regenerates disposable
 * public output, serve runs the live local review, and export writes immutable
 * snapshots. None of these commands write the website plan or Git state.
 */
import { EXIT } from '../../../shared/exit-codes.js';
import { fromCwd, isMainModule, skillRoot } from '../../../shared/paths.js';
import { SitemapReviewError } from './lib/review.js';
import { buildReviewWorkspace, exportSitemapReview, scaffoldReviewWorkspace } from './lib/review-workspace.js';
import { startSitemapReview } from './lib/review-server.js';

export const SITEMAP_REVIEW_USAGE = [
  'Usage: sitemap-review.mjs <scaffold|build|serve|export|--help> [options]',
  '',
  'Commands:',
  '  scaffold --plan <file.md> [--workspace <hub>] [--name <kebab-name>]',
  '      Copy editable presentation sources for the plan into',
  '      <hub>/plans/<name>/review/ (default hub is cwd-relative',
  '      .kami-design), generate per-type schematics, build the public',
  '      review, and link it from the hub index. The plan itself is never',
  '      created or edited.',
  '  build --root <review-workspace>',
  '      Revalidate workspace sources and regenerate public output. Refuses',
  '      unowned or hand-edited output.',
  '  serve --root <review-workspace>',
  '      Serve a live local review on 127.0.0.1 with an OS-assigned port and',
  '      print the URL. Validated edits refresh the browser; the server',
  '      accepts explicit presentation saves only.',
  '  export --root <review-workspace> [--out <empty-directory>]',
  '      Write an immutable sitemap.html + sitemap.mm snapshot. Without',
  '      --out, uses <hub>/reviews/<name>/<reviewRevision>/. Refuses',
  '      occupied destinations.',
  '',
  'Exit codes: 0 success/help, 2 usage, 3 refusal (unsafe or occupied output),',
  '5 unreadable or invalid plan/presentation, 1 runtime failure.',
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
  if (typeof value !== 'string' || value === '') throw new RangeError(`${command} requires ${flag} <value>`);
  return value;
}

function optionalOption(parsed: Map<string, string | true>, flag: string): string | undefined {
  const value = parsed.get(flag);
  if (typeof value !== 'string' || value === '') return undefined;
  return value;
}

function report(error: unknown): number {
  if (error instanceof SitemapReviewError) {
    console.error(error.message);
    return error.code;
  }
  console.error(error instanceof RangeError ? error.message : String(error));
  return error instanceof RangeError ? EXIT.USAGE : EXIT.GENERIC;
}

export async function runSitemapReview(argv: string[] = process.argv.slice(2)): Promise<number> {
  const [command, ...rest] = argv;

  if (
    command === undefined ||
    command === '--help' ||
    command === '-h' ||
    rest.includes('--help')
  ) {
    console.log(SITEMAP_REVIEW_USAGE);
    return EXIT.OK;
  }

  if (command === 'scaffold') {
    let parsed: Map<string, string | true>;
    try {
      parsed = parseOptions(rest, { valued: ['--plan', '--workspace', '--name'], boolean: [] });
    } catch (error) {
      return report(error);
    }
    let plan: string;
    try {
      plan = requiredOption(parsed, '--plan', 'scaffold');
    } catch (error) {
      return report(error);
    }
    const workspace = optionalOption(parsed, '--workspace');
    const name = optionalOption(parsed, '--name');
    try {
      const result = await scaffoldReviewWorkspace({
        planPath: fromCwd(plan),
        workspace: workspace === undefined ? fromCwd('.kami-design') : fromCwd(workspace),
        ...(name === undefined ? {} : { name }),
        packageRoot: skillRoot(import.meta.url),
        skillRoot: skillRoot(import.meta.url),
      });
      console.log(`sitemap review workspace -> ${result.root} (plan ${result.planRevision}, review ${result.reviewRevision})`);
      console.log(`public: ${result.htmlPath}, ${result.mmPath}`);
      return EXIT.OK;
    } catch (error) {
      return report(error);
    }
  }

  if (command === 'build') {
    let parsed: Map<string, string | true>;
    try {
      parsed = parseOptions(rest, { valued: ['--root'], boolean: [] });
    } catch (error) {
      return report(error);
    }
    let root: string;
    try {
      root = requiredOption(parsed, '--root', 'build');
    } catch (error) {
      return report(error);
    }
    try {
      const result = await buildReviewWorkspace(fromCwd(root));
      console.log(`sitemap review built -> ${result.root} (plan ${result.planRevision}, review ${result.reviewRevision})`);
      console.log(`public: ${result.htmlPath}, ${result.mmPath}`);
      return EXIT.OK;
    } catch (error) {
      return report(error);
    }
  }

  if (command === 'serve') {
    let parsed: Map<string, string | true>;
    try {
      parsed = parseOptions(rest, { valued: ['--root'], boolean: [] });
    } catch (error) {
      return report(error);
    }
    let root: string;
    try {
      root = requiredOption(parsed, '--root', 'serve');
    } catch (error) {
      return report(error);
    }
    let server: Awaited<ReturnType<typeof startSitemapReview>>;
    try {
      server = await startSitemapReview({ root: fromCwd(root) });
    } catch (error) {
      return report(error);
    }
    console.log(`sitemap review live at ${server.url}`);
    const stop = (code: number): void => {
      void server.close().then(
        () => {
          process.exitCode = code;
        },
        () => {
          process.exitCode = EXIT.GENERIC;
        },
      );
    };
    process.once('SIGINT', () => stop(EXIT.OK));
    process.once('SIGTERM', () => stop(EXIT.OK));
    return EXIT.OK;
  }

  if (command === 'export') {
    let parsed: Map<string, string | true>;
    try {
      parsed = parseOptions(rest, { valued: ['--root', '--out'], boolean: [] });
    } catch (error) {
      return report(error);
    }
    let root: string;
    try {
      root = requiredOption(parsed, '--root', 'export');
    } catch (error) {
      return report(error);
    }
    const out = optionalOption(parsed, '--out');
    try {
      const result = await exportSitemapReview({
        root: fromCwd(root),
        ...(out === undefined ? {} : { outDir: fromCwd(out) }),
      });
      console.log(`sitemap review exported (plan ${result.planRevision}, review ${result.reviewRevision}) -> ${result.htmlPath}, ${result.mmPath}`);
      return EXIT.OK;
    } catch (error) {
      return report(error);
    }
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
