/**
 * build-plan — compileTokens preflight: validates format/spec/theme/profile
 * inputs and computes the output path list. Reads the filesystem (spec file,
 * tokens dir, audit stamp) but writes nothing and does not log.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { artifactNames, perThemeArtifactNames } from './artifacts.js';
import { resolveAuditPolicy, type AuditPolicy } from './audit-policy.js';
import { EXIT, type ExitCode } from './exit-codes.js';
import { checkAuditStamp, type AuditStampStatus } from './guard.js';
import { profileFileName, UI_PROFILE_IDS, type UiProfileId } from './profile-registry.js';
import { loadSpecOrError } from './spec.js';
import { TOKEN_TIER_DIRS, tokensDirNotFound, tokenThemes } from './tokens.js';
import type { BuildTokensOptions, Logger } from './types.js';

export interface CompileTokensOptions {
  tokensDir: string;
  outDir: string;
  theme?: string | undefined;
  specPath?: string | undefined;
  selector?: string | undefined;
  packageName?: string | undefined;
  format?: 'all' | 'css' | 'ts' | undefined;
  prefix?: string | undefined;
  profile?: string | undefined;
  visualizer?: boolean | undefined;
  allowUnaudited?: boolean | undefined;
  force?: boolean | undefined;
  dryRun?: boolean | undefined;
  knownTreeHash?: string | undefined;
  silent?: boolean | undefined;
  log?: Logger | undefined;
}

export interface BuildPlan {
  guide: BuildTokensOptions['guide'];
  policy: AuditPolicy;
  availableThemes: string[];
  isAllThemes: boolean;
  profile: UiProfileId | undefined;
  requiredThemes: string[];
  auditStamp: AuditStampStatus;
  outputPaths: string[];
}

export function planBuild(
  opts: CompileTokensOptions,
): { ok: true; plan: BuildPlan } | { ok: false; code: ExitCode; error: string } {
  const {
    tokensDir,
    outDir,
    theme = 'light',
    specPath,
    format: formatArg = 'all',
    packageName,
    profile: profileArg,
    visualizer = false,
    knownTreeHash,
  } = opts;

  if (!['all', 'css', 'ts'].includes(formatArg)) {
    return {
      ok: false,
      code: EXIT.USAGE,
      error: `unknown format "${formatArg}" (valid: all, css, ts)`,
    };
  }

  let guide: BuildTokensOptions['guide'];
  let policy;

  if (specPath !== undefined) {
    if (!existsSync(specPath)) {
      return { ok: false, code: EXIT.USAGE, error: `tokens config not found: ${specPath}` };
    }
    const loaded = loadSpecOrError(specPath);
    if (!loaded.ok) {
      return {
        ok: false,
        code: EXIT.VALIDATION,
        error: `tokens config not readable: ${loaded.error}`,
      };
    }
    try {
      policy = resolveAuditPolicy({ spec: loaded.spec });
    } catch (error) {
      return {
        ok: false,
        code: EXIT.VALIDATION,
        error: error instanceof Error ? error.message : String(error),
      };
    }
    // The recipe contributes prose only; color/scale facts come from authored tokens.
    guide = {
      name: loaded.spec.name,
      ...(loaded.spec.guide?.overview === undefined
        ? {}
        : { overview: loaded.spec.guide.overview }),
      ...(loaded.spec.guide?.dos === undefined ? {} : { dos: loaded.spec.guide.dos }),
      ...(loaded.spec.guide?.donts === undefined ? {} : { donts: loaded.spec.guide.donts }),
    };
  } else {
    policy = resolveAuditPolicy();
  }

  if (!existsSync(tokensDir)) {
    const lines = [
      tokensDirNotFound(tokensDir),
      'state: missing-tokens',
      `evidence: no authored token tree at ${tokensDir}`,
      'next: initialize tokens with kami-design-token-setup or an explicit token-engine generate proposal',
      'why: authored token JSON is the compilation input',
    ];
    return {
      ok: false,
      code: EXIT.USAGE,
      error: lines.join('\n'),
    };
  }

  const availableThemes = tokenThemes(tokensDir);
  if (availableThemes.length === 0) {
    return {
      ok: false,
      code: EXIT.USAGE,
      error: `no token themes found under ${tokensDir}: expected ${TOKEN_TIER_DIRS.primitive}/, ${TOKEN_TIER_DIRS.semantic}/ and ${TOKEN_TIER_DIRS.component}/`,
    };
  }
  const isAllThemes = theme === 'all';
  if (!isAllThemes && !availableThemes.includes(theme)) {
    return {
      ok: false,
      code: EXIT.USAGE,
      error: `theme not found: "${theme}" (available: ${availableThemes.join(', ')})`,
    };
  }

  if (profileArg !== undefined && !(UI_PROFILE_IDS as readonly string[]).includes(profileArg)) {
    return {
      ok: false,
      code: EXIT.USAGE,
      error: `unknown profile "${profileArg}" (valid: ${UI_PROFILE_IDS.join(', ')})`,
    };
  }
  const profile = profileArg as UiProfileId | undefined;

  const requiredThemes = (
    profile !== undefined ? ['light', 'dark'] : isAllThemes ? availableThemes : [theme]
  ).sort();
  const stampStatus = checkAuditStamp(tokensDir, {
    themes: requiredThemes,
    ...policy,
    ...(knownTreeHash === undefined ? {} : { knownTreeHash }),
  });
  const auditStamp = stampStatus;

  const outputNames: string[] = [];
  if (profile !== undefined) {
    outputNames.push(profileFileName(profile));
  } else if (isAllThemes) {
    outputNames.push(...artifactNames({ visualizer, format: formatArg }));
    for (const t of availableThemes) {
      outputNames.push(...perThemeArtifactNames(t));
    }
  } else {
    outputNames.push(...artifactNames({ visualizer, format: formatArg }));
  }
  if (packageName !== undefined) {
    outputNames.push('package.json');
  }

  const outputPaths = outputNames.map((name) => join(outDir, name));
  return {
    ok: true,
    plan: {
      guide,
      policy,
      availableThemes,
      isAllThemes,
      profile,
      requiredThemes,
      auditStamp,
      outputPaths,
    },
  };
}
