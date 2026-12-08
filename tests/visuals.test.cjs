'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Visuals = require('../src/js/visuals.js');
const DWQ = require('../src/js/data-words-quiz.js');

test('renderAvatarSvg returns valid SVG and ignores non-whitelisted injection payloads (Review Focus #5)', () => {
  const safeSvg = Visuals.renderAvatarSvg({
    hairColor: '#ff5ca8',
    outfitColor: '#7c5cff',
    accessoryId: 'crown',
    petId: 'unicorn',
    size: 140
  });
  assert.ok(safeSvg.startsWith('<svg') && safeSvg.endsWith('</svg>'));
  assert.ok(safeSvg.includes('#ff5ca8'));

  const hostile = Visuals.renderAvatarSvg({
    hairColor: '"><script>alert(1)</script>',
    outfitColor: 'javascript:evil',
    accessoryId: '<img src=x onerror=1>',
    petId: '"><svg onload=1>'
  });
  assert.ok(hostile.startsWith('<svg') && hostile.endsWith('</svg>'));
  assert.equal(hostile.includes('<script'), false);
  assert.equal(hostile.includes('onerror'), false);
  assert.equal(hostile.includes('onload'), false);
});

test('renderWordArtSvg, renderStorySceneSvg, and renderPetEggSvg cover all words, stories, and crack stages', () => {
  for (const w of DWQ.WORDS) {
    const svg = Visuals.renderWordArtSvg(w);
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), `Invalid SVG for word ${w.id}`);
  }
  for (const kind of ['crazyrun', 'petpod', 'aboutme', 'dreamhouse']) {
    const svg = Visuals.renderStorySceneSvg(kind);
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), `Invalid story SVG ${kind}`);
  }
  for (const pet of DWQ.PET_EGGS) {
    for (const stage of [0, 1, 2, 3]) {
      const svg = Visuals.renderPetEggSvg(pet.id, stage);
      assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), `Invalid egg SVG ${pet.id} stage ${stage}`);
    }
  }
});
