import test from 'node:test';
import assert from 'node:assert/strict';
import { getTabletIdFor, parseTabletId } from './tablets.js';

test('demo and real staff of one department use different tablets', () => {
  const officer = { role: 'operator', department: 'police' };
  assert.equal(getTabletIdFor({ ...officer, isDemo: true }), 'demo-police');
  assert.equal(getTabletIdFor({ ...officer, isDemo: false }), 'counter-police');
});

test('a tablet id gives back its side and department', () => {
  assert.deepEqual(parseTabletId('demo-health'), { isDemo: true, department: 'health' });
  assert.deepEqual(parseTabletId('counter-admin'), { isDemo: false, department: 'admin' });
});

test('unknown tablet ids are refused', () => {
  for (const id of ['GS-T-402', 'demo-', 'demo-none', 'counter-police ', 'x-demo-police', '', null, {}]) {
    assert.equal(parseTabletId(id), null);
  }
});
