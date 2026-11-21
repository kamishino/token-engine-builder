import assert from 'node:assert/strict';
import test from 'node:test';
import {
  aliasTarget,
  containsAlias,
  followAliasChain,
  isAlias,
  MAX_ALIAS_DEPTH,
} from '../src/shared/aliases.ts';

test('aliasTarget extracts the path of a whole-value alias only', () => {
  assert.equal(aliasTarget('{a.b}'), 'a.b');
  assert.equal(aliasTarget('  {a.b} '), 'a.b');
  assert.equal(aliasTarget('x {a.b}'), undefined);
  assert.equal(aliasTarget(12), undefined);
  assert.equal(isAlias('{a.b}'), true);
  assert.equal(isAlias('plain'), false);
  assert.equal(containsAlias({ x: { y: '{a}' } }), true);
  assert.equal(containsAlias({ x: 1 }), false);
});

test('followAliasChain walks hops to a value, missing path, cycle, or depth cap', () => {
  const tokens = new Map([
    ['a', { value: '{b}' }],
    ['b', { value: 'oklch(50% 0.1 250)' }],
    ['c', { value: '{missing}' }],
    ['x', { value: '{y}' }],
    ['y', { value: '{x}' }],
  ]);
  assert.deepEqual(followAliasChain('a', tokens), { chain: ['a', 'b'], end: 'value' });
  assert.deepEqual(followAliasChain('c', tokens), { chain: ['c', 'missing'], end: 'missing' });
  assert.deepEqual(followAliasChain('zzz', tokens), { chain: ['zzz'], end: 'missing' });
  assert.deepEqual(followAliasChain('x', tokens), { chain: ['x', 'y', 'x'], end: 'cycle' });

  const deep = new Map();
  for (let i = 0; i <= 20; i++) deep.set(`t${i}`, { value: `{t${i + 1}}` });
  assert.equal(followAliasChain('t0', deep).end, 'depth');
  assert.equal(MAX_ALIAS_DEPTH, 16);
});
