import { calculateGrid, contrastStatus, createRamp, formatColor } from './color-tools.mjs';
import { renderButton, renderCard, renderCollection } from './demo.js';
import { applyFontTrial, clearFontTrial, FONT_TRIALS } from './font-trials.js';

renderButton(document.querySelector('#button-specimen'));
renderCard(document.querySelector('#card-specimen'));
renderCollection(document.querySelector('#collection-specimen'), 'h3');

const root = document.querySelector('#design-system');
const frame = document.querySelector('#preview-frame');
const clearTrialButton = document.querySelector('#font-trial-clear');
let activeTrial = null;

function token(role) {
  return getComputedStyle(root).getPropertyValue(role).trim();
}

function refreshSpacing() {
  for (const cell of document.querySelectorAll('[data-space-for]')) {
    const value = token(cell.dataset.spaceFor);
    cell.textContent = value || `Missing token: ${cell.dataset.spaceFor}`;
  }
  for (const bar of document.querySelectorAll('[data-space-bar]')) {
    const value = token(bar.dataset.spaceBar);
    bar.style.width = value;
    bar.style.display = value ? '' : 'none';
  }
}

function refreshTypeReadouts() {
  for (const cell of document.querySelectorAll('[data-type-for]')) {
    const style = getComputedStyle(document.querySelector(cell.dataset.typeFor));
    const family = style.fontFamily.split(',')[0].replaceAll('"', '').replaceAll("'", '').trim();
    cell.textContent = family + ' ' + style.fontWeight;
  }
  for (const cell of document.querySelectorAll('[data-size-for]')) {
    const style = getComputedStyle(document.querySelector(cell.dataset.sizeFor));
    cell.textContent = style.fontSize + ' / ' + style.lineHeight;
    const specimen = document.querySelector(cell.dataset.sizeFor);
    const suffix = specimen.id.replace('sample-', '');
    cell.parentElement.firstElementChild.textContent = `.${specimen.classList[0]} / --sandbox-semantic-size-${suffix}`;
  }
}

