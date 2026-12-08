'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

test('index.html contains all required anchors and 13 ordered classic defer script tags', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const requiredIds = [
    'headerAvatarSlot', 'mascotBubble', 'hudStars', 'hudLevel',
    'btnVoice', 'btnSlowVoice', 'btnMute', 'btnTeacherMode', 'teacherBar',
    'btnSpeakingStar', 'btnBrainBreak', 'brainBreakBox', 'trailNav',
    'stage-profile', 'stage-words', 'stage-quiz', 'stage-puzzles',
    'stage-reading', 'stage-grammar', 'stage-wordgames', 'stage-rewards',
    'toastRegion'
  ];
  for (const id of requiredIds) {
    assert.ok(html.includes('id="' + id + '"'), 'Missing anchor id=' + id);
  }

  assert.equal(html.includes('type="module"'), false, 'Must use classic scripts for file:// support');

  const expectedScripts = [
    'src/js/data-words-quiz.js',
    'src/js/data-puzzles-reading.js',
    'src/js/data-grammar.js',
    'src/js/visuals.js',
    'src/js/state.js',
    'src/js/activity-logic.js',
    'src/js/games-logic.js',
    'src/js/audio-manifest.js',
    'src/js/audio.js',
    'src/js/ui-profile-words.js',
    'src/js/ui-quiz-puzzles.js',
    'src/js/ui-reading-grammar.js',
    'src/js/ui-wordgames-rewards.js',
    'src/js/app.js'
  ];
  let lastPos = -1;
  for (const s of expectedScripts) {
    const pos = html.indexOf('src="' + s + '"');
    assert.ok(pos > lastPos, 'Script missing or out of order: ' + s);
    lastPos = pos;
  }
});

test('styles.css supports prefers-reduced-motion and print certificate layout', () => {
  const css = fs.readFileSync(path.join(ROOT, 'src/css/styles.css'), 'utf8');
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
  assert.ok(css.includes('@media print'));
});

test('ui-profile-words exports mountProfileView and mountWordsView and avoids unsafe profile.name innerHTML', () => {
  const mod = require('../src/js/ui-profile-words.js');
  assert.equal(typeof mod.mountProfileView, 'function');
  assert.equal(typeof mod.mountWordsView, 'function');
  const src = fs.readFileSync(path.join(ROOT, 'src/js/ui-profile-words.js'), 'utf8');
  assert.equal(/innerHTML\s*=\s*[^;]*profile\.name/i.test(src), false);
});
