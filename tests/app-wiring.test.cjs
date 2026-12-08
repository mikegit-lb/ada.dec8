'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

test('sanitizeLearnerName defaults blank input and preserves raw text safely without HTML execution (Review Focus #5)', () => {
  const UWR = require('../src/js/ui-wordgames-rewards.js');
  assert.equal(UWR.sanitizeLearnerName(''), 'Super Star');
  assert.equal(UWR.sanitizeLearnerName('   \t\n  '), 'Super Star');
  assert.equal(UWR.sanitizeLearnerName('  Mia   Luna  '), 'Mia Luna');
  const payload = '<img src=x onerror=alert(1)>';
  assert.equal(UWR.sanitizeLearnerName(payload), payload);
  assert.equal(UWR.sanitizeLearnerName('A'.repeat(60)).length, 40);
});

test('ui-wordgames-rewards renders learner name strictly via textContent, never innerHTML', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/js/ui-wordgames-rewards.js'), 'utf8');
  assert.ok(src.includes('textContent'));
  assert.equal(/innerHTML\s*=\s*[^;]*(learnerName|profile\.name)/i.test(src), false);
});

test('UIWordGamesRewards and App export required mount and init functions', () => {
  const UWR = require('../src/js/ui-wordgames-rewards.js');
  const App = require('../src/js/app.js');
  assert.equal(typeof UWR.mountWordGamesView, 'function');
  assert.equal(typeof UWR.mountRewardsView, 'function');
  assert.equal(typeof App.initApp, 'function');
});
