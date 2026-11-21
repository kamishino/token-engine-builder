import assert from 'node:assert/strict';
import test from 'node:test';
import { KEBAB_CASE, kebabCase } from '../src/shared/naming.ts';

test('KEBAB_CASE accepts lowercase hyphenated identifiers only', () => {
  for (const ok of ['a', 'a-b1', 'abc', 'a1-b2']) assert.ok(KEBAB_CASE.test(ok), ok);
  for (const bad of ['A', 'a--b', '-a', 'a-', '', 'a_b']) assert.ok(!KEBAB_CASE.test(bad), bad);
});

test('kebabCase converts camelCase segments, leaving digits untouched', () => {
  assert.equal(kebabCase('bgHover'), 'bg-hover');
  assert.equal(kebabCase('step100'), 'step100');
  assert.equal(kebabCase('already-kebab'), 'already-kebab');
});
