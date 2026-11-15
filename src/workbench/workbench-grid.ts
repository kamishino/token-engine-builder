export interface GridGeometry {
  overallWidth: number;
  columns: number;
  columnWidth: number;
  gutterWidth: number;
}

/** Compute equal column width for a grid: W = N×C + (N−1)×G. */
export function calculateGrid(
  overallWidth: number,
  columns: number,
  gutterWidth: number,
): GridGeometry {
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
  if (columnWidth <= 0) {
    throw new RangeError('Grid columns and gutters exceed the overall width');
  }
  return { overallWidth, columns, columnWidth, gutterWidth };
}
