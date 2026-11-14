import { calculateOklchRamp, contrastStatus, formatColor, formatRampLabel, inspectColor } from './color-tools.mjs';
import {
  createFormControl,
  renderButton,
  renderCard,
  renderCollection,
  renderForms,
  renderOverviewControls,
} from './demo.js';
import { FONT_TRIALS, getFontTrial } from './font-trials.js';
import { gridGeometry, renderGridGuides } from './grid-guides.js';
import { createIcon } from './icons.js';
import { createTrialSession } from './trial-session.js';
import { calculateTypeScale, fontPairingDeclarations, typeScaleDeclarations } from './type-trials.js';

renderButton(document.querySelector('#button-specimen'));
renderCard(document.querySelector('#card-specimen'));
renderCollection(document.querySelector('#collection-specimen'), 'h3');
for (const variant of ['secondary', 'inverted', 'outlined'])
  renderButton(document.querySelector(`#button-${variant}`), variant);
renderForms(document.querySelector('#forms-specimen'));
const overviewControls = document.querySelector('#overview-controls');
const overviewType = overviewControls.querySelector('.overview-type');
renderOverviewControls(overviewControls);
overviewControls.prepend(overviewType);
const micro = document.querySelector('#spacing-micro');
const microButton = document.createElement('button');
microButton.type = 'button';
microButton.className = 'sample-button spacing-icon-control';
microButton.setAttribute('aria-pressed', 'false');
microButton.append(createIcon('check'), document.createTextNode('Select example'));
microButton.addEventListener('click', () =>
  microButton.setAttribute(
    'aria-pressed',
    String(microButton.getAttribute('aria-pressed') !== 'true'),
  ),
);
micro.append(
  microButton,
  createFormControl({
    id: 'spacing-field',
    label: 'Field group',
    help: 'Label and help share micro-spacing.',
  }),
);

const root = document.querySelector('#design-system');
const frame = document.querySelector('#preview-frame');
const dialog = document.querySelector('#trial-dialog');
let lastInvoker = null;

function token(role) {
  return getComputedStyle(root).getPropertyValue(role).trim();
}

function refreshSpacing() {
  const body = document.querySelector('#spacing-scale-rows');
  if (body && !body.dataset.built) {
    body.dataset.built = 'true';
    for (let level = 1; level <= 64; level += 1) {
      const tokenName = `--sandbox-semantic-spacing-${level}`;
      const row = document.createElement('tr');
      const nameCell = document.createElement('td');
      nameCell.append(technicalChip(`spacing-${level}`));
      const valueCell = document.createElement('td');
      valueCell.dataset.spaceFor = tokenName;
      valueCell.textContent = '-';
      const barCell = document.createElement('td');
      const bar = document.createElement('span');
      bar.className = 'space-bar';
      bar.dataset.spaceBar = tokenName;
      barCell.append(bar);
      row.append(nameCell, valueCell, barCell);
      body.append(row);
    }
  }
  for (const cell of document.querySelectorAll('[data-space-for]')) {
    const value = token(cell.dataset.spaceFor);
    cell.replaceChildren(value ? technicalChip(value) : document.createTextNode(`Missing token: ${cell.dataset.spaceFor}`));
  }
  for (const bar of document.querySelectorAll('[data-space-bar]')) {
    const value = token(bar.dataset.spaceBar);
    bar.style.width = value;
    bar.style.display = value ? '' : 'none';
  }
  const control = document.querySelector('.spacing-icon-control');
  document.querySelector('#spacing-micro-readout').textContent =
    `Icon gap ${getComputedStyle(control).columnGap}; field gap ${token('--sandbox-semantic-micro-field-gap')}; control inset ${token('--sandbox-semantic-micro-control-inset-block')} / ${token('--sandbox-semantic-micro-control-inset-inline')}`;
  const macro = document.querySelector('#spacing-macro');
  const regions = macro.children;
  const gap = regions[1].getBoundingClientRect().top - regions[0].getBoundingClientRect().bottom;
  document.querySelector('#spacing-macro-readout').textContent =
    `Section gap ${measurementValue(gap)}; container gutter ${getComputedStyle(macro).paddingLeft}; declared ${token('--sandbox-semantic-macro-section-gap')} / ${token('--sandbox-semantic-macro-container-gutter')}`;
}

function refreshTypeReadouts() {
  for (const cell of document.querySelectorAll('[data-type-for]')) {
    const style = getComputedStyle(document.querySelector(cell.dataset.typeFor));
    const family = style.fontFamily.split(',')[0].replaceAll('"', '').replaceAll("'", '').trim();
    cell.replaceChildren(technicalChip(family), document.createTextNode(' '), technicalChip(style.fontWeight));
  }
  for (const cell of document.querySelectorAll('[data-size-for]')) {
    const style = getComputedStyle(document.querySelector(cell.dataset.sizeFor));
    cell.replaceChildren(technicalChip(style.fontSize), document.createTextNode(' / '), technicalChip(style.lineHeight));
    const specimen = document.querySelector(cell.dataset.sizeFor);
    const suffix = specimen.id.replace('sample-', '');
    const tokenName = `--sandbox-semantic-size-${suffix}`;
    // tokenDefinitions may not be populated yet; verify against tokens.css when available.
    try {
      const definitions = tokenDefinitions.size ? tokenDefinitions : readTokenDefinitions();
      cell.parentElement.firstElementChild.replaceChildren(
        definitions.has(tokenName) ? technicalChip(tokenName) : document.createTextNode('Unavailable'),
      );
    } catch {
      cell.parentElement.firstElementChild.replaceChildren(document.createTextNode('Unavailable'));
    }
  }
}

