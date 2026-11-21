import { resolve } from 'node:path';
import { findPreAuditBaseline } from '../../shared/audit-baseline.js';
import { DEFAULT_MIN_APCA, DEFAULT_MIN_RATIO } from '../../shared/audit-policy.js';
import { auditTokens, type AuditTokensResult } from '../../shared/audit.js';
import { compileTokens, type CompileTokensResult } from '../../shared/build.js';
import { EXIT, type ExitCode } from '../../shared/exit-codes.js';
import { fromCwd } from '../../shared/paths.js';
import { detectCodebaseContext, type CodebaseContext } from '../../shared/system-state.js';
import type { Logger } from '../../shared/types.js';
import { runCommand } from '../command.js';

export interface SyncTokensOptions {
  root: string;
  specPath?: string | undefined;
  tokensDir: string;
  outDir: string;
  theme: string;
  selector?: string | undefined;
  packageName?: string | undefined;
  baselinePath?: string | undefined;
  force?: boolean | undefined;
  dryRun?: boolean | undefined;
  allowUnaudited?: boolean | undefined;
  silent?: boolean | undefined;
  log?: Logger | undefined;
}

export interface SyncOutcome {
  code: ExitCode;
  stage: 'audit' | 'build' | 'done';
  error?: string | undefined;
  context: CodebaseContext;
  audit: AuditTokensResult;
  build?: CompileTokensResult | undefined;
}

/** Orchestration: context detection, audit gate, then compile; progress through the injected `log`. */
export async function syncTokens(options: SyncTokensOptions): Promise<SyncOutcome> {
  const {
    root,
    specPath,
    tokensDir,
    outDir,
    theme,
    selector,
    packageName,
    baselinePath,
    force = false,
    dryRun = false,
    allowUnaudited = false,
    silent = false,
    log = console.log,
  } = options;

  const context = detectCodebaseContext(root);
  log(
    `[token-engine sync] context: ${context.maturity}, runtime: ${context.runtime}, pkg: ${context.packageManager}`,
  );

  // Authored token JSON is the input; sync never extracts or regenerates it.
  log(`[token-engine sync] auditing authored tokens in ${tokensDir} (theme: ${theme})...`);
  const treeCache = new Map<string, unknown>();
  const audit = auditTokens({
    tokensDir,
    ...(specPath === undefined ? {} : { specPath }),
    theme,
    ...(baselinePath === undefined ? {} : { baselinePath }),
    treeCache,
    dryRun,
    log,
  });

  if (audit.code !== EXIT.OK && !allowUnaudited) {
    return {
      code: audit.code,
      stage: 'audit',
      error:
        '[token-engine sync] audit failed. Fix the reported contrast or token errors, or pass --allow-unaudited.',
      context,
      audit,
    };
  }
  if (audit.code !== EXIT.OK) {
    log('[token-engine sync] warning: audit failed, proceeding anyway (--allow-unaudited)');
  }

  log(`[token-engine sync] compiling tokens → ${outDir} (theme: ${theme})...`);
  const build = await compileTokens({
    tokensDir,
    outDir,
    theme,
    ...(specPath === undefined ? {} : { specPath }),
    selector: selector ?? (context.runtime === 'shadow-dom' ? ':host, :root' : ':root'),
    ...(packageName === undefined ? {} : { packageName }),
    force,
    allowUnaudited,
    ...(audit.treeHash === undefined ? {} : { knownTreeHash: audit.treeHash }),
    dryRun,
    silent,
    log,
  });

  if (build.code !== EXIT.OK) {
    return {
      code: build.code,
      stage: 'build',
      error: `[token-engine sync] build failed: ${build.error ?? 'unknown error'}`,
      context,
      audit,
      build,
    };
  }

  return { code: EXIT.OK, stage: 'done', context, audit, build };
}

export async function runSync(argv: string[] = process.argv.slice(2)): Promise<number> {
  return runCommand('sync', argv, async (flags) => {
    const rootArg = flags.get('--root');
    const root = rootArg !== undefined ? fromCwd(rootArg) : process.cwd();
    const specArg = flags.get('--spec');
    const specPath = specArg !== undefined ? resolve(root, specArg) : undefined;
    const tokensDir = resolve(root, flags.get('--tokens') ?? 'tokens');
    const outDir = resolve(root, flags.get('--out') ?? 'build');
    const theme = flags.get('--theme') ?? 'all';
    const selectorArg = flags.get('--selector');
    const packageName = flags.has('--package') ? flags.get('--package') || 'tokens' : undefined;
    const baselineArg = flags.get('--baseline');
    const baselinePath = baselineArg
      ? resolve(root, baselineArg)
      : findPreAuditBaseline(root);
    const force = flags.has('--force');
    const dryRun = flags.has('--dry-run');
    const allowUnaudited = flags.has('--allow-unaudited');
    const asJson = flags.has('--json');
    const quiet = flags.has('--quiet') || asJson;
    const log: Logger = quiet ? () => {} : console.log;

    const outcome = await syncTokens({
      root,
      specPath,
      tokensDir,
      outDir,
      theme,
      selector: selectorArg,
      packageName,
      baselinePath,
      force,
      dryRun,
      allowUnaudited,
      silent: asJson,
      log,
    });

    if (outcome.stage === 'audit') {
      const error = outcome.error as string;
      if (asJson) {
        console.error(
          JSON.stringify(
            { error, code: outcome.audit.code, audit: outcome.audit.report },
            null,
            2,
          ),
        );
      } else {
        console.error(error);
      }
      return outcome.audit.code;
    }

    if (outcome.stage === 'build') {
      const error = outcome.error as string;
      if (asJson) console.error(JSON.stringify({ error, code: outcome.code }));
      else console.error(error);
      return outcome.code;
    }

    const themes =
      outcome.audit.report === undefined ? [] : Object.keys(outcome.audit.report.themes);
    if (asJson) {
      console.log(
        JSON.stringify(
          {
            status: dryRun ? 'dry-run' : 'success',
            ...(specArg === undefined ? {} : { spec: specArg }),
            tokensDir,
            outDir,
            themes: themes.length > 0 ? themes : [theme],
            audit: {
              pass: outcome.audit.code === EXIT.OK,
              minRatio: outcome.audit.report?.minRatio ?? DEFAULT_MIN_RATIO,
              minApca: outcome.audit.report?.minApca ?? DEFAULT_MIN_APCA,
            },
            artifacts: outcome.build?.artifacts ?? [],
          },
          null,
          2,
        ),
      );
    } else if (dryRun) {
      log('\n[token-engine sync] dry-run complete; no files were written.');
    } else {
      log('\n✔ [token-engine sync] pipeline complete! Authored tokens audited and compiled.');
    }

    return EXIT.OK;
  });
}
