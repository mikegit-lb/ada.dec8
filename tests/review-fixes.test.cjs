'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const AudioMod = require('../src/js/audio.js');
const State = require('../src/js/state.js');
const Visuals = require('../src/js/visuals.js');
const DWQ = require('../src/js/data-words-quiz.js');

const ROOT = path.join(__dirname, '..');

test('Fix #1: createAudioController works with non-enumerable WebIDL globals and app.js does not clone root via Object.assign', () => {
  const spoken = [];
  const fakeWindow = {};
  Object.defineProperty(fakeWindow, 'speechSynthesis', {
    enumerable: false,
    value: { cancel() {}, speak(u) { spoken.push(u); } }
  });
  Object.defineProperty(fakeWindow, 'SpeechSynthesisUtterance', {
    enumerable: false,
    value: function FakeUtterance(text) { this.text = text; this.lang = ''; this.rate = 1; }
  });
  Object.defineProperty(fakeWindow, 'localStorage', {
    enumerable: true,
    get() { throw new Error('SecurityError: blocked localStorage'); }
  });

  // Pass fakeWindow directly + prefs as 2nd arg (must never trigger localStorage getter!)
  const ctrl = AudioMod.createAudioController(fakeWindow, { muted: false, slowVoice: true });
  assert.equal(ctrl.canSpeak(), true);
  assert.equal(ctrl.speak('PK XD'), true);
  assert.equal(spoken[0].rate, 0.75);

  const appSrc = fs.readFileSync(path.join(ROOT, 'src/js/app.js'), 'utf8');
  assert.equal(appSrc.includes('Object.assign({}, root'), false, 'app.js must not shallow-clone window with Object.assign');
});

test('Fix #2: State.createStore catches SecurityError thrown by a blocked global localStorage getter', () => {
  const origDesc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw new Error('SecurityError: storage denied'); }
  });
  try {
    let store;
    assert.doesNotThrow(() => {
      store = State.createStore({ data: DWQ });
    });
    assert.equal(store.getState().stars, 0);
    assert.doesNotThrow(() => store.awardStars(5));
    assert.equal(store.getState().stars, 5);
  } finally {
    if (origDesc) Object.defineProperty(globalThis, 'localStorage', origDesc);
    else delete globalThis.localStorage;
  }
});

test('Fix #3 & #4: ui-wordgames-rewards unsticks Memory pendingHide on cleanup, resumes Bubble Pop timer, and updates timer span without full DOM teardown', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/js/ui-wordgames-rewards.js'), 'utf8');
  assert.ok(src.includes('hideUnmatchedCards(memoryState)'), 'Expected stopTimers/cleanup to resolve pendingHide');
  assert.ok(src.includes('ensureBubbleTimer'), 'Expected helper to resume Bubble Pop timer on re-entry');
  assert.ok(src.includes('bubbleMetaEl'), 'Expected targeted timer textContent updates instead of full render() every 1s');
});

test('Fix #5: store.reset() emits meta.isReset = true and app.js syncs audio prefs and resets view states', () => {
  let resetSeen = false;
  const store = State.createStore({ storage: null, data: DWQ });
  store.subscribe((_s, meta) => {
    if (meta && meta.isReset) resetSeen = true;
  });
  store.awardStars(15);
  store.reset();
  assert.equal(resetSeen, true, 'Expected store.reset() to notify subscribers with meta.isReset = true');

  const appSrc = fs.readFileSync(path.join(ROOT, 'src/js/app.js'), 'utf8');
  assert.ok(appSrc.includes('audio.setMuted(state.prefs.muted)'));
  assert.ok(appSrc.includes('audio.setSlowVoice(state.prefs.slowVoice)'));
  assert.ok(appSrc.includes('meta.isReset'));

  const rgSrc = fs.readFileSync(path.join(ROOT, 'src/js/ui-reading-grammar.js'), 'utf8');
  assert.ok(rgSrc.includes('resetState'), 'Expected reading/grammar views to expose resetState');
});

test('Fix #6: ui-profile-words updates name on input without tearing down the profile stage on blur', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/js/ui-profile-words.js'), 'utf8');
  assert.ok(src.includes("nameInput.addEventListener('input'"), 'Expected input event listener for live name updates');
  assert.equal(/nameInput\.addEventListener\('change'[\s\S]{0,200}render\(\)/.test(src), false, 'Must not call full render() on nameInput change/blur');
});

test('Fix #7: renderAvatarSvg and renderStorySceneSvg generate unique gradient IDs across multiple calls', () => {
  const a1 = Visuals.renderAvatarSvg({ hairColor: '#ff5ca8', outfitColor: '#18b8a8' });
  const a2 = Visuals.renderAvatarSvg({ hairColor: '#7c5cff', outfitColor: '#ff6b8b' });
  const id1 = a1.match(/id="(swBg[^"]+)"/);
  const id2 = a2.match(/id="(swBg[^"]+)"/);
  assert.ok(id1 && id2, 'Expected swBg gradient id in both SVGs');
  assert.notEqual(id1[1], id2[1], 'Avatar SVG gradient IDs must be unique per render');
  assert.ok(a1.includes('url(#' + id1[1] + ')'));
  assert.ok(a2.includes('url(#' + id2[1] + ')'));

  const s1 = Visuals.renderStorySceneSvg('crazyrun');
  const s2 = Visuals.renderStorySceneSvg('crazyrun');
  const sid1 = s1.match(/id="(crSky[^"]+)"/);
  const sid2 = s2.match(/id="(crSky[^"]+)"/);
  assert.ok(sid1 && sid2);
  assert.notEqual(sid1[1], sid2[1], 'Story SVG gradient IDs must be unique per render');
});