function buildFontComparison() {
  const grid = document.querySelector('#font-comparison-grid');
  grid.replaceChildren();
  for (const trial of FONT_TRIALS) {
    const card = document.createElement('div');
    card.className = 'font-card';
    const badge = document.createElement('p');
    badge.className = 'evidence-badge';
    badge.textContent = trial.recommended ? 'Recommended candidate' : 'Candidate';
    const heading = document.createElement('h4');
    heading.textContent = trial.name;
    heading.style.fontFamily = trial.display;
    heading.style.fontWeight = String(trial.headline);
    const headline = document.createElement('p');
    headline.className = 'sample-headline';
    headline.style.fontFamily = trial.display;
    headline.style.fontWeight = String(trial.headline);
    headline.textContent = 'Перфоратор для дому та будівництва';
    const copy = document.createElement('p');
    copy.className = 'sample-copy';
    copy.style.fontFamily = trial.body;
    copy.textContent = 'Точна потужність, надійна гарантія та швидка доставка по Україні.';
    const meta = document.createElement('p');
    meta.className = 'sample-meta';
    meta.textContent = trial.note;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'trial-button';
    button.textContent = 'Try pairing';
    button.addEventListener('click', () => selectFontTrial(trial.id));
    card.append(badge, heading, headline, copy, meta, button);
    grid.append(card);
  }
}

function onSessionChange() {
  const count = session.overrides().size;
  const status = document.querySelector('#trial-status');
  status.textContent = count ? `${session.groups().size} trial group(s) applied — not saved` : 'No applied trials — not saved';
  const briefBtn = document.querySelector('#trial-copy-brief');
  briefBtn.disabled = !count;
  briefBtn.textContent = count ? 'Copy revision brief' : 'No applied trial changes';
  document.querySelector('#trial-reset').disabled = !count;
  refreshTypeReadouts();
  refreshColors();
  refreshOverview();
}
const session = createTrialSession({
  root,
  frame,
  readBaseline: () => readTokenDefinitions(),
  onChange: onSessionChange,
  pageUrl: location.href,
});
function selectFontTrial(id) {
  const trial = getFontTrial(id);
  if (!trial) return;
  const decls = new Map(session.groups().get('typography')?.declarations ?? []);
  for (const [k, v] of fontPairingDeclarations(trial)) decls.set(k, v);
  session.set('typography', decls, { pairing: id });
}
function clearSelectedFontTrial() {
  session.clear('typography');
}

const COLOR_PREFIX = '--sandbox-semantic-color-';
const COLOR_ROLES = [
  ['canvas', 'Canvas', 'Page ground'],
  ['surface', 'Surface', 'Cards and surfaces'],
  ['text', 'Text', 'Primary text'],
  ['muted', 'Muted', 'Secondary text'],
  ['border', 'Border', 'Dividers and outlines'],
  ['action', 'Action', 'Actions and highlights'],
  ['on-action', 'On action', 'Action labels'],
  ['selected', 'Selected', 'Selected controls'],
  ['on-selected', 'On selected', 'Selected control labels'],
  ['focus', 'Focus', 'Keyboard focus'],
  ['success', 'Success', 'Success feedback'],
  ['warning', 'Warning', 'Warning feedback'],
  ['error', 'Error', 'Error feedback'],
  ['info', 'Info', 'Informational feedback'],
  ['help-text', 'Help text', 'Help and hint text'],
  ['feedback-error-text', 'Error text', 'Error messages and invalid text'],
  ['feedback-success-text', 'Success text', 'Valid local validation text'],
  ['feedback-info-text', 'Info text', 'Informational text'],
  ['field-border', 'Field border', 'Enabled field boundary'],
  ['disabled-bg', 'Disabled bg', 'Disabled control surface (inactive, exempt)'],
  ['disabled-border', 'Disabled border', 'Disabled control boundary (inactive, exempt)'],
  ['disabled-text', 'Disabled text', 'Disabled control text (inactive, exempt)'],
  ['readonly-bg', 'Read-only bg', 'Read-only control surface'],
  ['readonly-border', 'Read-only border', 'Read-only control boundary'],
  ['readonly-text', 'Read-only text', 'Read-only control text'],
].map(([suffix, label, usedFor]) => ({
  token: COLOR_PREFIX + suffix,
  label,
  usedFor,
  evidence: 'Proposed',
  kind: ['success', 'warning', 'error', 'info'].includes(suffix) ? 'feedback' : 'regular',
}));
let palette = [];
let tokenDefinitions = new Map();
let primitiveColors = [];

// tokens.css is the sole consumer token authority; never traverse shell or CDN sheets.
function readTokenDefinitions() {
  const link = [...document.querySelectorAll('link[rel="stylesheet"]')].find((item) => {
    const url = new URL(item.href, location.href);
    return url.origin === location.origin && url.pathname.endsWith('/tokens.css');
  });
  if (!link?.sheet) throw new Error('tokens.css stylesheet unavailable');
  const definitions = new Map();
  function collect(rules) {
    for (const rule of rules) {
      if (rule instanceof window.CSSMediaRule) {
        if (window.matchMedia(rule.conditionText).matches) collect(rule.cssRules);
      } else if (rule instanceof window.CSSStyleRule && rule.selectorText === '.sandbox') {
        for (const name of rule.style) {
          if (name.startsWith('--sandbox-'))
            definitions.set(name, rule.style.getPropertyValue(name).trim());
        }
      }
    }
  }
  try {
    collect(link.sheet.cssRules);
  } catch (error) {
    throw new Error(`tokens.css CSSOM unavailable: ${error.message}`, { cause: error });
  }
  if (!definitions.size) throw new Error('tokens.css contains no active .sandbox declarations');
  return definitions;
}

function primitiveSource(name, seen = new Set()) {
  if (seen.has(name)) throw new Error(`Cyclic alias: ${name}`);
  const authored = tokenDefinitions.get(name);
  if (!authored) throw new Error(`Missing declaration: ${name}`);
  seen.add(name);
  if (name.startsWith('--sandbox-primitive-')) {
    if (authored.includes('var(')) throw new Error(`Primitive is not a literal: ${name}`);
    return name;
  }
  const match = /^var\(\s*(--sandbox-[\w-]+)\s*\)$/.exec(authored);
  if (!match) throw new Error(`Invalid alias: ${name}`);
  return primitiveSource(match[1], seen);
}

function displayColor(value, format) {
  const formatted = formatColor(value, format);
  return /^#[0-9a-fA-F]{3,8}$/.test(formatted) ? formatted.toUpperCase() : formatted;
}

function technicalChip(text) {
  const chip = document.createElement('code');
  chip.className = 'technical-chip';
  chip.textContent = text;
  return chip;
}

function codeCell(text) {
  const cell = document.createElement('td');
  cell.append(technicalChip(text));
  return cell;
}

