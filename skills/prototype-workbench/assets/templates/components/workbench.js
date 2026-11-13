import { createRamp, formatColor, contrastStatus, calculateGrid } from './color-tools.mjs';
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
}

function clearSelectedFontTrial() {
  clearFontTrial(root);
  const frameRoot = frame?.contentDocument?.querySelector('.sandbox');
  if (frameRoot) clearFontTrial(frameRoot);
  activeTrial = null;
  clearTrialButton.disabled = true;
  document.querySelector('#font-trial-status').textContent =
    'Current tokens — no pairing approved';
  for (const link of document.querySelectorAll('a[href="./preview.html"]')) {
    link.href = './preview.html';
  }
  refreshTypeReadouts();
}

const COLOR_ROLES = [
  ['Canvas', '--sandbox-semantic-color-canvas'],
  ['Text', '--sandbox-semantic-color-text'],
  ['Accent', '--sandbox-semantic-color-action'],
  ['Muted', '--sandbox-semantic-color-muted'],
  ['Border', '--sandbox-semantic-color-border'],
  ['Success (proposed)', '--sandbox-semantic-color-success'],
  ['Warning (proposed)', '--sandbox-semantic-color-warning'],
  ['Error (proposed)', '--sandbox-semantic-color-error'],
  ['Info (proposed)', '--sandbox-semantic-color-info'],
];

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
  for (const [, role, swatchId] of [
    ['canvas', '--sandbox-semantic-color-canvas', '#swatch-surface'],
    ['text', '--sandbox-semantic-color-text', '#swatch-ink'],
    ['accent', '--sandbox-semantic-color-action', '#swatch-accent'],
  ]) {
    const value = token(role);
    if (!value) {
      showColorError(`Missing token: ${role}`);
      document.querySelector(`[data-color-role="${role}"]`).textContent = `Missing token: ${role}`;
      continue;
    }
    document.querySelector(swatchId).style.background = value;
    document.querySelector(`[data-color-role="${role}"]`).textContent = formatColor(value, format);
  }
  renderRamps();
  renderStatusSpecimens();
  renderContrast();
}

function renderRamps() {
  const host = document.querySelector('#color-ramps');
  const format = selectedColorFormat();
  const steps = Number(document.querySelector('#ramp-steps').value);
  host.replaceChildren();
  for (const [name, role] of COLOR_ROLES) {
    const anchor = token(role);
    const section = document.createElement('div');
    const heading = document.createElement('h4');
    heading.className = 'subsection-heading';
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
    host.append(section);
  }
}

function fillContrastRoles() {
  const fg = document.querySelector('#contrast-fg');
  const bg = document.querySelector('#contrast-bg');
  for (const [name, role] of COLOR_ROLES) {
    if (!token(role)) continue;
    fg.add(new Option(name, role));
    bg.add(new Option(name, role));
  }
  fg.value = '--sandbox-semantic-color-text';
  bg.value = '--sandbox-semantic-color-canvas';
}

function renderContrast() {
  const fg = document.querySelector('#contrast-fg');
  const bg = document.querySelector('#contrast-bg');
  const result = document.querySelector('#contrast-result');
  try {
    const foreground = token(fg.value);
    const background = token(bg.value);
    if (!foreground || !background) throw new Error('Missing token');
    const status = contrastStatus(foreground, background);
    result.textContent = `Normal text ${status.ratio.toFixed(2)}:1 — AA ${status.aa ? 'pass' : 'fail'} · AAA ${status.aaa ? 'pass' : 'fail'} (normal text: AA ≥ 4.5, AAA ≥ 7)`;
  } catch (error) {
    result.textContent = error instanceof RangeError ? error.message : 'Contrast unavailable';
  }
}

function renderStatusSpecimens() {
  const format = selectedColorFormat();
  const host = document.querySelector('#status-grid');
  host.replaceChildren();
  for (const [name, role] of COLOR_ROLES.slice(5)) {
    const card = document.createElement('div');
    card.className = 'contrast-result';
    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    const text = document.createElement('p');
    const value = token(role);
    if (!value) {
      text.textContent = `${name}: Missing token: ${role} (proposed)`;
    } else {
      try {
        text.textContent = `${name}: ${formatColor(value, format)} (proposed)`;
        swatch.style.background = value;
      } catch {
        text.textContent = `${name}: Unavailable: ${role} (proposed)`;
      }
    }
    card.append(swatch, text);
    host.append(card);
  }
}

function measurementValue(value) {
  const whole = Number.isInteger(value);
  return `${whole ? '' : '≈ '}${whole ? String(value) : value.toFixed(2)}px`;
}

