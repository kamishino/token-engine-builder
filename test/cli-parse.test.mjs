import assert from 'node:assert/strict';
import test from 'node:test';
import { parseFlags, UsageError } from '../src/shared/cli-parse.ts';

const FLAGS = [
  { flag: '--name', arg: '<name>' },
  { flag: '--force' },
  { flag: '--package', arg: '[name]', optionalValue: true },
  { flag: '--mode', arg: '<mode>', choices: ['fast', 'slow'] },
];

function usageError(fn, message) {
  assert.throws(
    fn,
    (error) =>
      error instanceof UsageError &&
      error instanceof RangeError &&
      error.message === message,
  );
}

test('separate and = value forms produce the same result', () => {
  const separate = parseFlags(['--name', 'ui', '--force'], FLAGS);
  const inline = parseFlags(['--name=ui', '--force'], FLAGS);
  assert.equal(separate.get('--name'), 'ui');
  assert.equal(inline.get('--name'), 'ui');
  assert.equal(separate.has('--force'), true);
  assert.equal(inline.has('--force'), true);
  assert.equal(separate.get('--force'), undefined);
});

test('values may start with - inline but not in the next token', () => {
  assert.equal(parseFlags(['--name=-x'], FLAGS).get('--name'), '-x');
  usageError(() => parseFlags(['--name', '-x'], FLAGS), 'missing value for --name');
});

test('unknown flags reject with the token as typed', () => {
  usageError(() => parseFlags(['--bogus'], FLAGS), 'unknown option: --bogus');
  usageError(() => parseFlags(['--bogus=1'], FLAGS), 'unknown option: --bogus=1');
});

test('a flag used twice rejects as a duplicate', () => {
  usageError(
    () => parseFlags(['--name', 'a', '--name=b'], FLAGS),
    'duplicate option: --name',
  );
  usageError(() => parseFlags(['--force', '--force'], FLAGS), 'duplicate option: --force');
});

test('a boolean flag rejects an inline value', () => {
  usageError(() => parseFlags(['--force=yes'], FLAGS), 'option --force takes no value');
});

test('a valued flag rejects a missing or empty value', () => {
  usageError(() => parseFlags(['--name'], FLAGS), 'missing value for --name');
  usageError(() => parseFlags(['--name='], FLAGS), 'missing value for --name');
  usageError(() => parseFlags(['--name', ''], FLAGS), 'missing value for --name');
});

test('an optional-value flag parses bare or with a value', () => {
  const bare = parseFlags(['--package', '--force'], FLAGS);
  assert.equal(bare.has('--package'), true);
  assert.equal(bare.get('--package'), undefined);
  assert.equal(bare.has('--force'), true);
  assert.equal(parseFlags(['--package', 'ui'], FLAGS).get('--package'), 'ui');
  assert.equal(parseFlags(['--package=ui'], FLAGS).get('--package'), 'ui');
  usageError(() => parseFlags(['--package='], FLAGS), 'missing value for --package');
});

test('choices reject out-of-set values with the exact message', () => {
  assert.equal(parseFlags(['--mode', 'fast'], FLAGS).get('--mode'), 'fast');
  usageError(
    () => parseFlags(['--mode', 'bad'], FLAGS),
    '--mode must be one of fast, slow, got "bad"',
  );
});

test('required flags report with or without a command prefix', () => {
  const required = [{ flag: '--root', arg: '<dir>', required: true }];
  usageError(() => parseFlags([], required), '--root <dir> is required');
  usageError(
    () => parseFlags([], required, { command: 'serve' }),
    'serve requires --root <dir>',
  );
});

test('positionals are collected only when enabled', () => {
  const parsed = parseFlags(['one', '--force', 'two'], FLAGS, { positionals: true });
  assert.deepEqual(parsed.positionals, ['one', 'two']);
  const none = parseFlags(['--force'], FLAGS);
  assert.deepEqual(none.positionals, []);
  usageError(() => parseFlags(['stray'], FLAGS), 'unexpected argument: stray');
});

test('has and get reject undeclared flags with a plain Error', () => {
  const parsed = parseFlags(['--name', 'ui'], FLAGS);
  assert.throws(() => parsed.has('--undeclared'), {
    name: 'Error',
    message: 'flag not declared: --undeclared',
  });
  assert.throws(() => parsed.get('--undeclared'), {
    name: 'Error',
    message: 'flag not declared: --undeclared',
  });
  assert.throws(
    () => parsed.has('--undeclared'),
    (error) => !(error instanceof UsageError),
  );
  assert.equal(parsed.has('--force'), false);
  assert.equal(parsed.get('--force'), undefined);
});
