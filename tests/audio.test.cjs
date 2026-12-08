'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const AudioMod = require('../src/js/audio.js');

test('audio degrades silently when speechSynthesis and AudioContext are absent (Review Focus #2)', () => {
  const ctrl = AudioMod.createAudioController({});
  assert.equal(ctrl.canSpeak(), false);
  assert.doesNotThrow(() => {
    assert.equal(ctrl.speak('PK XD'), false);
    assert.equal(ctrl.playSfx('chime'), false);
    assert.equal(ctrl.playSfx('hatch'), false);
  });
});

test('speak uses 1.0 rate normally, 0.75 in slowVoice mode, cancels prior speech, and respects mute', () => {
  const spoken = [];
  let cancels = 0;
  const fakeSynth = {
    cancel() { cancels += 1; },
    speak(u) { spoken.push(u); }
  };
  function FakeUtterance(text) {
    this.text = text;
    this.lang = '';
    this.rate = 1;
  }

  const ctrl = AudioMod.createAudioController({
    speechSynthesis: fakeSynth,
    SpeechSynthesisUtterance: FakeUtterance
  });

  assert.equal(ctrl.canSpeak(), true);
  assert.equal(ctrl.speak('Hello'), true);
  assert.equal(cancels, 1);
  assert.equal(spoken[0].lang, 'en-US');
  assert.equal(spoken[0].rate, 1);

  ctrl.setSlowVoice(true);
  assert.equal(ctrl.isSlowVoice(), true);
  assert.equal(ctrl.speak('banana'), true);
  assert.equal(spoken[1].rate, 0.75);

  ctrl.setMuted(true);
  assert.equal(ctrl.isMuted(), true);
  assert.equal(ctrl.speak('kitten'), false);
  assert.equal(spoken.length, 2);
});
