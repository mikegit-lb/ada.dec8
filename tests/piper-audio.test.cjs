'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const AudioMod = require('../src/js/audio.js');

const ROOT = path.join(__dirname, '..');

test('createAudioController plays pre-rendered Piper clip from manifest with rate & voice switching', () => {
  const created = [];
  class FakeAudio {
    constructor(src) {
      this.src = src;
      this.playbackRate = 1;
      this.currentTime = 0;
      this.paused = false;
      this.playedCount = 0;
      created.push(this);
    }
    pause() { this.paused = true; }
    play() { this.playedCount += 1; return Promise.resolve(); }
  }

  const manifests = {
    'en_US-amy-medium': { 'avatar': 'src/audio/en_US-amy-medium/abc123.mp3' },
    'en_US-ryan-medium': { 'avatar': 'src/audio/en_US-ryan-medium/abc123.mp3' }
  };

  const ctrl = AudioMod.createAudioController(
    { Audio: FakeAudio },
    { manifests, voice: 'amy', slowVoice: true }
  );

  assert.equal(ctrl.canSpeak(), true);
  assert.equal(ctrl.getVoice(), 'amy');
  assert.equal(ctrl.speak('  avatar  '), true);
  assert.equal(created.length, 1);
  assert.equal(created[0].src, 'src/audio/en_US-amy-medium/abc123.mp3');
  assert.equal(created[0].playbackRate, 0.75);
  assert.equal(created[0].playedCount, 1);

  ctrl.setVoice('ryan');
  assert.equal(ctrl.getVoice(), 'ryan');
  ctrl.setSlowVoice(false);
  assert.equal(ctrl.speak('avatar'), true);
  assert.equal(created[0].paused, true);
  assert.equal(created[1].src, 'src/audio/en_US-ryan-medium/abc123.mp3');
  assert.equal(created[1].playbackRate, 1);
});

test('createAudioController falls back to speechSynthesis for unmapped custom-name phrases', () => {
  const spoken = [];
  const ctrl = AudioMod.createAudioController(
    {
      Audio: class { play() { return Promise.resolve(); } pause() {} },
      speechSynthesis: { cancel() {}, speak(u) { spoken.push(u.text); } },
      SpeechSynthesisUtterance: function (t) { this.text = t; }
    },
    { manifests: { 'en_US-amy-medium': { 'avatar': 'src/audio/en_US-amy-medium/a.mp3' } } }
  );

  assert.equal(ctrl.speak('Hi! My name is Mia!'), true);
  assert.deepEqual(spoken, ['Hi! My name is Mia!']);
});

test('generated Piper audio manifest exists and maps core words to real MP3 files on disk', () => {
  const manifestPath = path.join(ROOT, 'src/js/audio-manifest.js');
  assert.ok(fs.existsSync(manifestPath), 'Missing src/js/audio-manifest.js');
  const manifest = require(manifestPath);
  assert.ok(manifest['en_US-amy-medium'], 'Missing en_US-amy-medium manifest');
  assert.ok(manifest['en_US-ryan-medium'], 'Missing en_US-ryan-medium manifest');
  const amyRel = manifest['en_US-amy-medium']['avatar'];
  const ryanRel = manifest['en_US-ryan-medium']['avatar'];
  assert.ok(amyRel && fs.existsSync(path.join(ROOT, amyRel)), 'Missing Amy MP3 for avatar');
  assert.ok(ryanRel && fs.existsSync(path.join(ROOT, ryanRel)), 'Missing Ryan MP3 for avatar');
  assert.ok(fs.statSync(path.join(ROOT, amyRel)).size > 1000);
  assert.ok(fs.statSync(path.join(ROOT, ryanRel)).size > 1000);
});
