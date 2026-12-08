(function (root) {
  'use strict';

  function shuffle(arr, random) {
    const rng = typeof random === 'function' ? random : Math.random;
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function ensureScrambled(items, getVal, originalStr) {
    if (items.length <= 1) return items;
    if (items.map(getVal).join('') === originalStr) {
      // Find two positions with different values to swap
      for (let i = 1; i < items.length; i++) {
        if (getVal(items[i]) !== getVal(items[0])) {
          const tmp = items[0];
          items[0] = items[i];
          items[i] = tmp;
          break;
        }
      }
    }
    return items;
  }

  // ── 1. Puzzle Palace: Word Scramble (index-safe) ──
  function createScrambleState(puzzle, random) {
    const answer = String(puzzle.answer || '').toLowerCase();
    const rawTiles = answer.split('').map((char, idx) => ({ tileIndex: idx, char }));
    const tiles = ensureScrambled(shuffle(rawTiles, random), t => t.char, answer);
    return {
      puzzle,
      answer,
      tiles,
      selectedIndices: [],
      usedHint: false,
      solved: false
    };
  }

  function pickScrambleTile(state, tileIndex) {
    if (!state || state.solved) {
      return { ignored: true, solved: false, wrong: false, starsAwarded: 0 };
    }
    if (state.selectedIndices.includes(tileIndex) || !state.tiles.some(t => t.tileIndex === tileIndex)) {
      return { ignored: true, solved: false, wrong: false, starsAwarded: 0 };
    }
    state.selectedIndices.push(tileIndex);
    const built = state.selectedIndices
      .map(idx => state.tiles.find(t => t.tileIndex === idx).char)
      .join('');

    if (built.length === state.answer.length) {
      if (built === state.answer) {
        state.solved = true;
        return { ignored: false, solved: true, wrong: false, starsAwarded: state.usedHint ? 3 : 5 };
      }
      return { ignored: false, solved: false, wrong: true, starsAwarded: 0 };
    }
    return { ignored: false, solved: false, wrong: false, starsAwarded: 0 };
  }

  function undoScrambleTile(state) {
    if (!state || state.solved || state.selectedIndices.length === 0) return false;
    state.selectedIndices.pop();
    return true;
  }

  function clearScramble(state) {
    if (!state || state.solved) return;
    state.selectedIndices = [];
  }

  function hintScramble(state) {
    if (!state || state.solved) {
      return { tileIndex: null, solved: false, starsAwarded: 0 };
    }
    state.usedHint = true;
    // Trim any wrong prefix first so the revealed letter always lands cleanly
    let validLen = 0;
    while (validLen < state.selectedIndices.length) {
      const tile = state.tiles.find(t => t.tileIndex === state.selectedIndices[validLen]);
      if (tile && tile.char === state.answer[validLen]) {
        validLen += 1;
      } else {
        break;
      }
    }
    state.selectedIndices = state.selectedIndices.slice(0, validLen);
    const neededChar = state.answer[validLen];
    const nextTile = state.tiles.find(
      t => t.char === neededChar && !state.selectedIndices.includes(t.tileIndex)
    );
    if (!nextTile) return { tileIndex: null, solved: false, starsAwarded: 0 };
    const res = pickScrambleTile(state, nextTile.tileIndex);
    return { tileIndex: nextTile.tileIndex, solved: res.solved, starsAwarded: res.starsAwarded };
  }

  // ── 2. Puzzle Palace: Riddle & Odd-One-Out ──
  function checkChoicePuzzle(puzzle, pickedIndex, opts) {
    const o = opts || {};
    const correctIndex = puzzle.type === 'oddone' ? puzzle.oddIndex : puzzle.answerIndex;
    if (!puzzle || o.alreadyAnswered) {
      return { ignored: true, correct: false, starsAwarded: 0, correctIndex };
    }
    const correct = pickedIndex === correctIndex;
    return {
      ignored: false,
      correct,
      starsAwarded: correct ? (o.usedHint ? 3 : 5) : 0,
      correctIndex
    };
  }

  // ── 3. Grammar Arcade: Balloon Pop, Backpack Sorter, Sentence Blocks, Silly Mistake Fixer ──
  function checkBalloonAnswer(item, picked, opts) {
    const o = opts || {};
    if (!item || o.alreadyAnswered) return { ignored: true, correct: false, starsAwarded: 0 };
    const correct = picked === item.answer;
    return { ignored: false, correct, starsAwarded: correct ? (o.usedHint ? 3 : 5) : 0 };
  }

  function checkSorterAnswer(item, basket, opts) {
    const o = opts || {};
    if (!item || o.alreadyAnswered) return { ignored: true, correct: false, starsAwarded: 0 };
    const correct = basket === item.answer;
    return { ignored: false, correct, starsAwarded: correct ? (o.usedHint ? 3 : 5) : 0 };
  }

  function createBlocksState(item, random) {
    const raw = item.tokens.map((text, idx) => ({ blockIndex: idx, text }));
    const blocks = ensureScrambled(shuffle(raw, random), b => b.text + ' ', item.tokens.map(t => t + ' ').join(''));
    return {
      item,
      blocks,
      selectedIndices: [],
      solved: false
    };
  }

  function pickBlock(state, blockIndex) {
    if (!state || state.solved) return { ignored: true };
    if (state.selectedIndices.includes(blockIndex) || !state.blocks.some(b => b.blockIndex === blockIndex)) {
      return { ignored: true };
    }
    state.selectedIndices.push(blockIndex);
    return { ignored: false };
  }

  function undoBlock(state) {
    if (!state || state.solved || state.selectedIndices.length === 0) return false;
    state.selectedIndices.pop();
    return true;
  }

  function checkBlocksAnswer(state, opts) {
    const o = opts || {};
    if (!state || state.solved) {
      return { ignored: true, correct: false, starsAwarded: 0, expected: state ? state.item.fullSentence : '' };
    }
    const built = state.selectedIndices
      .map(idx => state.blocks.find(b => b.blockIndex === idx).text)
      .join(' ');
    const correct = built === state.item.fullSentence;
    if (correct) state.solved = true;
    return {
      ignored: false,
      correct,
      starsAwarded: correct ? (o.usedHint ? 3 : 5) : 0,
      expected: state.item.fullSentence
    };
  }

  function checkFixerAnswer(item, step, opts) {
    const o = opts || {};
    if (!item || !step || o.alreadyAnswered) {
      return { ignored: true, foundWrongWord: false, solved: false, starsAwarded: 0 };
    }
    const foundWrongWord = step.tappedIndex === item.wrongIndex;
    if (!foundWrongWord) {
      return { ignored: false, foundWrongWord: false, solved: false, starsAwarded: 0 };
    }
    if (typeof step.chosenFix !== 'string') {
      return { ignored: false, foundWrongWord: true, solved: false, starsAwarded: 0 };
    }
    const solved = step.chosenFix === item.correctFix;
    return {
      ignored: false,
      foundWrongWord: true,
      solved,
      starsAwarded: solved ? (o.usedHint ? 3 : 5) : 0
    };
  }

  // ── 4. Fun Word Game: Visual Memory Match ──
  function createMemoryGame(words, options) {
    const o = options || {};
    const pairs = Math.max(2, Math.min(words.length, Number(o.pairs) || 6));
    const chosen = shuffle(words, o.random).slice(0, pairs);
    const cards = [];
    for (const w of chosen) {
      cards.push({ uid: w.id + '-art', wordId: w.id, kind: 'art', word: w, matched: false, flipped: false });
      cards.push({ uid: w.id + '-word', wordId: w.id, kind: 'word', word: w, matched: false, flipped: false });
    }
    return {
      cards: shuffle(cards, o.random),
      openUids: [],
      pendingHide: false,
      moves: 0,
      matchedPairs: 0,
      totalPairs: pairs,
      completed: false
    };
  }

  function flipMemoryCard(state, uid) {
    if (!state || state.completed || state.pendingHide) {
      return { ignored: true, match: null, needsHide: false, completed: false, starsAwarded: 0 };
    }
    const card = state.cards.find(c => c.uid === uid);
    if (!card || card.matched || card.flipped) {
      return { ignored: true, match: null, needsHide: false, completed: false, starsAwarded: 0 };
    }
    card.flipped = true;
    state.openUids.push(uid);

    if (state.openUids.length < 2) {
      return { ignored: false, match: null, needsHide: false, completed: false, starsAwarded: 0 };
    }

    state.moves += 1;
    const first = state.cards.find(c => c.uid === state.openUids[0]);
    const second = state.cards.find(c => c.uid === state.openUids[1]);

    if (first.wordId === second.wordId) {
      first.matched = true;
      second.matched = true;
      state.openUids = [];
      state.matchedPairs += 1;
      const completed = state.matchedPairs >= state.totalPairs;
      state.completed = completed;
      const starsAwarded = completed ? (state.moves <= 10 ? 20 : 15) : 0;
      return {
        ignored: false,
        match: true,
        matchedWordId: first.wordId,
        needsHide: false,
        completed,
        starsAwarded
      };
    }

    state.pendingHide = true;
    return { ignored: false, match: false, needsHide: true, completed: false, starsAwarded: 0 };
  }

  function hideUnmatchedCards(state) {
    if (!state) return;
    for (const uid of state.openUids) {
      const c = state.cards.find(item => item.uid === uid);
      if (c && !c.matched) c.flipped = false;
    }
    state.openUids = [];
    state.pendingHide = false;
  }

  // ── 5. Fun Word Game: Word Bubble Pop ──
  function spawnBubbles(state, random) {
    const others = shuffle(
      state.allWords.filter(w => w.id !== state.currentTarget.id),
      random
    ).slice(0, Math.max(1, state.bubbleCount - 1));
    const wave = shuffle([state.currentTarget].concat(others), random);
    state.bubbles = wave.map(w => {
      state.nextBubbleSeq += 1;
      return {
        bubbleId: 'b-' + state.nextBubbleSeq,
        wordId: w.id,
        label: w.word,
        popped: false
      };
    });
  }

  function createBubblePopRound(words, options) {
    const o = options || {};
    const targetCount = Math.max(1, Math.min(words.length, Number(o.targetCount) || 8));
    const bubbleCount = Math.max(3, Math.min(words.length, Number(o.bubbleCount) || 5));
    const durationSec = Math.max(5, Number(o.durationSec) || 30);
    const targets = shuffle(words, o.random).slice(0, targetCount);
    const state = {
      allWords: words.slice(),
      targets,
      targetIndex: 0,
      currentTarget: targets[0] || null,
      bubbleCount,
      bubbles: [],
      nextBubbleSeq: 0,
      hits: 0,
      combo: 0,
      timeLeft: durationSec,
      relaxed: Boolean(o.relaxed),
      completed: false,
      timedOut: false,
      random: o.random
    };
    if (state.currentTarget) spawnBubbles(state, o.random);
    return state;
  }

  function popBubble(state, bubbleId) {
    if (!state || state.completed || state.timedOut) {
      return { ignored: true, hit: false, starsAwarded: 0, combo: state ? state.combo : 0, completed: false };
    }
    const bubble = state.bubbles.find(b => b.bubbleId === bubbleId);
    if (!bubble || bubble.popped) {
      return { ignored: true, hit: false, starsAwarded: 0, combo: state.combo, completed: false };
    }
    bubble.popped = true;
    const hit = bubble.wordId === state.currentTarget.id;
    if (!hit) {
      state.combo = 0;
      return { ignored: false, hit: false, starsAwarded: 0, combo: 0, completed: false };
    }

    state.hits += 1;
    state.combo += 1;
    let starsAwarded = 3;
    if (state.targetIndex + 1 >= state.targets.length) {
      state.completed = true;
      starsAwarded += 10;
      return { ignored: false, hit: true, starsAwarded, combo: state.combo, completed: true };
    }
    state.targetIndex += 1;
    state.currentTarget = state.targets[state.targetIndex];
    spawnBubbles(state, state.random);
    return { ignored: false, hit: true, starsAwarded, combo: state.combo, completed: false };
  }

  function tickBubblePop(state, deltaSec) {
    if (!state || state.completed) return { timeLeft: state ? state.timeLeft : 0, timedOut: false };
    if (state.relaxed) return { timeLeft: state.timeLeft, timedOut: false };
    const step = Number(deltaSec) > 0 ? Number(deltaSec) : 1;
    state.timeLeft = Math.max(0, state.timeLeft - step);
    if (state.timeLeft === 0) state.timedOut = true;
    return { timeLeft: state.timeLeft, timedOut: state.timedOut };
  }

  // ── 6. Fun Word Game: PK XD Pet Egg Hatcher ──
  function buildEggOptions(allWords, target, random) {
    const others = shuffle(allWords.filter(w => w.id !== target.id), random).slice(0, 2);
    return shuffle([target].concat(others), random);
  }

  function createEggHatcher(petEgg, words, random) {
    const queue = shuffle(words, random).slice(0, 3);
    const currentTarget = queue[0] || null;
    return {
      petEgg,
      allWords: words.slice(),
      queue,
      stepIndex: 0,
      crackStage: 0,
      hatched: false,
      currentTarget,
      options: currentTarget ? buildEggOptions(words, currentTarget, random) : [],
      random
    };
  }

  function answerEggStep(state, pickedWordId) {
    if (!state || state.hatched || !state.currentTarget) {
      return { ignored: true, correct: false, crackStage: state ? state.crackStage : 0, hatched: false, starsAwarded: 0 };
    }
    const correct = pickedWordId === state.currentTarget.id;
    if (!correct) {
      return { ignored: false, correct: false, crackStage: state.crackStage, hatched: false, starsAwarded: 0 };
    }
    state.crackStage += 1;
    if (state.crackStage >= 3) {
      state.hatched = true;
      state.currentTarget = null;
      state.options = [];
      return { ignored: false, correct: true, crackStage: 3, hatched: true, starsAwarded: 12 };
    }
    state.stepIndex += 1;
    state.currentTarget = state.queue[state.stepIndex];
    state.options = buildEggOptions(state.allWords, state.currentTarget, state.random);
    return { ignored: false, correct: true, crackStage: state.crackStage, hatched: false, starsAwarded: 0 };
  }

  const exported = {
    createScrambleState,
    pickScrambleTile,
    undoScrambleTile,
    clearScramble,
    hintScramble,
    checkChoicePuzzle,
    checkBalloonAnswer,
    checkSorterAnswer,
    createBlocksState,
    pickBlock,
    undoBlock,
    checkBlocksAnswer,
    checkFixerAnswer,
    createMemoryGame,
    flipMemoryCard,
    hideUnmatchedCards,
    createBubblePopRound,
    popBubble,
    tickBubblePop,
    createEggHatcher,
    answerEggStep
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.GamesLogic = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
