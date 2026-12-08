'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const DPR = require('../src/js/data-puzzles-reading.js');
const DG = require('../src/js/data-grammar.js');

test('PUZZLES has 20 unique items across scramble (8), riddle (6), and oddone (6)', () => {
  assert.equal(DPR.PUZZLES.length, 20);
  assert.equal(new Set(DPR.PUZZLES.map(p => p.id)).size, 20);
  assert.equal(DPR.PUZZLES.filter(p => p.type === 'scramble').length, 8);
  assert.equal(DPR.PUZZLES.filter(p => p.type === 'riddle').length, 6);
  assert.equal(DPR.PUZZLES.filter(p => p.type === 'oddone').length, 6);

  const repeatedScrambles = DPR.PUZZLES.filter(
    p => p.type === 'scramble' && new Set(p.answer).size < p.answer.length
  );
  assert.ok(repeatedScrambles.length >= 4, 'Expected at least 4 repeated-letter scramble words');

  for (const p of DPR.PUZZLES) {
    assert.ok(p.hintText && p.teacherPrompt);
    if (p.type === 'scramble') {
      assert.ok(p.emoji && p.answer && p.clue);
    }
    if (p.type === 'riddle') {
      assert.equal(p.choices.length, 4);
      assert.ok(p.answerIndex >= 0 && p.answerIndex < 4 && p.explanation);
    }
    if (p.type === 'oddone') {
      assert.equal(p.items.length, 4);
      assert.ok(p.oddIndex >= 0 && p.oddIndex < 4 && p.reason);
    }
  }
});

test('STORIES has 4 stories x 5 questions = 20 with valid clueSentenceIndex and personalized Story 3 (Review Focus #5)', () => {
  assert.equal(DPR.STORIES.length, 4);
  const allQ = DPR.getAllReadingQuestions();
  assert.equal(allQ.length, 20);
  assert.equal(new Set(allQ.map(q => q.id)).size, 20);

  const aboutMeStory = DPR.STORIES.find(s => s.sceneKind === 'aboutme');
  assert.ok(aboutMeStory, 'Expected personalized aboutme story');
  const joinedAboutMe = aboutMeStory.sentences.join(' ');
  assert.ok(joinedAboutMe.includes('{{name}}'));
  assert.ok(joinedAboutMe.includes('{{like}}'));
  assert.ok(joinedAboutMe.includes('{{trait}}'));
  assert.ok(joinedAboutMe.includes('{{dream}}'));

  for (const story of DPR.STORIES) {
    assert.ok(['crazyrun', 'petpod', 'aboutme', 'dreamhouse'].includes(story.sceneKind));
    assert.ok(story.sentences.length >= 4);
    assert.equal(story.questions.length, 5);
    for (const q of story.questions) {
      assert.ok(
        Number.isInteger(q.clueSentenceIndex) &&
        q.clueSentenceIndex >= 0 &&
        q.clueSentenceIndex < story.sentences.length,
        `Out-of-bounds clueSentenceIndex ${q.clueSentenceIndex} in ${story.id}/${q.id}`
      );
      assert.ok(q.choices.length >= 3 && q.answerIndex >= 0 && q.answerIndex < q.choices.length);
      assert.ok(q.explanation && q.teacherPrompt);
    }
  }
});

test('GRAMMAR_ITEMS has 20 unique items (5 balloon, 5 sorter, 5 blocks, 5 fixer) with exact answer consistency', () => {
  assert.equal(DG.GRAMMAR_ITEMS.length, 20);
  assert.equal(new Set(DG.GRAMMAR_ITEMS.map(g => g.id)).size, 20);
  assert.equal(DG.getGrammarByGame('all').length, 20);
  assert.equal(DG.getGrammarByGame('balloon').length, 5);
  assert.equal(DG.getGrammarByGame('sorter').length, 5);
  assert.equal(DG.getGrammarByGame('blocks').length, 5);
  assert.equal(DG.getGrammarByGame('fixer').length, 5);

  for (const item of DG.GRAMMAR_ITEMS) {
    assert.ok(item.hint && item.fullSentence && item.teacherPrompt);
    if (item.game === 'balloon') {
      assert.ok(['am', 'is', 'are'].includes(item.answer));
      assert.deepEqual(item.choices, ['am', 'is', 'are']);
    }
    if (item.game === 'sorter') {
      assert.ok(['a', 'an', 'some'].includes(item.answer));
      assert.ok(item.nounPhrase);
    }
    if (item.game === 'blocks') {
      assert.ok(item.tokens.length >= 4);
      assert.equal(item.tokens.join(' '), item.fullSentence);
    }
    if (item.game === 'fixer') {
      assert.ok(item.wrongIndex >= 0 && item.wrongIndex < item.wrongTokens.length);
      assert.ok(item.fixChoices.includes(item.correctFix));
      const fixed = item.wrongTokens.slice();
      fixed[item.wrongIndex] = item.correctFix;
      assert.equal(fixed.join(' '), item.fullSentence);
    }
  }
});
