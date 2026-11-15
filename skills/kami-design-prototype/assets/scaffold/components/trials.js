import { calculateOklchRamp, dtcgToOklch, formatColor, isInSrgb } from './color-tools.mjs';
import { FONT_TRIALS, getFontTrial } from './font-trials.js';
import { calculateTypeScale, fontPairingPatches, typeScalePatches } from './type-trials.js';

export function mountTrials({ root, dialog, model, session } = {}) {
  if (!root) throw new Error('mountTrials requires a root element');
  if (!dialog) throw new Error('mountTrials requires a dialog element');
  if (!model || typeof model.definitions !== 'function')
    throw new Error('mountTrials requires a token model');
  if (!session) throw new Error('mountTrials requires a trial session');
  const doc = root.ownerDocument ?? document;
  let lastInvoker = null;
  let destroyed = false;
  let colorBaseline = null;
  let colorDraft = null;
  const invalidChannels = new Set();
  const cleanups = [];
  const listen = (target, type, handler, options) => {
    target?.addEventListener(type, handler, options);
    cleanups.push(() => target?.removeEventListener(type, handler, options));
  };

  function textCell(text) {
    const cell = doc.createElement('td');
    cell.textContent = text;
    return cell;
  }
  function codeCell(text) {
    const cell = doc.createElement('td');
    const chip = doc.createElement('code');
    chip.className = 'technical-chip';
    chip.textContent = text;
    cell.append(chip);
    return cell;
  }
  async function copy(text, successLabel) {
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

  function buildFontComparison() {
    const grid = doc.querySelector('#font-comparison-grid');
    grid.replaceChildren();
    for (const trial of FONT_TRIALS) {
      const card = doc.createElement('div');
      card.className = 'font-card';
      const badge = doc.createElement('p');
      badge.className = 'evidence-badge';
      badge.textContent = trial.recommended ? 'Recommended candidate' : 'Candidate';
      const heading = doc.createElement('h4');
      heading.textContent = trial.name;
      heading.style.fontFamily = trial.display;
      heading.style.fontWeight = String(trial.headline);
      const headline = doc.createElement('p');
      headline.className = 'sample-headline';
      headline.style.fontFamily = trial.display;
      headline.style.fontWeight = String(trial.headline);
      headline.textContent = 'Перфоратор для дому та будівництва';
      const copyNode = doc.createElement('p');
      copyNode.className = 'sample-copy';
      copyNode.style.fontFamily = trial.body;
      copyNode.textContent = 'Точна потужність, надійна гарантія та швидка доставка по Україні.';
      const meta = doc.createElement('p');
      meta.className = 'sample-meta';
      meta.textContent = trial.note;
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'trial-button';
      button.textContent = 'Try pairing';
      button.addEventListener('click', () => selectFontTrial(trial.id));
      card.append(badge, heading, headline, copyNode, meta, button);
      grid.append(card);
    }
  }

  function selectFontTrial(id) {
    const trial = getFontTrial(id);
    if (!trial) return;
    session.set('typography', fontPairingPatches(trial), { pairing: id });
  }
  function clearSelectedFontTrial() {
    session.clear('typography');
  }

  function openDialog(panel, invoker) {
    lastInvoker = invoker;
    doc.querySelector('#trial-panel-select').value = panel;
    syncPanelVisibility();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    doc.querySelector('#trial-close').focus();
  }
  function syncPanelVisibility() {
    const panel = doc.querySelector('#trial-panel-select').value;
    doc.querySelector('#trial-panel-typography').hidden = panel !== 'typography';
    doc.querySelector('#trial-panel-color').hidden = panel !== 'color';
    if (panel === 'color') refreshColorPanel();
    if (panel === 'typography') refreshTypePanel();
  }

  function refreshTypePanel() {
    const pairing = doc.querySelector('#type-pairing');
    if (!pairing.options.length) {
      pairing.append(new Option('No pairing (recorded fonts)', ''));
      for (const trial of FONT_TRIALS) pairing.append(new Option(trial.name, trial.id));
    }
    let scale;
    try {
      scale = calculateTypeScale({
        basePx: Number(doc.querySelector('#type-base').value),
        ratio: Number(doc.querySelector('#type-ratio').value),
        headingLeading: Number(doc.querySelector('#type-heading-leading').value),
        bodyLeading: Number(doc.querySelector('#type-body-leading').value),
      });
      doc.querySelector('#type-trial-error').textContent = '';
    } catch (error) {
      doc.querySelector('#type-trial-error').textContent = error.message;
      doc.querySelector('#type-apply').disabled = true;
      return;
    }
    doc.querySelector('#type-apply').disabled = false;
    const tbody = doc.querySelector('#type-trial-table tbody');
    tbody.replaceChildren();
    for (const [role, { sizePx, leadingPx }] of Object.entries(scale)) {
      const row = doc.createElement('tr');
      row.append(textCell(role), codeCell(`${sizePx}px`), codeCell(`${leadingPx}px`));
      tbody.append(row);
    }
    const preview = doc.querySelector('#type-trial-preview');
    const trial = pairing.value ? getFontTrial(pairing.value) : null;
    preview.replaceChildren(
      Object.assign(doc.createElement('p'), {
        className: 'sample-display',
        textContent: 'Display',
        style: `font-size:${scale.display.sizePx}px;line-height:${scale.display.leadingPx}px;${trial ? `font-family:${trial.display}` : ''}`,
      }),
      Object.assign(doc.createElement('p'), {
        className: 'sample-h1',
        textContent: 'Heading 1',
        style: `font-size:${scale.h1.sizePx}px;line-height:${scale.h1.leadingPx}px`,
      }),
      Object.assign(doc.createElement('p'), {
        className: 'sample-body',
        textContent: 'Body copy',
        style: `font-size:${scale.body.sizePx}px;line-height:${scale.body.leadingPx}px;${trial ? `font-family:${trial.body}` : ''}`,
      }),
      Object.assign(doc.createElement('p'), {
        className: 'sample-body-sm',
        textContent: 'Small text',
        style: `font-size:${scale['body-sm'].sizePx}px;line-height:${scale['body-sm'].leadingPx}px`,
      }),
    );
  }

  const CHANNELS = [
    {
      key: 'l',
      input: '#color-anchor-l',
      range: '#color-anchor-l-range',
      label: 'Anchor L%',
      min: 0,
      max: 100,
      delta: 0.1,
      toDraft: (v) => v / 100,
      fromDraft: (a) => a.l * 100,
    },
    {
      key: 'c',
      input: '#color-anchor-c',
      range: '#color-anchor-c-range',
      label: 'Anchor C',
      min: 0,
      max: 0.4,
      delta: 0.001,
      toDraft: (v) => v,
      fromDraft: (a) => a.c,
    },
    {
      key: 'h',
      input: '#color-anchor-h',
      range: '#color-anchor-h-range',
      label: 'Anchor H°',
      min: 0,
      max: 360,
      delta: 1,
      toDraft: (v) => v,
      fromDraft: (a) => a.h,
    },
  ];

  function draftCss(anchor) {
    return `oklch(${anchor.l * 100}% ${anchor.c} ${anchor.h}deg${(anchor.alpha ?? 1) !== 1 ? ` / ${(anchor.alpha ?? 1) * 100}%` : ''})`;
  }
  function setAnchorControlsEnabled(enabled) {
    for (const c of CHANNELS) {
      doc.querySelector(c.input).disabled = !enabled;
      doc.querySelector(c.range).disabled = !enabled;
    }
    doc.querySelector('#color-anchor-picker').disabled = !enabled;
  }
  function syncReadoutOnly() {
    if (!colorDraft) return;
    const readout = doc.querySelector('#color-anchor-readout');
    const alphaText =
      (colorDraft.alpha ?? 1) !== 1
        ? `, opacity ${((colorDraft.alpha ?? 1) * 100).toFixed(2)}%`
        : '';
    readout.textContent = `${draftCss(colorDraft)}${isInSrgb(colorDraft) ? '' : ' (sRGB fallback)'}${alphaText}`;
    const opaqueHex = formatColor(draftCss({ ...colorDraft, alpha: 1 }), 'hex');
    if (/^#[0-9a-fA-F]{6}$/.test(opaqueHex))
      doc.querySelector('#color-anchor-picker').value = opaqueHex;
  }
  function syncControlsFromDraft() {
    if (!colorDraft) return;
    for (const c of CHANNELS) {
      doc.querySelector(c.input).value = String(c.fromDraft(colorDraft));
      doc.querySelector(c.range).value = String(c.fromDraft(colorDraft));
      doc.querySelector(c.input).removeAttribute('aria-invalid');
    }
    invalidChannels.clear();
    syncReadoutOnly();
  }
  function validateChannels() {
    const text = {};
    for (const c of CHANNELS) text[c.key] = doc.querySelector(c.input).value.trim();
    const errors = [];
    invalidChannels.clear();
    for (const c of CHANNELS) {
      const input = doc.querySelector(c.input);
      const raw = text[c.key];
      const value = raw === '' ? Number.NaN : Number(raw);
      if (raw === '' || !Number.isFinite(value) || value < c.min || value > c.max) {
        invalidChannels.add(c.key);
        input.setAttribute('aria-invalid', 'true');
        errors.push(`${c.label} must be a number between ${c.min} and ${c.max}`);
      } else {
        input.removeAttribute('aria-invalid');
      }
    }
    return errors;
  }
  function readDraftFromInputs() {
    const errors = validateChannels();
    if (errors.length) {
      doc.querySelector('#color-trial-error').textContent =
        `${errors[0]}; the last valid draft is kept`;
      doc.querySelector('#color-apply').disabled = true;
      return false;
    }
    doc.querySelector('#color-trial-error').textContent = '';
    const priorAlpha = colorDraft?.alpha ?? colorBaseline?.anchor.alpha ?? 1;
    const read = (key) =>
      Number(doc.querySelector(CHANNELS.find((c) => c.key === key).input).value);
    colorDraft = { l: read('l') / 100, c: read('c'), h: read('h'), alpha: priorAlpha };
    for (const c of CHANNELS) doc.querySelector(c.range).value = doc.querySelector(c.input).value;
    syncReadoutOnly();
    refreshColorPreview();
    return true;
  }
  function updateDraftChannel(channel, displayValue) {
    if (!colorDraft) return;
    const clamped = Math.min(channel.max, Math.max(channel.min, displayValue));
    colorDraft = { ...colorDraft, [channel.key]: channel.toDraft(clamped) };
    doc.querySelector(channel.input).value = String(clamped);
    doc.querySelector(channel.range).value = String(clamped);
    doc.querySelector(channel.input).removeAttribute('aria-invalid');
    syncReadoutOnly();
    refreshColorPreview();
  }
  function storedFamilies() {
    const families = new Map();
    for (const name of model.definitions().keys()) {
      const m = /^--sandbox-primitive-color-(.+)-(\d+)$/.exec(name);
      if (!m) continue;
      if (!families.has(m[1])) families.set(m[1], []);
      families.get(m[1]).push(name);
    }
    return [...families.keys()];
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
  function familyEffectiveAnchor(family, base, baseToken) {
    const patch = session.patches().find((p) => p.path === `primitive.color.${family}.${base}`);
    const value = patch ? patch.$value : model.token(baseToken)?.$value;
    if (value === undefined || value === null)
      throw new Error(`No stored value for ${baseToken}; cannot load anchor`);
    const anchor = dtcgToOklch(value);
    if (![anchor.l, anchor.c, anchor.h, anchor.alpha ?? 1].every(Number.isFinite))
      throw new Error(`Stored value for ${baseToken} is not a valid color`);
    return { anchor, baseValue: value };
  }
  function refreshColorPanel() {
    colorBaseline = null;
    colorDraft = null;
    invalidChannels.clear();
    doc.querySelector('#color-trial-preview').replaceChildren();
    doc.querySelector('#color-trial-status').textContent = '';
    doc.querySelector('#color-anchor-readout').textContent = '';
    const select = doc.querySelector('#color-family');
    const families = storedFamilies();
    if (!select.options.length) {
      for (const f of families) select.append(new Option(f, f));
    }
    const family = select.value || families[0];
    const errorEl = doc.querySelector('#color-trial-error');
    if (!family) {
      errorEl.textContent = 'No stored families';
      doc.querySelector('#color-apply').disabled = true;
      setAnchorControlsEnabled(false);
      return;
    }
    const { base, error } = rampBase(family);
    if (error || base === null || base === 50 || base === 950) {
      errorEl.textContent =
        error || `Base step ${base} is a boundary step and cannot anchor a ramp`;
      doc.querySelector('#color-apply').disabled = true;
      setAnchorControlsEnabled(false);
      return;
    }
    const baseToken = `--sandbox-primitive-color-${family}-${base}`;
    try {
      const { anchor, baseValue } = familyEffectiveAnchor(family, base, baseToken);
      colorBaseline = { family, base, baseToken, anchor, baseValue };
      colorDraft = { ...anchor };
      setAnchorControlsEnabled(true);
      syncControlsFromDraft();
      refreshColorPreview();
    } catch (err) {
      colorBaseline = null;
      colorDraft = null;
      errorEl.textContent = `${err.message}; no fake default palette`;
      doc.querySelector('#color-apply').disabled = true;
      setAnchorControlsEnabled(false);
    }
  }
  function currentRamp() {
    if (!colorBaseline || !colorDraft)
      throw new Error('No color anchor loaded; select a family first');
    const anchor = { ...colorDraft };
    return {
      anchor,
      ramp: calculateOklchRamp(anchor, {
        lightnessMin: Number(doc.querySelector('#color-dark-min').value) / 100,
        lightnessMax: Number(doc.querySelector('#color-light-max').value) / 100,
        clampSrgb: doc.querySelector('#color-guard').checked,
        baseStep: colorBaseline.base,
      }),
    };
  }
  function refreshColorPreview() {
    const host = doc.querySelector('#color-trial-preview');
    const status = doc.querySelector('#color-trial-status');
    const errorEl = doc.querySelector('#color-trial-error');
    if (!colorBaseline || !colorDraft || invalidChannels.size) {
      doc.querySelector('#color-apply').disabled = true;
      return;
    }
    try {
      const { ramp } = currentRamp();
      const clamped = ramp.filter((s) => s.clamped);
      const out = ramp.filter((s) => !s.inSrgb);
      status.textContent = `Clamped ${clamped.length} of ${ramp.length} stops${out.length ? `; out-of-sRGB (HEX is sRGB fallback): ${out.map((s) => s.step).join(', ')}` : ''}`;
      errorEl.textContent = '';
      doc.querySelector('#color-apply').disabled = false;
      host.replaceChildren(
        ...ramp.map((s) => {
          const chip = doc.createElement('span');
          chip.className = 'swatch';
          chip.style.background = s.hex;
          chip.title = `${s.step}: ${s.css} ${s.hex}${s.clamped ? ' (clamped)' : ''}`;
          return chip;
        }),
      );
    } catch (err) {
      host.replaceChildren();
      errorEl.textContent = err.message;
      doc.querySelector('#color-apply').disabled = true;
      status.textContent = '';
    }
  }

  function refreshStatus() {
    if (destroyed) return;
    const count = session.overrides().size;
    const status = doc.querySelector('#trial-status');
    if (status)
      status.textContent = count
        ? `${session.groupCount()} trial group(s) applied — not saved`
        : 'No applied trials — not saved';
    const briefBtn = doc.querySelector('#trial-copy-brief');
    if (briefBtn) {
      briefBtn.disabled = !count;
      briefBtn.textContent = count ? 'Copy revision brief' : 'No applied trial changes';
    }
    const reset = doc.querySelector('#trial-reset');
    if (reset) reset.disabled = !count;
  }

  listen(doc.querySelector('#trial-open-typography'), 'click', (e) =>
    openDialog('typography', e.currentTarget),
  );
  listen(doc.querySelector('#trial-open-color'), 'click', (e) =>
    openDialog('color', e.currentTarget),
  );
  listen(doc.querySelector('#trial-panel-select'), 'change', syncPanelVisibility);
  listen(doc.querySelector('#trial-close'), 'click', () => {
    dialog.close?.();
    if (!dialog.open) dialog.removeAttribute('open');
    lastInvoker?.focus();
  });
  listen(dialog, 'close', () => lastInvoker?.focus());
  for (const id of [
    '#type-base',
    '#type-ratio',
    '#type-heading-leading',
    '#type-body-leading',
    '#type-pairing',
  ])
    listen(doc.querySelector(id), 'input', refreshTypePanel);
  listen(doc.querySelector('#type-apply'), 'click', () => {
    try {
      const scale = calculateTypeScale({
        basePx: Number(doc.querySelector('#type-base').value),
        ratio: Number(doc.querySelector('#type-ratio').value),
        headingLeading: Number(doc.querySelector('#type-heading-leading').value),
        bodyLeading: Number(doc.querySelector('#type-body-leading').value),
      });
      const patches = typeScalePatches(scale);
      const pairing = doc.querySelector('#type-pairing').value;
      if (pairing) patches.push(...fontPairingPatches(getFontTrial(pairing)));
      session.set('typography', patches, {
        basePx: doc.querySelector('#type-base').value,
        ratio: doc.querySelector('#type-ratio').value,
        headingLeading: doc.querySelector('#type-heading-leading').value,
        bodyLeading: doc.querySelector('#type-body-leading').value,
        pairing: pairing || 'none',
      });
    } catch (error) {
      doc.querySelector('#type-trial-error').textContent = error.message;
    }
  });
  listen(doc.querySelector('#type-reset'), 'click', clearSelectedFontTrial);
  listen(doc.querySelector('#color-family'), 'input', refreshColorPanel);
  for (const c of CHANNELS) {
    listen(doc.querySelector(c.input), 'input', readDraftFromInputs);
    listen(doc.querySelector(c.range), 'input', (e) =>
      updateDraftChannel(c, Number(e.currentTarget.value)),
    );
    listen(doc.querySelector(c.range), 'keydown', (e) => {
      const step =
        e.key === 'ArrowRight' || e.key === 'ArrowUp'
          ? c.delta
          : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
            ? -c.delta
            : null;
      if (step === null) return;
      e.preventDefault();
      updateDraftChannel(c, Number(e.currentTarget.value) + step);
    });
  }
  listen(doc.querySelector('#color-anchor-picker'), 'input', (e) => {
    if (!colorDraft) return;
    const converted = dtcgToOklch(e.currentTarget.value);
    colorDraft = { l: converted.l, c: converted.c, h: converted.h, alpha: colorDraft.alpha ?? 1 };
    syncControlsFromDraft();
    refreshColorPreview();
  });
  for (const id of ['#color-light-max', '#color-dark-min', '#color-guard'])
    listen(doc.querySelector(id), 'input', refreshColorPreview);
  listen(doc.querySelector('#color-apply'), 'click', () => {
    if (!colorBaseline || !colorDraft || invalidChannels.size) return;
    try {
      const { anchor, ramp } = currentRamp();
      const family = colorBaseline.family;
      const base = colorBaseline.base;
      const guard = doc.querySelector('#color-guard').checked;
      const anchorUnchanged =
        Math.abs(anchor.l - colorBaseline.anchor.l) < 1e-6 &&
        Math.abs(anchor.c - colorBaseline.anchor.c) < 1e-6 &&
        Math.abs(anchor.h - colorBaseline.anchor.h) < 1e-6 &&
        Math.abs((anchor.alpha ?? 1) - (colorBaseline.anchor.alpha ?? 1)) < 1e-6;
      const generatedValue = (stop) => ({
        colorSpace: 'oklch',
        components: [stop.effective.l, stop.effective.c, stop.effective.h],
        ...(Math.abs((stop.effective.alpha ?? 1) - 1) > 1e-12
          ? { alpha: stop.effective.alpha }
          : {}),
      });
      const patches = [];
      for (const stop of ramp) {
        const path = `primitive.color.${family}.${stop.step}`;
        if (stop.step === base && anchorUnchanged && !stop.clamped) {
          const applied = session.patches().find((p) => p.path === path);
          if (applied) {
            patches.push({ path: applied.path, $type: applied.$type, $value: applied.$value });
            continue;
          }
          if (JSON.stringify(generatedValue(stop)) === JSON.stringify(colorBaseline.baseValue))
            continue;
          patches.push({ path, $type: 'color', $value: generatedValue(stop) });
          continue;
        }
        patches.push({ path, $type: 'color', $value: generatedValue(stop) });
      }
      session.set(`color:${family}`, patches, {
        anchor: { l: anchor.l, c: anchor.c, h: anchor.h, alpha: anchor.alpha ?? 1 },
        lightnessMin: Number(doc.querySelector('#color-dark-min').value) / 100,
        lightnessMax: Number(doc.querySelector('#color-light-max').value) / 100,
        clampSrgb: guard,
        baseStep: base,
        clamped: ramp.filter((s) => s.clamped).map((s) => s.step),
      });
      refreshColorPanel();
    } catch (error) {
      doc.querySelector('#color-trial-error').textContent = error.message;
    }
  });
  listen(doc.querySelector('#color-reset-family'), 'click', () => {
    session.clear(`color:${doc.querySelector('#color-family').value}`);
    refreshColorPanel();
  });
  listen(doc.querySelector('#trial-copy-brief'), 'click', async () => {
    const brief = session.revisionBrief();
    if (!brief) return;
    const ok = await copy(brief, 'Revision brief copied — not saved');
    if (!ok) {
      doc.querySelector('#trial-brief-fallback').hidden = false;
      doc.querySelector('#trial-brief-text').value = brief;
      if (!dialog.open) openDialog('typography', doc.querySelector('#trial-copy-brief'));
    }
  });
  listen(doc.querySelector('#trial-reset'), 'click', () => {
    session.clearAll();
    refreshColorPanel();
  });

  buildFontComparison();
  refreshTypePanel();

  return {
    copy,
    refreshStatus,
    destroy() {
      destroyed = true;
      for (const cleanup of cleanups.splice(0)) cleanup();
    },
  };
}
