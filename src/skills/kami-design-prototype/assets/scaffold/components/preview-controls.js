import { createIcon } from './icons.js';

const PRESETS = {
  desktop: [1440, 900],
  tablet: [768, 1024],
  phone: [390, 844],
};

export function mountPreviewControls({ frame, model, session } = {}) {
  if (!frame) throw new Error('mountPreviewControls requires a preview frame element');
  if (!model) throw new Error('mountPreviewControls requires a token model');
  if (!session) throw new Error('mountPreviewControls requires a trial session');
  const doc = frame.ownerDocument ?? document;
  let previewGuides = false;
  let wasFrameFullscreen = false;
  const cleanups = [];
  const listen = (target, type, handler, options) => {
    target?.addEventListener(type, handler, options);
    cleanups.push(() => target?.removeEventListener(type, handler, options));
  };

  function gridIdentity() {
    const unquote = (value) =>
      String(value ?? '')
        .trim()
        .replace(/^['"]|['"]$/g, '');
    const systemEntry = model.token('--sandbox-semantic-page-grid-system');
    const referenceEntry = model.token('--sandbox-semantic-page-grid-reference');
    const system = unquote(systemEntry?.cssValue);
    const reference = unquote(referenceEntry?.cssValue);
    return system ? `${system}${reference ? ` · ${reference}` : ''}` : 'Grid system unspecified';
  }
  function measurementValue(value) {
    const whole = Number.isInteger(value);
    return `${whole ? '' : '≈ '}${whole ? String(value) : value.toFixed(2)}px`;
  }
  function gridStatusText(result) {
    if (!previewGuides) return gridIdentity();
    if (result?.available === false)
      return `Page grid unavailable${result.reason ? ': ' + result.reason : ''}`;
    const geometry = result?.geometry;
    if (!geometry) return `${gridIdentity()} · ${result?.grids ?? 0} regions`;
    return `${gridIdentity()} · ${geometry.tracks.length} columns · ${measurementValue(geometry.gutter)} gutter · ${measurementValue(geometry.width)} content`;
  }
  function syncPreviewGuides() {
    const status = doc.querySelector('#preview-grid-status');
    try {
      if (typeof frame.contentWindow?.setWorkbenchGridGuides !== 'function')
        throw new Error('Page grid unavailable');
      const result = frame.contentWindow.setWorkbenchGridGuides(previewGuides);
      if (status)
        status.textContent =
          previewGuides && result?.available === false && !result.reason
            ? 'Page grid unavailable'
            : gridStatusText(result);
    } catch {
      if (status) status.textContent = 'Page grid unavailable';
    }
  }
  function syncFullscreenState() {
    const fullscreen = doc.fullscreenElement === frame;
    const button = doc.querySelector('[data-preview-mode="fullscreen"]');
    if (!button) return;
    button.setAttribute('aria-pressed', String(fullscreen));
    const name = fullscreen ? 'Exit fullscreen' : 'Enter fullscreen';
    button.setAttribute('aria-label', name);
    button.title = name;
    button.replaceChildren(createIcon(fullscreen ? 'minimize' : 'maximize'));
    const dimensions = doc.querySelector('#preview-dimensions');
    if (dimensions)
      dimensions.textContent = fullscreen ? 'Fullscreen' : `${frame.width} × ${frame.height}`;
    if (wasFrameFullscreen && !fullscreen) button.focus();
    wasFrameFullscreen = fullscreen;
    if (frame.contentWindow?.setWorkbenchGridGuides) syncPreviewGuides();
  }
  function syncGridToggle() {
    const button = doc.querySelector('#preview-grid-toggle');
    if (!button) return;
    button.setAttribute('aria-pressed', String(previewGuides));
    const name = previewGuides ? 'Hide page grid' : 'Show page grid';
    button.setAttribute('aria-label', name);
    button.title = name;
    button.replaceChildren(createIcon('grid-3x3'));
  }
  function populatePreviewIcons() {
    doc.querySelector('[data-preview-mode="desktop"]')?.replaceChildren(createIcon('monitor'));
    doc.querySelector('[data-preview-mode="tablet"]')?.replaceChildren(createIcon('tablet'));
    doc.querySelector('[data-preview-mode="phone"]')?.replaceChildren(createIcon('smartphone'));
    syncFullscreenState();
    syncGridToggle();
  }
  function setPreviewPreset(name) {
    const preset = PRESETS[name];
    if (!preset) throw new Error(`Unknown preview preset: ${name}`);
    const [width, height] = preset;
    frame.width = String(width);
    frame.height = String(height);
    frame.style.width = `${width}px`;
    frame.style.height = `${height}px`;
    const dimensions = doc.querySelector('#preview-dimensions');
    if (dimensions) dimensions.textContent = `${width} × ${height}`;
    for (const button of doc.querySelectorAll('[data-preview-mode]')) {
      button.setAttribute('aria-pressed', String(button.dataset.previewMode === name));
    }
    session.syncPreview();
    syncPreviewGuides();
  }

  listen(frame, 'workbench:gridchange', (event) => {
    const status = doc.querySelector('#preview-grid-status');
    if (status) status.textContent = gridStatusText(event.detail);
  });
  listen(doc.querySelector('#preview-grid-toggle'), 'click', () => {
    previewGuides = !previewGuides;
    syncGridToggle();
    syncPreviewGuides();
  });
  listen(frame, 'load', () => {
    session.syncPreview();
    syncPreviewGuides();
  });
  for (const button of doc.querySelectorAll('[data-preview-mode]')) {
    listen(button, 'click', async () => {
      const mode = button.dataset.previewMode;
      if (mode === 'fullscreen') {
        if (doc.fullscreenElement === frame) {
          await doc.exitFullscreen();
          return;
        }
        try {
          await frame.requestFullscreen();
        } catch {
          const dimensions = doc.querySelector('#preview-dimensions');
          if (dimensions) dimensions.textContent = 'Fullscreen unavailable — use direct Preview';
        }
        return;
      }
      if (doc.fullscreenElement) await doc.exitFullscreen();
      setPreviewPreset(mode);
    });
  }
  listen(doc, 'fullscreenchange', syncFullscreenState);

  populatePreviewIcons();
  setPreviewPreset('desktop');

  return {
    destroy() {
      for (const cleanup of cleanups.splice(0)) cleanup();
    },
  };
}
