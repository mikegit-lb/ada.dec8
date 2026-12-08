'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const DWQ = require('../src/js/data-words-quiz.js');
const DPR = require('../src/js/data-puzzles-reading.js');
const Activity = require('../src/js/activity-logic.js');

test('buildVocabDrill generates all 4 repetitive steps with readable fallbackClue on Step 3 (Review Focus #2) and valid missing-letter mask on Step 4', () => {
  const pizza = DWQ.getWordById('pizza');
  const d1 = Activity.buildVocabDrill(pizza, DWQ.WORDS, 1, () => 0.4);
  assert.equal(d1.step, 1);
  assert.equal(d1.kind, 'see-say');
  assert.equal(Activity.checkVocabDrillAnswer(d1, 'ok').correct, true);

  const d2 = Activity.buildVocabDrill(pizza, DWQ.WORDS, 2, () => 0.4);
  assert.equal(d2.kind, 'visual-match');
  assert.equal(d2.options.length, 3);
  assert.ok(d2.options.some(o => o.id === 'pizza'));
  assert.equal(Activity.checkVocabDrillAnswer(d2, 'pizza').correct, true);
  assert.equal(Activity.checkVocabDrillAnswer(d2, 'wrong').correct, false);

  const d3 = Activity.buildVocabDrill(pizza, DWQ.WORDS, 3, () => 0.4);
  assert.equal(d3.kind, 'listen-catch');
  assert.equal(d3.options.length, 3);
  assert.ok(d3.fallbackClue && d3.fallbackClue.length > 0);
  assert.equal(Activity.checkVocabDrillAnswer(d3, 'pizza').correct, true);

  const d4 = Activity.buildVocabDrill(pizza, DWQ.WORDS, 4, () => 0.4);
  assert.equal(d4.kind, 'missing-letter');
  assert.equal(d4.maskedWord, 'pi_za');
  assert.equal(d4.missingChar, 'z');
  assert.equal(d4.letterChoices.length, 4);
  assert.ok(d4.letterChoices.includes('z'));
  assert.equal(Activity.checkVocabDrillAnswer(d4, 'z').correct, true);
  assert.equal(Activity.checkVocabDrillAnswer(d4, 'x').correct, false);
});

test('buildAboutMeSentences and interpolateStoryText safely fill blank defaults and preserve raw plain text (Review Focus #5)', () => {
  const emptySentences = Activity.buildAboutMeSentences({ name: '   ', likes: [], traits: [], dreams: [] }, DWQ.PROFILE_OPTIONS);
  assert.ok(emptySentences.length >= 3);
  assert.ok(emptySentences[0].includes('Super Star'));

  const customSentences = Activity.buildAboutMeSentences({
    name: 'Mia',
    likes: ['PK XD', 'drawing'],
    traits: ['kind', 'creative'],
    dreams: ['design a PK XD dream house']
  }, DWQ.PROFILE_OPTIONS);
  assert.ok(customSentences.join(' ').includes('Mia'));
  assert.ok(customSentences.join(' ').includes('PK XD and drawing'));
  assert.ok(customSentences.join(' ').includes('kind and creative'));
  assert.ok(customSentences.join(' ').includes('design a PK XD dream house'));

  const interpolated = Activity.interpolateStoryText(
    'Hello {{name}}, you are {{trait}}, love {{like}}, and dream to {{dream}}.',
    { name: '', likes: [], traits: [], dreams: [] },
    DWQ.PROFILE_OPTIONS
  );
  assert.equal(interpolated, 'Hello Super Star, you are kind, love PK XD, and dream to design a PK XD dream house.');
});

test('useFiftyFiftyHint removes exactly 2 wrong indices and NEVER removes answerIndex across all 20 questions (Review Focus #4)', () => {
  for (const seed of [0.0, 0.37, 0.71, 0.99]) {
    const deck = Activity.createQuestionDeck(DWQ.QUESTIONS);
    for (let i = 0; i < DWQ.QUESTIONS.length; i++) {
      Activity.jumpToQuestion(deck, i);
      const q = Activity.getActiveQuestion(deck);
      const res = Activity.useFiftyFiftyHint(deck, () => seed);
      assert.equal(res.applied, true);
      assert.equal(res.eliminatedIndices.length, 2);
      assert.equal(res.eliminatedIndices.includes(q.answerIndex), false);
    }
  }
});

test('submitQuestionAnswer scores +5/+7/+3/+2, enters retry on miss, and ignores duplicate clicks (Review Focus #3)', () => {
  const deck = Activity.createQuestionDeck(DWQ.QUESTIONS.slice(0, 4));

  // Q0 correct (+5), duplicate click ignored
  const q0 = Activity.getActiveQuestion(deck);
  const a0 = Activity.submitQuestionAnswer(deck, q0.answerIndex);
  const a0Dup = Activity.submitQuestionAnswer(deck, q0.answerIndex);
  assert.equal(a0.correct, true);
  assert.equal(a0.starsAwarded, 5);
  assert.equal(a0Dup.ignored, true);
  assert.equal(a0Dup.starsAwarded, 0);

  // Q1 correct (+5), Q2 correct (streak 3 -> +7)
  Activity.nextQuestion(deck);
  assert.equal(Activity.submitQuestionAnswer(deck, Activity.getActiveQuestion(deck).answerIndex).starsAwarded, 5);
  Activity.nextQuestion(deck);
  assert.equal(Activity.submitQuestionAnswer(deck, Activity.getActiveQuestion(deck).answerIndex).starsAwarded, 7);

  // Q3 miss -> enters retry -> retry correct (+2)
  Activity.nextQuestion(deck);
  const q3 = Activity.getActiveQuestion(deck);
  const wrongIdx = (q3.answerIndex + 1) % 4;
  const miss = Activity.submitQuestionAnswer(deck, wrongIdx);
  assert.equal(miss.correct, false);
  const nxt = Activity.nextQuestion(deck);
  assert.equal(nxt.enteredRetry, true);
  assert.equal(nxt.current.id, q3.id);
  const retryHit = Activity.submitQuestionAnswer(deck, q3.answerIndex);
  assert.equal(retryHit.correct, true);
  assert.equal(retryHit.starsAwarded, 2);
});

test('ReadingSession revealStoryClue highlights exact clueSentenceIndex, lowers award from +6 to +4, and ignores duplicate answers (Review Focus #3)', () => {
  const session = Activity.createReadingSession(DPR.STORIES, 0);
  const story = DPR.STORIES[0];
  const q1 = story.questions[0];
  const q2 = story.questions[1];

  // Q1 without clue -> +6, duplicate ignored
  const r1 = Activity.submitReadingAnswer(session, q1.id, q1.answerIndex);
  assert.equal(r1.correct, true);
  assert.equal(r1.starsAwarded, 6);
  const r1Dup = Activity.submitReadingAnswer(session, q1.id, q1.answerIndex);
  assert.equal(r1Dup.ignored, true);
  assert.equal(r1Dup.starsAwarded, 0);

  // Q2 with clue -> clueSentenceIndex returned & award lowered to +4
  const clue = Activity.revealStoryClue(session, q2.id);
  assert.equal(clue.clueSentenceIndex, q2.clueSentenceIndex);
  assert.equal(clue.sentenceText, story.sentences[q2.clueSentenceIndex]);
  const r2 = Activity.submitReadingAnswer(session, q2.id, q2.answerIndex);
  assert.equal(r2.correct, true);
  assert.equal(r2.starsAwarded, 4);
});
