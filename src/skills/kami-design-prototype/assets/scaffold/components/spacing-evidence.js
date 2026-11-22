/**
 * Contextual measured micro-/macro-spacing evidence for catalog specimens.
 *
 * Each row declares a binding taken from actual authored CSS: the token name
 * is informational; the measured value comes from the live element. A row
 * either measures one CSS property on a selector scoped to the specimen or
 * the vertical box gap between two sibling selectors. Evidence is
 * documentation beside a real specimen, never an extra Atomic type, and it
 * never appears inside Preview content.
 */

const bindingsByRow = new WeakMap();

function parseLength(value, rootFontSizePx) {
  const text = String(value ?? '').trim();
  if (text === '0') return 0;
  if (text.endsWith('px')) {
    const px = Number.parseFloat(text);
    return Number.isFinite(px) ? px : null;
  }
  if (text.endsWith('rem')) {
    const rem = Number.parseFloat(text);
    return Number.isFinite(rem) && Number.isFinite(rootFontSizePx) ? rem * rootFontSizePx : null;
  }
  return null;
}

function formatPx(px) {
  return `${Math.round(px * 100) / 100}px`;
}

function makeChip(text, className = '') {
  const chip = document.createElement('code');
  chip.className = `technical-chip${className ? ` ${className}` : ''}`;
  chip.textContent = text;
  return chip;
}

/** The element a binding selector names: the specimen itself when it matches, else a descendant. */
export function resolveTarget(specimen, selector) {
  try {
    if (specimen.matches?.(selector)) return specimen;
    return specimen.querySelector(selector);
  } catch {
    return null;
  }
}

function measure(binding, specimen) {
  const doc = specimen.ownerDocument ?? document;
  if (binding.kind === 'property') {
    const target = resolveTarget(specimen, binding.target);
    if (!target) return { status: `Unavailable: no element matches ${binding.target}` };
    const style = doc.defaultView?.getComputedStyle(target);
    if (!style) return { status: 'Unavailable: no computed style' };
    const rootFontSizePx = doc.defaultView?.getComputedStyle(doc.documentElement)?.fontSize;
    const declared = binding.token
      ? parseLength(
          style.getPropertyValue(binding.token),
          Number.parseFloat(rootFontSizePx ?? '') || null,
        )
      : null;
    const measured = parseLength(
      style.getPropertyValue(binding.property),
      Number.parseFloat(rootFontSizePx ?? '') || null,
    );
    if (measured === null) return { status: `Unavailable: cannot measure ${binding.property}` };
    if (!binding.token) return { status: 'Unmapped', measured };
    if (declared === null)
      return { status: `Unavailable: token ${binding.token} is not a length`, measured };
    return {
      status:
        Math.abs(measured - declared) <= 0.5
          ? 'Matches declared value'
          : 'Differs from declared value',
      measured,
      declared,
    };
  }
  const from = resolveTarget(specimen, binding.from);
  const to = resolveTarget(specimen, binding.to);
  if (!from || !to) return { status: `Unavailable: missing ${!from ? binding.from : binding.to}` };
  if (from.parentElement !== to.parentElement)
    return { status: 'Unavailable: relationship elements are not siblings' };
  const fromRect = from.getBoundingClientRect();
  const toRect = to.getBoundingClientRect();
  if (!fromRect.height && !toRect.height) return { status: 'Unavailable: elements are hidden' };
  const measured = toRect.top - fromRect.bottom;
  if (!binding.token) return { status: 'Unmapped', measured };
  const parent = from.parentElement;
  const style = doc.defaultView?.getComputedStyle(parent);
  const declared = parseLength(
    style?.getPropertyValue(binding.token),
    Number.parseFloat(doc.defaultView?.getComputedStyle(doc.documentElement)?.fontSize ?? '') ||
      null,
  );
  if (declared === null)
    return {
      status: `Unavailable: token ${binding.token} is not a length on the parent`,
      measured,
    };
  return {
    status:
      Math.abs(measured - declared) <= 0.5
        ? 'Matches declared value'
        : 'Differs from declared value',
    measured,
    declared,
  };
}

export function appendSpacingEvidence(specimen, kind, rows) {
  if (!specimen || typeof specimen.appendChild !== 'function')
    throw new Error('appendSpacingEvidence requires a specimen element');
  if (kind !== 'micro' && kind !== 'macro')
    throw new Error(`Unknown spacing evidence kind: ${kind}`);
  if (!Array.isArray(rows) || rows.length === 0)
    throw new Error('appendSpacingEvidence requires non-empty rows');
  const doc = specimen.ownerDocument ?? document;
  const block = doc.createElement('div');
  block.className = 'specimen-spacing';
  block.dataset.spacingKind = kind;
  const heading = doc.createElement('p');
  heading.className = 'specimen-spacing-heading';
  heading.textContent =
    kind === 'micro'
      ? 'Micro-spacing (internal relationships)'
      : 'Macro-spacing (page/region composition)';
  block.append(heading);
  const list = doc.createElement('dl');
  list.className = 'specimen-spacing-list';
  for (const row of rows) {
    const binding =
      row.target !== undefined
        ? {
            kind: 'property',
            label: row.label,
            target: row.target,
            property: row.property,
            token: row.token,
          }
        : { kind: 'relation', label: row.label, from: row.from, to: row.to, token: row.token };
    const item = doc.createElement('div');
    item.className = 'specimen-spacing-row';
    const term = doc.createElement('dt');
    term.textContent = row.label;
    const definition = doc.createElement('dd');
    definition.className = 'specimen-spacing-values';
    const tokenChip = makeChip(binding.token ?? 'no token binding');
    const measuredChip = makeChip('measuring…');
    const declaredChip = makeChip(binding.token ? 'declared…' : 'declared n/a');
    const status = doc.createElement('span');
    status.className = 'specimen-spacing-status';
    status.textContent = 'measuring…';
    bindingsByRow.set(definition, {
      binding,
      specimen,
      tokenChip,
      measuredChip,
      declaredChip,
      status,
    });
    definition.append(tokenChip, measuredChip, declaredChip, status);
    item.append(term, definition);
    list.append(item);
  }
  block.append(list);
  specimen.append(block);
  return block;
}

export function refreshSpacingEvidence(root) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  for (const definition of root.querySelectorAll('.specimen-spacing-values')) {
    const entry = bindingsByRow.get(definition);
    if (!entry) continue;
    const result = measure(entry.binding, entry.specimen);
    entry.measuredChip.textContent =
      result.measured === undefined ? 'measured n/a' : formatPx(result.measured);
    entry.declaredChip.textContent =
      result.declared === undefined
        ? entry.binding.token
          ? 'declared n/a'
          : 'declared n/a'
        : formatPx(result.declared);
    entry.status.textContent = result.status;
  }
}