function buildFontComparison() {
  const grid = document.querySelector('#font-comparison-grid');
  grid.replaceChildren();
  for (const trial of FONT_TRIALS) {
    const card = document.createElement('div');
    card.className = 'font-card';
    const badge = document.createElement('p');
    badge.className = 'badge';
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

function selectFontTrial(id) {
  const trial = FONT_TRIALS.find((item) => item.id === id);
  if (!trial) return;
  clearFontTrial(root);
  applyFontTrial(root, id);
  activeTrial = id;
  clearTrialButton.disabled = false;
  const status = document.querySelector('#font-trial-status');
  status.textContent = `Trial: ${trial.name} — not approved`;
  const frameRoot = frame?.contentDocument?.querySelector('.sandbox');
  if (frameRoot) applyFontTrial(frameRoot, id);
  for (const link of document.querySelectorAll('a[href="./preview.html"]')) {
    link.href = `./preview.html?font-trial=${encodeURIComponent(id)}`;
  }
  refreshTypeReadouts();
  refreshOverview();
}

function clearSelectedFontTrial() {
  clearFontTrial(root);
  const frameRoot = frame?.contentDocument?.querySelector('.sandbox');
  if (frameRoot) clearFontTrial(frameRoot);
  activeTrial = null;
  clearTrialButton.disabled = true;
  document.querySelector('#font-trial-status').textContent = 'Current tokens — no pairing approved';
  for (const link of document.querySelectorAll('a[href="./preview.html"]')) {
    link.href = './preview.html';
  }
  refreshTypeReadouts();
  refreshOverview();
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
].map(([suffix, label, usedFor]) => ({
  token: COLOR_PREFIX + suffix,
  label,
  usedFor,
  evidence: 'Proposed',
  kind: ['success', 'warning', 'error', 'info'].includes(suffix) ? 'feedback' : 'regular',
}));
let palette = [];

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
  const names = new Set(COLOR_ROLES.map((role) => role.token));
  for (const name of computed) {
    if (name.startsWith(COLOR_PREFIX)) names.add(name);
  }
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
    try {
      if (!role.value || !window.CSS.supports('color', role.value))
        throw new Error('Missing or invalid color');
      role.formatted = formatColor(role.value, format);
    } catch {
      role.error = `Unavailable: ${name} (missing or invalid color)`;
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
      textCell(role.token),
      swatchCell,
      textCell(role.error || role.formatted),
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
  renderContrast();
}

function renderRamps() {
  const host = document.querySelector('#color-ramps');
  const format = selectedColorFormat();
  const steps = Number(document.querySelector('#ramp-steps').value);
  host.replaceChildren();
  const groups = new Map();
  for (const kind of ['regular', 'feedback']) {
    const group = document.createElement('div');
    const heading = document.createElement('h4');
    heading.className = 'subsection-heading';
    heading.textContent = kind === 'feedback' ? 'Feedback ramps' : 'Role ramps';
    group.append(heading);
    groups.set(kind, group);
    host.append(group);
  }
  for (const { label: name, token: role, value: anchor, kind } of palette) {
    const section = document.createElement('div');
    const heading = document.createElement('h4');
    heading.className = 'subsection-heading';
    section.dataset.paletteKind = kind;
    heading.textContent = name;
    const scroll = document.createElement('div');
    scroll.className = 'ramp-scroll';
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', `${name} color ramp`);
    const ramp = document.createElement('div');
    ramp.className = 'ramp-grid';
    ramp.style.setProperty('--ramp-steps', String(steps));
    try {
      if (!anchor) throw new Error('Missing token');
      for (const stop of createRamp(anchor, steps)) {
        const item = document.createElement('div');
        item.className = 'ramp-stop';
        const chip = document.createElement('div');
        chip.className = 'ramp-chip';
        chip.style.background = stop.hex;
        const step = document.createElement('span');
        step.className = 'ramp-step';
        step.textContent = `Step ${stop.step}`;
        const value = document.createElement('span');
        value.className = 'ramp-value';
        value.textContent = stop[format];
        item.append(chip, step, value);
        ramp.append(item);
      }
      if (steps > 0) {
        const hint = document.createElement('p');
        hint.className = 'ramp-scroll-hint';
        hint.textContent = 'Scroll to see all steps';
        scroll.append(ramp, hint);
      } else {
        scroll.append(ramp);
      }
    } catch {
      const note = document.createElement('p');
      note.textContent = `Unavailable ramp: ${role}`;
      ramp.append(note);
      scroll.append(ramp);
      showColorError(`Unavailable ramp: ${role}`);
    }
    section.append(heading, scroll);
    groups.get(kind).append(section);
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
        document.createTextNode(`${role?.label || suffix} · ${role?.formatted || 'Unavailable'}`),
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
        textCell(status.aa ? 'Pass' : 'Fail'),
        textCell(status.aaa ? 'Pass' : 'Fail'),
      );
    } catch (error) {
      row.append(
        sample,
        textCell(`Unavailable: ${error.message}`),
        textCell('Unavailable'),
        textCell('Unavailable'),
      );
    }
    body.append(row);
  }
}

function measurementValue(value) {
  const whole = Number.isInteger(value);
  return `${whole ? '' : '≈ '}${whole ? String(value) : value.toFixed(2)}px`;
}

function gridGeometry(grid) {
  if (!grid || grid.getBoundingClientRect().width === 0) return null;
  const style = getComputedStyle(grid);
  const tracks = style.gridTemplateColumns
    .split(' ')
    .map(Number.parseFloat)
    .filter(Number.isFinite);
  if (!tracks.length) return null;
  const width =
    grid.getBoundingClientRect().width -
    (Number.parseFloat(style.paddingLeft) || 0) -
    (Number.parseFloat(style.paddingRight) || 0) -
    (Number.parseFloat(style.borderLeftWidth) || 0) -
    (Number.parseFloat(style.borderRightWidth) || 0);
  const gutter = Number.parseFloat(style.columnGap) || 0;
  calculateGrid(width, tracks.length, gutter);
  return { width, gutter, tracks };
}

