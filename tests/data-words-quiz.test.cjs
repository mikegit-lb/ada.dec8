'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const DWQ = require('../src/js/data-words-quiz.js');

test('exports exact counts for categories, words, profile options, questions, eggs, accessories, breaks, badges, and levels', () => {
  assert.deepEqual(DWQ.CATEGORIES.map(c => c.id), ['pkxd', 'aboutme', 'petsfood', 'actions']);
  assert.equal(DWQ.WORDS.length, 24);
  for (const cat of DWQ.CATEGORIES) {
    assert.equal(DWQ.getWordsByCategory(cat.id).length, 6);
  }
  assert.equal(DWQ.getWordsByCategory('all').length, 24);

  assert.equal(DWQ.PROFILE_OPTIONS.likes.length, 10);
  assert.equal(DWQ.PROFILE_OPTIONS.traits.length, 8);
  assert.equal(DWQ.PROFILE_OPTIONS.dreams.length, 8);
  assert.equal(DWQ.PROFILE_OPTIONS.hairColors.length, 5);
  assert.equal(DWQ.PROFILE_OPTIONS.outfitColors.length, 5);

  assert.equal(DWQ.QUESTIONS.length, 20);
  assert.equal(DWQ.QUESTIONS.filter(q => q.type === 'choice').length, 6);
  assert.equal(DWQ.QUESTIONS.filter(q => q.type === 'fill').length, 6);
  assert.equal(DWQ.QUESTIONS.filter(q => q.type === 'listen').length, 4);
  assert.equal(DWQ.QUESTIONS.filter(q => q.type === 'picture').length, 4);

  assert.deepEqual(DWQ.PET_EGGS.map(p => p.id), ['kitty', 'puppy', 'bunny', 'unicorn', 'fox', 'dragon']);
  assert.deepEqual(
    DWQ.ACCESSORIES.map(a => ({ id: a.id, minStars: a.minStars })),
    [
      { id: 'crown', minStars: 10 },
      { id: 'glasses', minStars: 25 },
      { id: 'headphones', minStars: 45 },
      { id: 'wings', minStars: 70 },
      { id: 'wizard', minStars: 100 },
      { id: 'wand', minStars: 140 }
    ]
  );
  assert.equal(DWQ.BRAIN_BREAKS.length, 8);
  assert.deepEqual(
    DWQ.BADGES.map(b => b.id),
    ['star-creator', 'vocab-champion', 'question-hero', 'puzzle-master', 'story-explorer', 'grammar-star']
  );
  assert.deepEqual(
    DWQ.LEVELS.map(l => ({ name: l.name, minStars: l.minStars })),
    [
      { name: 'New Explorer', minStars: 0 },
      { name: 'PK Star Player', minStars: 30 },
      { name: 'Magic Storyteller', minStars: 80 },
      { name: 'Star World Champion', minStars: 150 }
    ]
  );
});

test('every word and question has valid schema, missingLetterIndex, listen fallbackHint, and teacherPrompt', () => {
  const wordIds = new Set(DWQ.WORDS.map(w => w.id));
  assert.equal(wordIds.size, 24);
  for (const w of DWQ.WORDS) {
    assert.ok(w.word && w.emoji && w.artKind && w.accentColor && w.phonetic && w.definition && w.example && w.speakText && w.teacherPrompt);
    assert.ok(Array.isArray(w.syllables) && w.syllables.length >= 1);
    assert.ok(Number.isInteger(w.missingLetterIndex) && w.missingLetterIndex >= 0 && w.missingLetterIndex < w.word.length);
    assert.equal(DWQ.getWordById(w.id).word, w.word);
  }
  assert.equal(DWQ.getWordById('unknown-word'), null);

  const qIds = new Set(DWQ.QUESTIONS.map(q => q.id));
  assert.equal(qIds.size, 20);
  for (const q of DWQ.QUESTIONS) {
    assert.ok(wordIds.has(q.wordId), `Unknown wordId: ${q.wordId}`);
    assert.ok(Array.isArray(q.choices) && q.choices.length === 4);
    assert.ok(q.answerIndex >= 0 && q.answerIndex < 4);
    assert.ok(q.explanation && q.teacherPrompt);
    if (q.type === 'listen') {
      assert.ok(q.speakText && q.fallbackHint, `Listen question ${q.id} missing speakText or fallbackHint`);
    }
    if (q.type === 'picture') {
      assert.ok(wordIds.has(q.visualWordId), `Picture question ${q.id} has invalid visualWordId`);
    }
  }
});
