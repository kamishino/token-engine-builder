/**
 * kami-design-site-plan review command: `inspect`, `scaffold`, `build`,
 * `serve` and `export` for an organized sitemap review workspace.
 *
 * Inspect prints a plan's revision and structural facts without touching a
 * workspace. Scaffold copies editable presentation sources, build regenerates
 * disposable public output, serve runs the live local review, and export
 * writes immutable snapshots. None of these commands write the website plan
 * or Git state.
 */
import { parseFlags, type FlagSpec, type ParsedFlags } from '../../../shared/cli-parse.js';
import { EXIT } from '../../../shared/exit-codes.js';
import { closeOnSignal } from '../../../shared/local-server.js';
import { fromCwd, isMainModule, skillRoot } from '../../../shared/paths.js';
import {
  summarizeWebsitePlan,
  type WebsitePlanMetadata,
} from '../../../shared/website-plan.js';
import { SitemapReviewError } from './lib/review.js';
import { buildReviewWorkspace, exportSitemapReview, readPlan, scaffoldReviewWorkspace } from './lib/review-workspace.js';
import { startSitemapReview } from './lib/review-server.js';

export const SITEMAP_REVIEW_USAGE = [
  'Usage: sitemap-review.mjs <inspect|scaffold|build|serve|export|--help> [options]',
  '',
  'Commands:',
  '  inspect --plan <file.md> [--json]',
  '      Print the plan revision and the structural facts a handoff states:',
  '      page counts, required pages by type, journeys and the representative',
  '      set. Read-only: writes nothing and needs no review workspace.',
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
  '      accepts explicit presentation saves and snapshot exports only.',
  '  export --root <review-workspace> [--out <empty-directory>]',
  '      Write an immutable sitemap.html + sitemap.mm snapshot. Without',
  '      --out, uses <hub>/reviews/<name>/<reviewRevision>/. Refuses',
  '      occupied destinations.',
  '',
  'Exit codes: 0 success/help, 2 usage, 3 refusal (unsafe or occupied output),',
  '5 unreadable or invalid plan/presentation, 1 runtime failure.',
  '',
].join('\n');

const INSPECT_FLAGS: readonly FlagSpec[] = [
  { flag: '--plan', arg: '<file.md>', required: true },
  { flag: '--json' },
];
const SCAFFOLD_FLAGS: readonly FlagSpec[] = [
  { flag: '--plan', arg: '<file.md>', required: true },
  { flag: '--workspace', arg: '<hub>' },
  { flag: '--name', arg: '<kebab-name>' },
];
const ROOT_FLAGS: readonly FlagSpec[] = [
  { flag: '--root', arg: '<review-workspace>', required: true },
];
const EXPORT_FLAGS: readonly FlagSpec[] = [
  { flag: '--root', arg: '<review-workspace>', required: true },
  { flag: '--out', arg: '<empty-directory>' },
];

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

  if (command === 'inspect') {
    let parsed: ParsedFlags;
    try {
      parsed = parseFlags(rest, INSPECT_FLAGS, { command: 'inspect' });
    } catch (error) {
      return report(error);
    }
    const planAbs = fromCwd(parsed.get('--plan') as string);
    let plan: WebsitePlanMetadata;
    try {
      plan = readPlan(planAbs);
    } catch (error) {
      return report(error);
    }
    const summary = summarizeWebsitePlan(plan);
    if (parsed.has('--json')) {
      console.log(JSON.stringify({ plan: planAbs, ...summary }, null, 2));
      return EXIT.OK;
    }
    console.log(`plan: ${planAbs}`);
    console.log(`revision: ${summary.planRevision}`);
    console.log(`title: ${summary.title}`);
    console.log(`entry: ${summary.entry}`);
    console.log(
      `pages: ${summary.pages.total} total (${summary.pages.required} required, ${summary.pages.optional} optional, ${summary.pages.external} external boundaries)`,
    );
    console.log('required by type:');
    for (const group of summary.requiredByType) {
      console.log(`  ${group.type}: ${group.pageIds.join(', ')}`);
    }
    console.log(
      `external boundaries: ${summary.externalPageIds.length === 0 ? 'none' : summary.externalPageIds.join(', ')}`,
    );
    console.log('journeys:');
    for (const flow of summary.flows) {
      console.log(`  ${flow.id} (${flow.label}): ${flow.pageIds.join(' > ')}`);
      console.log(`    success: ${flow.success}`);
      if (flow.requiredStates.length > 0) {
        console.log(`    blocking states: ${flow.requiredStates.join('; ')}`);
      }
    }
    console.log(`representative set: ${summary.trialPageIds.join(', ')}`);
    return EXIT.OK;
  }

  if (command === 'scaffold') {
    let parsed: ParsedFlags;
    try {
      parsed = parseFlags(rest, SCAFFOLD_FLAGS, { command: 'scaffold' });
    } catch (error) {
      return report(error);
    }
    const workspace = parsed.get('--workspace');
    const name = parsed.get('--name');
    try {
      const result = await scaffoldReviewWorkspace({
        planPath: fromCwd(parsed.get('--plan') as string),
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
    let parsed: ParsedFlags;
    try {
      parsed = parseFlags(rest, ROOT_FLAGS, { command: 'build' });
    } catch (error) {
      return report(error);
    }
    try {
      const result = await buildReviewWorkspace(fromCwd(parsed.get('--root') as string));
      console.log(`sitemap review built -> ${result.root} (plan ${result.planRevision}, review ${result.reviewRevision})`);
      console.log(`public: ${result.htmlPath}, ${result.mmPath}`);
      return EXIT.OK;
    } catch (error) {
      return report(error);
    }
  }

  if (command === 'serve') {
    let parsed: ParsedFlags;
    try {
      parsed = parseFlags(rest, ROOT_FLAGS, { command: 'serve' });
    } catch (error) {
      return report(error);
    }
    let server: Awaited<ReturnType<typeof startSitemapReview>>;
    try {
      server = await startSitemapReview({ root: fromCwd(parsed.get('--root') as string) });
    } catch (error) {
      return report(error);
    }
    console.log(`sitemap review live at ${server.url}`);
    closeOnSignal(server);
    return EXIT.OK;
  }

  if (command === 'export') {
    let parsed: ParsedFlags;
    try {
      parsed = parseFlags(rest, EXPORT_FLAGS, { command: 'export' });
    } catch (error) {
      return report(error);
    }
    const out = parsed.get('--out');
    try {
      const result = await exportSitemapReview({
        root: fromCwd(parsed.get('--root') as string),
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

if (isMainModule(import.meta.url)) {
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
