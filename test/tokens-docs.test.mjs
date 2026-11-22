import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { AUDIT_PAIRS } from '../src/shared/roles.ts';
import { validateStyleSpec } from '../src/shared/spec.ts';

const SKILL = join(process.cwd(), 'src', 'skills', 'kami-design-tokens');
const REFS = join(SKILL, 'references');
const read = (...parts) =>
  readFileSync(join(...parts), 'utf8')
    .split('\r\n')
    .join('\n');

function tableRows(markdown, headerStart) {
  const lines = markdown.split('\n');
  const start = lines.findIndex((line) => line.startsWith(headerStart));
  assert.notEqual(start, -1, `table starting with "${headerStart}" exists`);
  const rows = [];
  for (let i = start + 2; i < lines.length && lines[i].startsWith('|'); i++) {
    rows.push(
      lines[i]
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
  }
  return rows;
}

test('the contrast role table accounts for every audited pair, by kind', () => {
  const rows = tableRows(read(REFS, 'contrast.md'), '| Role | Pairs audited | Count | Floors |');
  const documented = { text: 0, border: 0, decorative: 0 };
  for (const [, , count, floors] of rows) {
    const kind = floors.includes('not gated')
      ? 'decorative'
      : floors.startsWith('3.0')
        ? 'border'
        : 'text';
    documented[kind] += Number(count);
  }
  const audited = { text: 0, border: 0, decorative: 0 };
  for (const pair of AUDIT_PAIRS) audited[pair.kind ?? 'text'] += 1;
  assert.deepEqual(documented, audited);

  const contrast = read(REFS, 'contrast.md');
  assert.ok(contrast.includes(`${AUDIT_PAIRS.length} pairs per theme`));
  const table = rows.map((row) => row[1]).join(' ');
  const components = new Set(
    AUDIT_PAIRS.filter((pair) => pair.fg.startsWith('component.')).map(
      (pair) => pair.fg.split('.')[1],
    ),
  );
  for (const component of components) {
    assert.ok(table.includes(component), `the role table names the ${component} pairs`);
  }
});

test('installed instructions cite nothing that does not ship with the skill', () => {
  const files = [join(SKILL, 'SKILL.md'), ...readdirSync(REFS).map((name) => join(REFS, name))];
  for (const file of files) {
    const text = read(file);
    for (const banned of ['src/shared', 'src/cli', 'builder repo', 'ADR-', 'Socratic']) {
      assert.equal(text.includes(banned), false, `${file} mentions "${banned}"`);
    }
  }
});

test('step 1 passes the recorded paths to route and diagnose', () => {
  const skill = read(SKILL, 'SKILL.md');
  for (const command of ['route', 'diagnose']) {
    const line = skill.split('\n').find((entry) => entry.startsWith(`node <engine> ${command} `));
    assert.ok(line, `SKILL.md shows the ${command} command`);
    for (const flag of ['--root', '--tokens', '--build', '--spec']) {
      assert.ok(line.includes(flag), `${command} is shown with ${flag}`);
    }
  }
  assert.ok(read(REFS, 'diagnose-and-report.md').includes('--report'));
});

test('the documented recipe is valid and its field table covers the shipped example', () => {
  const tokenSystem = read(REFS, 'token-system.md');
  const start = tokenSystem.indexOf('{\n  "name": "brand-tokens"');
  assert.notEqual(start, -1, 'token-system.md shows a minimal recipe');
  const minimal = JSON.parse(tokenSystem.slice(start, tokenSystem.indexOf('\n```', start)));
  const result = validateStyleSpec(minimal);
  assert.equal(result.valid, true, result.errors.join('; '));

  const fields = tableRows(tokenSystem, '| Field | Required | Accepts |');
  const named = fields.map((row) => row[0]).join(' ');
  const example = JSON.parse(
    read(process.cwd(), 'src', 'shared', 'assets', 'tokens.config.example.json'),
  );
  for (const key of Object.keys(example)) {
    assert.ok(named.includes(`\`${key}`), `the recipe field table names ${key}`);
  }
  for (const [field, required] of fields) {
    if (required !== 'yes') continue;
    const key = field.replace(new RegExp('`', 'g'), '');
    const without = { ...minimal };
    delete without[key];
    assert.equal(validateStyleSpec(without).valid, false, `${key} is required by the validator`);
  }
  assert.ok(tokenSystem.includes('assets/tokens.config.example.json'));
});

test('the palette guidance is split and each half points at the other', () => {
  assert.ok(existsSync(join(REFS, 'palette-from-adjectives.md')));
  const adjectives = read(REFS, 'palette-from-adjectives.md');
  const structure = read(REFS, 'palette.md');
  assert.ok(adjectives.includes('## Style clusters'));
  assert.equal(structure.includes('## Style clusters'), false);
  assert.ok(structure.includes('buildHarmony') && structure.includes('nearestColorName'));
  assert.ok(adjectives.includes('(palette.md)'));
  assert.ok(structure.includes('(palette-from-adjectives.md)'));
});

test('token-system.md carries the appearance recipe the Routes table points at', () => {
  assert.ok(read(REFS, 'token-system.md').includes('## Adding an appearance'));
  assert.ok(read(SKILL, 'SKILL.md').includes('"Adding an appearance"'));
});
