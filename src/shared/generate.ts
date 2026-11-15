/**
 * Explicit bootstrap/proposal generation. Writes one new token tree and a receipt;
 * it never replaces an existing authored tree, so proposals use a fresh destination.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { usageText } from './cli-flags.js';
import { EXIT } from './exit-codes.js';
import { assertSafeOutDir, specInputHash, writeTokensProvenance } from './guard.js';
import { fromCwd, getArg, hasFlag, isMainModule, templatePath } from './paths.js';
import { loadSpecOrError } from './spec.js';
import { planTokenFiles, type PlannedTokenFile } from './token-plan.js';
import type { Logger } from './types.js';

export interface GenerateTokensOptions {
  specPath: string;
  outDir: string;
  dryRun?: boolean;
  log?: Logger;
}

export interface GenerateTokensResult {
  code: number;
  error?: string;
  specName?: string;
}

export function generateTokens(opts: GenerateTokensOptions): GenerateTokensResult {
  const { specPath, outDir, dryRun = false, log = console.log } = opts;

  if (!existsSync(specPath)) {
    return {
      code: EXIT.USAGE,
      error: `tokens config not found: ${specPath} (run skill kami-design-tokens or token-engine init first)`,
    };
  }

  const loaded = loadSpecOrError(specPath);
  if (!loaded.ok) {
    return { code: EXIT.VALIDATION, error: loaded.error };
  }
  const { spec, warnings } = loaded;
  for (const warning of warnings) {
    log(`warning: ${warning}`);
  }

  let planned: PlannedTokenFile[];
  try {
    planned = planTokenFiles(spec);
  } catch (error) {
    return {
      code: EXIT.VALIDATION,
      error: error instanceof Error ? error.message : String(error),
    };
  }

  const occupied = existsSync(outDir) && readdirSync(outDir).length > 0;

  if (dryRun) {
    log(`would generate 3-tier tokens for "${spec.name}" → ${outDir}`);
    log('would copy: templates/tokens/** (canonical token templates)');
    for (const { segments, note } of planned) {
      log(`would write: ${segments.join('/')}${note === undefined ? '' : ` (${note})`}`);
    }
    if (occupied) {
      log(`destination is not empty: ${outDir} (generation would refuse)`);
    }
    return { code: EXIT.OK, specName: spec.name };
  }

  const safeError = assertSafeOutDir(outDir, process.cwd());
  if (safeError !== null) {
    return { code: EXIT.REFUSAL, error: safeError };
  }

  if (occupied) {
    return {
      code: EXIT.REFUSAL,
      error: `refusing to bootstrap into non-empty ${outDir}; choose a fresh destination for a new proposal`,
    };
  }

  log(`writing tokens → ${outDir}`);

  // 1. Scaffold: copy bundled templates/tokens/** → outDir
  mkdirSync(outDir, { recursive: true });
  cpSync(templatePath(import.meta.url, 'tokens'), outDir, { recursive: true, force: true });

  // 2. Populate Tier-1 primitives from the spec
  function writeTokenFile(segments: string[], data: unknown): void {
    const filePath = join(outDir, ...segments);
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  }

  for (const { segments, data } of planned) {
    writeTokenFile(segments, data);
  }

  writeTokensProvenance(outDir, specInputHash(spec));
  log(`generated 3-tier tokens for "${spec.name}" → ${outDir}`);

  return { code: EXIT.OK, specName: spec.name };
}

export function runGenerate(argv = process.argv.slice(2)): number {
  if (hasFlag(argv, '--help')) {
    console.log(usageText('generate'));
    return 0;
  }

  const specPath = fromCwd(getArg(argv, '--spec', 'tokens.config.json'));
  const outDir = fromCwd(getArg(argv, '--out', 'tokens'));
  const dryRun = hasFlag(argv, '--dry-run');

  const result = generateTokens({
    specPath,
    outDir,
    dryRun,
    log: console.log,
  });

  if (result.error) {
    console.error(result.error);
    return result.code;
  }

  if (!dryRun) {
    const tokensOut = getArg(argv, '--out', 'tokens');
    console.log(`next: token-engine audit --tokens ${tokensOut} --min-ratio 4.5`);
  }

  return result.code;
}

if (isMainModule(import.meta.url, 'generate.mjs', 'generate.ts')) {
  process.exit(runGenerate());
}
