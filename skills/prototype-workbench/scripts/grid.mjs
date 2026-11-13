#!/usr/bin/env node
//#region src/shared/workbench-grid.ts
/** Compute equal column width for a grid: W = N×C + (N−1)×G. */
function calculateGrid(overallWidth, columns, gutterWidth) {
	if (!Number.isFinite(overallWidth) || overallWidth <= 0 || !Number.isInteger(columns) || columns < 1 || !Number.isFinite(gutterWidth) || gutterWidth < 0) throw new RangeError("Grid geometry requires a positive width, at least one column, and a nonnegative gutter");
	const columnWidth = (overallWidth - (columns - 1) * gutterWidth) / columns;
	if (columnWidth <= 0) throw new RangeError("Grid columns and gutters exceed the overall width");
	return {
		overallWidth,
		columns,
		columnWidth,
		gutterWidth
	};
}
//#endregion
//#region src/skills/prototype-workbench/scripts/grid.ts
var args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
	console.log("Usage: grid.mjs --width <number> --columns <integer> --gutter <number>");
	process.exit(0);
}
function value(name) {
	const index = args.indexOf(name);
	if (index === -1 || index + 1 >= args.length) throw new RangeError(`Missing ${name}`);
	const parsed = Number(args[index + 1]);
	if (!Number.isFinite(parsed)) throw new RangeError(`Invalid ${name}`);
	return parsed;
}
try {
	console.log(JSON.stringify(calculateGrid(value("--width"), value("--columns"), value("--gutter")), null, 2));
} catch (error) {
	console.error(error instanceof RangeError ? error.message : String(error));
	process.exit(1);
}
//#endregion
export {};