function rampBase(family) {
  const raw = root?.dataset?.[`rampBase${family.charAt(0).toUpperCase()}${family.slice(1)}`];
  if (raw === undefined || raw === '') return { base: 500, error: '' };
  const base = Number(raw);
  if (!Number.isInteger(base) || ![50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].includes(base))
    return { base: null, error: `Invalid recorded base step ${raw} for family ${family}; no step highlighted` };
  return { base, error: '' };
}

function resultCell(pass) {
  const cell = document.createElement('td');
  const badge = document.createElement('span');
  const state = pass == null ? 'unavailable' : pass ? 'pass' : 'fail';
  badge.className = `result-badge result-${state}`;
  badge.append(
    createIcon(pass == null ? 'minus' : pass ? 'check' : 'x'),
    document.createTextNode(state.toUpperCase()),
  );
  cell.append(badge);
  return cell;
}

function evidenceBadge(evidence) {
  const badge = document.createElement('span');
  badge.className = 'evidence-badge';
  badge.textContent = evidence;
  return badge;
}

function textCell(text) {
  const cell = document.createElement('td');
  cell.textContent = text;
  return cell;
}

function paletteSwatch(role) {
  const swatch = document.createElement('span');
  swatch.className = role && !role.error ? 'palette-swatch' : 'palette-unavailable';
  swatch.setAttribute('aria-hidden', 'true');
  if (role && !role.error) swatch.style.background = role.value;
  return swatch;
}
async function copyText(text, successLabel) {
  const slot = document.querySelector('#copy-status');
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(text);
    slot.textContent = successLabel;
  } catch (error) {
    slot.textContent = `Copy failed: ${error.message}`;
    return false;
  }
  return true;
}

function showColorError(message) {
  document.querySelector('#color-errors').textContent = message;
}

function selectedColorFormat() {
  const select = document.querySelector('#color-format');
  const format = select?.value;
  return format === 'oklch' || format === 'rgb' ? format : 'hex';
}

function refreshColors() {
  showColorError('');
  const format = selectedColorFormat();
  document.querySelector('#colors').dataset.colorFormat = format;
  const computed = getComputedStyle(root);
  let definitionsError = '';
  try {
    tokenDefinitions = readTokenDefinitions();
    for (const [name, value] of session.overrides()) tokenDefinitions.set(name, value);
  } catch (error) {
    tokenDefinitions = new Map();
    definitionsError = error.message;
  }
  const names = new Set(COLOR_ROLES.map((role) => role.token));
  for (const name of tokenDefinitions.keys()) if (name.startsWith(COLOR_PREFIX)) names.add(name);
  palette = [...names].map((name) => {
    const metadata = COLOR_ROLES.find((role) => role.token === name);
    const suffix = name.slice(COLOR_PREFIX.length);
    const role = {
      token: name,
      label: suffix.replaceAll('-', ' '),
      usedFor: 'Consumer-defined',
      evidence: 'Unknown',
      kind: /^(success|warning|error|danger|info|help)$/.test(suffix) ? 'feedback' : 'regular',
      ...metadata,
      value: computed.getPropertyValue(name).trim(),
    };
    if (session.overrides().has(name)) role.evidence = 'Session trial — not saved';
    try {
      if (definitionsError) throw new Error(definitionsError);
      role.alias = primitiveSource(name);
      if (!role.value || !window.CSS.supports('color', role.value))
        throw new Error('Missing or invalid color');
      role.formatted = displayColor(role.value, format);
    } catch (error) {
      role.error = `Unavailable: ${name} (${error.message})`;
    }
    return role;
  });
  const body = document.querySelector('#color-role-rows');
  body.replaceChildren();
  for (const role of palette) {
    const row = document.createElement('tr');
    const swatchCell = document.createElement('td');
    if (!role.error) swatchCell.append(paletteSwatch(role));
    else swatchCell.textContent = 'Unavailable';
    const evidence = document.createElement('td');
    evidence.append(evidenceBadge(role.evidence));
    row.append(
      textCell(role.label),
      codeCell(role.token),
      role.error ? textCell(role.error) : codeCell(role.alias),
      swatchCell,
      role.error ? textCell(role.error) : codeCell(role.formatted),
      textCell(role.usedFor),
      evidence,
    );
    body.append(row);
  }
  showColorError(
    palette
      .filter((role) => role.error)
      .map((role) => role.error)
      .join('; '),
  );
  renderRamps();
  renderPracticalColors();
  renderContrast();
}

