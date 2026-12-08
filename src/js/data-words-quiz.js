(function (root) {
  'use strict';

  const CATEGORIES = [
    { id: 'pkxd', title: 'PK XD & Games', icon: '🎮', color: '#7c5cff' },
    { id: 'aboutme', title: 'Me & My Dreams', icon: '🌟', color: '#ff5ca8' },
    { id: 'petsfood', title: 'Cute Pets & Food', icon: '🐾', color: '#ff8a3d' },
    { id: 'actions', title: 'Actions & Fun', icon: '✨', color: '#18b8a8' }
  ];

  const WORDS = [
    // ── PK XD & Games (6) ──
    {
      id: 'avatar', word: 'avatar', category: 'pkxd', emoji: '🧑‍🎤',
      artKind: 'avatar', accentColor: '#7c5cff', phonetic: '/ˈæv.ə.tɑːr/', sayIt: 'AV-uh-tar',
      syllables: ['av', 'a', 'tar'], missingLetterIndex: 2,
      definition: 'Your cute game character.',
      example: 'My PK XD avatar has pink hair!',
      sentenceFrame: 'My PK XD avatar has ___!',
      speakText: 'avatar. My PK XD avatar has pink hair!',
      teacherPrompt: 'Ask her: What color is your avatar hair in PK XD?'
    },
    {
      id: 'island', word: 'island', category: 'pkxd', emoji: '🏝️',
      artKind: 'island', accentColor: '#18b8a8', phonetic: '/ˈaɪ.lənd/', sayIt: 'EYE-land',
      syllables: ['is', 'land'], missingLetterIndex: 1,
      definition: 'Land with water all around it.',
      example: 'We play on a sunny game island.',
      sentenceFrame: 'On my magic island, there is ___!',
      speakText: 'island. We play on a sunny game island.',
      teacherPrompt: 'Ask her: What do you want on your magic island?'
    },
    {
      id: 'house', word: 'house', category: 'pkxd', emoji: '🏡',
      artKind: 'house', accentColor: '#ff5ca8', phonetic: '/haʊs/', sayIt: 'HOWSS',
      syllables: ['house'], missingLetterIndex: 2,
      definition: 'A home where you live and decorate.',
      example: 'My dream house has a big purple bed.',
      sentenceFrame: 'My dream house has a ___!',
      speakText: 'house. My dream house has a big purple bed.',
      teacherPrompt: 'Ask her: What is in your PK XD house?'
    },
    {
      id: 'coins', word: 'coins', category: 'pkxd', emoji: '🪙',
      artKind: 'coins', accentColor: '#f59e0b', phonetic: '/kɔɪnz/', sayIt: 'KOYNZ',
      syllables: ['coins'], missingLetterIndex: 2,
      definition: 'Shiny game money you win.',
      example: 'I win gold coins in the mini-game.',
      sentenceFrame: 'I buy ___ with my coins!',
      speakText: 'coins. I win gold coins in the mini-game.',
      teacherPrompt: 'Ask her: What do you buy with coins in PK XD?'
    },
    {
      id: 'wings', word: 'wings', category: 'pkxd', emoji: '🪽',
      artKind: 'wings', accentColor: '#38bdf8', phonetic: '/wɪŋz/', sayIt: 'WINGZ',
      syllables: ['wings'], missingLetterIndex: 1,
      definition: 'Magic feathers that help you fly.',
      example: 'She wears rainbow wings in the plaza.',
      sentenceFrame: 'I want ___ wings to fly!',
      speakText: 'wings. She wears rainbow wings in the plaza.',
      teacherPrompt: 'Ask her: If you had wings, where would you fly?'
    },
    {
      id: 'race', word: 'race', category: 'pkxd', emoji: '🏁',
      artKind: 'race', accentColor: '#ef4444', phonetic: '/reɪs/', sayIt: 'RAYSS',
      syllables: ['race'], missingLetterIndex: 1,
      definition: 'A fast game to see who finishes first.',
      example: 'Crazy Run is a super fun race!',
      sentenceFrame: 'I am ___ in the Crazy Run race!',
      speakText: 'race. Crazy Run is a super fun race!',
      teacherPrompt: 'Ask her: Do you like Crazy Run or Pet Parade more?'
    },

    // ── Me & My Dreams (6) ──
    {
      id: 'dream', word: 'dream', category: 'aboutme', emoji: '💭',
      artKind: 'dream', accentColor: '#8b5cf6', phonetic: '/driːm/', sayIt: 'DREEM',
      syllables: ['dream'], missingLetterIndex: 2,
      definition: 'Something wonderful you want to do one day.',
      example: 'My big dream is to travel the world.',
      sentenceFrame: 'My big dream is to ___!',
      speakText: 'dream. My big dream is to travel the world.',
      teacherPrompt: 'Ask her: Tell me one big dream you have!'
    },
    {
      id: 'kind', word: 'kind', category: 'aboutme', emoji: '💖',
      artKind: 'kind', accentColor: '#ec4899', phonetic: '/kaɪnd/', sayIt: 'KYND',
      syllables: ['kind'], missingLetterIndex: 1,
      definition: 'Sweet, friendly, and helpful to others.',
      example: 'A kind friend shares and helps.',
      sentenceFrame: 'I am kind when I ___!',
      speakText: 'kind. A kind friend shares and helps.',
      teacherPrompt: 'Ask her: Who is a kind person in your life?'
    },
    {
      id: 'brave', word: 'brave', category: 'aboutme', emoji: '🦁',
      artKind: 'brave', accentColor: '#f97316', phonetic: '/breɪv/', sayIt: 'BRAYV',
      syllables: ['brave'], missingLetterIndex: 2,
      definition: 'Ready to try even when something feels hard.',
      example: 'I am brave when I speak English!',
      sentenceFrame: 'I am brave because I ___!',
      speakText: 'brave. I am brave when I speak English!',
      teacherPrompt: 'Tell her: Trying new English words makes you super brave!'
    },
    {
      id: 'funny', word: 'funny', category: 'aboutme', emoji: '😄',
      artKind: 'funny', accentColor: '#eab308', phonetic: '/ˈfʌn.i/', sayIt: 'FUH-nee',
      syllables: ['fun', 'ny'], missingLetterIndex: 2,
      definition: 'Makes people laugh and smile.',
      example: 'My friend tells funny jokes.',
      sentenceFrame: '___ is super funny!',
      speakText: 'funny. My friend tells funny jokes.',
      teacherPrompt: 'Ask her: What makes you laugh a lot?'
    },
    {
      id: 'artist', word: 'artist', category: 'aboutme', emoji: '🎨',
      artKind: 'artist', accentColor: '#a855f7', phonetic: '/ˈɑːr.tɪst/', sayIt: 'AR-tist',
      syllables: ['ar', 'tist'], missingLetterIndex: 2,
      definition: 'A person who draws, paints, or creates.',
      example: 'She is a creative young artist.',
      sentenceFrame: 'Like an artist, I love to draw ___!',
      speakText: 'artist. She is a creative young artist.',
      teacherPrompt: 'Ask her: What do you like to draw or paint?'
    },
    {
      id: 'music', word: 'music', category: 'aboutme', emoji: '🎵',
      artKind: 'music', accentColor: '#06b6d4', phonetic: '/ˈmjuː.zɪk/', sayIt: 'MYOO-zik',
      syllables: ['mu', 'sic'], missingLetterIndex: 2,
      definition: 'Songs and sounds you listen to and dance to.',
      example: 'I listen to happy pop music.',
      sentenceFrame: 'I love listening to ___ music!',
      speakText: 'music. I listen to happy pop music.',
      teacherPrompt: 'Ask her: What is your favorite song right now?'
    },

    // ── Cute Pets & Yummy Food (6) ──
    {
      id: 'kitten', word: 'kitten', category: 'petsfood', emoji: '🐱',
      artKind: 'kitten', accentColor: '#fb7185', phonetic: '/ˈkɪt.ən/', sayIt: 'KIH-ten',
      syllables: ['kit', 'ten'], missingLetterIndex: 2,
      definition: 'A tiny, soft baby cat.',
      example: 'The white kitten loves to play.',
      sentenceFrame: 'My cute kitten is named ___!',
      speakText: 'kitten. The white kitten loves to play.',
      teacherPrompt: 'Ask her: What name would you give a baby kitten?'
    },
    {
      id: 'puppy', word: 'puppy', category: 'petsfood', emoji: '🐶',
      artKind: 'puppy', accentColor: '#f59e0b', phonetic: '/ˈpʌp.i/', sayIt: 'PUH-pee',
      syllables: ['pup', 'py'], missingLetterIndex: 2,
      definition: 'A cute baby dog.',
      example: 'My puppy jumps when it sees me.',
      sentenceFrame: 'The playful puppy likes to ___!',
      speakText: 'puppy. My puppy jumps when it sees me.',
      teacherPrompt: 'Ask her: Do you prefer a kitten or a puppy?'
    },
    {
      id: 'rabbit', word: 'rabbit', category: 'petsfood', emoji: '🐰',
      artKind: 'rabbit', accentColor: '#c084fc', phonetic: '/ˈræb.ɪt/', sayIt: 'RAB-it',
      syllables: ['rab', 'bit'], missingLetterIndex: 3,
      definition: 'A fluffy animal with long ears.',
      example: 'The little rabbit hops on the grass.',
      sentenceFrame: 'The fluffy rabbit is ___!',
      speakText: 'rabbit. The little rabbit hops on the grass.',
      teacherPrompt: 'Ask her: What color rabbit is the cutest?'
    },
    {
      id: 'pizza', word: 'pizza', category: 'petsfood', emoji: '🍕',
      artKind: 'pizza', accentColor: '#f97316', phonetic: '/ˈpiːt.sə/', sayIt: 'PEET-suh',
      syllables: ['piz', 'za'], missingLetterIndex: 2,
      definition: 'Warm round bread with cheese on top.',
      example: 'I deliver pizza in PK XD!',
      sentenceFrame: 'I like pizza with ___ on top!',
      speakText: 'pizza. I deliver pizza in PK XD!',
      teacherPrompt: 'Ask her: What is your favorite pizza topping?'
    },
    {
      id: 'apple', word: 'apple', category: 'petsfood', emoji: '🍎',
      artKind: 'apple', accentColor: '#ef4444', phonetic: '/ˈæp.əl/', sayIt: 'AP-uhl',
      syllables: ['ap', 'ple'], missingLetterIndex: 2,
      definition: 'A sweet, crunchy red or green fruit.',
      example: 'I eat a fresh red apple at school.',
      sentenceFrame: 'I like ___ apples best!',
      speakText: 'apple. I eat a fresh red apple at school.',
      teacherPrompt: 'Ask her: Do you like red apples or green apples?'
    },
    {
      id: 'banana', word: 'banana', category: 'petsfood', emoji: '🍌',
      artKind: 'banana', accentColor: '#eab308', phonetic: '/bəˈnæn.ə/', sayIt: 'buh-NA-nuh',
      syllables: ['ba', 'na', 'na'], missingLetterIndex: 3,
      definition: 'A long yellow fruit you peel.',
      example: 'A sweet banana is a great snack.',
      sentenceFrame: 'My favorite fruit is ___!',
      speakText: 'banana. A sweet banana is a great snack.',
      teacherPrompt: 'Ask her: What is your favorite fruit?'
    },

    // ── Actions & Fun (6) ──
    {
      id: 'dance', word: 'dance', category: 'actions', emoji: '💃',
      artKind: 'dance', accentColor: '#ec4899', phonetic: '/dæns/', sayIt: 'DANSS',
      syllables: ['dance'], missingLetterIndex: 2,
      definition: 'Move your body to music.',
      example: 'My friends and I dance at the party!',
      sentenceFrame: 'I love to dance when ___!',
      speakText: 'dance. My friends and I dance at the party!',
      teacherPrompt: 'Ask her: Does your PK XD avatar have a favorite dance?'
    },
    {
      id: 'draw', word: 'draw', category: 'actions', emoji: '✏️',
      artKind: 'draw', accentColor: '#6366f1', phonetic: '/drɔː/', sayIt: 'DRAW',
      syllables: ['draw'], missingLetterIndex: 2,
      definition: 'Make a picture with a pencil or pen.',
      example: 'I like to draw stars and cute cats.',
      sentenceFrame: 'I like to draw ___!',
      speakText: 'draw. I like to draw stars and cute cats.',
      teacherPrompt: 'Ask her: Can you name one thing you love to draw?'
    },
    {
      id: 'smile', word: 'smile', category: 'actions', emoji: '😊',
      artKind: 'smile', accentColor: '#f59e0b', phonetic: '/smaɪl/', sayIt: 'SMYLE',
      syllables: ['smile'], missingLetterIndex: 2,
      definition: 'Make a happy face.',
      example: 'I smile when my pet egg hatches!',
      sentenceFrame: 'I have a big smile when ___!',
      speakText: 'smile. I smile when my pet egg hatches!',
      teacherPrompt: 'Ask her: What makes you smile every day?'
    },
    {
      id: 'jump', word: 'jump', category: 'actions', emoji: '🦘',
      artKind: 'jump', accentColor: '#10b981', phonetic: '/dʒʌmp/', sayIt: 'JUMP',
      syllables: ['jump'], missingLetterIndex: 1,
      definition: 'Push up off the floor into the air.',
      example: 'I jump high over the blue blocks.',
      sentenceFrame: 'I can jump over ___!',
      speakText: 'jump. I jump high over the blue blocks.',
      teacherPrompt: 'Ask her: Can you jump high in Crazy Run?'
    },
    {
      id: 'read', word: 'read', category: 'actions', emoji: '📖',
      artKind: 'read', accentColor: '#3b82f6', phonetic: '/riːd/', sayIt: 'REED',
      syllables: ['read'], missingLetterIndex: 1,
      definition: 'Look at words in a story and understand them.',
      example: 'We read a fun story together.',
      sentenceFrame: 'I like to read stories about ___!',
      speakText: 'read. We read a fun story together.',
      teacherPrompt: 'Ask her: What kind of stories do you like to read?'
    },
    {
      id: 'swim', word: 'swim', category: 'actions', emoji: '🏊‍♀️',
      artKind: 'swim', accentColor: '#06b6d4', phonetic: '/swɪm/', sayIt: 'SWIM',
      syllables: ['swim'], missingLetterIndex: 2,
      definition: 'Move through water in a pool or sea.',
      example: 'I swim in the sunny blue pool.',
      sentenceFrame: 'I like to swim in ___!',
      speakText: 'swim. I swim in the sunny blue pool.',
      teacherPrompt: 'Ask her: Do you like swimming in a pool or the sea?'
    }
  ];

  const PROFILE_OPTIONS = {
    likes: [
      { id: 'pkxd', label: 'PK XD', emoji: '🎮' },
      { id: 'music', label: 'music', emoji: '🎵' },
      { id: 'drawing', label: 'drawing', emoji: '🎨' },
      { id: 'cute pets', label: 'cute pets', emoji: '🐾' },
      { id: 'pizza', label: 'pizza', emoji: '🍕' },
      { id: 'dancing', label: 'dancing', emoji: '💃' },
      { id: 'ice cream', label: 'ice cream', emoji: '🍦' },
      { id: 'magic stories', label: 'magic stories', emoji: '✨' },
      { id: 'swimming', label: 'swimming', emoji: '🏊‍♀️' },
      { id: 'making friends', label: 'making friends', emoji: '💖' }
    ],
    traits: [
      { id: 'kind', label: 'kind', emoji: '💖' },
      { id: 'funny', label: 'funny', emoji: '😄' },
      { id: 'creative', label: 'creative', emoji: '🎨' },
      { id: 'brave', label: 'brave', emoji: '🦁' },
      { id: 'friendly', label: 'friendly', emoji: '🤝' },
      { id: 'smart', label: 'smart', emoji: '🌟' },
      { id: 'helpful', label: 'helpful', emoji: '🌈' },
      { id: 'happy', label: 'happy', emoji: '😊' }
    ],
    dreams: [
      { id: 'design a PK XD dream house', label: 'design a PK XD dream house', emoji: '🏡' },
      { id: 'have a cute pet shop', label: 'have a cute pet shop', emoji: '🐾' },
      { id: 'be an artist', label: 'be an artist', emoji: '🎨' },
      { id: 'travel the world', label: 'travel the world', emoji: '✈️' },
      { id: 'be a pop star', label: 'be a pop star', emoji: '🎤' },
      { id: 'make my own game', label: 'make my own game', emoji: '🕹️' },
      { id: 'visit a magic island', label: 'visit a magic island', emoji: '🏝️' },
      { id: 'speak great English', label: 'speak great English', emoji: '⭐' }
    ],
    hairColors: [
      { id: 'berry', label: 'Berry Pink', hex: '#ff5ca8' },
      { id: 'violet', label: 'Magic Purple', hex: '#7c5cff' },
      { id: 'choco', label: 'Warm Brown', hex: '#6b3e26' },
      { id: 'midnight', label: 'Starry Black', hex: '#26243b' },
      { id: 'sunny', label: 'Golden Blonde', hex: '#f4b426' }
    ],
    outfitColors: [
      { id: 'sky', label: 'PK Turquoise', hex: '#18b8a8' },
      { id: 'lavender', label: 'Lavender', hex: '#8b5cf6' },
      { id: 'coral', label: 'Coral Pink', hex: '#ff6b8b' },
      { id: 'sunshine', label: 'Sunshine Gold', hex: '#f59e0b' },
      { id: 'cobalt', label: 'Star Blue', hex: '#3b82f6' }
    ]
  };

  const QUESTIONS = [
    // ── Multiple Choice (6) ──
    {
      id: 'q1', type: 'choice', wordId: 'avatar',
      prompt: 'In PK XD, what do we call the character you dress up?',
      choices: ['an avatar', 'a banana', 'a table', 'a pencil'],
      answerIndex: 0,
      explanation: 'Your game character is called an avatar!',
      teacherPrompt: 'Ask her: What outfit does your favorite avatar wear?'
    },
    {
      id: 'q2', type: 'choice', wordId: 'coins',
      prompt: 'You win a Crazy Run race! What shiny prize do you get?',
      choices: ['coins', 'pillows', 'apples', 'clouds'],
      answerIndex: 0,
      explanation: 'You win shiny coins in mini-games!',
      teacherPrompt: 'Ask her: Do you save your coins or spend them right away?'
    },
    {
      id: 'q3', type: 'choice', wordId: 'kind',
      prompt: 'A friend shares her snacks and helps you. She is very ___!',
      choices: ['sleepy', 'kind', 'loud', 'cold'],
      answerIndex: 1,
      explanation: 'Someone who helps and shares is kind!',
      teacherPrompt: 'Ask her: Say "I am kind!" in a proud voice!'
    },
    {
      id: 'q4', type: 'choice', wordId: 'artist',
      prompt: 'Someone who loves to draw and paint pictures is an ___.',
      choices: ['island', 'artist', 'apple', 'egg'],
      answerIndex: 1,
      explanation: 'An artist makes drawings and paintings!',
      teacherPrompt: 'Ask her: Would you like to be an artist one day?'
    },
    {
      id: 'q5', type: 'choice', wordId: 'kitten',
      prompt: 'What do we call a tiny baby cat?',
      choices: ['a puppy', 'a kitten', 'a rabbit', 'a dragon'],
      answerIndex: 1,
      explanation: 'A baby cat is a kitten!',
      teacherPrompt: 'Ask her: Have you ever held a kitten?'
    },
    {
      id: 'q6', type: 'choice', wordId: 'dream',
      prompt: 'Something amazing you want to do in the future is your ___.',
      choices: ['shoe', 'chair', 'dream', 'rain'],
      answerIndex: 2,
      explanation: 'A big wish for your future is called a dream!',
      teacherPrompt: 'Ask her: Say "My dream is to..." and finish the sentence!'
    },

    // ── Fill-in-the-Blank (6) ──
    {
      id: 'q7', type: 'fill', wordId: 'pizza',
      prompt: 'In the PK XD Plaza, I deliver hot cheese ___!',
      choices: ['wings', 'pizza', 'music', 'swim'],
      answerIndex: 1,
      explanation: 'Pizza Delivery is a famous PK XD mini-game!',
      teacherPrompt: 'Ask her: Have you played Pizza Delivery in PK XD?'
    },
    {
      id: 'q8', type: 'fill', wordId: 'wings',
      prompt: 'My avatar puts on rainbow ___ to fly high!',
      choices: ['wings', 'bananas', 'houses', 'books'],
      answerIndex: 0,
      explanation: 'Wings help your avatar fly!',
      teacherPrompt: 'Ask her: What color wings would you pick?'
    },
    {
      id: 'q9', type: 'fill', wordId: 'dance',
      prompt: 'When cool music plays at the party, I love to ___.',
      choices: ['dance', 'apple', 'rabbit', 'island'],
      answerIndex: 0,
      explanation: 'We dance when music plays!',
      teacherPrompt: 'Ask her: Do you like to dance with music?'
    },
    {
      id: 'q10', type: 'fill', wordId: 'brave',
      prompt: 'English can feel tricky, so I am ___ and I try my best!',
      choices: ['purple', 'brave', 'banana', 'coins'],
      answerIndex: 1,
      explanation: 'Being brave means trying even when it feels new!',
      teacherPrompt: 'High-five her! Tell her she is brave every time she tries.'
    },
    {
      id: 'q11', type: 'fill', wordId: 'house',
      prompt: 'I put a pink bed and fairy lights in my dream ___.',
      choices: ['race', 'house', 'swim', 'jump'],
      answerIndex: 1,
      explanation: 'You decorate rooms inside your dream house!',
      teacherPrompt: 'Ask her: What color would your dream bedroom be?'
    },
    {
      id: 'q12', type: 'fill', wordId: 'smile',
      prompt: 'When my pet hatches, I have a big ___ on my face!',
      choices: ['smile', 'pizza', 'draw', 'race'],
      answerIndex: 0,
      explanation: 'A happy face has a big smile!',
      teacherPrompt: 'Ask her to show you her biggest victory smile!'
    },

    // ── Listen & Pick (4) ──
    {
      id: 'q13', type: 'listen', wordId: 'puppy',
      prompt: 'Tap Listen and pick the word you hear!',
      speakText: 'puppy',
      fallbackHint: 'Text clue: A cute baby dog (starts with P).',
      choices: ['kitten', 'puppy', 'rabbit', 'apple'],
      answerIndex: 1,
      explanation: 'The word was "puppy" — a cute baby dog!',
      teacherPrompt: 'Ask her to repeat "puppy" two times aloud!'
    },
    {
      id: 'q14', type: 'listen', wordId: 'music',
      prompt: 'Listen carefully! Which word did you hear?',
      speakText: 'I love happy music!',
      fallbackHint: 'Text clue: Songs you listen to and dance to (starts with M).',
      choices: ['music', 'house', 'coins', 'swim'],
      answerIndex: 0,
      explanation: 'The sentence was "I love happy music!"',
      teacherPrompt: 'Ask her: Say "I love music!" with a big voice.'
    },
    {
      id: 'q15', type: 'listen', wordId: 'island',
      prompt: 'Listen and catch the right PK XD place!',
      speakText: 'Let us visit the sunny island!',
      fallbackHint: 'Text clue: Land with water all around it (starts with I).',
      choices: ['artist', 'banana', 'island', 'jump'],
      answerIndex: 2,
      explanation: 'You heard "island" — a sunny game island!',
      teacherPrompt: 'Ask her to say "sunny island" slowly, then fast!'
    },
    {
      id: 'q16', type: 'listen', wordId: 'funny',
      prompt: 'Tap Listen and pick the personality word you hear!',
      speakText: 'My best friend is very funny!',
      fallbackHint: 'Text clue: Makes people laugh (starts with F).',
      choices: ['brave', 'kind', 'funny', 'read'],
      answerIndex: 2,
      explanation: 'The word was "funny"!',
      teacherPrompt: 'Ask her: Are you a funny person? Who makes you laugh?'
    },

    // ── Visual Picture Match (4) ──
    {
      id: 'q17', type: 'picture', wordId: 'rabbit', visualWordId: 'rabbit',
      prompt: 'Look at the picture art! What English word is this?',
      choices: ['rabbit', 'kitten', 'puppy', 'wings'],
      answerIndex: 0,
      explanation: 'That fluffy friend with long ears is a rabbit!',
      teacherPrompt: 'Ask her: Can you spell R-A-B-B-I-T together?'
    },
    {
      id: 'q18', type: 'picture', wordId: 'draw', visualWordId: 'draw',
      prompt: 'Look at the picture! Which action word matches it?',
      choices: ['swim', 'jump', 'draw', 'race'],
      answerIndex: 2,
      explanation: 'Using a pencil to make art is "draw"!',
      teacherPrompt: 'Ask her: Say "I like to draw!"'
    },
    {
      id: 'q19', type: 'picture', wordId: 'race', visualWordId: 'race',
      prompt: 'Look at the checkered flag! Which PK XD word is this?',
      choices: ['house', 'race', 'apple', 'music'],
      answerIndex: 1,
      explanation: 'A fast Crazy Run competition is a race!',
      teacherPrompt: 'Ask her: Are you fast in a race?'
    },
    {
      id: 'q20', type: 'picture', wordId: 'swim', visualWordId: 'swim',
      prompt: 'Look at the splashy water art! What action is this?',
      choices: ['read', 'dance', 'swim', 'smile'],
      answerIndex: 2,
      explanation: 'Moving in a pool is "swim"!',
      teacherPrompt: 'Ask her: Say "I can swim!" or "I want to swim!"'
    }
  ];

  const PET_EGGS = [
    { id: 'kitty', name: 'Mochi Kitty', eggColor: '#ff9ec7', accentColor: '#ff5ca8', funFact: 'Loves naps and strawberry cake!' },
    { id: 'puppy', name: 'Sunny Puppy', eggColor: '#ffd27d', accentColor: '#f59e0b', funFact: 'Wins every PK XD Pet Parade!' },
    { id: 'bunny', name: 'Cloud Bunny', eggColor: '#d8b4fe', accentColor: '#8b5cf6', funFact: 'Hops over rainbow clouds!' },
    { id: 'unicorn', name: 'Star Unicorn', eggColor: '#93c5fd', accentColor: '#3b82f6', funFact: 'Leaves sparkly magic trails!' },
    { id: 'fox', name: 'Pip Fox', eggColor: '#fdba74', accentColor: '#f97316', funFact: 'Super clever at word puzzles!' },
    { id: 'dragon', name: 'Mint Dragon', eggColor: '#6ee7b7', accentColor: '#10b981', funFact: 'Blows tiny rainbow bubbles!' }
  ];

  const ACCESSORIES = [
    { id: 'crown', icon: '👑', title: 'Star Crown', minStars: 10 },
    { id: 'glasses', icon: '🕶️', title: 'Cool Shades', minStars: 25 },
    { id: 'headphones', icon: '🎧', title: 'Music Beats', minStars: 45 },
    { id: 'wings', icon: '🪽', title: 'PK XD Wings', minStars: 70 },
    { id: 'wizard', icon: '🧙‍♀️', title: 'Magic Hat', minStars: 100 },
    { id: 'wand', icon: '🪄', title: 'Sparkle Wand', minStars: 140 }
  ];

  const BRAIN_BREAKS = [
    { id: 'bb1', icon: '🌈', title: 'Color Hunt!', instruction: 'Look around your room and touch something PINK or BLUE in 10 seconds!' },
    { id: 'bb2', icon: '🐱', title: 'Cute Pet Pose!', instruction: 'Make your cutest kitten or puppy face for 5 seconds!' },
    { id: 'bb3', icon: '💃', title: 'PK XD Dance!', instruction: 'Stand up and do a silly 10-second victory dance!' },
    { id: 'bb4', icon: '✋', title: 'Virtual High Five!', instruction: 'Give your teacher a giant camera high-five and say "I am awesome!"' },
    { id: 'bb5', icon: '🌬️', title: 'Star Breath', instruction: 'Breathe in like smelling pizza... and breathe out like blowing birthday candles!' },
    { id: 'bb6', icon: '🦘', title: 'Crazy Run Jumps!', instruction: 'Do 5 quick bunny hops in place like Crazy Run!' },
    { id: 'bb7', icon: '🎨', title: 'Air Drawing!', instruction: 'Draw a giant star in the air with your finger while spelling S-T-A-R!' },
    { id: 'bb8', icon: '🎤', title: 'Pop Star Wave!', instruction: 'Wave like a famous pop star and say "Hello, Star World!"' }
  ];

  const BADGES = [
    { id: 'star-creator', icon: '🌟', title: 'Star Creator', description: 'Build your All About Me profile or earn 10 stars.' },
    { id: 'vocab-champion', icon: '📚', title: 'Vocab Champion', description: 'Reach 4/4 Gold Mastery on 8 words in the Vocab Gym.' },
    { id: 'question-hero', icon: '❓', title: 'Question Hero', description: 'Solve 10 questions in Question Quest.' },
    { id: 'puzzle-master', icon: '🧩', title: 'Puzzle Master', description: 'Solve 10 puzzles in Puzzle Palace.' },
    { id: 'story-explorer', icon: '📖', title: 'Story Explorer', description: 'Solve 10 Reading Comprehension questions.' },
    { id: 'grammar-star', icon: '🎮', title: 'Grammar Star', description: 'Solve 10 Grammar Arcade challenges.' }
  ];

  const LEVELS = [
    { name: 'New Explorer', icon: '🌱', minStars: 0 },
    { name: 'PK Star Player', icon: '🎮', minStars: 30 },
    { name: 'Magic Storyteller', icon: '📖', minStars: 80 },
    { name: 'Star World Champion', icon: '👑', minStars: 150 }
  ];

  function getWordsByCategory(categoryId) {
    if (!categoryId || categoryId === 'all') return WORDS.slice();
    return WORDS.filter(w => w.category === categoryId);
  }

  function getWordById(wordId) {
    return WORDS.find(w => w.id === wordId) || null;
  }

  const exported = {
    CATEGORIES,
    WORDS,
    PROFILE_OPTIONS,
    QUESTIONS,
    PET_EGGS,
    ACCESSORIES,
    BRAIN_BREAKS,
    BADGES,
    LEVELS,
    getWordsByCategory,
    getWordById
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.DataWordsQuiz = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
