import { calculateGrid } from './color-tools.mjs';

const guideStates = new WeakMap();
const pixels = (value) => `${Number.isInteger(value) ? value : Number(value.toFixed(2))}px`;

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
  calculateGrid(width, tracks.length, gutter);
  return { width, gutter, tracks };
}

/** Returns measured geometry, or null when disabled/hidden/not a measurable grid. */
export function renderGridGuides(grid, enabled) {
  const previous = guideStates.get(grid);
  if (previous) {
    previous.overlay.remove();
    if (previous.position !== null && grid.style.position === 'relative') {
      if (previous.position)
        grid.style.setProperty('position', previous.position, previous.priority);
      else grid.style.removeProperty('position');
    }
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
  let offset = 0;
  geometry.tracks.forEach((width, index) => {
    const column = document.createElement('span');
    column.className = 'workbench-grid-guide-column';
    column.style.left = `${offset}px`;
    column.style.width = `${width}px`;
    column.textContent = `Column ${index + 1}: ${pixels(width)}`;
    overlay.append(column);
    offset += width;
    if (index < geometry.tracks.length - 1 && geometry.gutter > 0) {
      const gutter = document.createElement('span');
      gutter.className = 'workbench-grid-guide-gutter';
      gutter.style.left = `${offset}px`;
      gutter.style.width = `${geometry.gutter}px`;
      gutter.textContent = `Gutter: ${pixels(geometry.gutter)}`;
      overlay.append(gutter);
      offset += geometry.gutter;
    }
  });
  const legend = document.createElement('span');
  legend.className = 'workbench-grid-guide-legend';
  legend.textContent = `${geometry.tracks.length} columns · Columns: solid · Gutters: dashed · Gap ${pixels(geometry.gutter)} · Content ${pixels(geometry.width)}`;
  overlay.append(legend);
  grid.append(overlay);
  guideStates.set(grid, { overlay, position, priority });
  return geometry;
}
