import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { runLint } from '../scripts/lint-skills.mjs';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

test('runLint on repo root returns zero failures', () => {
  const failures = runLint({ root: repoRoot });
  assert.deepEqual(failures, []);
});

test('runLint reports missing frontmatter in SKILL.md', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-test-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    mkdirSync(skillDir, { recursive: true });
    writeFileSync(join(skillDir, 'SKILL.md'), '# No frontmatter', 'utf8');

    const failures = runLint({ root: dir });
    assert.ok(failures.some((f) => f.includes('demo: missing frontmatter block')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports version drift between plugin.json and package.json', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-version-'));
  try {
    const claudeDir = join(dir, '.claude');
    mkdirSync(claudeDir, { recursive: true });
    writeFileSync(join(claudeDir, 'plugin.json'), '{"version":"0.9.0"}', 'utf8');
    writeFileSync(join(dir, 'package.json'), '{"version":"1.0.0"}', 'utf8');

    const failures = runLint({ root: dir });
    assert.ok(failures.some((f) => f.includes('plugin.json: version "0.9.0" drifted')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports a <...-root> command without the literal-execution guard', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-guard-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    mkdirSync(skillDir, { recursive: true });
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      `---\nname: demo\ndescription: 'Demo'\nlicense: MIT\ncompatibility: Node.js >=22.12\nallowed-tools: 'Bash Read'\n---\n\nnode <skill-root>/scripts/tool.mjs\n`,
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(failures.some((f) => f.includes('literal-execution guard')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

function makeValidSkill(skillDir, name = 'demo') {
  mkdirSync(join(skillDir, 'agents'), { recursive: true });
  writeFileSync(
    join(skillDir, 'agents', 'openai.yaml'),
    'interface:\n  display_name: Demo\n',
    'utf8',
  );
  writeFileSync(
    join(skillDir, 'SKILL.md'),
    `---
name: ${name}
description: 'Valid Demo'
license: MIT
compatibility: ">=node-22.12"
allowed-tools: "Bash Read"
---

# Demo

## Architecture: Seams and Decoupling

Interface and implementation.

## Rules

- Keep the contract.

## 1. First Step

Do something.

**Done when**: Completed.

## Pre-Yield Checklist

- [ ] Check something.
`,
    'utf8',
  );
}

test('runLint reports disallowed frontmatter key', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-key-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      `---\nname: demo\ndescription: 'Demo'\nlicense: MIT\ncompatibility: ">=node-22.12"\nallowed-tools: "Bash Read"\ndeprecated: "Use something else"\n---\n\n## Rules\n\n- Rule.\n\n## 1. Step\n\n**Done when**: done.\n\n## Pre-Yield Checklist\n- [ ] done\n`,
      'utf8',
    );
    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) => f.includes('frontmatter key "deprecated" is not in the allowed keys')),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports invalid license or compatibility format', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-lic-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      `---\nname: demo\ndescription: 'Demo'\nlicense: Apache-2.0\ncompatibility: Node.js >=22.12\nallowed-tools: "Bash Read"\n---\n\n## Rules\n\n- Rule.\n\n## 1. Step\n\n**Done when**: done.\n\n## Pre-Yield Checklist\n- [ ] done\n`,
      'utf8',
    );
    const failures = runLint({ root: dir });
    assert.ok(failures.some((f) => f.includes('license must be "MIT"')));
    assert.ok(failures.some((f) => f.includes('compatibility must be ">=node-22.12"')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports broken relative link target', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-link-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      `---\nname: demo\ndescription: 'Demo'\nlicense: MIT\ncompatibility: ">=node-22.12"\nallowed-tools: "Bash Read"\n---\n\n## Rules\n\n- Rule.\n\n## 1. Step\n\nSee [broken](references/nonexistent.md).\n\n**Done when**: done.\n\n## Pre-Yield Checklist\n- [ ] done\n`,
      'utf8',
    );
    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) =>
        f.includes('relative link target "references/nonexistent.md" does not exist on disk'),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports missing agents/openai.yaml and forbidden README.md', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-files-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    rmSync(join(skillDir, 'agents', 'openai.yaml'));
    writeFileSync(join(skillDir, 'README.md'), '# Readme', 'utf8');
    const failures = runLint({ root: dir });
    assert.ok(failures.some((f) => f.includes('agents/openai.yaml is missing')));
    assert.ok(failures.some((f) => f.includes('README.md in skill directory is forbidden')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports plugin.json skills mismatch', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-plugin-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const claudeDir = join(dir, '.claude');
    mkdirSync(claudeDir, { recursive: true });
    writeFileSync(
      join(claudeDir, 'plugin.json'),
      '{"version":"1.0.0","skills":[{"name":"other"}]}',
      'utf8',
    );
    writeFileSync(join(dir, 'package.json'), '{"version":"1.0.0"}', 'utf8');
    const failures = runLint({ root: dir });
    assert.ok(failures.some((f) => f.includes('does not match src/skills')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports orphan reference file not linked in SKILL.md', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-orphan-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const refsDir = join(skillDir, 'references');
    mkdirSync(refsDir, { recursive: true });
    writeFileSync(
      join(refsDir, 'extra.md'),
      '# Extra reference\n\nRead when checking orphan detection.\n',
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) =>
        f.includes('orphan reference file not linked in SKILL.md: "references/extra.md"'),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports linked reference containing forbidden style-spec literal', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-ref-literal-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const refsDir = join(skillDir, 'references');
    mkdirSync(refsDir, { recursive: true });
    writeFileSync(
      join(refsDir, 'doc.md'),
      '# Doc\n\nRead when checking literals.\n\nUse style-spec for settings.\n',
      'utf8',
    );

    // Link reference in SKILL.md to avoid orphan error
    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      skillContent.replace(
        'Interface and implementation.',
        'See [references/doc.md](references/doc.md).',
      ),
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) =>
        f.includes('references/doc.md contains forbidden stale literal "style-spec"'),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports invalid CLI flag documented for command in kami-design-tokens', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-rev-parity-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'kami-design-tokens');
    makeValidSkill(skillDir, 'kami-design-tokens');
    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      `${skillContent}\nRun \`token-engine.mjs audit --bogus-flag\` here.\n`,
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) =>
        f.includes('invalid flag "--bogus-flag" documented for command "audit"'),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports forbidden Silent Triage literal in a linked reference', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-ref-silent-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const refsDir = join(skillDir, 'references');
    mkdirSync(refsDir, { recursive: true });
    writeFileSync(
      join(refsDir, 'doc.md'),
      '# Doc\n\nRead during Phase 1 (Silent Triage) here.\n',
      'utf8',
    );

    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      skillContent.replace(
        'Interface and implementation.',
        'See [references/doc.md](references/doc.md).',
      ),
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) =>
        f.includes('references/doc.md contains forbidden stale literal "Silent Triage"'),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint accepts an ordinary four-step skill with template resources and a valid sidecar', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-ordinary-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    mkdirSync(join(skillDir, 'agents'), { recursive: true });
    mkdirSync(join(skillDir, 'assets', 'templates'), { recursive: true });
    writeFileSync(
      join(skillDir, 'agents', 'openai.yaml'),
      'interface:\n  display_name: Demo\n',
      'utf8',
    );
    writeFileSync(join(skillDir, 'assets', 'templates', 'index.html'), '<!doctype html>\n', 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      `---
name: demo
description: 'Ordinary Demo'
license: MIT
compatibility: ">=node-22.12"
allowed-tools: "Bash Read"
---

# Demo

## Rules

- Keep it ordinary.

## 1. Understand

**Done when**: Understood.

## 2. Build

**Done when**: Built.

## 3. Show

**Done when**: Shown.

## 4. Iterate

**Done when**: Iterated.

Template: [assets/templates/index.html](assets/templates/index.html).
`,
      'utf8',
    );
    assert.deepEqual(runLint({ root: dir }), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint still fails malformed frontmatter and broken links for an ordinary skill', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-ordinary-bad-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    mkdirSync(join(skillDir, 'agents'), { recursive: true });
    mkdirSync(join(skillDir, 'assets', 'templates'), { recursive: true });
    writeFileSync(
      join(skillDir, 'agents', 'openai.yaml'),
      'interface:\n  display_name: Demo\n',
      'utf8',
    );
    writeFileSync(join(skillDir, 'assets', 'templates', 'index.html'), '<!doctype html>\n', 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      `---
name: demo
description: 'Ordinary Demo'
license: Apache-2.0
compatibility: ">=node-22.12"
allowed-tools: "Bash Read"
---

# Demo

## 1. Understand

See [missing](assets/templates/missing.html).
`,
      'utf8',
    );
    const failures = runLint({ root: dir });
    assert.ok(failures.some((f) => f.includes('license must be "MIT"')));
    assert.ok(
      failures.some((f) =>
        f.includes('relative link target "assets/templates/missing.html" does not exist on disk'),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint rejects a workspace-first skill missing the entry section', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-workspace-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'kami-design-guide');
    makeValidSkill(skillDir, 'kami-design-guide');

    const failures = runLint({ root: dir });
    assert.ok(failures.some((f) => f.includes('kami-design-guide: missing "## Workspace first"')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint rejects a workspace-first skill missing the shared entry resource', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-workspace-res-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'kami-design-tokens');
    makeValidSkill(skillDir, 'kami-design-tokens');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      `${readFileSync(join(skillDir, 'SKILL.md'), 'utf8')}\n## Workspace first\n\nRead \`templates/design-workspace/entry.md\` before acting.\n`,
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(failures.some((f) => f.includes('shared workspace entry procedure is missing')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint accepts a workspace-first skill with the entry section and shared resource', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-workspace-ok-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'kami-design-guide');
    makeValidSkill(skillDir, 'kami-design-guide');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      `${readFileSync(join(skillDir, 'SKILL.md'), 'utf8')}\n## Workspace first\n\nRead \`templates/design-workspace/entry.md\` before acting.\n`,
      'utf8',
    );
    const sharedDir = join(dir, 'src', 'shared', 'templates', 'design-workspace');
    mkdirSync(sharedDir, { recursive: true });
    writeFileSync(join(sharedDir, 'entry.md'), '# Workspace first\n', 'utf8');

    const failures = runLint({ root: dir });
    assert.ok(failures.every((f) => !f.includes('Workspace first')));
    assert.ok(failures.every((f) => !f.includes('workspace entry procedure')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports "procedure above" placed before the Workspace first heading', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-wf-position-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      skillContent.replace(
        'Interface and implementation.',
        'Resolve the hub through the Workspace first procedure above.\n\n## Workspace first\n\nDo the workspace thing.',
      ),
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) =>
        f.includes(
          '"Workspace first procedure above" appears before the "## Workspace first" section',
        ),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports a reference citing a step title that differs from SKILL.md', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-step-cite-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const refsDir = join(skillDir, 'references');
    mkdirSync(refsDir, { recursive: true });
    writeFileSync(join(refsDir, 'doc.md'), '# Doc\nRead during Step 1 (Wrong Title).\n', 'utf8');
    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      skillContent.replace(
        'Interface and implementation.',
        'See [references/doc.md](references/doc.md).',
      ),
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) =>
        f.includes(
          'references/doc.md: cites "Step 1 (Wrong Title)" but SKILL.md step 1 is "First Step"',
        ),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint accepts a matching step citation and Workspace first direction', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-cite-ok-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const refsDir = join(skillDir, 'references');
    mkdirSync(refsDir, { recursive: true });
    writeFileSync(join(refsDir, 'doc.md'), '# Doc\nRead during Step 1 (First Step).\n', 'utf8');
    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      skillContent.replace(
        'Interface and implementation.',
        'Resolve the hub through the Workspace first procedure below. See [references/doc.md](references/doc.md).\n\n## Workspace first\n\nDo the workspace thing.',
      ),
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(failures.every((f) => !f.includes('Workspace first procedure')));
    assert.ok(failures.every((f) => !f.includes('cites')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports a description over the tier-1 budget', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-desc-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      skillContent.replace("description: 'Valid Demo'", `description: '${'x'.repeat(301)}'`),
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) => f.includes('description is 301 characters; the tier-1 budget is 300')),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports a SKILL.md body over the tier-2 budget', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-body-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(join(skillDir, 'SKILL.md'), `${skillContent}\n${'word '.repeat(1201)}`, 'utf8');

    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) =>
        f.includes('words; the tier-2 budget is 1200 (move conditional content to references/)'),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports a reference without a "Read when" opener', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-read-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const refsDir = join(skillDir, 'references');
    mkdirSync(refsDir, { recursive: true });
    writeFileSync(join(refsDir, 'plain.md'), '# Plain\n\nThis opens with prose.\n', 'utf8');
    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      skillContent.replace(
        'Interface and implementation.',
        'See [references/plain.md](references/plain.md).',
      ),
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) =>
        f.includes('references/plain.md: must open with a "Read when ..." line'),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports a reference over 100 lines without a Contents list', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-contents-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const refsDir = join(skillDir, 'references');
    mkdirSync(refsDir, { recursive: true });
    writeFileSync(
      join(refsDir, 'long.md'),
      ['# Long', '', 'Read when checking the contents rule.', ...Array(98).fill('line')].join('\n'),
      'utf8',
    );
    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      skillContent.replace(
        'Interface and implementation.',
        'See [references/long.md](references/long.md).',
      ),
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) =>
        f.includes(
          'references/long.md: is 101 lines; references over 100 lines need a "## Contents" list',
        ),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports a SKILL.md without a Rules section', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-rules-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      skillContent.replace('## Rules\n\n- Keep the contract.\n\n', ''),
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(failures.some((f) => f.includes('missing "## Rules" section')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports a numbered step without a Done when line', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-donewhen-'));
  try {
    const skillDir = join(dir, 'src', 'skills', 'demo');
    makeValidSkill(skillDir);
    const skillContent = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    writeFileSync(
      join(skillDir, 'SKILL.md'),
      skillContent.replace('**Done when**: Completed.\n\n', ''),
      'utf8',
    );

    const failures = runLint({ root: dir });
    assert.ok(failures.some((f) => f.includes('step "1. First Step" has no "**Done when**" line')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runLint reports a shared entry.md over the 600-word budget once', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-entry-'));
  try {
    const sharedDir = join(dir, 'src', 'shared', 'templates', 'design-workspace');
    mkdirSync(sharedDir, { recursive: true });
    writeFileSync(join(sharedDir, 'entry.md'), `${'entry '.repeat(601)}\n`, 'utf8');

    const failures = runLint({ root: dir });
    assert.ok(
      failures.some((f) =>
        f.includes(
          'shared entry.md is 601 words; its budget is 600 (move detail to conventions.md)',
        ),
      ),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
