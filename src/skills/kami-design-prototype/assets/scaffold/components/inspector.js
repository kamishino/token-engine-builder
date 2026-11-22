import { contrastStatus, formatColor, formatRampLabel } from './color-tools.mjs';
import { gridGeometry, renderGridGuides } from './grid-guides.js';
import { createIcon } from './icons.js';
import { refreshSpacingEvidence } from './spacing-evidence.js';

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

export function mountInspector({ root, model, session, copy } = {}) {
  if (!root) throw new Error('mountInspector requires a root element');
  if (!model || typeof model.definitions !== 'function')
    throw new Error('mountInspector requires a token model');
  if (!session) throw new Error('mountInspector requires a trial session');
  const doc = root.ownerDocument ?? document;
  let palette = [];
  let primitiveColors = [];
  let destroyed = false;

  function token(name) {
    return getComputedStyle(root).getPropertyValue(name).trim();
  }
  function effectiveDefinitions() {
    const defs = new Map(model.definitions());
    for (const [name, value] of session.overrides()) defs.set(name, value);
    return defs;
  }
  function primitiveSource(name, seen = new Set()) {
    if (seen.has(name)) throw new Error(`Cyclic alias: ${name}`);
    seen.add(name);
    const entry = model.token(name);
    if (!entry) throw new Error(`Missing declaration: ${name}`);
    if (entry.path.startsWith('primitive.')) {
      if (typeof entry.$value === 'string' && /^\{/.test(entry.$value))
        throw new Error(`Primitive is not a literal: ${name}`);
      return name;
    }
    const value = entry.$value;
    if (typeof value !== 'string') throw new Error(`Invalid alias: ${name}`);
    const match = /^\{([^}]+)\}$/.exec(value.trim());
    if (!match) throw new Error(`Invalid alias: ${name}`);
    const targetPath = match[1];
    let targetName = `--sandbox-${targetPath.replaceAll('.', '-')}`;
    if (typeof model.entryForPath === 'function') {
      const target = model.entryForPath(targetPath);
      if (!target) throw new Error(`Missing declaration: ${targetPath}`);
      targetName = target.cssName;
    }
    return primitiveSource(targetName, seen);
  }
  function displayColor(value, format) {
    const formatted = formatColor(value, format);
    return /^#[0-9a-fA-F]{3,8}$/.test(formatted) ? formatted.toUpperCase() : formatted;
  }
  function technicalChip(text) {
    const chip = doc.createElement('code');
    chip.className = 'technical-chip';
    chip.textContent = text;
    return chip;
  }
  function codeCell(text) {
    const cell = doc.createElement('td');
    cell.append(technicalChip(text));
    return cell;
  }
  function rampBase(family) {
    const raw = root?.dataset?.[`rampBase${family.charAt(0).toUpperCase()}${family.slice(1)}`];
    if (raw === undefined || raw === '') return { base: 500, error: '' };
    const base = Number(raw);
    if (
      !Number.isInteger(base) ||
      ![50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].includes(base)
    )
      return {
        base: null,
        error: `Invalid recorded base step ${raw} for family ${family}; no step highlighted`,
      };
    return { base, error: '' };
  }
  function resultCell(pass) {
    const cell = doc.createElement('td');
    const badge = doc.createElement('span');
    const state = pass == null ? 'unavailable' : pass ? 'pass' : 'fail';
    badge.className = `result-badge result-${state}`;
    badge.append(
      createIcon(pass == null ? 'minus' : pass ? 'check' : 'x'),
      doc.createTextNode(state.toUpperCase()),
    );
    cell.append(badge);
    return cell;
  }
  function evidenceBadge(evidence) {
    const badge = doc.createElement('span');
    badge.className = 'evidence-badge';
    badge.textContent = evidence;
    return badge;
  }
  function textCell(text) {
    const cell = doc.createElement('td');
    cell.textContent = text;
    return cell;
  }
  function paletteSwatch(role) {
    const swatch = doc.createElement('span');
    swatch.className = role && !role.error ? 'palette-swatch' : 'palette-unavailable';
    swatch.setAttribute('aria-hidden', 'true');
    if (role && !role.error) swatch.style.background = role.value;
    return swatch;
  }
  async function copyText(text, successLabel) {
    if (typeof copy === 'function') return copy(text, successLabel);
    const slot = doc.querySelector('#copy-status');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      if (slot) slot.textContent = successLabel;
    } catch (error) {
      if (slot) slot.textContent = `Copy failed: ${error.message}`;
      return false;
    }
    return true;
  }
  function showColorError(message) {
    doc.querySelector('#color-errors').textContent = message;
  }
  function selectedColorFormat() {
    const format = doc.querySelector('#color-format')?.value;
    return format === 'oklch' || format === 'rgb' ? format : 'hex';
  }

  function refreshSpacing() {
    const body = doc.querySelector('#spacing-scale-rows');
    if (body && !body.dataset.built) {
      body.dataset.built = 'true';
      for (let level = 1; level <= 64; level += 1) {
        const tokenName = `--sandbox-semantic-spacing-${level}`;
        const row = doc.createElement('tr');
        const nameCell = doc.createElement('td');
        nameCell.append(technicalChip(`spacing-${level}`));
        const valueCell = doc.createElement('td');
        valueCell.dataset.spaceFor = tokenName;
        valueCell.textContent = '-';
        const barCell = doc.createElement('td');
        const bar = doc.createElement('span');
        bar.className = 'space-bar';
        bar.dataset.spaceBar = tokenName;
        barCell.append(bar);
        row.append(nameCell, valueCell, barCell);
        body.append(row);
      }
    }
    for (const cell of doc.querySelectorAll('[data-space-for]')) {
      const value = token(cell.dataset.spaceFor);
      cell.replaceChildren(
        value
          ? technicalChip(value)
          : doc.createTextNode(`Missing token: ${cell.dataset.spaceFor}`),
      );
    }
    for (const bar of doc.querySelectorAll('[data-space-bar]')) {
      const value = token(bar.dataset.spaceBar);
      bar.style.width = value;
      bar.style.display = value ? '' : 'none';
    }
    const control = doc.querySelector('.spacing-icon-control');
    refreshSpacingEvidence(root);
    if (control) {
      doc.querySelector('#spacing-micro-readout').textContent =
        `Icon gap ${getComputedStyle(control).columnGap}; field gap ${token('--sandbox-semantic-micro-field-gap')}; control inset ${token('--sandbox-semantic-micro-control-inset-block')} / ${token('--sandbox-semantic-micro-control-inset-inline')}`;
    }
    const macro = doc.querySelector('#spacing-macro');
    if (macro && macro.children.length >= 2) {
      const regions = macro.children;
      const gap =
        regions[1].getBoundingClientRect().top - regions[0].getBoundingClientRect().bottom;
      doc.querySelector('#spacing-macro-readout').textContent =
        `Section gap ${measurementValue(gap)}; container gutter ${getComputedStyle(macro).paddingLeft}; declared ${token('--sandbox-semantic-macro-section-gap')} / ${token('--sandbox-semantic-macro-container-gutter')}`;
    }
  }

  function refreshTypeReadouts() {
    for (const cell of doc.querySelectorAll('[data-type-for]')) {
      const style = getComputedStyle(doc.querySelector(cell.dataset.typeFor));
      const family = style.fontFamily.split(',')[0].replaceAll('"', '').replaceAll("'", '').trim();
      cell.replaceChildren(
        technicalChip(family),
        doc.createTextNode(' '),
        technicalChip(style.fontWeight),
      );
    }
    const definitions = effectiveDefinitions();
    for (const cell of doc.querySelectorAll('[data-size-for]')) {
      const style = getComputedStyle(doc.querySelector(cell.dataset.sizeFor));
      cell.replaceChildren(
        technicalChip(style.fontSize),
        doc.createTextNode(' / '),
        technicalChip(style.lineHeight),
      );
      const specimen = doc.querySelector(cell.dataset.sizeFor);
      const suffix = specimen.id.replace('sample-', '');
      const tokenName = `--sandbox-semantic-size-${suffix}`;
      cell.parentElement.firstElementChild.replaceChildren(
        definitions.has(tokenName) || model.token(tokenName)
          ? technicalChip(tokenName)
          : doc.createTextNode('Unavailable'),
      );
    }
  }

  function refreshColors() {
    showColorError('');
    const format = selectedColorFormat();
    const colorsHost = doc.querySelector('#colors');
    if (colorsHost) colorsHost.dataset.colorFormat = format;
    const computed = getComputedStyle(root);
    let definitionsError = '';
    let definitions;
    try {
      definitions = effectiveDefinitions();
      if (!definitions.size) throw new Error('Token model contains no active declarations');
    } catch (error) {
      definitions = new Map();
      definitionsError = error.message;
    }
    const names = new Set(COLOR_ROLES.map((role) => role.token));
    for (const name of definitions.keys()) if (name.startsWith(COLOR_PREFIX)) names.add(name);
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
        // Format/measure from the canonical token-model declaration:
        // browsers serialize computed colors to lab(), which our
        // sRGB/OKLCH parser intentionally does not accept. Computed
        // values still drive swatches and consumption validity above.
        role.formatValue = definitions.get(role.alias) ?? definitions.get(name) ?? role.value;
        role.formatted = displayColor(role.formatValue, format);
      } catch (error) {
        role.error = `Unavailable: ${name} (${error.message})`;
      }
      return role;
    });
    const body = doc.querySelector('#color-role-rows');
    body.replaceChildren();
    for (const role of palette) {
      const row = doc.createElement('tr');
      const swatchCell = doc.createElement('td');
      if (!role.error) swatchCell.append(paletteSwatch(role));
      else swatchCell.textContent = 'Unavailable';
      const evidence = doc.createElement('td');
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
    renderRamps(definitions);
    renderPracticalColors();
    renderContrast();
  }

  function renderRamps(definitions = effectiveDefinitions()) {
    const host = doc.querySelector('#color-ramps');
    const singletons = doc.querySelector('#color-singletons');
    const computed = getComputedStyle(root);
    const format = selectedColorFormat();
    const count = Number(doc.querySelector('#ramp-steps').value);
    const allowed =
      count === 5
        ? [100, 300, 500, 700, 900]
        : count === 9
          ? [100, 200, 300, 400, 500, 600, 700, 800, 900]
          : [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
    host.replaceChildren();
    if (format === 'rgb' || format === 'oklch') {
      const caption = doc.createElement('p');
      caption.className = 'ramp-format-caption';
      caption.textContent = format === 'rgb' ? 'RGB · R G B (0–255)' : 'OKLCH · L% C H°';
      host.append(caption);
    }
    singletons.replaceChildren();
    primitiveColors = [];
    const families = new Map();
    for (const name of definitions.keys()) {
      if (!name.startsWith('--sandbox-primitive-color-')) continue;
      const value = computed.getPropertyValue(name).trim();
      const entry = { token: name, value, formatValue: definitions.get(name) ?? value };
      try {
        primitiveSource(name);
        if (!value || !window.CSS.supports('color', value)) throw new Error('Invalid color');
        entry.formatted = displayColor(entry.formatValue, format);
      } catch (error) {
        entry.error = `Unavailable: ${error.message}`;
      }
      primitiveColors.push(entry);
      const match = /^(.*)-(\d+)$/.exec(name.slice('--sandbox-primitive-color-'.length));
      if (
        match &&
        [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].includes(Number(match[2]))
      ) {
        entry.step = Number(match[2]);
        if (!families.has(match[1])) families.set(match[1], []);
        families.get(match[1]).push(entry);
      } else {
        const row = doc.createElement('tr');
        const chip = doc.createElement('td');
        chip.append(paletteSwatch(entry));
        row.append(
          codeCell(name),
          chip,
          entry.error ? textCell(entry.error) : codeCell(entry.formatted),
        );
        singletons.append(row);
      }
    }
    const baseErrors = [];
    for (const [name, entries] of families) {
      const section = doc.createElement('section');
      const heading = doc.createElement('h4');
      heading.textContent = name;
      const { base, error: baseError } = rampBase(name);
      if (baseError) baseErrors.push(baseError);
      const scroll = doc.createElement('div');
      scroll.className = 'ramp-scroll';
      scroll.tabIndex = 0;
      scroll.setAttribute('role', 'region');
      scroll.setAttribute('aria-label', `${name} stored primitive family`);
      const ramp = doc.createElement('div');
      ramp.className = 'ramp-grid';
      const subset = entries
        .filter((entry) => allowed.includes(entry.step) || entry.step === base)
        .sort((a, b) => a.step - b.step);
      ramp.style.setProperty('--ramp-steps', String(subset.length));
      for (const entry of subset) {
        const stop = doc.createElement('div');
        stop.className = 'ramp-stop';
        if (base !== null && entry.step === base) stop.classList.add('ramp-base');
        const chip = doc.createElement('div');
        chip.className = 'ramp-chip';
        if (!entry.error) chip.style.background = entry.value;
        const label = doc.createElement('span');
        label.className = 'ramp-step';
        label.textContent = String(entry.step);
        const value = doc.createElement('span');
        value.className = 'ramp-value';
        const full = entry.error || entry.formatted;
        let compact = full;
        if (!entry.error && format !== 'hex') {
          try {
            compact = formatRampLabel(entry.formatValue ?? entry.value, format);
          } catch {
            compact = full;
          }
        }
        value.textContent = compact;
        value.title = full;
        const copyBtn = doc.createElement('button');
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
          copyBtn.addEventListener('click', () =>
            copyText(full, `Copied ${name} ${entry.step} ${format}`),
          );
        }
        stop.append(chip, label, value, copyBtn);
        ramp.append(stop);
      }
      scroll.append(ramp);
      section.append(heading, scroll);
      host.append(section);
    }
    if (baseErrors.length) {
      const existing = doc.querySelector('#color-errors').textContent;
      showColorError([existing, ...baseErrors].filter(Boolean).join('; '));
    }
  }

  function renderPracticalColors() {
    const host = doc.querySelector('#color-practical');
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
      const sample = doc.createElement('div');
      sample.className = 'practical-color';
      sample.append(paletteSwatch(background), doc.createTextNode(label));
      if (foreground && !foreground.error && !background.error) {
        sample.style.color = foreground.value;
        sample.style.background = background.value;
        sample.append(doc.createTextNode(' · actual foreground / background'));
      } else
        sample.append(doc.createTextNode(' · foreground unspecified; no passing pair assumed'));
      host.append(sample);
    }
  }

  function renderContrast() {
    const body = doc.querySelector('#contrast-rows');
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
    const unspecified = [];
    for (const suffix of ['success', 'warning', 'error', 'danger', 'info', 'help']) {
      if (!find(suffix)) continue;
      if (find(`on-${suffix}`)) pairs.push([`${suffix} label`, `on-${suffix}`, suffix]);
      else unspecified.push(suffix);
    }
    doc.querySelector('#contrast-feedback-note').textContent = unspecified.length
      ? `Feedback text roles unspecified: ${unspecified.join(', ')}. No text contrast pair is assumed.`
      : '';
    for (const [usage, foreground, background] of pairs) {
      const fg = find(foreground);
      const bg = find(background);
      const row = doc.createElement('tr');
      row.append(textCell(usage));
      for (const [role, suffix] of [
        [fg, foreground],
        [bg, background],
      ]) {
        const cell = doc.createElement('td');
        cell.append(
          paletteSwatch(role),
          doc.createTextNode(`${role?.label || suffix} · `),
          role?.formatted ? technicalChip(role.formatted) : doc.createTextNode('Unavailable'),
        );
        row.append(cell);
      }
      const sample = textCell('Unavailable');
      sample.className = 'contrast-sample';
      try {
        if (!fg || !bg || fg.error || bg.error) throw new Error('Missing or invalid color token');
        const status = contrastStatus(fg.formatValue ?? fg.value, bg.formatValue ?? bg.value);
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
    const identity = doc.querySelector('#grid-identity');
    if (identity) identity.textContent = gridIdentity();
    const edge = doc.querySelector('#grid-edge-padding');
    const pageGrid = doc.querySelector('.page-grid[data-grid-specimen]');
    if (edge && pageGrid) {
      const padding = Number.parseFloat(getComputedStyle(pageGrid).paddingLeft);
      edge.textContent = Number.isFinite(padding) ? measurementValue(padding) : 'unmeasured';
    }
    const body = doc.querySelector('#grid-measurements tbody');
    body.replaceChildren();
    for (const figure of doc.querySelectorAll('[data-grid-specimen]')) {
      renderGridGuides(
        figure,
        doc.querySelector('#grid-guides-toggle').getAttribute('aria-pressed') === 'true',
      );
      const geometry = gridGeometry(figure);
      if (!geometry) continue;
      const { width, gutter, tracks } = geometry;
      const min = Math.min(...tracks);
      const max = Math.max(...tracks);
      const row = doc.createElement('tr');
      row.append(
        textCell(figure.dataset.gridName || 'Grid'),
        codeCell(measurementValue(width)),
        codeCell(String(tracks.length)),
        codeCell(
          min === max
            ? measurementValue(max)
            : `${measurementValue(min)} – ${measurementValue(max)}`,
        ),
        codeCell(measurementValue(gutter)),
      );
      body.append(row);
    }
  }
  function refreshOverview() {
    const overview = doc.querySelector('#system-overview');
    if (!overview) return;
    const display = getComputedStyle(doc.querySelector('#sample-display'));
    const body = getComputedStyle(doc.querySelector('#sample-body'));
    for (const element of overview.querySelectorAll('[data-overview-type]')) {
      const style = element.dataset.overviewType === 'body' ? body : display;
      element.style.fontFamily = style.fontFamily;
      element.style.fontWeight = style.fontWeight;
    }
    overview
      .querySelector('[data-overview-font]')
      .replaceChildren(
        technicalChip(display.fontFamily),
        doc.createTextNode(' · '),
        technicalChip(display.fontWeight),
        doc.createTextNode(' / Body '),
        technicalChip(body.fontFamily),
        doc.createTextNode(' · '),
        technicalChip(body.fontWeight),
      );
    const host = overview.querySelector('#overview-primitive-palette');
    host.replaceChildren();
    for (const family of ['brand', 'neutral', 'success']) {
      const entries = primitiveColors.filter((entry) =>
        entry.token.startsWith(`--sandbox-primitive-color-${family}-`),
      );
      const section = doc.createElement('div');
      section.className = 'overview-family';
      const label = doc.createElement('p');
      const { base } = rampBase(family);
      const anchor = entries.find((entry) => entry.step === base);
      label.textContent = `${family} · ${anchor?.formatted || 'Unavailable'}`;
      const ramp = doc.createElement('div');
      ramp.className = 'overview-mini-ramp';
      for (const entry of [...entries].sort((a, b) => a.step - b.step)) {
        const chip = doc.createElement('span');
        if (!entry.error) chip.style.background = entry.value;
        if (base !== null && entry.step === base) chip.classList.add('ramp-base');
        chip.title = `${entry.step}: ${entry.formatted || entry.error}`;
        ramp.append(chip);
      }
      section.append(label, ramp);
      host.append(section);
    }
    const canvas = palette.find((entry) => entry.token === COLOR_PREFIX + 'canvas');
    const singleton = doc.createElement('p');
    singleton.append(
      paletteSwatch(canvas),
      doc.createTextNode('Canvas · '),
      canvas?.formatted ? technicalChip(canvas.formatted) : doc.createTextNode('Unavailable'),
    );
    host.append(singleton);
  }

  const onRampSteps = () => refreshColors();
  const onColorFormat = () => {
    refreshColors();
    refreshOverview();
  };
  const onGridGuidesToggle = (event) => {
    const button = event.currentTarget;
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    refreshGrids();
  };
  const onColorRefresh = () => refresh();
  let resizeTimer;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(refresh, 100);
  };
  const onFonts = () => refresh();
  doc.querySelector('#ramp-steps')?.addEventListener('change', onRampSteps);
  doc.querySelector('#color-refresh')?.addEventListener('click', onColorRefresh);
  doc.querySelector('#color-format')?.addEventListener('change', onColorFormat);
  doc.querySelector('#grid-guides-toggle')?.addEventListener('click', onGridGuidesToggle);
  window.addEventListener('resize', onResize);
  doc.fonts?.ready.then(onFonts);

  function refresh() {
    if (destroyed) return;
    refreshSpacing();
    refreshTypeReadouts();
    refreshColors();
    refreshGrids();
    refreshOverview();
  }
  return {
    refresh,
    destroy() {
      destroyed = true;
      clearTimeout(resizeTimer);
      doc.querySelector('#ramp-steps')?.removeEventListener('change', onRampSteps);
      doc.querySelector('#color-format')?.removeEventListener('change', onColorFormat);
      doc.querySelector('#grid-guides-toggle')?.removeEventListener('click', onGridGuidesToggle);
      doc.querySelector('#color-refresh')?.removeEventListener('click', onColorRefresh);
      window.removeEventListener('resize', onResize);
    },
  };
}
