import { calculateGrid } from '../../../shared/workbench-grid.js';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log('Usage: grid.mjs --width <number> --columns <integer> --gutter <number>');
  process.exit(0);
}

function value(name: string): number {
  const index = args.indexOf(name);
  if (index === -1 || index + 1 >= args.length) {
    throw new RangeError(`Missing ${name}`);
  }
  const parsed = Number(args[index + 1]);
  if (!Number.isFinite(parsed)) {
    throw new RangeError(`Invalid ${name}`);
  }
  return parsed;
}

try {
  console.log(
    JSON.stringify(
      calculateGrid(value('--width'), value('--columns'), value('--gutter')),
      null,
      2,
    ),
  );
} catch (error) {
  console.error(error instanceof RangeError ? error.message : String(error));
  process.exit(1);
}
