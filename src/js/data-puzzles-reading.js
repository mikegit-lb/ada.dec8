(function (root) {
  'use strict';

  const PUZZLES = [
    // ── Word Scrambles (8, including 6 repeated-letter words) ──
    {
      id: 'pz1', type: 'scramble', emoji: '🍕', answer: 'pizza',
      clue: 'Hot cheese food you deliver in PK XD!',
      hintText: 'Starts with P and has two Zs!',
      teacherPrompt: 'Ask her: Say "I want a slice of pizza!"'
    },
    {
      id: 'pz2', type: 'scramble', emoji: '🍎', answer: 'apple',
      clue: 'A sweet crunchy red or green fruit.',
      hintText: 'Starts with A and has two Ps!',
      teacherPrompt: 'Ask her: What fruit is your favorite?'
    },
    {
      id: 'pz3', type: 'scramble', emoji: '🍌', answer: 'banana',
      clue: 'A long yellow fruit monkeys love!',
      hintText: 'B - A - N ... and ends with A!',
      teacherPrompt: 'Ask her: Clap the three syllables: ba-na-na!'
    },
    {
      id: 'pz4', type: 'scramble', emoji: '🐱', answer: 'kitten',
      clue: 'A tiny, fluffy baby cat.',
      hintText: 'Starts with K and has two Ts!',
      teacherPrompt: 'Ask her: What would you name your PK XD kitten?'
    },
    {
      id: 'pz5', type: 'scramble', emoji: '🐶', answer: 'puppy',
      clue: 'A playful little baby dog.',
      hintText: 'Starts with P and has three Ps in total!',
      teacherPrompt: 'Ask her: What tricks can a puppy do?'
    },
    {
      id: 'pz6', type: 'scramble', emoji: '🐰', answer: 'rabbit',
      clue: 'A soft pet with super long ears.',
      hintText: 'Starts with R and has two Bs!',
      teacherPrompt: 'Ask her: Can you hop like a rabbit?'
    },
    {
      id: 'pz7', type: 'scramble', emoji: '💭', answer: 'dream',
      clue: 'Something amazing you wish to do one day!',
      hintText: 'Starts with D and rhymes with "team"!',
      teacherPrompt: 'Ask her: Tell me your favorite dream again!'
    },
    {
      id: 'pz8', type: 'scramble', emoji: '🪽', answer: 'wings',
      clue: 'Sparkly feathers your avatar wears to fly.',
      hintText: 'Starts with W and ends with S!',
      teacherPrompt: 'Ask her: What color wings look best in PK XD?'
    },

    // ── Mystery Riddles (6) ──
    {
      id: 'pz9', type: 'riddle', emoji: '🧑‍🎤',
      riddle: 'I have cool hair, fun clothes, and I run in PK XD. Who am I?',
      choices: ['An avatar', 'A sandwich', 'A clock', 'A shoe'],
      answerIndex: 0,
      hintText: 'It is the character you customize in the game!',
      explanation: 'Your game character is your avatar!',
      teacherPrompt: 'Ask her: Describe your avatar in 2 words (example: pink and cool)!'
    },
    {
      id: 'pz10', type: 'riddle', emoji: '🏡',
      riddle: 'You can paint my walls purple, add a cozy bed, and invite friends inside. What am I?',
      choices: ['A banana', 'A race', 'A dream house', 'A pencil'],
      answerIndex: 2,
      explanation: 'You decorate rooms inside a dream house!',
      hintText: 'People and pets live inside it!',
      teacherPrompt: 'Ask her: What room would you build first in your dream house?'
    },
    {
      id: 'pz11', type: 'riddle', emoji: '🪙',
      riddle: 'I am round, gold, and shiny. You win me in Crazy Run to buy cool items!',
      choices: ['Clouds', 'Books', 'Socks', 'Coins'],
      answerIndex: 3,
      hintText: 'You collect me to shop in the PK XD Plaza!',
      explanation: 'Coins are the shiny money you win in games!',
      teacherPrompt: 'Ask her: Count to ten like you are counting gold coins!'
    },
    {
      id: 'pz12', type: 'riddle', emoji: '🎨',
      riddle: 'I hold pencils, brushes, and bright colors. I love to make pretty pictures. Who am I?',
      choices: ['A turtle', 'An artist', 'A pizza', 'An island'],
      answerIndex: 1,
      hintText: 'The word starts with "art"!',
      explanation: 'A person who makes art is an artist!',
      teacherPrompt: 'Ask her: What is the best picture you ever drew?'
    },
    {
      id: 'pz13', type: 'riddle', emoji: '🎵',
      riddle: 'You cannot see me, but you can hear me with headphones and dance to me!',
      choices: ['A chair', 'An apple', 'Music', 'A rabbit'],
      answerIndex: 2,
      hintText: 'Pop stars sing it!',
      explanation: 'You listen and dance to music!',
      teacherPrompt: 'Ask her: Who is a singer or band you like?'
    },
    {
      id: 'pz14', type: 'riddle', emoji: '💖',
      riddle: 'I say "thank you", share with friends, and help animals. What kind of person am I?',
      choices: ['Kind', 'Rainy', 'Round', 'Sleepy'],
      answerIndex: 0,
      hintText: 'A warm, sweet personality word starting with K!',
      explanation: 'A caring, helpful person is kind!',
      teacherPrompt: 'Ask her: Tell me two nice words about yourself!'
    },

    // ── Odd-One-Out Logic Puzzles (6) ──
    {
      id: 'pz15', type: 'oddone',
      prompt: 'Tap the ONE picture that does NOT belong in this group!',
      items: [
        { emoji: '🐱', label: 'kitten' },
        { emoji: '🍕', label: 'pizza' },
        { emoji: '🐶', label: 'puppy' },
        { emoji: '🐰', label: 'rabbit' }
      ],
      oddIndex: 1,
      hintText: 'Three of these are cute pets, and one is food!',
      reason: 'Pizza is yummy food! Kitten, puppy, and rabbit are cute pets.',
      teacherPrompt: 'Ask her to say: "Pizza is food, not a pet!"'
    },
    {
      id: 'pz16', type: 'oddone',
      prompt: 'Which one is NOT an action you can do?',
      items: [
        { emoji: '💃', label: 'dance' },
        { emoji: '🦘', label: 'jump' },
        { emoji: '🍎', label: 'apple' },
        { emoji: '🏊‍♀️', label: 'swim' }
      ],
      oddIndex: 2,
      hintText: 'Three are things you DO with your body!',
      reason: 'Apple is a fruit! Dance, jump, and swim are action verbs.',
      teacherPrompt: 'Ask her: Which action is your favorite — dance, jump, or swim?'
    },
    {
      id: 'pz17', type: 'oddone',
      prompt: 'Find the ONE word that is NOT a personality trait!',
      items: [
        { emoji: '🏝️', label: 'island' },
        { emoji: '💖', label: 'kind' },
        { emoji: '🦁', label: 'brave' },
        { emoji: '😄', label: 'funny' }
      ],
      oddIndex: 0,
      hintText: 'Three words describe what kind of person you are!',
      reason: 'Island is a place! Kind, brave, and funny describe a person.',
      teacherPrompt: 'Ask her: Pick one of the three words that describes you!'
    },
    {
      id: 'pz18', type: 'oddone',
      prompt: 'Which one is NOT something you eat?',
      items: [
        { emoji: '🍎', label: 'apple' },
        { emoji: '🍌', label: 'banana' },
        { emoji: '🍕', label: 'pizza' },
        { emoji: '🪽', label: 'wings' }
      ],
      oddIndex: 3,
      hintText: 'You wear one of these on your PK XD avatar!',
      reason: 'You wear wings to fly! Apple, banana, and pizza are foods.',
      teacherPrompt: 'Ask her: What is your favorite snack after school?'
    },
    {
      id: 'pz19', type: 'oddone',
      prompt: 'Find the ONE item that does NOT fit with making art & stories!',
      items: [
        { emoji: '✏️', label: 'draw' },
        { emoji: '🪙', label: 'coins' },
        { emoji: '🎨', label: 'artist' },
        { emoji: '📖', label: 'read' }
      ],
      oddIndex: 1,
      hintText: 'One of these is shiny game money!',
      reason: 'Coins are game money! Draw, artist, and read are about art and books.',
      teacherPrompt: 'Ask her: Do you like drawing pictures or reading stories more?'
    },
    {
      id: 'pz20', type: 'oddone',
      prompt: 'Which ONE is NOT a PK XD adventure thing?',
      items: [
        { emoji: '🧑‍🎤', label: 'avatar' },
        { emoji: '🏁', label: 'race' },
        { emoji: '🍌', label: 'banana peel' },
        { emoji: '🏡', label: 'dream house' }
      ],
      oddIndex: 2,
      hintText: 'Look for the silly yellow fruit!',
      reason: 'Banana peel is silly fruit! Avatar, race, and dream house are PK XD adventures.',
      teacherPrompt: 'Ask her: What is the funniest thing that happened to you in PK XD?'
    }
  ];

  const STORIES = [
    {
      id: 'story-crazyrun',
      title: 'Crazy Run Day in PK XD',
      sceneKind: 'crazyrun',
      themeColor: '#7c5cff',
      keyWords: [
        { word: 'sneakers', emoji: '👟', meaning: 'comfy running shoes' },
        { word: 'wings', emoji: '🪽', meaning: 'feathers that fly' },
        { word: 'jumps over', emoji: '🦘', meaning: 'leaps above something' },
        { word: 'fifty coins', emoji: '🪙', meaning: '50 shiny gold coins' }
      ],
      sentences: [
        'Today is Saturday, and Maya logs into PK XD on her tablet.',
        'Her avatar wears shiny pink sneakers and blue wings.',
        'She runs to the giant purple robot and joins Crazy Run.',
        'Maya jumps over three moving blocks and slides down the rainbow slide.',
        'She finishes the race with a big smile and wins fifty gold coins!'
      ],
      questions: [
        {
          id: 'r1', prompt: 'What day is it in the story?',
          choices: ['Monday', 'Saturday', 'Wednesday', 'Friday'],
          answerIndex: 1, clueSentenceIndex: 0,
          explanation: 'Sentence 1 says: "Today is Saturday."',
          teacherPrompt: 'Ask her: Do you play games on Saturday too?'
        },
        {
          id: 'r2', prompt: 'What color are Maya\'s avatar wings?',
          choices: ['Blue', 'Green', 'Black', 'Yellow'],
          answerIndex: 0, clueSentenceIndex: 1,
          explanation: 'Sentence 2 says her avatar wears blue wings!',
          teacherPrompt: 'Ask her: What color sneakers do you like?'
        },
        {
          id: 'r3', prompt: 'Which PK XD mini-game does Maya join?',
          choices: ['Pizza Delivery', 'Crazy Run', 'Ice Cream Shop', 'Fishing'],
          answerIndex: 1, clueSentenceIndex: 2,
          explanation: 'Sentence 3 says she joins Crazy Run!',
          teacherPrompt: 'Ask her: Tell me your favorite mini-game in PK XD!'
        },
        {
          id: 'r4', prompt: 'How many moving blocks does Maya jump over?',
          choices: ['One', 'Two', 'Three', 'Ten'],
          answerIndex: 2, clueSentenceIndex: 3,
          explanation: 'Sentence 4 says she jumps over three moving blocks.',
          teacherPrompt: 'Ask her to say: "Jump over three blocks!"'
        },
        {
          id: 'r5', prompt: 'What prize does Maya win at the end?',
          choices: ['A red hat', 'Fifty gold coins', 'A cold apple', 'A chair'],
          answerIndex: 1, clueSentenceIndex: 4,
          explanation: 'Sentence 5 says she wins fifty gold coins!',
          teacherPrompt: 'Ask her: What would YOU buy with fifty coins?'
        }
      ]
    },
    {
      id: 'story-petpod',
      title: 'Hatching a Secret Pet Pod',
      sceneKind: 'petpod',
      themeColor: '#ff5ca8',
      keyWords: [
        { word: 'plaza', emoji: '🌸', meaning: 'the sunny town square' },
        { word: 'sparkly', emoji: '✨', meaning: 'bright and shiny' },
        { word: 'soft music', emoji: '🎵', meaning: 'gentle, quiet songs' },
        { word: 'hatches', emoji: '🥚', meaning: 'opens up from an egg' }
      ],
      sentences: [
        'Lina visits the cute Pet Shop in the sunny plaza.',
        'She buys a sparkly purple Pet Pod with her saved coins.',
        'At home, Lina gives the pod warm milk and plays soft music for it.',
        'Suddenly, the egg shakes: crack, crack, POP!',
        'A tiny white unicorn kitten jumps out and licks Lina\'s hand.'
      ],
      questions: [
        {
          id: 'r6', prompt: 'Where does Lina go to buy a Pet Pod?',
          choices: ['The Pet Shop', 'The library', 'The school bus', 'The park'],
          answerIndex: 0, clueSentenceIndex: 0,
          explanation: 'Sentence 1 says Lina visits the cute Pet Shop!',
          teacherPrompt: 'Ask her: Would you love to visit a real pet shop?'
        },
        {
          id: 'r7', prompt: 'What color is Lina\'s Pet Pod?',
          choices: ['Orange', 'Purple', 'Brown', 'Gray'],
          answerIndex: 1, clueSentenceIndex: 1,
          explanation: 'Sentence 2 says it is a sparkly purple Pet Pod!',
          teacherPrompt: 'Ask her: What is your favorite color for a pet egg?'
        },
        {
          id: 'r8', prompt: 'What does Lina play for the Pet Pod at home?',
          choices: ['Football', 'Soft music', 'Loud drums', 'Chess'],
          answerIndex: 1, clueSentenceIndex: 2,
          explanation: 'Sentence 3 says she plays soft music for it!',
          teacherPrompt: 'Ask her: What song would you play for a baby pet?'
        },
        {
          id: 'r9', prompt: 'What sound does the egg make when it opens?',
          choices: ['Splash, splash', 'Crack, crack, POP!', 'Beep, beep', 'Ring, ring'],
          answerIndex: 1, clueSentenceIndex: 3,
          explanation: 'Sentence 4 says: "crack, crack, POP!"',
          teacherPrompt: 'Have fun! Say "Crack, crack, POP!" together!'
        },
        {
          id: 'r10', prompt: 'What cute pet jumps out of the egg?',
          choices: ['A green frog', 'A unicorn kitten', 'A big bear', 'A yellow fish'],
          answerIndex: 1, clueSentenceIndex: 4,
          explanation: 'Sentence 5 says a tiny white unicorn kitten jumps out!',
          teacherPrompt: 'Ask her: What name would you give a unicorn kitten?'
        }
      ]
    },
    {
      id: 'story-aboutme',
      title: 'A Star Story All About Me!',
      sceneKind: 'aboutme',
      themeColor: '#18b8a8',
      keyWords: [
        { word: 'special', emoji: '🌟', meaning: 'wonderful and unique' },
        { word: 'after school', emoji: '🎒', meaning: 'when school finishes' },
        { word: 'braver', emoji: '🦁', meaning: 'more confident to try' },
        { word: 'big dream', emoji: '💭', meaning: 'something amazing you want' }
      ],
      sentences: [
        'Hello! This special story is all about {{name}}.',
        '{{name}} is a very {{trait}} ten-year-old girl.',
        'After school, {{name}} really loves {{like}}.',
        'Every week, {{name}} practices new English words and feels braver and smarter.',
        'One day, {{name}}\'s big dream is to {{dream}}!'
      ],
      questions: [
        {
          id: 'r11', prompt: 'Who is the star of this special story?',
          choices: ['A sleepy bear', '{{name}}', 'A giant robot', 'A blue fish'],
          answerIndex: 1, clueSentenceIndex: 0,
          explanation: 'Sentence 1 says this special story is all about {{name}}!',
          teacherPrompt: 'Tell her: YOU are the star of today\'s English class!'
        },
        {
          id: 'r12', prompt: 'What kind of person is {{name}} in sentence 2?',
          choices: ['Very {{trait}}', 'Very grumpy', 'Very tiny', 'Very cold'],
          answerIndex: 0, clueSentenceIndex: 1,
          explanation: 'Sentence 2 says {{name}} is very {{trait}}!',
          teacherPrompt: 'Ask her to read sentence 2 aloud proudly!'
        },
        {
          id: 'r13', prompt: 'What does {{name}} love after school?',
          choices: ['Washing socks', '{{like}}', 'Eating mud', 'Doing chores'],
          answerIndex: 1, clueSentenceIndex: 2,
          explanation: 'Sentence 3 says {{name}} really loves {{like}}!',
          teacherPrompt: 'Ask her: Tell me why you love {{like}}!'
        },
        {
          id: 'r14', prompt: 'How does {{name}} feel when practicing English?',
          choices: ['Braver and smarter', 'Sad and bored', 'Cold and wet', 'Hungry'],
          answerIndex: 0, clueSentenceIndex: 3,
          explanation: 'Sentence 4 says {{name}} feels braver and smarter!',
          teacherPrompt: 'Praise her for every word she read today!'
        },
        {
          id: 'r15', prompt: 'What is {{name}}\'s big dream?',
          choices: ['Sleep all year', 'Eat ten lemons', 'To {{dream}}', 'Hide in a box'],
          answerIndex: 2, clueSentenceIndex: 4,
          explanation: 'Sentence 5 says her big dream is to {{dream}}!',
          teacherPrompt: 'Ask her: Say "My dream is to {{dream}}!"'
        }
      ]
    },
    {
      id: 'story-dreamhouse',
      title: 'The Dream House Party',
      sceneKind: 'dreamhouse',
      themeColor: '#f59e0b',
      keyWords: [
        { word: 'brand-new', emoji: '✨', meaning: 'fresh and completely new' },
        { word: 'fluffy', emoji: '🐱', meaning: 'super soft and cozy' },
        { word: 'afternoon', emoji: '☀️', meaning: 'time after lunch' },
        { word: 'sunset', emoji: '🌅', meaning: 'when the sky turns pink' }
      ],
      sentences: [
        'Sofia builds a brand-new rainbow house in her game world.',
        'She puts a glowing star lamp and a fluffy cat sofa in the living room.',
        'On Sunday afternoon, four friends come to Sofia\'s house party.',
        'They eat warm cheese pizza, fresh apples, and sweet strawberry cake.',
        'Then everybody turns on pop music and dances together until sunset!'
      ],
      questions: [
        {
          id: 'r16', prompt: 'What kind of house does Sofia build?',
          choices: ['A rainbow house', 'A tiny tent', 'A dark cave', 'A bus'],
          answerIndex: 0, clueSentenceIndex: 0,
          explanation: 'Sentence 1 says Sofia builds a rainbow house!',
          teacherPrompt: 'Ask her: What colors would your dream house have?'
        },
        {
          id: 'r17', prompt: 'What sofa is in Sofia\'s living room?',
          choices: ['A rock sofa', 'A fluffy cat sofa', 'A pizza sofa', 'An ice sofa'],
          answerIndex: 1, clueSentenceIndex: 1,
          explanation: 'Sentence 2 mentions a fluffy cat sofa!',
          teacherPrompt: 'Ask her: Would you want a fluffy cat sofa in your room?'
        },
        {
          id: 'r18', prompt: 'How many friends come to the party on Sunday?',
          choices: ['Two', 'Four', 'Ten', 'One'],
          answerIndex: 1, clueSentenceIndex: 2,
          explanation: 'Sentence 3 says four friends come on Sunday afternoon.',
          teacherPrompt: 'Ask her: Who would you invite to your dream house party?'
        },
        {
          id: 'r19', prompt: 'Which foods do they eat at the party?',
          choices: ['Soup and carrots', 'Pizza, apples, and cake', 'Bread and fish', 'Rice only'],
          answerIndex: 1, clueSentenceIndex: 3,
          explanation: 'Sentence 4 lists cheese pizza, fresh apples, and strawberry cake!',
          teacherPrompt: 'Ask her: Which party food sounds the yummiest?'
        },
        {
          id: 'r20', prompt: 'What do they do after eating?',
          choices: ['Go to sleep', 'Turn on pop music and dance', 'Do math tests', 'Wash dishes'],
          answerIndex: 1, clueSentenceIndex: 4,
          explanation: 'Sentence 5 says they turn on pop music and dance together!',
          teacherPrompt: 'Ask her: What music would you play at your party?'
        }
      ]
    }
  ];

  function getAllReadingQuestions() {
    const out = [];
    for (const story of STORIES) {
      for (const q of story.questions) {
        out.push(Object.assign({ storyId: story.id }, q));
      }
    }
    return out;
  }

  const exported = {
    PUZZLES,
    STORIES,
    getAllReadingQuestions
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.DataPuzzlesReading = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
