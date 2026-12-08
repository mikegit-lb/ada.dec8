(function (root) {
  'use strict';

  const GRAMMAR_ITEMS = [
    // ── Game 1: Balloon Pop (am / is / are) — 5 items ──
    {
      id: 'g1', game: 'balloon', emoji: '🌟',
      sentenceBefore: 'I', sentenceAfter: 'a kind and creative girl!',
      choices: ['am', 'is', 'are'], answer: 'am',
      hint: 'Always use "am" with "I"!',
      fullSentence: 'I am a kind and creative girl!',
      teacherPrompt: 'Ask her to say: "I am kind and creative!"'
    },
    {
      id: 'g2', game: 'balloon', emoji: '🎮',
      sentenceBefore: 'PK XD', sentenceAfter: 'my favorite game.',
      choices: ['am', 'is', 'are'], answer: 'is',
      hint: 'One game (it) uses "is"!',
      fullSentence: 'PK XD is my favorite game.',
      teacherPrompt: 'Ask her: What else IS your favorite?'
    },
    {
      id: 'g3', game: 'balloon', emoji: '🐱',
      sentenceBefore: 'My two kittens', sentenceAfter: 'very fluffy!',
      choices: ['am', 'is', 'are'], answer: 'are',
      hint: 'More than one (two kittens = they) uses "are"!',
      fullSentence: 'My two kittens are very fluffy!',
      teacherPrompt: 'Remind her: 1 kitten IS, 2 kittens ARE!'
    },
    {
      id: 'g4', game: 'balloon', emoji: '🧑‍🎤',
      sentenceBefore: 'My avatar', sentenceAfter: 'wearing rainbow wings.',
      choices: ['am', 'is', 'are'], answer: 'is',
      hint: 'One avatar (she/he/it) uses "is"!',
      fullSentence: 'My avatar is wearing rainbow wings.',
      teacherPrompt: 'Ask her: What IS your avatar wearing today?'
    },
    {
      id: 'g5', game: 'balloon', emoji: '💃',
      sentenceBefore: 'We', sentenceAfter: 'happy at the house party!',
      choices: ['am', 'is', 'are'], answer: 'are',
      hint: '"We" and "you" always use "are"!',
      fullSentence: 'We are happy at the house party!',
      teacherPrompt: 'Say together: "We are happy!"'
    },

    // ── Game 2: Backpack Sorter (a / an / some) — 5 items ──
    {
      id: 'g6', game: 'sorter', emoji: '🍎',
      nounPhrase: 'red apple', answer: 'a',
      hint: '"red" starts with the consonant sound R, so use "a"!',
      fullSentence: 'I have a red apple.',
      teacherPrompt: 'Point out: "an apple" vs "a red apple"!'
    },
    {
      id: 'g7', game: 'sorter', emoji: '🧑‍🎤',
      nounPhrase: 'avatar', answer: 'an',
      hint: '"avatar" starts with a vowel sound (A), so use "an"!',
      fullSentence: 'I make an avatar in PK XD.',
      teacherPrompt: 'Practice vowel starts: an avatar, an apple, an island!'
    },
    {
      id: 'g8', game: 'sorter', emoji: '🪙',
      nounPhrase: 'gold coins', answer: 'some',
      hint: '"coins" is plural (more than one!), so use "some"!',
      fullSentence: 'I win some gold coins!',
      teacherPrompt: 'Ask her: Why can\'t we say "a coins"? (Because there are many!)'
    },
    {
      id: 'g9', game: 'sorter', emoji: '🏝️',
      nounPhrase: 'island', answer: 'an',
      hint: '"island" starts with the vowel I, so use "an"!',
      fullSentence: 'We visit an island.',
      teacherPrompt: 'Ask her to say "an island" smoothly!'
    },
    {
      id: 'g10', game: 'sorter', emoji: '🍕',
      nounPhrase: 'pizza', answer: 'some',
      hint: 'When we talk about food in general (uncountable), we use "some"!',
      fullSentence: 'Let us eat some pizza!',
      teacherPrompt: 'Ask her: Say "I want some pizza, please!"'
    },

    // ── Game 3: Sentence Blocks (A1 Word Order) — 5 items ──
    {
      id: 'g11', game: 'blocks', emoji: '🎮',
      tokens: ['I', 'like', 'playing', 'PK', 'XD!'],
      fullSentence: 'I like playing PK XD!',
      hint: 'Start with "I like..."!',
      teacherPrompt: 'Ask her to say the whole sentence out loud!'
    },
    {
      id: 'g12', game: 'blocks', emoji: '💖',
      tokens: ['I', 'am', 'brave', 'and', 'kind.'],
      fullSentence: 'I am brave and kind.',
      hint: 'Start with "I am..."!',
      teacherPrompt: 'Tell her to read this sentence with a proud voice!'
    },
    {
      id: 'g13', game: 'blocks', emoji: '💭',
      tokens: ['My', 'dream', 'is', 'to', 'draw!'],
      fullSentence: 'My dream is to draw!',
      hint: 'Start with "My dream..."!',
      teacherPrompt: 'Ask her to swap "draw" for her own dream!'
    },
    {
      id: 'g14', game: 'blocks', emoji: '🐶',
      tokens: ['The', 'cute', 'puppy', 'can', 'jump!'],
      fullSentence: 'The cute puppy can jump!',
      hint: 'Put "The cute puppy" first!',
      teacherPrompt: 'Ask her: What else can a puppy do?'
    },
    {
      id: 'g15', game: 'blocks', emoji: '🏡',
      tokens: ['She', 'has', 'a', 'pink', 'house.'],
      fullSentence: 'She has a pink house.',
      hint: 'Start with "She has..."!',
      teacherPrompt: 'Ask her: Change "pink" to your favorite color!'
    },

    // ── Game 4: Spot & Fix the Silly Mistake! — 5 items ──
    {
      id: 'g16', game: 'fixer', emoji: '🐱',
      wrongTokens: ['I', 'is', 'happy', 'today!'],
      wrongIndex: 1,
      fixChoices: ['am', 'are', 'be'],
      correctFix: 'am',
      fullSentence: 'I am happy today!',
      hint: 'Look at the word right after "I"!',
      teacherPrompt: 'Giggle together at Mochi\'s silly sentence "I is happy!"'
    },
    {
      id: 'g17', game: 'fixer', emoji: '🎨',
      wrongTokens: ['She', 'like', 'drawing', 'cute', 'cats.'],
      wrongIndex: 1,
      fixChoices: ['likes', 'liking', 'liked'],
      correctFix: 'likes',
      fullSentence: 'She likes drawing cute cats.',
      hint: 'With "he" or "she", add -s to the verb!',
      teacherPrompt: 'Practice: "I like" vs "She likes"!'
    },
    {
      id: 'g18', game: 'fixer', emoji: '🍎',
      wrongTokens: ['I', 'eat', 'a', 'apple', 'now.'],
      wrongIndex: 2,
      fixChoices: ['an', 'are', 'is'],
      correctFix: 'an',
      fullSentence: 'I eat an apple now.',
      hint: '"apple" starts with A, so check the tiny word before it!',
      teacherPrompt: 'Ask her: Say "an apple" and "an artist"!'
    },
    {
      id: 'g19', game: 'fixer', emoji: '🐶',
      wrongTokens: ['He', 'have', 'two', 'little', 'puppies.'],
      wrongIndex: 1,
      fixChoices: ['has', 'am', 'is'],
      correctFix: 'has',
      fullSentence: 'He has two little puppies.',
      hint: 'With "he" or "she", we use "has", not "have"!',
      teacherPrompt: 'Practice: "I have" vs "He has / She has"!'
    },
    {
      id: 'g20', game: 'fixer', emoji: '🏁',
      wrongTokens: ['They', 'is', 'fast', 'in', 'Crazy', 'Run!'],
      wrongIndex: 1,
      fixChoices: ['are', 'am', 'has'],
      correctFix: 'are',
      fullSentence: 'They are fast in Crazy Run!',
      hint: '"They" means more than one person!',
      teacherPrompt: 'Ask her: Say "They are fast!"'
    }
  ];

  const GRAMMAR_GUIDES = {
    balloon: {
      title: '🎈 Mini Lesson: am / is / are',
      summary: 'Match the person to the right magic "be" verb!',
      rules: [
        { pill: 'I → am', example: 'I am happy! / I am brave!' },
        { pill: 'He / She / It (1) → is', example: 'PK XD is fun! My avatar is cool!' },
        { pill: 'We / You / They (2+) → are', example: 'My kittens are fluffy! We are friends!' }
      ]
    },
    sorter: {
      title: '🎒 Mini Lesson: a / an / some',
      summary: 'Listen to the VERY FIRST sound of the next word!',
      rules: [
        { pill: 'a + consonant', example: 'a puppy, a red apple, a pink house' },
        { pill: 'an + vowel (a, e, i, o, u)', example: 'an avatar, an island, an apple' },
        { pill: 'some + many or food', example: 'some gold coins, some pizza, some music' }
      ]
    },
    blocks: {
      title: '🧱 Mini Lesson: English Word Order',
      summary: 'Build sentences like Lego blocks: WHO → ACTION → WHAT!',
      rules: [
        { pill: '1. WHO (Subject)', example: 'I / She / My dream / The cute puppy' },
        { pill: '2. ACTION (Verb)', example: 'like / am / is / can jump / has' },
        { pill: '3. WHAT (Rest)', example: 'playing PK XD! / brave and kind.' }
      ]
    },
    fixer: {
      title: '🔍 Mini Lesson: He/She + s & Common Fixes',
      summary: 'Watch out for Mochi\'s favorite silly traps!',
      rules: [
        { pill: 'He / She + verb-s', example: 'I like → She likes! / I have → He has!' },
        { pill: 'I + am (never "I is")', example: 'I am happy today!' },
        { pill: 'an + vowel word', example: 'an apple (not "a apple"!)' }
      ]
    }
  };

  function getGrammarByGame(game) {
    if (!game || game === 'all') return GRAMMAR_ITEMS.slice();
    return GRAMMAR_ITEMS.filter(item => item.game === game);
  }

  const exported = {
    GRAMMAR_GUIDES,
    GRAMMAR_ITEMS,
    getGrammarByGame
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.DataGrammar = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