function renderRamps() {
  const host = document.querySelector('#color-ramps');
  const singletons = document.querySelector('#color-singletons');
  const computed = getComputedStyle(root);
  const format = selectedColorFormat();
  const count = Number(document.querySelector('#ramp-steps').value);
  const allowed =
    count === 5
      ? [100, 300, 500, 700, 900]
      : count === 9
        ? [100, 200, 300, 400, 500, 600, 700, 800, 900]
        : [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
  host.replaceChildren();
  if (format === 'rgb' || format === 'oklch') {
    const caption = document.createElement('p');
    caption.className = 'ramp-format-caption';
    caption.textContent = format === 'rgb' ? 'RGB · R G B (0–255)' : 'OKLCH · L% C H°';
    host.append(caption);
  }
  singletons.replaceChildren();
  primitiveColors = [];
  const families = new Map();
  for (const name of tokenDefinitions.keys()) {
    if (!name.startsWith('--sandbox-primitive-color-')) continue;
    const value = computed.getPropertyValue(name).trim();
    const entry = { token: name, value };
    try {
      primitiveSource(name);
      if (!value || !window.CSS.supports('color', value)) throw new Error('Invalid color');
      entry.formatted = displayColor(value, format);
    } catch (error) {
      entry.error = `Unavailable: ${error.message}`;
    }
    primitiveColors.push(entry);
    const match = /^(.*)-(\d+)$/.exec(name.slice('--sandbox-primitive-color-'.length));
    if (match && [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].includes(Number(match[2]))) {
      entry.step = Number(match[2]);
      if (!families.has(match[1])) families.set(match[1], []);
      families.get(match[1]).push(entry);
    } else {
      const row = document.createElement('tr');
      const chip = document.createElement('td');
      chip.append(paletteSwatch(entry));
      row.append(codeCell(name), chip, entry.error ? textCell(entry.error) : codeCell(entry.formatted));
      singletons.append(row);
    }
  }
  const baseErrors = [];
  for (const [name, entries] of families) {
    const section = document.createElement('section');
    const heading = document.createElement('h4');
    heading.textContent = name;
    const { base, error: baseError } = rampBase(name);
    if (baseError) baseErrors.push(baseError);
    const scroll = document.createElement('div');
    scroll.className = 'ramp-scroll';
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', `${name} stored primitive family`);
    const ramp = document.createElement('div');
    ramp.className = 'ramp-grid';
    const subset = entries
      .filter((entry) => allowed.includes(entry.step) || entry.step === base)
      .sort((a, b) => a.step - b.step);
    ramp.style.setProperty('--ramp-steps', String(subset.length));
    for (const entry of subset) {
      const stop = document.createElement('div');
      stop.className = 'ramp-stop';
      if (base !== null && entry.step === base) stop.classList.add('ramp-base');
      const chip = document.createElement('div');
      chip.className = 'ramp-chip';
      if (!entry.error) chip.style.background = entry.value;
      const label = document.createElement('span');
      label.className = 'ramp-step';
      label.textContent = String(entry.step);
      const value = document.createElement('span');
      value.className = 'ramp-value';
      const full = entry.error || entry.formatted;
      let compact = full;
      if (!entry.error && format !== 'hex') {
        try {
          compact = formatRampLabel(entry.value, format);
        } catch {
          compact = full;
        }
      }
      value.textContent = compact;
      value.title = full;
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'ramp-copy';
      copyBtn.append(createIcon('copy'));
      const copyLabel = `Copy ${name} ${entry.step} ${format}`;
      copyBtn.setAttribute('aria-label', copyLabel);
      if (entry.error) {
        copyBtn.disabled = true;
        copyBtn.title = `Unavailable: ${entry.error}`;
      } else {
        copyBtn.title = copyLabel;
        copyBtn.addEventListener('click', () => copyText(full, `Copied ${name} ${entry.step} ${format}`));
      }
      stop.append(chip, label, value, copyBtn);
      ramp.append(stop);
    }
    scroll.append(ramp);
    section.append(heading, scroll);
    host.append(section);
  }
  if (baseErrors.length) {
    const existing = document.querySelector('#color-errors').textContent;
    showColorError([existing, ...baseErrors].filter(Boolean).join('; '));
  }
}

function renderPracticalColors() {
  const host = document.querySelector('#color-practical');
  host.replaceChildren();
  for (const [label, fg, bg] of [
    ['Text / canvas', 'text', 'canvas'],
    ['Text / surface', 'text', 'surface'],
    ['Action', 'on-action', 'action'],
    ['Success', 'on-success', 'success'],
    ['Warning', 'on-warning', 'warning'],
    ['Error', 'on-error', 'error'],
    ['Info', 'on-info', 'info'],
  ]) {
    const foreground = palette.find((role) => role.token === COLOR_PREFIX + fg);
    const background = palette.find((role) => role.token === COLOR_PREFIX + bg);
    if (!background) continue;
    const sample = document.createElement('div');
    sample.className = 'practical-color';
    const swatch = paletteSwatch(background);
    sample.append(swatch, document.createTextNode(label));
    if (foreground && !foreground.error && !background.error) {
      sample.style.color = foreground.value;
      sample.style.background = background.value;
      sample.append(document.createTextNode(' · actual foreground / background'));
    } else
      sample.append(document.createTextNode(' · foreground unspecified; no passing pair assumed'));
    host.append(sample);
  }
}

function renderContrast() {
  const body = document.querySelector('#contrast-rows');
  body.replaceChildren();
  const find = (suffix) => palette.find((role) => role.token === COLOR_PREFIX + suffix);
  const pairs = [
    ['Body text', 'text', 'canvas'],
    ['Surface text', 'text', 'surface'],
    ['Muted text', 'muted', 'canvas'],
    ['Action label', 'on-action', 'action'],
    ['Selected label', 'on-selected', 'selected'],
    ['Help text', 'help-text', 'canvas'],
    ['Error text', 'feedback-error-text', 'surface'],
    ['Success text', 'feedback-success-text', 'surface'],
    ['Info text', 'feedback-info-text', 'surface'],
    ['Read-only text', 'readonly-text', 'readonly-bg'],
    ['Disabled text (inactive, exempt)', 'disabled-text', 'disabled-bg'],
  ];
  if (find('on-dark') && find('dark')) pairs.push(['Dark surface text', 'on-dark', 'dark']);
  const feedback = ['success', 'warning', 'error', 'danger', 'info', 'help'];
  const unspecified = [];
  for (const suffix of feedback) {
    if (!find(suffix)) continue;
    if (find(`on-${suffix}`)) pairs.push([`${suffix} label`, `on-${suffix}`, suffix]);
    else unspecified.push(suffix);
  }
  document.querySelector('#contrast-feedback-note').textContent = unspecified.length
    ? `Feedback text roles unspecified: ${unspecified.join(', ')}. No text contrast pair is assumed.`
    : '';
  for (const [usage, foreground, background] of pairs) {
    const fg = find(foreground);
    const bg = find(background);
    const row = document.createElement('tr');
    row.append(textCell(usage));
    for (const [role, suffix] of [
      [fg, foreground],
      [bg, background],
    ]) {
      const cell = document.createElement('td');
      cell.append(
        paletteSwatch(role),
        document.createTextNode(`${role?.label || suffix} · `),
        role?.formatted ? technicalChip(role.formatted) : document.createTextNode('Unavailable'),
      );
      row.append(cell);
    }
    const sample = textCell('Unavailable');
    sample.className = 'contrast-sample';
    try {
      if (!fg || !bg || fg.error || bg.error) throw new Error('Missing or invalid color token');
      const status = contrastStatus(fg.value, bg.value);
      sample.textContent = 'Aa · Sample text';
      sample.style.color = fg.value;
      sample.style.background = bg.value;
      row.append(
        sample,
        textCell(`${status.ratio.toFixed(2)}:1`),
        resultCell(status.aa),
        resultCell(status.aaa),
      );
    } catch (error) {
      row.append(
        sample,
        textCell(`Unavailable: ${error.message}`),
        resultCell(null),
        resultCell(null),
      );
    }
    body.append(row);
  }
}

function measurementValue(value) {
  const whole = Number.isInteger(value);
  return `${whole ? '' : '≈ '}${whole ? String(value) : value.toFixed(2)}px`;
}

function gridIdentity() {
  const unquote = (value) => value.trim().replace(/^['"]|['"]$/g, '');
  const system = unquote(token('--sandbox-semantic-page-grid-system'));
  const reference = unquote(token('--sandbox-semantic-page-grid-reference'));
  return system ? `${system}${reference ? ` · ${reference}` : ''}` : 'Grid system unspecified';
}

function refreshGrids() {
  const identity = document.querySelector('#grid-identity');
  if (identity) identity.textContent = gridIdentity();
  const body = document.querySelector('#grid-measurements tbody');
  body.replaceChildren();
  for (const figure of document.querySelectorAll('[data-grid-specimen]')) {
    const grid = figure;
    renderGridGuides(
      grid,
      document.querySelector('#grid-guides-toggle').getAttribute('aria-pressed') === 'true',
    );
    const geometry = gridGeometry(grid);
    if (!geometry) continue;
    const { width, gutter, tracks } = geometry;
    const min = Math.min(...tracks);
    const max = Math.max(...tracks);
    const row = document.createElement('tr');
    row.append(
      textCell(figure.dataset.gridName || 'Grid'),
      codeCell(measurementValue(width)),
      codeCell(String(tracks.length)),
      codeCell(min === max ? measurementValue(max) : `${measurementValue(min)} – ${measurementValue(max)}`),
      codeCell(measurementValue(gutter)),
    );
    body.append(row);
  }
}

function refreshOverview() {
  const overview = document.querySelector('#system-overview');
  if (!overview) return;
  const display = getComputedStyle(document.querySelector('#sample-display'));
  const body = getComputedStyle(document.querySelector('#sample-body'));
  for (const element of overview.querySelectorAll('[data-overview-type]')) {
    const style = element.dataset.overviewType === 'body' ? body : display;
    element.style.fontFamily = style.fontFamily;
    element.style.fontWeight = style.fontWeight;
  }
  overview.querySelector('[data-overview-font]').replaceChildren(
    technicalChip(display.fontFamily),
    document.createTextNode(' · '),
    technicalChip(display.fontWeight),
    document.createTextNode(' / Body '),
    technicalChip(body.fontFamily),
    document.createTextNode(' · '),
    technicalChip(body.fontWeight),
  );
  const host = overview.querySelector('#overview-primitive-palette');
  host.replaceChildren();
  for (const family of ['brand', 'neutral', 'success']) {
    const entries = primitiveColors.filter((entry) =>
      entry.token.startsWith(`--sandbox-primitive-color-${family}-`),
    );
    const section = document.createElement('div');
    section.className = 'overview-family';
    const label = document.createElement('p');
    const { base } = rampBase(family);
    const anchor = entries.find((entry) => entry.step === base);
    label.textContent = `${family} · ${anchor?.formatted || 'Unavailable'}`;
    const ramp = document.createElement('div');
    ramp.className = 'overview-mini-ramp';
    for (const entry of entries.sort((a, b) => a.step - b.step)) {
      const chip = document.createElement('span');
      if (!entry.error) chip.style.background = entry.value;
      if (base !== null && entry.step === base) chip.classList.add('ramp-base');
      chip.title = `${entry.step}: ${entry.formatted || entry.error}`;
      ramp.append(chip);
    }
    section.append(label, ramp);
    host.append(section);
  }
  const canvas = palette.find((entry) => entry.token === COLOR_PREFIX + 'canvas');
  const singleton = document.createElement('p');
  singleton.append(
    paletteSwatch(canvas),
    document.createTextNode('Canvas · '),
    canvas?.formatted ? technicalChip(canvas.formatted) : document.createTextNode('Unavailable'),
  );
  host.append(singleton);
}
const PRESETS = {
  desktop: [1440, 900],
  tablet: [768, 1024],
  phone: [390, 844],
};
function setPreviewPreset(name) {
  const [width, height] = PRESETS[name];
  frame.width = String(width);
  frame.height = String(height);
  frame.style.width = `${width}px`;
  frame.style.height = `${height}px`;
  document.querySelector('#preview-dimensions').textContent = `${width} × ${height}`;
  for (const button of document.querySelectorAll('[data-preview-mode]')) {
    button.setAttribute('aria-pressed', String(button.dataset.previewMode === name));
  }
  session.syncPreview();
  syncPreviewGuides();
}

let wasFrameFullscreen = false;
function syncFullscreenState() {
  const fullscreen = document.fullscreenElement === frame;
  const button = document.querySelector('[data-preview-mode="fullscreen"]');
  button.setAttribute('aria-pressed', String(fullscreen));
  const name = fullscreen ? 'Exit fullscreen' : 'Enter fullscreen';
  button.setAttribute('aria-label', name);
  button.title = name;
  button.replaceChildren(createIcon(fullscreen ? 'minimize' : 'maximize'));
  document.querySelector('#preview-dimensions').textContent = fullscreen
    ? 'Fullscreen'
    : `${frame.width} × ${frame.height}`;
  if (wasFrameFullscreen && !fullscreen) button.focus();
  wasFrameFullscreen = fullscreen;
  if (frame.contentWindow?.setWorkbenchGridGuides) syncPreviewGuides();
}

function syncGridToggle() {
  const button = document.querySelector('#preview-grid-toggle');
  button.setAttribute('aria-pressed', String(previewGuides));
  const name = previewGuides ? 'Hide page grid' : 'Show page grid';
  button.setAttribute('aria-label', name);
  button.title = name;
  button.replaceChildren(createIcon('grid-3x3'));
}

function populatePreviewIcons() {
  document.querySelector('[data-preview-mode="desktop"]').replaceChildren(createIcon('monitor'));
  document.querySelector('[data-preview-mode="tablet"]').replaceChildren(createIcon('tablet'));
  document.querySelector('[data-preview-mode="phone"]').replaceChildren(createIcon('smartphone'));
  syncFullscreenState();
  syncGridToggle();
}
let previewGuides = false;
function gridStatusText(result) {
  if (!previewGuides) return gridIdentity();
  if (result?.available === false)
    return `Page grid unavailable${result.reason ? ': ' + result.reason : ''}`;
  const geometry = result?.geometry;
  if (!geometry) return `${gridIdentity()} · ${result?.grids ?? 0} regions`;
  return `${gridIdentity()} · ${geometry.tracks.length} columns · ${measurementValue(geometry.gutter)} gutter · ${measurementValue(geometry.width)} content`;
}

function syncPreviewGuides() {
  const status = document.querySelector('#preview-grid-status');
  try {
    if (typeof frame.contentWindow?.setWorkbenchGridGuides !== 'function')
      throw new Error('Page grid unavailable');
    const result = frame.contentWindow.setWorkbenchGridGuides(previewGuides);
    status.textContent = previewGuides && result?.available === false && !result.reason
      ? 'Page grid unavailable'
      : gridStatusText(result);
  } catch {
    status.textContent = 'Page grid unavailable';
  }
}
frame?.addEventListener('workbench:gridchange', (event) => {
  document.querySelector('#preview-grid-status').textContent = gridStatusText(event.detail);
});
document.querySelector('#preview-grid-toggle').addEventListener('click', () => {
  previewGuides = !previewGuides;
  syncGridToggle();
  syncPreviewGuides();
});
document.querySelector('#grid-guides-toggle').addEventListener('click', (event) => {
  const button = event.currentTarget;
  button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  refreshGrids();
});

function refreshReadouts() {
  refreshSpacing();
  refreshTypeReadouts();
  refreshColors();
  refreshGrids();
  refreshOverview();
}

buildFontComparison();
function openDialog(panel, invoker) {
  lastInvoker = invoker;
  document.querySelector('#trial-panel-select').value = panel;
  syncPanelVisibility();
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open','');
  document.querySelector('#trial-close').focus();
}
function syncPanelVisibility() {
  const panel = document.querySelector('#trial-panel-select').value;
  document.querySelector('#trial-panel-typography').hidden = panel !== 'typography';
  document.querySelector('#trial-panel-color').hidden = panel !== 'color';
  if (panel === 'color') refreshColorPanel();
  if (panel === 'typography') refreshTypePanel();
}
document.querySelector('#trial-open-typography').addEventListener('click', (e) => openDialog('typography', e.currentTarget));
document.querySelector('#trial-open-color').addEventListener('click', (e) => openDialog('color', e.currentTarget));
document.querySelector('#trial-panel-select').addEventListener('change', syncPanelVisibility);
document.querySelector('#trial-close').addEventListener('click', () => { dialog.close?.(); if (!dialog.open) dialog.removeAttribute('open'); lastInvoker?.focus(); });
dialog.addEventListener('close', () => lastInvoker?.focus());
function refreshTypePanel() {
  const pairing = document.querySelector('#type-pairing');
  if (!pairing.options.length) {
    pairing.append(new Option('No pairing (recorded fonts)', ''));
    for (const trial of FONT_TRIALS) pairing.append(new Option(trial.name, trial.id));
  }
  let scale;
  try {
    scale = calculateTypeScale({
      basePx: Number(document.querySelector('#type-base').value),
      ratio: Number(document.querySelector('#type-ratio').value),
      headingLeading: Number(document.querySelector('#type-heading-leading').value),
      bodyLeading: Number(document.querySelector('#type-body-leading').value),
    });
    document.querySelector('#type-trial-error').textContent = '';
  } catch (error) {
    document.querySelector('#type-trial-error').textContent = error.message;
    document.querySelector('#type-apply').disabled = true;
    return;
  }
  document.querySelector('#type-apply').disabled = false;
  const tbody = document.querySelector('#type-trial-table tbody');
  tbody.replaceChildren();
  for (const [role, {sizePx, leadingPx}] of Object.entries(scale)) {
    const row = document.createElement('tr');
    row.append(textCell(role), codeCell(`${sizePx}px`), codeCell(`${leadingPx}px`));
    tbody.append(row);
  }
  const preview = document.querySelector('#type-trial-preview');
  const trial = pairing.value ? getFontTrial(pairing.value) : null;
  preview.replaceChildren(
    Object.assign(document.createElement('p'), { className: 'sample-display', textContent: 'Display', style: `font-size:${scale.display.sizePx}px;line-height:${scale.display.leadingPx}px;${trial ? `font-family:${trial.display}` : ''}` }),
    Object.assign(document.createElement('p'), { className: 'sample-h1', textContent: 'Heading 1', style: `font-size:${scale.h1.sizePx}px;line-height:${scale.h1.leadingPx}px` }),
    Object.assign(document.createElement('p'), { className: 'sample-body', textContent: 'Body copy', style: `font-size:${scale.body.sizePx}px;line-height:${scale.body.leadingPx}px;${trial ? `font-family:${trial.body}` : ''}` }),
    Object.assign(document.createElement('p'), { className: 'sample-body-sm', textContent: 'Small text', style: `font-size:${scale['body-sm'].sizePx}px;line-height:${scale['body-sm'].leadingPx}px` }),
  );
}
for (const id of ['#type-base','#type-ratio','#type-heading-leading','#type-body-leading','#type-pairing']) document.querySelector(id).addEventListener('input', refreshTypePanel);
document.querySelector('#type-apply').addEventListener('click', () => {
  try {
    const scale = calculateTypeScale({
      basePx: Number(document.querySelector('#type-base').value),
      ratio: Number(document.querySelector('#type-ratio').value),
      headingLeading: Number(document.querySelector('#type-heading-leading').value),
      bodyLeading: Number(document.querySelector('#type-body-leading').value),
    });
    const decls = typeScaleDeclarations(scale);
    const pairing = document.querySelector('#type-pairing').value;
    if (pairing) for (const [k,v] of fontPairingDeclarations(getFontTrial(pairing))) decls.set(k,v);
    session.set('typography', decls, { basePx: document.querySelector('#type-base').value, ratio: document.querySelector('#type-ratio').value, headingLeading: document.querySelector('#type-heading-leading').value, bodyLeading: document.querySelector('#type-body-leading').value, pairing: pairing || 'none' });
  } catch (error) { document.querySelector('#type-trial-error').textContent = error.message; }
});
document.querySelector('#type-reset').addEventListener('click', clearSelectedFontTrial);
function parseOklchCss(css) {
  const m = /oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)deg(?:\s*\/\s*([\d.]+)%?)?\s*\)/i.exec(css);
  if (!m) throw new Error(`Cannot parse anchor: ${css}`);
  return { l: Number(m[1])/100, c: Number(m[2]), h: Number(m[3]), alpha: m[4] ? Number(m[4])/100 : 1 };
}
function storedFamilies() {
  const families = new Map();
  for (const name of tokenDefinitions.keys()) {
    const m = /^--sandbox-primitive-color-(.+)-(\d+)$/.exec(name);
    if (!m) continue;
    if (!families.has(m[1])) families.set(m[1], []);
    families.get(m[1]).push(name);
  }
  return [...families.keys()];
}
let colorBaseline = null;
function refreshColorPanel() {
  const select = document.querySelector('#color-family');
  const families = storedFamilies();
  if (!select.options.length) { for (const f of families) select.append(new Option(f, f)); }
  const family = select.value || families[0];
  if (!family) { document.querySelector('#color-trial-error').textContent = 'No stored families'; return; }
  const { base } = rampBase(family);
  const baseToken = `--sandbox-primitive-color-${family}-${base}`;
  const computed = getComputedStyle(root).getPropertyValue(baseToken).trim();
  try {
    const anchor = parseOklchCss(inspectColor(computed).oklch);
    colorBaseline = { family, base, anchor, baseToken };
    document.querySelector('#color-anchor-l').value = String(Math.round(anchor.l*1000)/10);
    document.querySelector('#color-anchor-c').value = String(anchor.c);
    document.querySelector('#color-anchor-h').value = String(anchor.h);
  } catch (error) {
    colorBaseline = null;
    document.querySelector('#color-trial-error').textContent = `${error.message}; no fake default palette`;
    document.querySelector('#color-apply').disabled = true;
    return;
  }
  refreshColorPreview();
}
function currentRamp() {
  const anchor = { l: Number(document.querySelector('#color-anchor-l').value)/100, c: Number(document.querySelector('#color-anchor-c').value), h: Number(document.querySelector('#color-anchor-h').value), alpha: 1 };
  return { anchor, ramp: calculateOklchRamp(anchor, { lightnessMin: Number(document.querySelector('#color-dark-min').value)/100, lightnessMax: Number(document.querySelector('#color-light-max').value)/100, clampSrgb: document.querySelector('#color-guard').checked, baseStep: colorBaseline?.base ?? 500 }) };
}
function refreshColorPreview() {
  const host = document.querySelector('#color-trial-preview');
  const status = document.querySelector('#color-trial-status');
  const errorEl = document.querySelector('#color-trial-error');
  try {
    const { ramp } = currentRamp();
    const clamped = ramp.filter((s) => s.clamped);
    const out = ramp.filter((s) => !s.inSrgb);
    status.textContent = `Clamped ${clamped.length} of ${ramp.length} stops${out.length ? `; out-of-sRGB (HEX is sRGB fallback): ${out.map((s)=>s.step).join(', ')}` : ''}`;
    errorEl.textContent = '';
    document.querySelector('#color-apply').disabled = false;
    host.replaceChildren(...ramp.map((s) => {
      const chip = document.createElement('span');
      chip.className = 'swatch';
      chip.style.background = s.hex;
      chip.title = `${s.step}: ${s.css} ${s.hex}${s.clamped ? ' (clamped)' : ''}`;
      return chip;
    }));
  } catch (error) {
    host.replaceChildren();
    errorEl.textContent = error.message;
    document.querySelector('#color-apply').disabled = true;
    status.textContent = '';
  }
}
for (const id of ['#color-family','#color-anchor-l','#color-anchor-c','#color-anchor-h','#color-light-max','#color-dark-min','#color-guard']) document.querySelector(id).addEventListener('input', () => { if (id === '#color-family') refreshColorPanel(); else refreshColorPreview(); });
document.querySelector('#color-apply').addEventListener('click', () => {
  try {
    const { anchor, ramp } = currentRamp();
    const family = document.querySelector('#color-family').value;
    const base = colorBaseline?.base ?? 500;
    const guard = document.querySelector('#color-guard').checked;
    const anchorUnchanged = colorBaseline && Math.abs(anchor.l - colorBaseline.anchor.l) < 1e-6 && Math.abs(anchor.c - colorBaseline.anchor.c) < 1e-6 && Math.abs(anchor.h - colorBaseline.anchor.h) < 1e-6;
    const decls = new Map();
    for (const stop of ramp) {
      if (stop.step === base && anchorUnchanged && !stop.clamped) continue;
      decls.set(`--sandbox-primitive-color-${family}-${stop.step}`, stop.css);
    }
    session.set(`color:${family}`, decls, { anchor: { l: anchor.l, c: anchor.c, h: anchor.h }, lightnessMin: Number(document.querySelector('#color-dark-min').value)/100, lightnessMax: Number(document.querySelector('#color-light-max').value)/100, clampSrgb: guard, baseStep: base, clamped: ramp.filter((s)=>s.clamped).map((s)=>s.step) });
  } catch (error) { document.querySelector('#color-trial-error').textContent = error.message; }
});
document.querySelector('#color-reset-family').addEventListener('click', () => session.clear(`color:${document.querySelector('#color-family').value}`));
document.querySelector('#trial-copy-brief').addEventListener('click', async () => {
  const brief = session.revisionBrief();
  if (!brief) return;
  const ok = await copyText(brief, 'Revision brief copied — not saved');
  if (!ok) {
    document.querySelector('#trial-brief-fallback').hidden = false;
    document.querySelector('#trial-brief-text').value = brief;
    if (!dialog.open) openDialog('typography', document.querySelector('#trial-copy-brief'));
  }
});
document.querySelector('#trial-reset').addEventListener('click', () => session.clearAll());
document.querySelector('#ramp-steps').addEventListener('change', refreshColors);
document.querySelector('#color-format').addEventListener('change', refreshColors);
document.querySelector('#color-format').addEventListener('change', refreshOverview);
frame?.addEventListener('load', () => {
  session.syncPreview();
  syncPreviewGuides();
});
populatePreviewIcons();
setPreviewPreset('desktop');
for (const button of document.querySelectorAll('[data-preview-mode]')) {
  button.addEventListener('click', async () => {
    const mode = button.dataset.previewMode;
    if (mode === 'fullscreen') {
      if (document.fullscreenElement === frame) {
        await document.exitFullscreen();
        return;
      }
      try {
        await frame.requestFullscreen();
      } catch {
        document.querySelector('#preview-dimensions').textContent =
          'Fullscreen unavailable — use direct Preview';
      }
      return;
    }
    if (document.fullscreenElement) await document.exitFullscreen();
    setPreviewPreset(mode);
  });
}
document.addEventListener('fullscreenchange', syncFullscreenState);
refreshReadouts();
document.fonts?.ready.then(refreshReadouts);
let resizeTimer;
window.addEventListener('resize', () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(refreshReadouts, 100);
});

