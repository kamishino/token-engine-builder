import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { dtcgToOklch } from '../src/shared/colors.ts';
import {
  calculateOklchRamp,
  contrastStatus,
  formatColor,
  formatRampLabel,
  inspectColor,
  rampBaseOf,
} from '../src/workbench/workbench-colors.ts';
import { calculateGrid } from '../src/workbench/workbench-grid.ts';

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
test('calculateOklchRamp is monotonic with exact anchor', () => {
  const ramp = calculateOklchRamp(
    { l: 0.6, c: 0.1, h: 250, alpha: 1 },
    { lightnessMin: 0.05, lightnessMax: 0.98, clampSrgb: false },
  );
  assert.equal(ramp.length, 11);
  assert.deepEqual(
    ramp.map((s) => s.step),
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
  );
  for (let i = 1; i < ramp.length; i += 1)
    assert.ok(ramp[i - 1].source.l > ramp[i].source.l, 'L must decrease');
  const anchor = ramp.find((s) => s.step === 500);
  assert.equal(anchor.source.l, 0.6);
  assert.equal(anchor.source.c, 0.1);
  assert.equal(anchor.css, 'oklch(60% 0.1 250deg)');
  for (const stop of ramp) {
    assert.equal(stop.source.c, 0.1);
    assert.equal(stop.source.h, 250);
  }
  assert.ok(Math.abs(ramp[0].source.l - 0.98) < 1e-9);
  assert.ok(Math.abs(ramp[10].source.l - 0.05) < 1e-9);
  assert.match(anchor.hex, /^#[0-9A-F]{6}$/);
});
test('calculateOklchRamp clamp reduces chroma only', () => {
  const ramp = calculateOklchRamp(
    { l: 0.7, c: 0.35, h: 30, alpha: 1 },
    { lightnessMin: 0.05, lightnessMax: 0.98, clampSrgb: true },
  );
  const anchor = ramp.find((s) => s.step === 500);
  assert.equal(anchor.clamped, true);
  assert.ok(anchor.effective.c < anchor.source.c);
  assert.ok(Math.abs(anchor.effective.l - anchor.source.l) < 1e-3);
  assert.ok(Math.abs(anchor.effective.h - anchor.source.h) < 0.1);
  assert.equal(anchor.inSrgb, true);
});
test('calculateOklchRamp rejects invalid inputs', () => {
  const good = { l: 0.6, c: 0.1, h: 250 };
  const opts = { lightnessMin: 0.05, lightnessMax: 0.98, clampSrgb: false };
  assert.throws(() => calculateOklchRamp({ ...good, l: 1.5 }, opts), RangeError);
  assert.throws(() => calculateOklchRamp({ ...good, c: -0.1 }, opts), RangeError);
  assert.throws(() => calculateOklchRamp(good, { ...opts, lightnessMin: 0.7 }), RangeError);
  assert.throws(() => calculateOklchRamp(good, { ...opts, baseStep: 50 }), RangeError);
  assert.throws(() => calculateOklchRamp(good, { ...opts, baseStep: 950 }), RangeError);
  assert.throws(() => calculateOklchRamp(good, { ...opts, baseStep: 123 }), RangeError);
  assert.throws(() => calculateOklchRamp({ ...good, l: Number.NaN }, opts), RangeError);
});
test('calculateOklchRamp off/on is idempotent from source', () => {
  const anchor = { l: 0.7, c: 0.35, h: 30, alpha: 1 };
  const opts = { lightnessMin: 0.05, lightnessMax: 0.98 };
  const off1 = calculateOklchRamp(anchor, { ...opts, clampSrgb: false });
  const on = calculateOklchRamp(anchor, { ...opts, clampSrgb: true });
  const off2 = calculateOklchRamp(anchor, { ...opts, clampSrgb: false });
  assert.deepEqual(off1, off2);
  assert.ok(on.some((s) => s.clamped));
  assert.ok(off1.every((s) => !s.clamped));
});
test('scaffold brand tokens follow the generator policy from the 500 anchor', () => {
  const tokens = JSON.parse(
    readFileSync(
      'src/skills/kami-design-prototype/assets/scaffold/tokens/sandbox/primitive.tokens.json',
      'utf8',
    ),
  );
  const brand = tokens.primitive.color.brand;
  const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
  const expected = calculateOklchRamp(dtcgToOklch(brand['500'].$value), {
    baseStep: 500,
    lightnessMin: 0.05,
    lightnessMax: 0.98,
    clampSrgb: true,
  });
  let previousL = Number.POSITIVE_INFINITY;
  const hexes = new Set();
  for (let i = 0; i < steps.length; i += 1) {
    const stored = dtcgToOklch(brand[String(steps[i])].$value);
    assert.ok(stored.l < previousL, `step ${steps[i]} L decreases`);
    previousL = stored.l;
    assert.ok(
      Math.abs(stored.l - expected[i].effective.l) < 1e-6,
      `step ${steps[i]} L matches generator`,
    );
    assert.ok(
      Math.abs(stored.c - expected[i].effective.c) < 1e-6,
      `step ${steps[i]} C matches generator`,
    );
    assert.ok(
      Math.abs(stored.h - expected[i].effective.h) < 1e-4,
      `step ${steps[i]} H matches generator`,
    );
    hexes.add(expected[i].hex);
  }
  assert.equal(hexes.size, 11, 'all displayed brand stops are distinct');
  assert.equal(expected.find((s) => s.step === 500).hex, '#FFCD70');
});

test('rampBaseOf reads the recorded base step', () => {
  assert.deepEqual(rampBaseOf(undefined, 'brand'), { base: 500, error: '' });
  assert.deepEqual(rampBaseOf({ rampBaseBrand: '' }, 'brand'), { base: 500, error: '' });
  assert.deepEqual(rampBaseOf({ rampBaseBrand: '400' }, 'brand'), { base: 400, error: '' });
  assert.deepEqual(rampBaseOf({ rampBaseBrand: '450' }, 'brand'), {
    base: null,
    error: 'Invalid recorded base step 450 for family brand; no step highlighted',
  });
});
