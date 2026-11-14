import { renderPreview } from './demo.js';
import { applyFontTrial } from './font-trials.js';
import { renderPageGridGuides } from './grid-guides.js';

const root = document.querySelector('#preview-root');
renderPreview(root);
const trial = new URLSearchParams(location.search).get('font-trial');
if (trial) applyFontTrial(root, trial);

let guidesEnabled = false;
let scheduledFrame = null;
const observedRegions = new Set();

function notifyParent(result) {
  try {
    window.frameElement?.dispatchEvent(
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
  if (!guidesEnabled || scheduledFrame !== null) return;
  scheduledFrame = requestAnimationFrame(() => {
    scheduledFrame = null;
    refreshPageGuides(true);
  });
}

// Observe only real region boxes, never generated overlays or their descendants.
const resizeObserver = new ResizeObserver(scheduleGuideRefresh);
window.setWorkbenchGridGuides = (enabled) => {
  guidesEnabled = Boolean(enabled);
  if (scheduledFrame !== null) {
    cancelAnimationFrame(scheduledFrame);
    scheduledFrame = null;
  }
  return refreshPageGuides();
};
window.addEventListener('resize', scheduleGuideRefresh);
window.addEventListener('load', scheduleGuideRefresh);
document.fonts?.ready.then(scheduleGuideRefresh);
for (const image of root.querySelectorAll('img')) {
  image.addEventListener('load', scheduleGuideRefresh);
}
