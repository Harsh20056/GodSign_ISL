import test from 'node:test';
import assert from 'node:assert/strict';
import { getKioskCode, getTabletIdFor, isTrustedTablet, parseTabletId } from './tablets.js';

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

test('a real tablet is trusted only with its own code', () => {
  process.env.KIOSK_LINK_SECRET = 'a secret used only in this test, not a real one';
  const code = getKioskCode('counter-police');
  assert.equal(isTrustedTablet('counter-police', code), true);
  assert.equal(isTrustedTablet('counter-health', code), false);
  assert.equal(isTrustedTablet('demo-police'), true);
  for (const wrong of [undefined, null, '', 'x', code.toUpperCase(), 'é'.repeat(32), {}]) {
    assert.equal(isTrustedTablet('counter-police', wrong), false);
  }
});
