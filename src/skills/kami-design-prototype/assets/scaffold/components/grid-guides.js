// Local geometry validation (same contract as the shared grid calculator).
function calculateGrid(overallWidth, columns, gutterWidth) {
  if (
    !Number.isFinite(overallWidth) ||
    overallWidth <= 0 ||
    !Number.isInteger(columns) ||
    columns < 1 ||
    !Number.isFinite(gutterWidth) ||
    gutterWidth < 0
  ) {
    throw new RangeError(
      'Grid geometry requires a positive width, at least one column, and a nonnegative gutter',
    );
  }
  const columnWidth = (overallWidth - (columns - 1) * gutterWidth) / columns;
  if (columnWidth <= 0) throw new RangeError('Grid columns and gutters exceed the overall width');
  return { overallWidth, columns, columnWidth, gutterWidth };
}

const guideStates = new WeakMap();
const pageGuideStates = new WeakMap();

/** Measure the real grid content box; absolute guide children never supply tracks. */
export function gridGeometry(grid) {
  if (!grid || grid.getBoundingClientRect().width === 0) return null;
  const style = getComputedStyle(grid);
  if (!['grid', 'inline-grid'].includes(style.display)) return null;
  // Computed explicit tracks are pixel lengths; named grid lines are not tracks.
  const tracks = style.gridTemplateColumns
    .replace(/\[[^\]]*\]/g, '')
    .trim()
    .split(/\s+/)
    .filter((track) => /^\d*\.?\d+px$/.test(track))
    .map(Number.parseFloat);
  if (!tracks.length) return null;
  const width =
    grid.getBoundingClientRect().width -
    (Number.parseFloat(style.paddingLeft) || 0) -
    (Number.parseFloat(style.paddingRight) || 0) -
    (Number.parseFloat(style.borderLeftWidth) || 0) -
    (Number.parseFloat(style.borderRightWidth) || 0);
  const rawGap = style.columnGap;
  const gutter = rawGap.endsWith('%')
    ? (width * Number.parseFloat(rawGap)) / 100
    : Number.parseFloat(rawGap) || 0;
  // Over-constrained real grids are honestly unmeasurable, not fatal.
  try {
    calculateGrid(width, tracks.length, gutter);
  } catch {
    return null;
  }
  return { width, gutter, tracks };
}

/** Shared measured-column/gutter paint; never emits text. */
function paintColumns(overlay, geometry) {
  overlay.replaceChildren();
  let offset = 0;
  geometry.tracks.forEach((width) => {
    const column = document.createElement('span');
    column.className = 'workbench-grid-guide-column';
    column.style.left = `${offset}px`;
    column.style.width = `${width}px`;
    overlay.append(column);
    offset += width;
    if (offset < geometry.width && geometry.gutter > 0) {
      const gutter = document.createElement('span');
      gutter.className = 'workbench-grid-guide-gutter';
      gutter.style.left = `${offset}px`;
      gutter.style.width = `${geometry.gutter}px`;
      overlay.append(gutter);
      offset += geometry.gutter;
    }
  });
}

function detachGuide(host, state) {
  state.overlay.remove();
  if (state.position !== null && host.style.position === 'relative') {
    if (state.position) host.style.setProperty('position', state.position, state.priority);
    else host.style.removeProperty('position');
  }
}

/** Returns measured geometry, or null when disabled/hidden/not a measurable grid. */
export function renderGridGuides(grid, enabled) {
  const previous = guideStates.get(grid);
  if (previous) {
    detachGuide(grid, previous);
    guideStates.delete(grid);
  }
  if (!enabled) return null;
  const geometry = gridGeometry(grid);
  if (!geometry) return null;
  const style = getComputedStyle(grid);
  const position = style.position === 'static' ? grid.style.getPropertyValue('position') : null;
  const priority = grid.style.getPropertyPriority('position');
  if (position !== null) grid.style.position = 'relative';
  const overlay = document.createElement('div');
  overlay.className = 'workbench-grid-guides';
  overlay.dataset.gridGuideOverlay = '';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.insetInlineStart = style.paddingLeft;
  overlay.style.top = style.paddingTop;
  overlay.style.width = `${geometry.width}px`;
  overlay.style.height = `${Math.max(0, grid.clientHeight - (Number.parseFloat(style.paddingTop) || 0) - (Number.parseFloat(style.paddingBottom) || 0))}px`;
  paintColumns(overlay, geometry);
  grid.append(overlay);
  guideStates.set(grid, { overlay, position, priority });
  return geometry;
}

/**
 * One continuous page-height guide over #preview-root-equivalent `root`.
 * All visible [data-page-grid] regions must agree within 1px, else unavailable.
 */
export function renderPageGridGuides(root, enabled) {
  const previous = pageGuideStates.get(root);
  if (previous) {
    detachGuide(root, previous);
    pageGuideStates.delete(root);
  }
  if (!enabled) return { available: false, grids: 0 };
  const regions = [...root.querySelectorAll('[data-page-grid]')].filter(
    (region) => region.getBoundingClientRect().width > 0,
  );
  const measured = regions
    .map((region) => ({ region, geometry: gridGeometry(region) }))
    .filter((entry) => entry.geometry);
  if (!measured.length)
    return { available: false, grids: 0, reason: 'no visible measurable page-grid regions' };
  const rootStyle = getComputedStyle(root);
  const rootRect = root.getBoundingClientRect();
  const rootInset =
    (Number.parseFloat(rootStyle.paddingLeft) || 0) +
    (Number.parseFloat(rootStyle.borderLeftWidth) || 0);
  const first = measured[0];
  const firstStyle = getComputedStyle(first.region);
  const firstLeft =
    first.region.getBoundingClientRect().left -
    rootRect.left +
    (Number.parseFloat(firstStyle.paddingLeft) || 0) +
    (Number.parseFloat(firstStyle.borderLeftWidth) || 0) -
    rootInset;
  const agree = (a, b) => Math.abs(a - b) <= 1;
  const matches = measured.every(({ region, geometry }) => {
    const style = getComputedStyle(region);
    const left =
      region.getBoundingClientRect().left -
      rootRect.left +
      (Number.parseFloat(style.paddingLeft) || 0) +
      (Number.parseFloat(style.borderLeftWidth) || 0) -
      rootInset;
    return (
      agree(left, firstLeft) &&
      agree(geometry.width, first.geometry.width) &&
      agree(geometry.gutter, first.geometry.gutter) &&
      geometry.tracks.length === first.geometry.tracks.length &&
      geometry.tracks.every((track, index) => agree(track, first.geometry.tracks[index]))
    );
  });
  if (!matches)
    return { available: false, grids: measured.length, reason: 'page-grid regions disagree' };
  const geometry = {
    width: first.geometry.width,
    gutter: first.geometry.gutter,
    tracks: first.geometry.tracks,
  };
  const position = rootStyle.position === 'static' ? root.style.getPropertyValue('position') : null;
  const priority = root.style.getPropertyPriority('position');
  if (position !== null) root.style.position = 'relative';
  const overlay = document.createElement('div');
  overlay.className = 'workbench-grid-guides workbench-page-grid-guides';
  overlay.dataset.pageGridGuideOverlay = '';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.left = `${firstLeft}px`;
  overlay.style.top = '0px';
  overlay.style.width = `${geometry.width}px`;
  overlay.style.height = `${root.scrollHeight}px`;
  paintColumns(overlay, geometry);
  root.append(overlay);
  pageGuideStates.set(root, { overlay, position, priority });
  return { available: true, grids: measured.length, geometry };
}
