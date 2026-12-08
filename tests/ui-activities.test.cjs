'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

test('ui-quiz-puzzles and ui-reading-grammar export all 4 activity mount functions', () => {
  const QP = require('../src/js/ui-quiz-puzzles.js');
  const RG = require('../src/js/ui-reading-grammar.js');
  assert.equal(typeof QP.mountQuizView, 'function');
  assert.equal(typeof QP.mountPuzzlesView, 'function');
  assert.equal(typeof RG.mountReadingView, 'function');
  assert.equal(typeof RG.mountGrammarView, 'function');
});

test('ui-reading-grammar wires interpolateStoryText, revealStoryClue, clue-highlight, and safe textContent', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/js/ui-reading-grammar.js'), 'utf8');
  assert.ok(src.includes('interpolateStoryText'));
  assert.ok(src.includes('revealStoryClue'));
  assert.ok(src.includes('clue-highlight'));
  assert.ok(src.includes('textContent'));
  assert.equal(/innerHTML\s*=\s*[^;]*interpolateStoryText/i.test(src), false);
});
