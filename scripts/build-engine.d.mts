export function listSkills(skillsDir: string): string[];
export function syncSkillPackages(
  sourceSkillsDir: string,
  outputDir: string,
  skillNames?: string[],
): void;
export function publishSkillPackages(
  stagingDir: string,
  outputDir: string,
  skillNames: string[],
  options?: { prune?: boolean },
): void;
export function discoverSkillEntries(skillsDir: string): Record<string, string>;
export function discoverScriptEntries(
  skillsDir: string,
  only?: string[],
): { scriptEntries: Array<{ skill: string; script: string }>; uniqueSkills: string[] };
export function computePackageHash(packageRoot: string): string;
export function readBuildStamp(
  root: string,
  skill: string,
): { builtAt: number; artifactHash: string } | null;
export function writeBuildStamp(
  root: string,
  skill: string,
): { builtAt: number; artifactHash: string };
export function isSkillStale(skill: string, options: { root: string }): boolean;
