import type { ExitCode } from '../../../../shared/exit-codes.js';

/** Error carrying a CLI exit code for the workspace explorer. */
export class WorkspaceExplorerError extends Error {
  readonly code: ExitCode;

  constructor(code: ExitCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.code = code;
  }
}