const sidebar = document.querySelector('#sidebar');
const menuButton = document.querySelector('#menu-button');
const designNav = document.querySelector('#design-nav');
const previewNav = document.querySelector('#preview-nav');
const designPanel = document.querySelector('#design-system');
const previewPanel = document.querySelector('#preview-panel');
const modeDesign = document.querySelector('#mode-design');
const modePreview = document.querySelector('#mode-preview');
const sections = [...document.querySelectorAll('[data-catalog-section]')].map(
  (section) => section.id,
);
const documentSections = sections.filter((id) => id !== 'typography-helpers');
let lastDesignSection = 'typography';
let previewMode = false;
let desktopDesignExpanded = true;
function applySidebar(open) {
  if (typeof sidebar.open === 'function' && typeof sidebar.close === 'function') {
    if (open) sidebar.open();
    else sidebar.close();
  }
  syncMenuState();
}

function syncMenuState() {
  const open = sidebar.getAttribute('aria-hidden') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Collapse sidebar' : 'Expand sidebar');
  menuButton.querySelector('[data-sidebar-label]').textContent = open
    ? 'Collapse sidebar'
    : 'Expand sidebar';
  document.body.dataset.sidebarExpanded = String(open);
  const iconHost = menuButton.querySelector('[data-sidebar-icon]');
  if (iconHost.dataset.open !== String(open)) {
    iconHost.replaceChildren(createIcon(open ? 'panel-left-close' : 'panel-left-open'));
    iconHost.dataset.open = String(open);
  }
}
function setActive(id) {
  for (const link of document.querySelectorAll('[data-section-link]')) {
    const active = link.dataset.sectionLink === id;
    if (active) {
      link.setAttribute('aria-current', 'location');
      link.dataset.active = 'true';
    } else {
      link.removeAttribute('aria-current');
      delete link.dataset.active;
    }
  }
  if (documentSections.includes(id)) {
    lastDesignSection = id;
    modeDesign.href = '#' + id;
    modeDesign.textContent = 'Design System';
  }
}
function expandBranch(id) {
  const link = document.querySelector('[data-section-link="' + id + '"]');
  const details = link?.closest('details');
  if (details) details.open = true;
}
function showMode(preview, focusId) {
  if (preview !== previewMode)
    applySidebar(preview ? false : window.innerWidth >= 768 && desktopDesignExpanded);
  previewMode = preview;
  designNav.hidden = preview;
  previewNav.hidden = !preview;
  designPanel.hidden = preview;
  previewPanel.hidden = !preview;
  modeDesign.removeAttribute('aria-current');
  modePreview.removeAttribute('aria-current');
  (preview ? modePreview : modeDesign).setAttribute('aria-current', 'page');
  if (!preview) {
    setActive(focusId || lastDesignSection);
    refreshReadouts();
  } else setActive('preview');
}
function route() {
  const hash = location.hash.replace('#', '');
  if (hash === 'preview') {
    showMode(true);
    return;
  }
  if (sections.includes(hash)) {
    showMode(false, hash);
    expandBranch(hash);
    return;
  }
  showMode(false, 'typography');
}
window.addEventListener('hashchange', route);
route();

