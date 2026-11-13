import { renderPreview } from './demo.js';
import { applyFontTrial } from './font-trials.js';
import { renderGridGuides } from './grid-guides.js';

const root = document.querySelector('#preview-root');
renderPreview(root);
const trial = new URLSearchParams(location.search).get('font-trial');
if (trial) applyFontTrial(root, trial);

let guidesEnabled = false;
let scheduledFrame = null;
const observedGrids = new Set();

function refreshPageGuides() {
  const grids = [...root.querySelectorAll('[data-page-grid]')];
  for (const grid of observedGrids) {
    if (!grids.includes(grid)) {
      renderGridGuides(grid, false);
      resizeObserver.unobserve(grid);
      observedGrids.delete(grid);
    }
  }
  let visible = 0;
  for (const grid of grids) {
    if (guidesEnabled && !observedGrids.has(grid)) {
      observedGrids.add(grid);
      resizeObserver.observe(grid);
    }
    if (renderGridGuides(grid, guidesEnabled)) visible += 1;
  }
  if (!guidesEnabled) {
    resizeObserver.disconnect();
    observedGrids.clear();
  }
  return visible
    ? { available: true, grids: visible }
    : {
        available: !guidesEnabled,
        grids: 0,
        ...(guidesEnabled
          ? { reason: 'Page grid unavailable: no visible measurable collection grids' }
          : {}),
      };
}

function scheduleGuideRefresh() {
  if (!guidesEnabled || scheduledFrame !== null) return;
  scheduledFrame = requestAnimationFrame(() => {
    scheduledFrame = null;
    refreshPageGuides();
  });
}

// Observe only real grid boxes, never generated overlays or their descendants.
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
document.fonts?.ready.then(scheduleGuideRefresh);
