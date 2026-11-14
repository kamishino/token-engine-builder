import { renderPageGridGuides } from './grid-guides.js';

// Direct Preview surface: validates the root, renders the project preview, and
// owns the page-grid guide seam. No import-time DOM mutation.
export function mountPreview({ document: doc, project } = {}) {
  if (!doc) throw new Error('mountPreview requires a document');
  const root = doc.querySelector('#preview-root');
  if (!root) throw new Error('mountPreview: missing required root #preview-root');
  if (!project || typeof project.renderPreview !== 'function') throw new Error('mountPreview requires a project adapter with renderPreview');
  project.renderPreview(root);

  let guidesEnabled = false;
  let scheduledFrame = null;
  let destroyed = false;
  const observedRegions = new Set();
  const cleanups = [];
  const listen = (target, type, handler, options) => {
    target?.addEventListener(type, handler, options);
    cleanups.push(() => target?.removeEventListener(type, handler, options));
  };

  function notifyParent(result) {
    try {
      doc.defaultView.frameElement?.dispatchEvent(new CustomEvent('workbench:gridchange', { detail: result }));
    } catch {
      // Cross-origin parent: direct Preview remains functional.
    }
  }
  function refreshPageGuides(notify = false) {
    const regions = [...root.querySelectorAll('[data-page-grid]')];
    for (const region of observedRegions) {
      if (!regions.includes(region)) {
        resizeObserver.unobserve(region);
        observedRegions.delete(region);
      }
    }
    if (guidesEnabled) {
      for (const region of regions) {
        if (!observedRegions.has(region)) {
          observedRegions.add(region);
          resizeObserver.observe(region);
        }
      }
    } else {
      resizeObserver.disconnect();
      observedRegions.clear();
    }
    const result = renderPageGridGuides(root, guidesEnabled);
    if (notify) notifyParent(result);
    return result;
  }
  function scheduleGuideRefresh() {
    if (destroyed || !guidesEnabled || scheduledFrame !== null) return;
    scheduledFrame = doc.defaultView.requestAnimationFrame(() => {
      scheduledFrame = null;
      refreshPageGuides(true);
    });
  }
  const resizeObserver = new ResizeObserver(scheduleGuideRefresh);
  doc.defaultView.setWorkbenchGridGuides = (enabled) => {
    guidesEnabled = Boolean(enabled);
    if (scheduledFrame !== null) {
      doc.defaultView.cancelAnimationFrame(scheduledFrame);
      scheduledFrame = null;
    }
    return refreshPageGuides();
  };
  listen(doc.defaultView, 'resize', scheduleGuideRefresh);
  listen(doc.defaultView, 'load', scheduleGuideRefresh);
  doc.fonts?.ready.then(scheduleGuideRefresh);
  for (const image of root.querySelectorAll('img')) {
    listen(image, 'load', scheduleGuideRefresh);
  }

  return {
    destroy() {
      destroyed = true;
      resizeObserver.disconnect();
      for (const cleanup of cleanups.splice(0)) cleanup();
      if (scheduledFrame !== null) doc.defaultView.cancelAnimationFrame(scheduledFrame);
    },
  };
}
