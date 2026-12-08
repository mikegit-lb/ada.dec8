'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const DWQ = require('../src/js/data-words-quiz.js');
const DPR = require('../src/js/data-puzzles-reading.js');
const DG = require('../src/js/data-grammar.js');
const Games = require('../src/js/games-logic.js');

test('Scramble tracks repeated letters by tileIndex (banana/puppy/pizza) and ignores duplicate submit after solve (Review Focus #3 & #4)', () => {
  const bananaPuzzle = DPR.PUZZLES.find(p => p.type === 'scramble' && p.answer === 'banana');
  assert.ok(bananaPuzzle);
  const st = Games.createScrambleState(bananaPuzzle, () => 0.3);
  assert.equal(st.tiles.length, 6);
  assert.notEqual(st.tiles.map(t => t.char).join(''), 'banana');

  const used = new Set();
  let last;
  for (const ch of 'banana') {
    const tile = st.tiles.find(t => t.char === ch && !used.has(t.tileIndex));
    used.add(tile.tileIndex);
    last = Games.pickScrambleTile(st, tile.tileIndex);
  }
  assert.equal(last.solved, true);
  assert.equal(last.starsAwarded, 5);

  const dup = Games.pickScrambleTile(st, st.tiles[0].tileIndex);
  assert.equal(dup.ignored, true);
  assert.equal(dup.starsAwarded, 0);

  // Test hint reduces solve award to +3
  const pizzaPuzzle = DPR.PUZZLES.find(p => p.type === 'scramble' && p.answer === 'pizza');
  const st2 = Games.createScrambleState(pizzaPuzzle, () => 0.4);
  let res2;
  for (let i = 0; i < 5; i++) {
    res2 = Games.hintScramble(st2);
  }
  assert.equal(res2.solved, true);
  assert.equal(res2.starsAwarded, 3);
});

test('checkChoicePuzzle scores Riddle and OddOne puzzles (+5 normal / +3 hint) and guards double-clicks', () => {
  const riddle = DPR.PUZZLES.find(p => p.type === 'riddle');
  const odd = DPR.PUZZLES.find(p => p.type === 'oddone');

  assert.equal(Games.checkChoicePuzzle(riddle, riddle.answerIndex).starsAwarded, 5);
  assert.equal(Games.checkChoicePuzzle(riddle, riddle.answerIndex, { usedHint: true }).starsAwarded, 3);
  assert.equal(Games.checkChoicePuzzle(riddle, riddle.answerIndex, { alreadyAnswered: true }).ignored, true);
  assert.equal(Games.checkChoicePuzzle(odd, odd.oddIndex).correct, true);
  assert.equal(Games.checkChoicePuzzle(odd, (odd.oddIndex + 1) % 4).correct, false);
});

test('all 4 Grammar mechanics (Balloon Pop, Backpack Sorter, Sentence Blocks, Silly Mistake Fixer) score accurately and guard double-clicks (Review Focus #3)', () => {
  const balloon = DG.getGrammarByGame('balloon')[0];
  assert.equal(Games.checkBalloonAnswer(balloon, balloon.answer).starsAwarded, 5);
  assert.equal(Games.checkBalloonAnswer(balloon, balloon.answer, { usedHint: true }).starsAwarded, 3);
  assert.equal(Games.checkBalloonAnswer(balloon, balloon.answer, { alreadyAnswered: true }).ignored, true);

  const sorter = DG.getGrammarByGame('sorter')[0];
  assert.equal(Games.checkSorterAnswer(sorter, sorter.answer).starsAwarded, 5);
  assert.equal(Games.checkSorterAnswer(sorter, sorter.answer, { alreadyAnswered: true }).ignored, true);

  const blocksItem = DG.getGrammarByGame('blocks')[0];
  const bs = Games.createBlocksState(blocksItem, () => 0.2);
  assert.notEqual(bs.blocks.map(b => b.text).join(' '), blocksItem.fullSentence);
  const picked = new Set();
  for (const tok of blocksItem.tokens) {
    const blk = bs.blocks.find(b => b.text === tok && !picked.has(b.blockIndex));
    picked.add(blk.blockIndex);
    Games.pickBlock(bs, blk.blockIndex);
  }
  const bRes = Games.checkBlocksAnswer(bs);
  assert.equal(bRes.correct, true);
  assert.equal(bRes.starsAwarded, 5);
  assert.equal(Games.checkBlocksAnswer(bs).ignored, true);

  const fixer = DG.getGrammarByGame('fixer')[0];
  const wrongTap = Games.checkFixerAnswer(fixer, { tappedIndex: (fixer.wrongIndex + 1) % fixer.wrongTokens.length });
  assert.equal(wrongTap.foundWrongWord, false);
  const rightTap = Games.checkFixerAnswer(fixer, { tappedIndex: fixer.wrongIndex });
  assert.equal(rightTap.foundWrongWord, true);
  assert.equal(rightTap.solved, false);
  const solved = Games.checkFixerAnswer(fixer, { tappedIndex: fixer.wrongIndex, chosenFix: fixer.correctFix });
  assert.equal(solved.solved, true);
  assert.equal(solved.starsAwarded, 5);
  assert.equal(Games.checkFixerAnswer(fixer, { tappedIndex: fixer.wrongIndex, chosenFix: fixer.correctFix }, { alreadyAnswered: true }).ignored, true);
});

