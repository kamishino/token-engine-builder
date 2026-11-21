/**
 * build — Core multi-theme and UI profile CSS/TS compiler for 3-tier DTCG tokens.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { artifactNames } from './artifacts.js';
import { planBuild, type CompileTokensOptions } from './build-plan.js';
import { verifyBuildOutputs } from './build-verify.js';
import { buildMultiThemeTokens } from './compiler-themes.js';
import { buildTokens } from './compiler.js';
import { EXIT, type ExitCode } from './exit-codes.js';
import {
  assertSafeOutDir,
  checkCssProvenance,
  decideWrite,
  publishCssOutputs,
  reportWriteRefusal,
} from './guard.js';
import { profileFileName, type UiProfileId } from './profile-registry.js';
import { loadTokenTree } from './tokens.js';
import type { BuildTokensOptions, Logger } from './types.js';
import { buildUiProfile } from './ui-profiles.js';

export interface CompileTokensResult {
  code: ExitCode;
  error?: string | undefined;
  artifacts?: string[] | undefined;
}

async function emitProfile(
  profile: UiProfileId,
  tokensDir: string,
  outDir: string,
  log: Logger,
): Promise<string> {
  const filename = profileFileName(profile);
  log(`writing ${profile} profile → ${outDir} (theme flag ignored: profiles build light + dark)`);
  const filePath = await buildUiProfile(profile, tokensDir, outDir.replaceAll('\\', '/'));
  const profileArtifacts: Record<string, string> = { [filename]: filePath };
  publishCssOutputs(outDir, tokensDir, profileArtifacts);
  log(`built profile ${profile} → ${filePath}`);
  return filePath;
}

async function emitThemes(input: {
  isAllThemes: boolean;
  availableThemes: string[];
  theme: string;
  tokensDir: string;
  outDir: string;
  prefix?: string | undefined;
  selector: string;
  format: 'all' | 'css' | 'ts';
  guide: BuildTokensOptions['guide'];
  visualizer: boolean;
  silent: boolean;
  log: Logger;
}): Promise<Record<string, string>> {
  if (input.isAllThemes) {
    const built = await buildMultiThemeTokens({
      tokensDir: input.tokensDir,
      themes: input.availableThemes,
      outDir: input.outDir,
      prefix: input.prefix,
      selector: input.selector,
      format: input.format,
      guide: input.guide,
      visualizer: input.visualizer,
      silent: input.silent,
    });
    return built.artifacts;
  }
  const tree = loadTokenTree(input.tokensDir, { theme: input.theme });
  const built = await buildTokens({
    tokens: tree.merged,
    outDir: input.outDir.replaceAll('\\', '/'),
    prefix: input.prefix,
    selector: input.selector,
    format: input.format,
    label: input.theme,
    guide: input.guide,
    visualizer: input.visualizer,
    silent: input.silent,
  });
  input.log(
    `built (${input.theme}) → ${artifactNames({
      visualizer: input.visualizer,
      format: input.format,
    })
      .map((name) => `${input.outDir}/${name}`)
      .join(', ')}`,
  );
  return built.artifacts;
}

function writeTokensPackage(outDir: string, packageName: string): string {
  const pkgPath = join(outDir, 'package.json');
  const pkgData = {
    name: packageName,
    version: '0.1.0',
    type: 'module',
    main: './tokens.js',
    types: './tokens.d.ts',
    exports: {
      '.': {
        types: './tokens.d.ts',
        import: './tokens.js',
      },
      './css': './tokens.css',
      './theme': './theme.css',
    },
  };
  writeFileSync(pkgPath, JSON.stringify(pkgData, null, 2) + '\n', 'utf8');
  return pkgPath;
}

export async function compileTokens(opts: CompileTokensOptions): Promise<CompileTokensResult> {
  const {
    tokensDir,
    outDir,
    theme = 'light',
    selector = ':root',
    format: formatArg = 'all',
    packageName,
    prefix,
    visualizer = false,
    allowUnaudited = false,
    force = false,
    dryRun = false,
    silent = false,
    log = console.log,
  } = opts;

  const planned = planBuild(opts);
  if (!planned.ok) {
    return { code: planned.code, error: planned.error };
  }
  const {
    guide,
    policy,
    availableThemes,
    isAllThemes,
    profile,
    requiredThemes,
    auditStamp,
    outputPaths,
  } = planned.plan;
  const isPassingStamp = auditStamp === 'pass';

  const tamper = checkCssProvenance(outDir);
  const decision = decideWrite({ paths: outputPaths, tamper, force });

  if (dryRun) {
    log(
      profile === undefined
        ? `would build (${theme}) → ${outDir}`
        : `would build profile ${profile} (light + dark) → ${outDir}`,
    );
    if (decision.replaces) log(`provenance: ${tamper.status}`);
    log(`audit stamp: ${auditStamp}`);
    return { code: EXIT.OK, artifacts: outputPaths };
  }

  const safeError = assertSafeOutDir(outDir, process.cwd());
  if (safeError !== null) {
    return { code: EXIT.REFUSAL, error: safeError };
  }

  if (decision.kind === 'refuse') {
    return {
      code: EXIT.REFUSAL,
      error: reportWriteRefusal(decision, outDir, 'CSS'),
    };
  }
  if (decision.replaces && force && decision.dirty) {
    log('overwriting hand-edited CSS (--force)');
  }

  if (allowUnaudited) {
    log('warning: building without a fresh audit pass (--allow-unaudited)');
  } else if (!isPassingStamp) {
    return {
      code: EXIT.REFUSAL,
      error: `refusing to build: no fresh audit pass for this exact tree at floors WCAG ${policy.minRatio}:1 / APCA Lc ${policy.minApca} covering ${requiredThemes.join(', ')} (stamp: ${auditStamp}). Run token-engine audit first, or pass --allow-unaudited.`,
    };
  }

  const emittedFiles: string[] = [];

  if (profile !== undefined) {
    emittedFiles.push(await emitProfile(profile, tokensDir, outDir, log));
    return { code: EXIT.OK, artifacts: emittedFiles };
  }

  log(`writing CSS → ${outDir}`);
  const artifactsRecord = await emitThemes({
    isAllThemes,
    availableThemes,
    theme,
    tokensDir,
    outDir,
    prefix,
    selector,
    format: formatArg,
    guide,
    visualizer,
    silent,
    log,
  });
  emittedFiles.push(...Object.values(artifactsRecord));

  if (packageName !== undefined) {
    const pkgPath = writeTokensPackage(outDir, packageName);
    artifactsRecord['package.json'] = pkgPath;
    emittedFiles.push(pkgPath);
    log(`scaffolded package → ${pkgPath}`);
  }

  const published = publishCssOutputs(outDir, tokensDir, artifactsRecord);
  if (published.missing.length > 0) {
    return {
      code: EXIT.GENERIC,
      error: `build failed: Style Dictionary produced no tokens for ${published.missing.join(', ')}`,
    };
  }
  const problems = verifyBuildOutputs(outDir);
  for (const p of problems) log(`warning: ${p}`);
  return { code: EXIT.OK, artifacts: emittedFiles };
}