function syncActiveFromScroll() {
  if (previewMode) return;
  const threshold = document.querySelector('.workbench-header').getBoundingClientRect().height + 32;
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  const limit = atBottom ? Math.max(threshold, window.innerHeight / 2) : threshold;
  let current = sections[0];
  for (const id of sections) {
    const rect = document.querySelector('#' + id).getBoundingClientRect();
    if (rect.top <= limit) current = id;
  }
  setActive(current);
}
window.addEventListener('scroll', syncActiveFromScroll, { passive: true });
window.addEventListener('resize', syncActiveFromScroll);

menuButton.addEventListener('click', () => {
  const open = sidebar.getAttribute('aria-hidden') !== 'true';
  if (!previewMode && window.innerWidth >= 768) desktopDesignExpanded = !open;
  applySidebar(!open);
  syncMenuState();
});
document.addEventListener('keydown', (event) => {
  if (
    event.key === 'Escape' &&
    !document.fullscreenElement &&
    sidebar.getAttribute('aria-hidden') !== 'true'
  ) {
    if (typeof sidebar.close === 'function') sidebar.close();
    syncMenuState();
    menuButton.focus();
  }
});
sidebar.addEventListener('click', (event) => {
  const link = event.target.closest('[data-section-link]');
  if (!link) return;
  const id = link.dataset.sectionLink;
  if (window.innerWidth < 768 && typeof sidebar.close === 'function') sidebar.close();
  syncMenuState();
  const heading = document.querySelector('#' + id + '-heading') || document.querySelector('#' + id);
  if (heading instanceof HTMLElement && (id === 'preview' || sections.includes(id))) {
    window.setTimeout(() => heading.focus({ preventScroll: true }), 0);
  }
});
const breakpoint = window.matchMedia('(min-width: 768px)');
breakpoint.addEventListener('change', () => {
  applySidebar(breakpoint.matches && !previewMode && desktopDesignExpanded);
  syncMenuState();
});
new MutationObserver(syncMenuState).observe(sidebar, {
  attributes: true,
  attributeFilter: ['aria-hidden'],
});
window.addEventListener('resize', syncMenuState);
syncMenuState();

let ready = false;
document.addEventListener('basecoat:initialized', () => {
  ready = true;
  applySidebar(window.innerWidth >= 768 && !previewMode && desktopDesignExpanded);
});
window.addEventListener('load', () => {
  applySidebar(window.innerWidth >= 768 && !previewMode && desktopDesignExpanded);
  window.setTimeout(() => {
    if (!ready && !sidebar.dataset.sidebarInitialized) {
      document.querySelector('#cdn-warning').classList.add('visible');
    }
  }, 3000);
});