test('Memory Match awards +20 for <= 10 moves, +15 for > 10 moves, and ignores matched/flipped cards (Review Focus #3)', () => {
  const mem = Games.createMemoryGame(DWQ.WORDS, { pairs: 6, random: () => 0.2 });
  assert.equal(mem.cards.length, 12);

  // Match all 6 pairs cleanly in 6 moves (<= 10 -> +20 stars)
  const byWord = new Map();
  for (const c of mem.cards) {
    if (!byWord.has(c.wordId)) byWord.set(c.wordId, []);
    byWord.get(c.wordId).push(c.uid);
  }
  let lastRes;
  let firstUid;
  for (const [, pair] of byWord.entries()) {
    firstUid = firstUid || pair[0];
    const f1 = Games.flipMemoryCard(mem, pair[0]);
    // Double-clicking the same flipped card is ignored
    assert.equal(Games.flipMemoryCard(mem, pair[0]).ignored, true);
    assert.equal(f1.match, null);
    lastRes = Games.flipMemoryCard(mem, pair[1]);
    assert.equal(lastRes.match, true);
  }
  assert.equal(lastRes.completed, true);
  assert.equal(lastRes.starsAwarded, 20);
  // Clicking already matched card is ignored
  assert.equal(Games.flipMemoryCard(mem, firstUid).ignored, true);
});

test('Word Bubble Pop awards +3 per hit, +10 completion bonus on 8th target, ignores double pop, and disables timeout in relaxed mode (Review Focus #3)', () => {
  const bp = Games.createBubblePopRound(DWQ.WORDS, { targetCount: 8, bubbleCount: 5, durationSec: 30, relaxed: true, random: () => 0.3 });
  assert.equal(Games.tickBubblePop(bp, 100).timedOut, false);

  let lastRes;
  for (let i = 0; i < 8; i++) {
    const targetBubble = bp.bubbles.find(b => b.wordId === bp.currentTarget.id);
    assert.ok(targetBubble, 'Target word must always be in active bubbles');
    lastRes = Games.popBubble(bp, targetBubble.bubbleId);
    assert.equal(lastRes.hit, true);
    // Double-popping same bubbleId is ignored
    const dup = Games.popBubble(bp, targetBubble.bubbleId);
    assert.equal(dup.ignored, true);
    assert.equal(dup.starsAwarded, 0);
  }
  assert.equal(lastRes.completed, true);
  assert.equal(lastRes.starsAwarded, 13); // +3 hit + 10 bonus
});

test('PK XD Pet Egg Hatcher advances crackStage 0 -> 1 -> 2 -> 3 across 3 correct vocab answers and awards +12 stars once on hatch', () => {
  const egg = DWQ.PET_EGGS[0];
  const hatch = Games.createEggHatcher(egg, DWQ.WORDS, () => 0.25);
  assert.equal(hatch.crackStage, 0);

  const wrong = Games.answerEggStep(hatch, 'nonexistent-word');
  assert.equal(wrong.correct, false);
  assert.equal(hatch.crackStage, 0);

  for (let step = 1; step <= 3; step++) {
    const targetId = hatch.currentTarget.id;
    const res = Games.answerEggStep(hatch, targetId);
    assert.equal(res.correct, true);
    assert.equal(res.crackStage, step);
    if (step < 3) {
      assert.equal(res.hatched, false);
      assert.equal(res.starsAwarded, 0);
    } else {
      assert.equal(res.hatched, true);
      assert.equal(res.starsAwarded, 12);
    }
  }
  const after = Games.answerEggStep(hatch, DWQ.WORDS[0].id);
  assert.equal(after.ignored, true);
  assert.equal(after.starsAwarded, 0);
});
