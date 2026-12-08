(function (root) {
  'use strict';

  const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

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

  function joinNatural(items) {
    if (!items.length) return '';
    if (items.length === 1) return items[0];
    if (items.length === 2) return items[0] + ' and ' + items[1];
    return items.slice(0, -1).join(', ') + ', and ' + items[items.length - 1];
  }

  function cleanDisplayName(raw) {
    const trimmed = typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ') : '';
    return trimmed ? trimmed.slice(0, 40) : 'Super Star';
  }

  // ── 4-Step Repetitive Vocab Gym ──
  function buildVocabDrill(word, allWords, stepNum, random) {
    const list = Array.isArray(allWords) ? allWords : [];
    const others = shuffle(list.filter(w => w.id !== word.id), random).slice(0, 2);
    const options = shuffle([word].concat(others), random);

    if (stepNum === 1) {
      return { step: 1, kind: 'see-say', word };
    }
    if (stepNum === 2) {
      return { step: 2, kind: 'visual-match', word, options };
    }
    if (stepNum === 3) {
      return {
        step: 3,
        kind: 'listen-catch',
        word,
        options,
        fallbackClue: 'Clue: ' + word.definition + ' (starts with "' + word.word[0].toUpperCase() + '")'
      };
    }

    const idx = Math.max(0, Math.min(word.word.length - 1, Number(word.missingLetterIndex) || 0));
    const missingChar = word.word[idx].toLowerCase();
    const maskedWord = word.word.slice(0, idx) + '_' + word.word.slice(idx + 1);
    const distractors = shuffle(
      ALPHABET.split('').filter(ch => ch !== missingChar),
      random
    ).slice(0, 3);
    const letterChoices = shuffle([missingChar].concat(distractors), random);
    return {
      step: 4,
      kind: 'missing-letter',
      word,
      maskedWord,
      missingChar,
      letterChoices
    };
  }

  function checkVocabDrillAnswer(drill, answer) {
    if (!drill) return { correct: false };
    if (drill.kind === 'see-say') return { correct: true };
    if (drill.kind === 'visual-match' || drill.kind === 'listen-catch') {
      return { correct: answer === drill.word.id };
    }
    if (drill.kind === 'missing-letter') {
      return { correct: String(answer || '').toLowerCase() === drill.missingChar };
    }
    return { correct: false };
  }

  // ── All About Me Sentence Builder & Safe Story Personalization ──
  function buildAboutMeSentences(profile) {
    const p = profile || {};
    const name = cleanDisplayName(p.name);
    const likes = Array.isArray(p.likes) && p.likes.length ? p.likes.slice(0, 3) : ['PK XD'];
    const traits = Array.isArray(p.traits) && p.traits.length ? p.traits.slice(0, 3) : ['kind', 'brave'];
    const dreams = Array.isArray(p.dreams) && p.dreams.length ? p.dreams.slice(0, 2) : ['design a PK XD dream house'];

    return [
      'Hi! My name is ' + name + '!',
      'I am ' + joinNatural(traits) + '.',
      'I really like ' + joinNatural(likes) + '!',
      'My big dream is to ' + joinNatural(dreams) + '!'
    ];
  }

  function interpolateStoryText(text, profile) {
    if (typeof text !== 'string') return '';
    const p = profile || {};
    const name = cleanDisplayName(p.name);
    const like = Array.isArray(p.likes) && p.likes.length ? p.likes[0] : 'PK XD';
    const trait = Array.isArray(p.traits) && p.traits.length ? p.traits[0] : 'kind';
    const dream = Array.isArray(p.dreams) && p.dreams.length ? p.dreams[0] : 'design a PK XD dream house';

    return text
      .split('{{name}}').join(name)
      .split('{{like}}').join(like)
      .split('{{trait}}').join(trait)
      .split('{{dream}}').join(dream);
  }

  // ── Question Quest Engine (20 items) ──
  function createQuestionDeck(questions) {
    return {
      questions: Array.isArray(questions) ? questions.slice() : [],
      currentIndex: 0,
      streak: 0,
      retryQueue: [],
      inRetryMode: false,
      retryIndex: 0,
      eliminatedIndices: [],
      usedHintCurrent: false,
      answeredCurrent: false,
      done: !Array.isArray(questions) || questions.length === 0
    };
  }

  function getActiveQuestion(deck) {
    if (!deck || deck.done) return null;
    if (deck.inRetryMode) {
      return deck.retryQueue[deck.retryIndex] || null;
    }
    return deck.questions[deck.currentIndex] || null;
  }

  function useFiftyFiftyHint(deck, random) {
    const q = getActiveQuestion(deck);
    if (!q || deck.answeredCurrent || deck.usedHintCurrent) {
      return { applied: false, eliminatedIndices: deck ? deck.eliminatedIndices.slice() : [] };
    }
    const wrongIndices = [];
    for (let i = 0; i < q.choices.length; i++) {
      if (i !== q.answerIndex) wrongIndices.push(i);
    }
    const eliminated = shuffle(wrongIndices, random).slice(0, 2).sort((a, b) => a - b);
    deck.eliminatedIndices = eliminated;
    deck.usedHintCurrent = true;
    return { applied: true, eliminatedIndices: eliminated.slice() };
  }

  function submitQuestionAnswer(deck, choiceIndex) {
    const q = getActiveQuestion(deck);
    if (!q || deck.answeredCurrent) {
      return {
        ignored: true,
        correct: false,
        starsAwarded: 0,
        streak: deck ? deck.streak : 0,
        explanation: '',
        correctIndex: q ? q.answerIndex : -1
      };
    }
    deck.answeredCurrent = true;
    const correct = choiceIndex === q.answerIndex;
    let starsAwarded = 0;

    if (correct) {
      deck.streak += 1;
      if (deck.inRetryMode) {
        starsAwarded = 2;
      } else if (deck.usedHintCurrent) {
        starsAwarded = 3;
      } else {
        starsAwarded = 5 + (deck.streak >= 3 ? 2 : 0);
      }
    } else {
      deck.streak = 0;
      if (!deck.inRetryMode && !deck.retryQueue.some(item => item.id === q.id)) {
        deck.retryQueue.push(q);
      }
    }

    return {
      ignored: false,
      correct,
      starsAwarded,
      streak: deck.streak,
      explanation: q.explanation,
      correctIndex: q.answerIndex
    };
  }

  function jumpToQuestion(deck, index) {
    if (!deck || !deck.questions.length) return null;
    const safeIdx = Math.max(0, Math.min(deck.questions.length - 1, Number(index) || 0));
    deck.inRetryMode = false;
    deck.done = false;
    deck.currentIndex = safeIdx;
    deck.eliminatedIndices = [];
    deck.usedHintCurrent = false;
    deck.answeredCurrent = false;
    return deck.questions[safeIdx];
  }

  function nextQuestion(deck) {
    if (!deck) return { done: true, enteredRetry: false, current: null };
    deck.eliminatedIndices = [];
    deck.usedHintCurrent = false;
    deck.answeredCurrent = false;

    if (!deck.inRetryMode) {
      if (deck.currentIndex + 1 < deck.questions.length) {
        deck.currentIndex += 1;
        return { done: false, enteredRetry: false, current: deck.questions[deck.currentIndex] };
      }
      if (deck.retryQueue.length > 0) {
        deck.inRetryMode = true;
        deck.retryIndex = 0;
        return { done: false, enteredRetry: true, current: deck.retryQueue[0] };
      }
      deck.done = true;
      return { done: true, enteredRetry: false, current: null };
    }

    if (deck.retryIndex + 1 < deck.retryQueue.length) {
      deck.retryIndex += 1;
      return { done: false, enteredRetry: false, current: deck.retryQueue[deck.retryIndex] };
    }
    deck.done = true;
    return { done: true, enteredRetry: false, current: null };
  }

  // ── Reading Comprehension Engine (4 stories x 5 = 20 items) ──
  function createReadingSession(stories, storyIndex) {
    const list = Array.isArray(stories) ? stories.slice() : [];
    const idx = Math.max(0, Math.min(Math.max(0, list.length - 1), Number(storyIndex) || 0));
    return {
      stories: list,
      storyIndex: idx,
      revealedClues: {},
      answeredQuestions: {}
    };
  }

  function selectStory(session, storyIndex) {
    if (!session || !session.stories.length) return null;
    session.storyIndex = Math.max(0, Math.min(session.stories.length - 1, Number(storyIndex) || 0));
    return session.stories[session.storyIndex];
  }

  function findReadingQuestion(session, questionId) {
    for (const story of session.stories) {
      const q = story.questions.find(item => item.id === questionId);
      if (q) return { story, question: q };
    }
    return null;
  }

  function revealStoryClue(session, questionId) {
    if (!session) return null;
    const found = findReadingQuestion(session, questionId);
    if (!found) return null;
    session.revealedClues[questionId] = true;
    const idx = found.question.clueSentenceIndex;
    return {
      clueSentenceIndex: idx,
      sentenceText: found.story.sentences[idx] || ''
    };
  }

  function submitReadingAnswer(session, questionId, choiceIndex) {
    if (!session) {
      return { ignored: true, correct: false, starsAwarded: 0, clueSentenceIndex: -1, explanation: '' };
    }
    const found = findReadingQuestion(session, questionId);
    if (!found || session.answeredQuestions[questionId]) {
      return {
        ignored: true,
        correct: false,
        starsAwarded: 0,
        clueSentenceIndex: found ? found.question.clueSentenceIndex : -1,
        explanation: ''
      };
    }
    const q = found.question;
    const correct = choiceIndex === q.answerIndex;
    let starsAwarded = 0;
    if (correct) {
      session.answeredQuestions[questionId] = true;
      starsAwarded = session.revealedClues[questionId] ? 4 : 6;
    }
    return {
      ignored: false,
      correct,
      starsAwarded,
      clueSentenceIndex: q.clueSentenceIndex,
      explanation: q.explanation
    };
  }

  const exported = {
    buildVocabDrill,
    checkVocabDrillAnswer,
    buildAboutMeSentences,
    interpolateStoryText,
    createQuestionDeck,
    getActiveQuestion,
    useFiftyFiftyHint,
    submitQuestionAnswer,
    jumpToQuestion,
    nextQuestion,
    createReadingSession,
    selectStory,
    revealStoryClue,
    submitReadingAnswer
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.ActivityLogic = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
