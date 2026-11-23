/**
 * Command dispatch table: one adapter per declared command key.
 */
import type { CommandKey } from '../shared/cli-flags.js';
import { runAudit } from './commands/audit.js';
import { runBuild } from './commands/build.js';
import { runDiagnose } from './commands/diagnose.js';
import { runExtract } from './commands/extract.js';
import { runFigma } from './commands/figma.js';
import { runGenerate } from './commands/generate.js';
import { runInit } from './commands/init.js';
import { runInstall } from './commands/install.js';
import { runRoute } from './commands/route.js';
import { runScaffold } from './commands/scaffold.js';
import { runSync } from './commands/sync.js';

export const COMMAND_RUNNERS: Record<CommandKey, (argv: string[]) => number | Promise<number>> = {
  sync: runSync,
  init: runInit,
  audit: runAudit,
  build: runBuild,
  extract: runExtract,
  generate: runGenerate,
  scaffold: runScaffold,
  install: runInstall,
  route: runRoute,
  diagnose: runDiagnose,
  figma: runFigma,
};