function refreshGrids() {
  const body = document.querySelector('#grid-measurements tbody');
  body.replaceChildren();
  for (const figure of document.querySelectorAll('[data-grid-specimen]')) {
    const grid = figure.querySelector('.layout-box')?.parentElement ?? figure;
    const geometry = gridGeometry(grid);
    if (!geometry) continue;
    const { width, gutter, tracks } = geometry;
    const min = Math.min(...tracks);
    const max = Math.max(...tracks);
    const row = document.createElement('tr');
    row.append(
      ...[
        figure.dataset.gridName || 'Grid',
        measurementValue(width),
        String(tracks.length),
        min === max ? measurementValue(max) : `${measurementValue(min)} – ${measurementValue(max)}`,
        measurementValue(gutter),
      ].map(textCell),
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
  overview.querySelector('[data-overview-font]').textContent =
    `${display.fontFamily} · ${display.fontWeight} / Body ${body.fontFamily} · ${body.fontWeight}`;
  for (const item of overview.querySelectorAll('[data-overview-color]')) {
    const suffix = item.dataset.overviewColor;
    const role =
      suffix === 'feedback'
        ? palette.find((entry) => entry.kind === 'feedback')
        : palette.find((entry) => entry.token === COLOR_PREFIX + suffix);
    item.querySelector('.overview-color-chip').style.background =
      role && !role.error ? role.value : '';
    item.querySelector('.overview-color-label').textContent = role?.label || 'Feedback';
    item.querySelector('.overview-color-value').textContent =
      role?.error || role?.formatted || 'Unavailable';
    const evidence = item.querySelector('.overview-color-evidence');
    evidence.replaceChildren(evidenceBadge(role?.evidence || 'Unknown'));
  }
  for (const item of overview.querySelectorAll('[data-overview-radius]')) {
    const value = token(item.dataset.overviewRadius);
    const sample = item.querySelector('.overview-shape-sample');
    sample.style.borderRadius = value;
    item.querySelector('output').textContent = value
      ? getComputedStyle(sample).borderTopLeftRadius
      : 'Unavailable';
  }
  const consumerGrid = root.querySelector('.dn-collection-grid');
  const grid =
    consumerGrid && gridGeometry(consumerGrid)
      ? consumerGrid
      : [...root.querySelectorAll('[data-grid-specimen]')].find((item) => gridGeometry(item));
  const geometry = gridGeometry(grid);
  const diagram = overview.querySelector('.overview-grid-diagram');
  if (geometry) {
    const { width, gutter, tracks } = geometry;
    diagram.style.gridTemplateColumns = tracks.map((track) => `${track}fr`).join(' ');
    diagram.style.columnGap = `${(gutter / width) * 100}%`;
    diagram.replaceChildren(...tracks.map(() => document.createElement('span')));
    overview.querySelector('[data-overview-grid]').textContent =
      `${measurementValue(width)} content · ${tracks.length} columns · ${measurementValue(gutter)} gutter`;
  }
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
  if (activeTrial) selectFontTrial(activeTrial);
}

function syncFullscreenState() {
  const fullscreen = Boolean(document.fullscreenElement);
  const button = document.querySelector('[data-preview-mode="fullscreen"]');
  button.setAttribute('aria-pressed', String(fullscreen));
  document.querySelector('#preview-dimensions').textContent = fullscreen
    ? 'Fullscreen'
    : `${frame.width} × ${frame.height}`;
}

function refreshReadouts() {
  refreshSpacing();
  refreshTypeReadouts();
  refreshColors();
  refreshGrids();
  refreshOverview();
}

buildFontComparison();
clearTrialButton.addEventListener('click', clearSelectedFontTrial);
document.querySelector('#color-refresh').addEventListener('click', refreshReadouts);
document.querySelector('#ramp-steps').addEventListener('change', refreshColors);
document.querySelector('#color-format').addEventListener('change', refreshColors);
document.querySelector('#color-format').addEventListener('change', refreshOverview);
frame?.addEventListener('load', () => {
  if (activeTrial) selectFontTrial(activeTrial);
});
setPreviewPreset('desktop');
for (const button of document.querySelectorAll('[data-preview-mode]')) {
  button.addEventListener('click', async () => {
    const mode = button.dataset.previewMode;
    if (mode === 'fullscreen') {
      try {
        await document.querySelector('#preview-stage').requestFullscreen();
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

function syncMenuState() {
  const open = sidebar.getAttribute('aria-hidden') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open && window.innerWidth < 768));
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
  if (typeof sidebar.toggle === 'function') sidebar.toggle();
  syncMenuState();
});
document.addEventListener('keydown', (event) => {
  if (
    event.key === 'Escape' &&
    !document.fullscreenElement &&
    window.innerWidth < 768 &&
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
  if (typeof sidebar.open === 'function' && typeof sidebar.close === 'function') {
    if (breakpoint.matches) sidebar.open();
    else sidebar.close();
  }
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
});
window.addEventListener('load', () => {
  window.setTimeout(() => {
    if (!ready && !sidebar.dataset.sidebarInitialized) {
      document.querySelector('#cdn-warning').classList.add('visible');
    }
  }, 3000);
});