function refreshGrids() {
  for (const figure of document.querySelectorAll('[data-grid-specimen]')) {
    figure.querySelectorAll('.grid-measurement, .grid-equation, .grid-note').forEach((node) => node.remove());
    const grid = figure.querySelector('.layout-box')?.parentElement ?? figure;
    if (grid.clientWidth === 0) continue;
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean);
    const columnCount = Math.max(columns.length, 1);
    const width = grid.clientWidth;
    const gutter = Number.parseFloat(getComputedStyle(grid).columnGap) || 0;
    try {
      const expected = calculateGrid(width, columnCount, gutter);
      const item = document.createElement('dl');
      item.className = 'grid-measurement';
      const columnWidths = columns.map((track) => Number.parseFloat(track)).filter(Number.isFinite);
      const minColumn = Math.min(...columnWidths);
      const maxColumn = Math.max(...columnWidths);
      const columnText =
        minColumn === maxColumn
          ? measurementValue(maxColumn)
          : `${measurementValue(minColumn)} – ${measurementValue(maxColumn)}`;
      const values = [
        ['Grid', figure.dataset.gridName || 'Grid'],
        ['Overall Width', measurementValue(width)],
        ['Columns', String(columnCount)],
        ['Column Width', columnText],
        ['Gutter Width', measurementValue(gutter)],
      ];
      for (const [term, value] of values) {
        const dt = document.createElement('dt');
        dt.textContent = term;
        const dd = document.createElement('dd');
        dd.textContent = value;
        item.append(dt, dd);
      }
      const equation = document.createElement('p');
      equation.className = 'grid-equation';
      const total = columnCount * expected.columnWidth + (columnCount - 1) * gutter;
      equation.textContent = `${measurementValue(width)} = ${columnCount} × ${measurementValue(expected.columnWidth)} + ${columnCount - 1} × ${measurementValue(gutter)}${Math.abs(total - width) > 0.5 ? '' : ' (fluid — browser distributes fractional CSS pixels)'} — use grid-template-columns: repeat(${columnCount}, minmax(0, 1fr)); gap: ${measurementValue(gutter)}; do not hardcode a fractional column width`;
      const note = document.createElement('p');
      note.className = 'grid-note';
      note.textContent = 'Canonical grid; narrower viewports use fluid tracks.';
      figure.append(item, equation, note);
    } catch {
      const note = document.createElement('p');
      note.className = 'grid-note';
      note.textContent = 'Grid unavailable at current viewport';
      figure.append(note);
    }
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
}

buildFontComparison();
clearTrialButton.addEventListener('click', clearSelectedFontTrial);
document.querySelector('#color-refresh').addEventListener('click', refreshReadouts);
document.querySelector('#ramp-steps').addEventListener('change', renderRamps);
document.querySelector('#color-format').addEventListener('change', refreshColors);
fillContrastRoles();
document.querySelector('#contrast-fg').addEventListener('change', renderContrast);
document.querySelector('#contrast-bg').addEventListener('change', renderContrast);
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
        document.querySelector('#preview-dimensions').textContent = 'Fullscreen unavailable — use direct Preview';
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
const sections = [...document.querySelectorAll('[data-catalog-section]')].map((section) => section.id);
const documentSections = sections.filter((id) => id !== 'typography-helpers');
let lastDesignSection = 'colors';
let previewMode = false;

function syncMenuState() {
  const open = sidebar.getAttribute('aria-hidden') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open && window.innerWidth < 768));
}
function setActive(id) {
  for (const link of document.querySelectorAll('[data-section-link]')) {
    const active = link.dataset.sectionLink === id;
    if (active) { link.setAttribute('aria-current', 'location'); link.dataset.active = 'true'; }
    else { link.removeAttribute('aria-current'); delete link.dataset.active; }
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
  if (!preview) setActive(focusId || lastDesignSection);
  else setActive('preview');
}
function route() {
  const hash = location.hash.replace('#', '');
  if (hash === 'preview') { showMode(true); return; }
  if (sections.includes(hash)) { showMode(false, hash); expandBranch(hash); return; }
  showMode(false, 'colors');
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
  if (event.key === 'Escape' && !document.fullscreenElement && window.innerWidth < 768 && sidebar.getAttribute('aria-hidden') !== 'true') {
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
    if (breakpoint.matches) sidebar.open(); else sidebar.close();
  }
  syncMenuState();
});
new MutationObserver(syncMenuState).observe(sidebar, { attributes: true, attributeFilter: ['aria-hidden'] });
window.addEventListener('resize', syncMenuState);
syncMenuState();

let ready = false;
document.addEventListener('basecoat:initialized', () => { ready = true; });
window.addEventListener('load', () => {
  window.setTimeout(() => {
    if (!ready && !sidebar.dataset.sidebarInitialized) {
      document.querySelector('#cdn-warning').classList.add('visible');
    }
  }, 3000);
});
