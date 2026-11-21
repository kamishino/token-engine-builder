import assert from 'node:assert/strict';
import test from 'node:test';
import { loadStyleSpec } from '../src/shared/spec.ts';
import { planTokenFiles } from '../src/shared/token-plan.ts';

const EXAMPLE = 'src/shared/assets/tokens.config.example.json';

test('planTokenFiles writes category baselines then sparse theme overlays', () => {
  const spec = loadStyleSpec(EXAMPLE).spec;
  const files = planTokenFiles(spec);
  assert.deepEqual(
    files.map((file) => file.segments.join('/')),
    [
      'primitive/color.tokens.json',
      'primitive/typography.tokens.json',
      'primitive/spacing.tokens.json',
      'primitive/grid.tokens.json',
      'primitive/radius.tokens.json',
      'semantic/color.tokens.json',
      'semantic/spacing.tokens.json',
      'themes/dark/semantic/color.tokens.json',
      'themes/high-contrast/semantic/color.tokens.json',
    ],
  );

  const color = files[0].data;
  assert.equal(color.color.cerulean['500'].$type, 'color');
  assert.equal(color.color.neutral['500'].$type, 'color');
  assert.ok(color.color.feedback.success);
  assert.equal(color.color.cerulean['500'].$extensions['token-engine'].role, 'primary');
  assert.equal(color.color.amethyst['500'].$extensions['token-engine'].role, 'secondary');
  assert.equal(color.color.sky['500'].$extensions['token-engine'].role, 'accent');
  assert.equal(color.color.cerulean['700'].$extensions, undefined);
  assert.equal(color.color.neutral['500'].$extensions, undefined);
  assert.equal(color.color.feedback.success['500'].$extensions, undefined);

  const typography = files[1].data;
  assert.equal(typography['font-family'].sans.$value, spec.typography.fontFamily);
  assert.ok(typography['font-size'].base);

  const spacing = files[2].data;
  assert.ok(spacing.spacing['1']);

  const grid = files[3].data;
  assert.deepEqual(grid.grid.gutter.sm.$value, { value: 16, unit: 'px' });
  assert.deepEqual(grid.grid.gutter.md.$value, { value: 24, unit: 'px' });
  assert.deepEqual(grid.grid.gutter.lg.$value, { value: 32, unit: 'px' });

  const radius = files[4].data;
  assert.ok(radius.radius.md);

  const semanticColor = files[5].data;
  assert.equal(semanticColor.semantic.color.bg.canvas.$value, '{color.neutral.50}');
  const semanticLayout = files[6].data;
  assert.equal(semanticLayout.layout.inset.md.$value, '{spacing.4}');

  const dark = files[7].data;
  assert.equal(dark.semantic.color.bg.canvas.$value, '{color.neutral.950}');
  assert.equal(dark.semantic.color.bg.surface.$value, '{color.neutral.900}');
  assert.equal(dark.layout, undefined, 'identical layout tokens stay out of overlays');
  assert.equal(dark.semantic.color.text.primary.$value, '{color.neutral.50}');

  const highContrast = files[8].data;
  assert.equal(highContrast.semantic.color.border.default.$value, '{color.neutral.700}');
  assert.equal(highContrast.semantic.color.border.subtle.$value, '{color.neutral.500}');
});

test('planTokenFiles tracks compact spacing in raw grid gutters', () => {
  const spec = loadStyleSpec({
    ...loadStyleSpec(EXAMPLE).spec,
    spacingBasePx: 3,
    density: 'compact',
  }).spec;
  const files = planTokenFiles(spec);
  const grid = files.find((file) => file.segments.join('/') === 'primitive/grid.tokens.json').data;
  assert.deepEqual(grid.grid.gutter.sm.$value, { value: 10.5, unit: 'px' });
  assert.deepEqual(grid.grid.gutter.md.$value, { value: 15.75, unit: 'px' });
  assert.deepEqual(grid.grid.gutter.lg.$value, { value: 21, unit: 'px' });
});
