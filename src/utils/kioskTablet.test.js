import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { DEPARTMENTS } from '../data/departments.js';
import { MESSAGES } from '../data/messages.js';
import { getKioskLink, getKioskTablet } from './kioskTablet.js';

let storage;
beforeEach(() => {
  const store = new Map();
  storage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
});

test('a kiosk without a setup link is the demo police counter', () => {
  assert.equal(getKioskTablet('', storage).tabletId, 'demo-police');
});

test('the setup link is remembered on the next pages', () => {
  const link = getKioskLink('counter-health');
  assert.equal(getKioskTablet(link.slice(link.indexOf('?')), storage).tabletId, 'counter-health');
  assert.equal(getKioskTablet('', storage).tabletId, 'counter-health');
  assert.equal(getKioskTablet('', storage).department, DEPARTMENTS.health);
});

test('a real tablet keeps the code from its link', () => {
  const link = getKioskLink('counter-health', 'abc123');
  assert.equal(getKioskTablet(link.slice(link.indexOf('?')), storage).code, 'abc123');
  assert.equal(getKioskTablet('', storage).code, 'abc123');
  assert.equal(getKioskTablet('?tablet=demo-police', storage).code, '');
});

test('a wrong link does not change the kiosk', () => {
  getKioskTablet('?tablet=counter-revenue', storage);
  assert.equal(getKioskTablet('?tablet=counter-unknown', storage).tabletId, 'counter-revenue');
});

test('every request a visitor can choose has a message', () => {
  for (const { services } of Object.values(DEPARTMENTS)) {
    for (const id of services) assert.ok(MESSAGES[id], id);
  }
});
