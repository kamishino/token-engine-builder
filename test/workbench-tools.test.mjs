import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateGrid } from '../src/shared/workbench-grid.ts';
import {
  contrastStatus,
  createRamp,
  formatColor,
  formatRampLabel,
  inspectColor,
} from '../src/skills/prototype-workbench/scripts/color-tools.ts';

test('calculateGrid solves the overall-width equation', () => {
  assert.deepEqual(calculateGrid(1140, 12, 24), {
    overallWidth: 1140,
    columns: 12,
    columnWidth: 73,
    gutterWidth: 24,
  });
  assert.deepEqual(calculateGrid(1080, 3, 24), {
    overallWidth: 1080,
    columns: 3,
    columnWidth: 344,
    gutterWidth: 24,
  });
  assert.deepEqual(calculateGrid(960, 8, 16), {
    overallWidth: 960,
    columns: 8,
    columnWidth: 106,
    gutterWidth: 16,
  });
  assert.equal(calculateGrid(100, 3, 10).columnWidth, 80 / 3);
  assert.equal(calculateGrid(280, 1, 0).columnWidth, 280);
});

test('calculateGrid rejects unusable geometry', () => {
  for (const args of [
    [0, 12, 24],
    [100, 0, 24],
    [100, 1.5, 24],
    [100, 3, -1],
    [40, 3, 24],
  ]) {
    assert.throws(() => calculateGrid(...args), RangeError);
  }
});

test('inspectColor round-trips the existing palette anchors', () => {
  assert.deepEqual(inspectColor('#ffffff'), {
    hex: '#fff',
    oklch: 'oklch(100% 0 0deg)',
    rgb: 'rgb(100% 100% 100%)',
    alpha: 1,
  });
  assert.equal(inspectColor('#111827').hex.toLowerCase(), '#111827');
  assert.equal(inspectColor('oklch(70% 0.15 250deg)').hex.length, 7);
});

test('contrastStatus classifies raw WCAG normal-text ratios', () => {
  const blackWhite = contrastStatus('#000000', '#ffffff');
  assert.ok(Math.abs(blackWhite.ratio - 21) < 0.001);
  assert.equal(blackWhite.aa, true);
  assert.equal(blackWhite.aaa, true);
  const identical = contrastStatus('#111827', '#111827');
  assert.equal(identical.ratio, 1);
  assert.equal(identical.aa, false);
  assert.equal(contrastStatus('#777777', '#ffffff').aa, false);
  assert.equal(contrastStatus('#767676', '#ffffff').aa, true);
  assert.throws(
    () => contrastStatus('rgba(17, 24, 39, 0.5)', '#ffffff'),
    /^RangeError: Contrast requires opaque colors$/,
  );
  const preAlpha = formatColor('rgba(255, 0, 0, 0.5)', 'rgb');
  assert.ok(preAlpha.includes('50%') || preAlpha.includes('0.5'));
});

test('createRamp preserves engine step labels and legible stop values', () => {
  const eleven = createRamp('#ffcd70', 11);
  assert.deepEqual(
    eleven.map(({ step }) => step),
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
  );
  assert.equal(eleven[5].hex.toLowerCase(), '#ffcd70');
  assert.deepEqual(
    createRamp('#ffcd70', 5).map(({ step }) => step),
    [100, 300, 500, 700, 900],
  );
  assert.deepEqual(
    createRamp('#ffcd70', 9).map(({ step }) => step),
    [100, 200, 300, 400, 500, 600, 700, 800, 900],
  );
  assert.equal(createRamp('#ffcd70', 11)[5].rgb.includes('rgb('), true);
  assert.throws(() => createRamp('#ffcd70', 6), RangeError);
});
test('formatColor renders every requested space through the shared engine', () => {
  const alphaRgb = formatColor('rgba(255, 0, 0, 0.5)', 'rgb');
  const alphaOklch = formatColor(alphaRgb, 'oklch');
  assert.match(alphaOklch, /\/ 50%\)$/);
});

test('formatRampLabel renders compact ramp channels', () => {
  assert.equal(formatRampLabel('#ff0000', 'rgb'), '255 0 0');
  assert.equal(formatRampLabel('red', 'rgb'), '255 0 0');
  assert.equal(formatRampLabel('oklch(70% 0.15 250deg)', 'oklch'), '70% 0.15 250°');
  assert.equal(formatRampLabel('rgba(255, 0, 0, 0.5)', 'rgb'), '255 0 0 / 50%');
  assert.equal(formatRampLabel('rgba(255, 0, 0, 0.5)', 'oklch').endsWith(' / 50%'), true);
  assert.equal(formatRampLabel('#ffcd70', 'hex'), '#FFCD70');
  assert.equal(formatRampLabel('#ffcd70'), '#FFCD70');
});

test('formatRampLabel normalizes hue and achromatic colors', () => {
  assert.equal(formatRampLabel('oklch(70% 0.15 -110deg)', 'oklch'), '70% 0.15 250°');
  assert.equal(formatRampLabel('oklch(70% 0.15 610deg)', 'oklch'), '70% 0.15 250°');
  assert.equal(formatRampLabel('oklch(50% 0 250deg)', 'oklch'), '50% 0 0°');
  assert.equal(formatRampLabel('oklch(50% 0 0deg)', 'oklch'), '50% 0 0°');
  assert.equal(formatRampLabel('oklch(70.04% 0.1504 250.04deg)', 'oklch'), '70% 0.15 250°');
  assert.equal(formatRampLabel('oklch(0% 0 0deg)', 'oklch'), '0% 0 0°');
});

test('formatRampLabel rejects invalid colors and formats like formatColor', () => {
  assert.throws(() => formatRampLabel('not-a-color', 'rgb'));
  assert.throws(() => formatRampLabel('#ff0000', 'hsl'), RangeError);
  assert.throws(() => formatColor('#ff0000', 'hsl'), RangeError);
});
