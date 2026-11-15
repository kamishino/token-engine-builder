import { renderPageGridGuides } from './grid-guides.js';
import { mountWebsitePreview } from './website.js';

// Direct Preview surface: validates the root, renders the project preview, and
// owns the page-grid guide seam. No import-time DOM mutation.
export function mountPreview({ document: doc, project } = {}) {
  if (!doc) throw new Error('mountPreview requires a document');
  const root = doc.querySelector('#preview-root');
  if (!root) throw new Error('mountPreview: missing required root #preview-root');
  const isWebsite = Boolean(project && project.website);
  if (!isWebsite && (!project || typeof project.renderPreview !== 'function'))
    throw new Error('mountPreview requires a project adapter with renderPreview');
  let projectMount = null;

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
      doc.defaultView.frameElement?.dispatchEvent(
        new CustomEvent('workbench:gridchange', { detail: result }),
      );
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

  // Image loads shift page geometry, so rebind after each website page change.
  let imageCleanups = [];
  function bindImageLoads() {
    for (const cleanup of imageCleanups.splice(0)) cleanup();
    for (const image of root.querySelectorAll('img')) {
      const onLoad = () => scheduleGuideRefresh();
      image.addEventListener('load', onLoad);
      imageCleanups.push(() => image.removeEventListener('load', onLoad));
    }
  }

  listen(doc.defaultView, 'resize', scheduleGuideRefresh);
  listen(doc.defaultView, 'load', scheduleGuideRefresh);
  doc.fonts?.ready.then(scheduleGuideRefresh);

  if (isWebsite) {
    projectMount = mountWebsitePreview({
      root,
      website: project.website,
      onPageChange: () => {
        bindImageLoads();
        refreshPageGuides(true);
        scheduleGuideRefresh();
      },
    });
  } else {
    projectMount = project.renderPreview(root);
  }
  bindImageLoads();

  return {
    destroy() {
      destroyed = true;
      resizeObserver.disconnect();
      for (const cleanup of imageCleanups.splice(0)) cleanup();
      projectMount?.destroy?.();
      for (const cleanup of cleanups.splice(0)) cleanup();
      if (scheduledFrame !== null) doc.defaultView.cancelAnimationFrame(scheduledFrame);
    },
  };
}
