import { calculateOklchRamp, inspectColor } from './color-tools.mjs';
import { FONT_TRIALS, getFontTrial } from './font-trials.js';
import { calculateTypeScale, fontPairingPatches, typeScalePatches } from './type-trials.js';

export function mountTrials({ root, dialog, model, session } = {}) {
  if (!root) throw new Error('mountTrials requires a root element');
  if (!dialog) throw new Error('mountTrials requires a dialog element');
  if (!model || typeof model.definitions !== 'function') throw new Error('mountTrials requires a token model');
  if (!session) throw new Error('mountTrials requires a trial session');
  const doc = root.ownerDocument ?? document;
  let lastInvoker = null;
  let destroyed = false;
  let colorBaseline = null;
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
      Object.assign(doc.createElement('p'), { className: 'sample-display', textContent: 'Display', style: `font-size:${scale.display.sizePx}px;line-height:${scale.display.leadingPx}px;${trial ? `font-family:${trial.display}` : ''}` }),
      Object.assign(doc.createElement('p'), { className: 'sample-h1', textContent: 'Heading 1', style: `font-size:${scale.h1.sizePx}px;line-height:${scale.h1.leadingPx}px` }),
      Object.assign(doc.createElement('p'), { className: 'sample-body', textContent: 'Body copy', style: `font-size:${scale.body.sizePx}px;line-height:${scale.body.leadingPx}px;${trial ? `font-family:${trial.body}` : ''}` }),
      Object.assign(doc.createElement('p'), { className: 'sample-body-sm', textContent: 'Small text', style: `font-size:${scale['body-sm'].sizePx}px;line-height:${scale['body-sm'].leadingPx}px` }),
    );
  }

  function parseOklchCss(css) {
    const m = /oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)deg(?:\s*\/\s*([\d.]+)%?)?\s*\)/i.exec(css);
    if (!m) throw new Error(`Cannot parse anchor: ${css}`);
    return { l: Number(m[1]) / 100, c: Number(m[2]), h: Number(m[3]), alpha: m[4] ? Number(m[4]) / 100 : 1 };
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
    if (!Number.isInteger(base) || ![50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].includes(base))
      return { base: null, error: `Invalid recorded base step ${raw} for family ${family}; no step highlighted` };
    return { base, error: '' };
  }
  function refreshColorPanel() {
    const select = doc.querySelector('#color-family');
    const families = storedFamilies();
    if (!select.options.length) { for (const f of families) select.append(new Option(f, f)); }
    const family = select.value || families[0];
    if (!family) { doc.querySelector('#color-trial-error').textContent = 'No stored families'; return; }
    const { base } = rampBase(family);
    const baseToken = `--sandbox-primitive-color-${family}-${base}`;
    // Computed styles serialize oklch colors as lab(); read the canonical
    // DTCG $value from the token model instead.
    const entry = model.token(baseToken);
    const authored = entry?.$value;
    const isDtcgColor =
      authored && typeof authored === 'object' &&
      (authored.colorSpace === 'oklch' || authored.colorSpace === 'srgb') &&
      Array.isArray(authored.components) && authored.components.length === 3;
    const computed = !isDtcgColor
      ? getComputedStyle(root).getPropertyValue(baseToken).trim()
      : authored.colorSpace === 'oklch'
        ? `oklch(${authored.components[0] * 100}% ${authored.components[1]} ${authored.components[2]}deg${authored.alpha !== undefined ? ` / ${authored.alpha * 100}%` : ''})`
        : `rgb(${authored.components.map((n) => Math.round(n * 255)).join(' ')})`;
    try {
      const anchor = parseOklchCss(inspectColor(computed).oklch);
      doc.querySelector('#color-anchor-l').value = String(Math.round(anchor.l * 1000) / 10);
      doc.querySelector('#color-anchor-c').value = String(anchor.c);
      doc.querySelector('#color-anchor-h').value = String(anchor.h);
    } catch (error) {
      colorBaseline = null;
      doc.querySelector('#color-trial-error').textContent = `${error.message}; no fake default palette`;
      doc.querySelector('#color-apply').disabled = true;
      return;
    }
    refreshColorPreview();
  }
  function currentRamp() {
    const anchor = { l: Number(doc.querySelector('#color-anchor-l').value) / 100, c: Number(doc.querySelector('#color-anchor-c').value), h: Number(doc.querySelector('#color-anchor-h').value), alpha: 1 };
    return { anchor, ramp: calculateOklchRamp(anchor, { lightnessMin: Number(doc.querySelector('#color-dark-min').value) / 100, lightnessMax: Number(doc.querySelector('#color-light-max').value) / 100, clampSrgb: doc.querySelector('#color-guard').checked, baseStep: colorBaseline?.base ?? 500 }) };
  }
  function refreshColorPreview() {
    const host = doc.querySelector('#color-trial-preview');
    const status = doc.querySelector('#color-trial-status');
    const errorEl = doc.querySelector('#color-trial-error');
    try {
      const { ramp } = currentRamp();
      const clamped = ramp.filter((s) => s.clamped);
      const out = ramp.filter((s) => !s.inSrgb);
      status.textContent = `Clamped ${clamped.length} of ${ramp.length} stops${out.length ? `; out-of-sRGB (HEX is sRGB fallback): ${out.map((s) => s.step).join(', ')}` : ''}`;
      errorEl.textContent = '';
      doc.querySelector('#color-apply').disabled = false;
      host.replaceChildren(...ramp.map((s) => {
        const chip = doc.createElement('span');
        chip.className = 'swatch';
        chip.style.background = s.hex;
        chip.title = `${s.step}: ${s.css} ${s.hex}${s.clamped ? ' (clamped)' : ''}`;
        return chip;
      }));
    } catch (error) {
      host.replaceChildren();
      errorEl.textContent = error.message;
      doc.querySelector('#color-apply').disabled = true;
      status.textContent = '';
    }
  }

  function refreshStatus() {
    if (destroyed) return;
    const count = session.overrides().size;
    const status = doc.querySelector('#trial-status');
    if (status) status.textContent = count ? `${session.groupCount()} trial group(s) applied — not saved` : 'No applied trials — not saved';
    const briefBtn = doc.querySelector('#trial-copy-brief');
    if (briefBtn) {
      briefBtn.disabled = !count;
      briefBtn.textContent = count ? 'Copy revision brief' : 'No applied trial changes';
    }
    const reset = doc.querySelector('#trial-reset');
    if (reset) reset.disabled = !count;
  }

  listen(doc.querySelector('#trial-open-typography'), 'click', (e) => openDialog('typography', e.currentTarget));
  listen(doc.querySelector('#trial-open-color'), 'click', (e) => openDialog('color', e.currentTarget));
  listen(doc.querySelector('#trial-panel-select'), 'change', syncPanelVisibility);
  listen(doc.querySelector('#trial-close'), 'click', () => { dialog.close?.(); if (!dialog.open) dialog.removeAttribute('open'); lastInvoker?.focus(); });
  listen(dialog, 'close', () => lastInvoker?.focus());
  for (const id of ['#type-base', '#type-ratio', '#type-heading-leading', '#type-body-leading', '#type-pairing']) listen(doc.querySelector(id), 'input', refreshTypePanel);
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
      session.set('typography', patches, { basePx: doc.querySelector('#type-base').value, ratio: doc.querySelector('#type-ratio').value, headingLeading: doc.querySelector('#type-heading-leading').value, bodyLeading: doc.querySelector('#type-body-leading').value, pairing: pairing || 'none' });
    } catch (error) { doc.querySelector('#type-trial-error').textContent = error.message; }
  });
  listen(doc.querySelector('#type-reset'), 'click', clearSelectedFontTrial);
  for (const id of ['#color-family', '#color-anchor-l', '#color-anchor-c', '#color-anchor-h', '#color-light-max', '#color-dark-min', '#color-guard']) listen(doc.querySelector(id), 'input', () => { if (id === '#color-family') refreshColorPanel(); else refreshColorPreview(); });
  listen(doc.querySelector('#color-apply'), 'click', () => {
    try {
      const { anchor, ramp } = currentRamp();
      const family = doc.querySelector('#color-family').value;
      const base = colorBaseline?.base ?? 500;
      const guard = doc.querySelector('#color-guard').checked;
      const anchorUnchanged = colorBaseline && Math.abs(anchor.l - colorBaseline.anchor.l) < 1e-6 && Math.abs(anchor.c - colorBaseline.anchor.c) < 1e-6 && Math.abs(anchor.h - colorBaseline.anchor.h) < 1e-6;
      const patches = [];
      for (const stop of ramp) {
        if (stop.step === base && anchorUnchanged && !stop.clamped) continue;
        const parsed = parseOklchCss(stop.css);
        patches.push({ path: `primitive.color.${family}.${stop.step}`, $type: 'color', $value: { colorSpace: 'oklch', components: [parsed.l, parsed.c, parsed.h], ...(parsed.alpha !== 1 ? { alpha: parsed.alpha } : {}) } });
      }
      session.set(`color:${family}`, patches, { anchor: { l: anchor.l, c: anchor.c, h: anchor.h }, lightnessMin: Number(doc.querySelector('#color-dark-min').value) / 100, lightnessMax: Number(doc.querySelector('#color-light-max').value) / 100, clampSrgb: guard, baseStep: base, clamped: ramp.filter((s) => s.clamped).map((s) => s.step) });
    } catch (error) { doc.querySelector('#color-trial-error').textContent = error.message; }
  });
  listen(doc.querySelector('#color-reset-family'), 'click', () => session.clear(`color:${doc.querySelector('#color-family').value}`));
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
  listen(doc.querySelector('#trial-reset'), 'click', () => session.clearAll());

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
