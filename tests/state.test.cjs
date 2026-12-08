'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const DWQ = require('../src/js/data-words-quiz.js');
const State = require('../src/js/state.js');

function makeMemStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k)
  };
}

test('completeWordStep awards +1 per unique step 1..4 and +2 Gold Mastery bonus on step 4 without double-counting', () => {
  const store = State.createStore({ storage: makeMemStorage(), data: DWQ });
  const r1 = store.completeWordStep('avatar', 1);
  const r2 = store.completeWordStep('avatar', 2);
  const r3 = store.completeWordStep('avatar', 3);
  const r4 = store.completeWordStep('avatar', 4);
  const dup = store.completeWordStep('avatar', 2);

  assert.equal(r1.starsAwarded, 1);
  assert.equal(r2.starsAwarded, 1);
  assert.equal(r3.starsAwarded, 1);
  assert.equal(r4.starsAwarded, 3);
  assert.equal(r4.masteredNow, true);
  assert.equal(dup.added, false);
  assert.equal(dup.starsAwarded, 0);
  assert.equal(store.getState().stars, 6);

  // Reach 8 Gold Mastered words -> unlocks vocab-champion
  const other7 = DWQ.WORDS.slice(1, 8);
  let lastRes;
  for (const w of other7) {
    store.completeWordStep(w.id, 1);
    store.completeWordStep(w.id, 2);
    store.completeWordStep(w.id, 3);
    lastRes = store.completeWordStep(w.id, 4);
  }
  assert.ok(store.getState().unlockedBadges.includes('vocab-champion'));
  assert.ok(lastRes.newlyUnlockedBadges.includes('vocab-champion'));
});

test('updateProfile saves name, avatar colors, likes, traits, dreams and unlocks star-creator badge', () => {
  const store = State.createStore({ storage: makeMemStorage(), data: DWQ });
  const res = store.updateProfile({
    name: 'Mia',
    hairColor: '#7c5cff',
    outfitColor: '#ff6b8b',
    likes: ['PK XD', 'drawing'],
    traits: ['kind', 'creative'],
    dreams: ['design a PK XD dream house']
  });
  assert.equal(store.getState().profile.name, 'Mia');
  assert.deepEqual(store.getState().profile.likes, ['PK XD', 'drawing']);
  assert.ok(res.newlyUnlockedBadges.includes('star-creator'));
  assert.ok(store.getState().unlockedBadges.includes('star-creator'));
});

test('hatchPet awards +12 once per pet, equips hatched pet, and equipPet rejects unhatched pets', () => {
  const store = State.createStore({ storage: makeMemStorage(), data: DWQ });
  assert.equal(store.equipPet('unicorn'), false);

  const h1 = store.hatchPet('unicorn');
  assert.equal(h1.newlyHatched, true);
  assert.equal(h1.starsAwarded, 12);
  assert.equal(store.getState().equippedPet, 'unicorn');
  assert.ok(h1.newlyUnlockedAccessories.includes('crown'));

  const hDup = store.hatchPet('unicorn');
  assert.equal(hDup.newlyHatched, false);
  assert.equal(hDup.starsAwarded, 0);
  assert.equal(store.getState().stars, 12);
});

test('accessories unlock at 10, 25, 45, 70, 100, 140 stars and pillar badges unlock at 10 solved items', () => {
  const store = State.createStore({ storage: makeMemStorage(), data: DWQ });
  assert.equal(store.equipAccessory('crown'), false);
  assert.deepEqual(State.getUnlockedAccessories(9, DWQ.ACCESSORIES), []);
  assert.deepEqual(State.getUnlockedAccessories(140, DWQ.ACCESSORIES), ['crown', 'glasses', 'headphones', 'wings', 'wizard', 'wand']);
  assert.equal(State.getLevelForStars(0, DWQ.LEVELS).name, 'New Explorer');
  assert.equal(State.getLevelForStars(30, DWQ.LEVELS).name, 'PK Star Player');
  assert.equal(State.getLevelForStars(80, DWQ.LEVELS).name, 'Magic Storyteller');
  assert.equal(State.getLevelForStars(150, DWQ.LEVELS).name, 'Star World Champion');

  for (let i = 1; i <= 10; i++) {
    store.recordSolvedItem('questions', 'q' + i, 5);
  }
  const dupQ = store.recordSolvedItem('questions', 'q1', 5);
  assert.equal(dupQ.alreadySolved, true);
  assert.equal(dupQ.starsAdded, 0);
  assert.ok(store.getState().unlockedBadges.includes('question-hero'));
  assert.equal(store.equipAccessory('headphones'), true);
});

test('createStore recovers safely from corrupted JSON and throwing localStorage (Review Focus #1)', () => {
  const broken = {
    getItem: () => '{{bad-json',
    setItem: () => { throw new Error('QuotaExceededError'); },
    removeItem: () => { throw new Error('SecurityError'); }
  };
  const store = State.createStore({ storage: broken, data: DWQ });
  assert.equal(store.getState().stars, 0);
  assert.doesNotThrow(() => store.awardStars(10, 'speaking'));
  assert.equal(store.getState().stars, 10);
  assert.ok(store.getState().unlockedBadges.includes('star-creator'));
  assert.equal(store.equipAccessory('crown'), true);
  assert.doesNotThrow(() => store.reset());
  assert.equal(store.getState().stars, 0);
});
