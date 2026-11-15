// Pure modular-scale calculator; no DOM, no persistence.
const ROLES = [
  'display',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'body',
  'body-lg',
  'body-sm',
  'label',
  'note',
];
function finite(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value))
    throw new RangeError(`${name} must be a finite number`);
}
export function calculateTypeScale({
  basePx = 16,
  ratio = 1.2,
  headingLeading = 1.2,
  bodyLeading = 1.5,
} = {}) {
  finite(basePx, 'basePx');
  finite(ratio, 'ratio');
  finite(headingLeading, 'headingLeading');
  finite(bodyLeading, 'bodyLeading');
  if (basePx < 12 || basePx > 24) throw new RangeError('basePx must be 12..24');
  if (ratio < 1.067 || ratio > 1.333) throw new RangeError('ratio must be 1.067..1.333');
  if (headingLeading < 1.05 || headingLeading > 1.6)
    throw new RangeError('headingLeading must be 1.05..1.6');
  if (bodyLeading < 1.3 || bodyLeading > 2.0) throw new RangeError('bodyLeading must be 1.3..2.0');
  const B = basePx;
  const round1 = (v) => Math.round(v * 10) / 10;
  const sizes = {
    body: B,
    'body-lg': B * ratio,
    h6: B,
    h5: B * ratio,
    h4: B * ratio ** 2,
    h3: B * ratio ** 3,
    h2: B * ratio ** 4,
    h1: B * ratio ** 5,
    display: B * ratio ** 6,
  };
  const small = Math.max(12, B / ratio);
  sizes['body-sm'] = small;
  sizes.label = small;
  sizes.note = small;
  const result = {};
  for (const role of ROLES) {
    const sizePx = round1(sizes[role]);
    const factor = ['display', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(role)
      ? headingLeading
      : bodyLeading;
    const leadingPx = Math.ceil((sizePx * factor) / 4) * 4;
    result[role] = { sizePx, leadingPx };
  }
  return result;
}
export function typeScalePatches(scale) {
  const patches = [];
  for (const [role, { sizePx, leadingPx }] of Object.entries(scale)) {
    patches.push({
      path: `primitive.type.size.${role}`,
      $type: 'dimension',
      $value: { value: sizePx, unit: 'px' },
    });
    patches.push({
      path: `primitive.type.leading.${role}`,
      $type: 'dimension',
      $value: { value: leadingPx, unit: 'px' },
    });
  }
  return patches;
}
function familyArray(css) {
  if (Array.isArray(css)) return [...css];
  return String(css)
    .split(',')
    .map((part) => part.trim().replace(/^'|'$/g, '').replace(/^"|"$/g, ''))
    .filter(Boolean);
}
export function fontPairingPatches(trial) {
  return [
    {
      path: 'primitive.type.font.display',
      $type: 'fontFamily',
      $value: familyArray(trial.display),
    },
    { path: 'primitive.type.font.body', $type: 'fontFamily', $value: familyArray(trial.body) },
    { path: 'primitive.type.weight.semibold', $type: 'fontWeight', $value: Number(trial.headline) },
  ];
}
