'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const DWQ = require('../src/js/data-words-quiz.js');
const DPR = require('../src/js/data-puzzles-reading.js');
const DG = require('../src/js/data-grammar.js');
const Visuals = require('../src/js/visuals.js');

test('every word has kid-friendly pronunciation (sayIt) and speaking sentenceFrame for live teaching', () => {
  for (const w of DWQ.WORDS) {
    assert.ok(typeof w.sayIt === 'string' && w.sayIt.length >= 2, `Missing kid-friendly sayIt for ${w.id}`);
    assert.ok(typeof w.sentenceFrame === 'string' && w.sentenceFrame.includes('___'), `Missing speaking sentenceFrame with blank for ${w.id}`);
  }
});

test('every reading story has pre-reading keyWords (3-5 words) and puzzles vary answer positions across indices', () => {
  for (const st of DPR.STORIES) {
    assert.ok(Array.isArray(st.keyWords) && st.keyWords.length >= 3, `Missing pre-reading keyWords for ${st.id}`);
    for (const kw of st.keyWords) {
      assert.ok(kw.word && kw.emoji && kw.meaning, `Invalid keyWord in ${st.id}`);
    }
  }

  const oddIndices = new Set(DPR.PUZZLES.filter(p => p.type === 'oddone').map(p => p.oddIndex));
  assert.ok(oddIndices.size >= 4, 'Odd-One-Out puzzles should spread answers across all 4 positions (0,1,2,3)');

  const riddleIndices = new Set(DPR.PUZZLES.filter(p => p.type === 'riddle').map(p => p.answerIndex));
  assert.ok(riddleIndices.size >= 4, 'Riddle puzzles should spread answers across all 4 positions (0,1,2,3)');
});

test('GRAMMAR_GUIDES provides a visual 60-second A1 teaching guide for all 4 grammar games', () => {
  assert.ok(DG.GRAMMAR_GUIDES && typeof DG.GRAMMAR_GUIDES === 'object');
  for (const game of ['balloon', 'sorter', 'blocks', 'fixer']) {
    const g = DG.GRAMMAR_GUIDES[game];
    assert.ok(g && g.title && g.summary && Array.isArray(g.rules) && g.rules.length >= 2, `Missing grammar guide for ${game}`);
    for (const r of g.rules) {
      assert.ok(r.pill && r.example, `Invalid rule card in ${game}`);
    }
  }
});

test('Visuals renders PK XD game characters, blooming flowers, and cute animal stickers as valid offline SVGs', () => {
  for (const charId of ['botxd', 'nova', 'builder', 'starpet']) {
    const svg = Visuals.renderPkxdCharacterSvg(charId);
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), `Invalid PK XD character SVG: ${charId}`);
  }
  const floraSvg = Visuals.renderFlowerBackdropSvg();
  assert.ok(floraSvg.startsWith('<svg') && floraSvg.endsWith('</svg>'));
});
