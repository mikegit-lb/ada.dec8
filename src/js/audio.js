(function (root) {
  'use strict';

  const TONES = {
    pop:     [{ freq: 520, dur: 0.07 }, { freq: 780, dur: 0.08 }],
    chime:   [{ freq: 523.25, dur: 0.09 }, { freq: 659.25, dur: 0.09 }, { freq: 783.99, dur: 0.14 }],
    oops:    [{ freq: 293.66, dur: 0.11 }, { freq: 246.94, dur: 0.15 }],
    sparkle: [{ freq: 659.25, dur: 0.07 }, { freq: 880, dur: 0.07 }, { freq: 1046.5, dur: 0.14 }],
    fanfare: [{ freq: 523.25, dur: 0.1 }, { freq: 659.25, dur: 0.1 }, { freq: 783.99, dur: 0.1 }, { freq: 1046.5, dur: 0.24 }],
    hatch:   [{ freq: 440, dur: 0.08 }, { freq: 554.37, dur: 0.08 }, { freq: 659.25, dur: 0.08 }, { freq: 880, dur: 0.12 }, { freq: 1174.66, dur: 0.24 }]
  };

  const VOICE_MODELS = {
    amy: 'en_US-amy-medium',
    ryan: 'en_US-ryan-medium'
  };

  function normalizePhrase(text) {
    return typeof text === 'string' ? text.replace(/\s+/g, ' ').trim() : '';
  }

  function createAudioController(env, prefs) {
    const host = env !== undefined ? env : root;
    const p = prefs || {};
    let muted = typeof p.muted === 'boolean' ? p.muted : Boolean(host && host.muted);
    let slowVoice = typeof p.slowVoice === 'boolean' ? p.slowVoice : Boolean(host && host.slowVoice);
    let voice = p.voice === 'ryan' ? 'ryan' : 'amy';
    let audioCtx = null;
    let currentClip = null;
    const clipCache = new Map();

    function getManifests() {
      if (p.manifests && typeof p.manifests === 'object') return p.manifests;
      if (host && host.StarWorld && host.StarWorld.AudioManifest) return host.StarWorld.AudioManifest;
      return {};
    }

    function getAudioCtor() {
      return host && typeof host.Audio === 'function' ? host.Audio : null;
    }

    function getSynth() {
      return host && host.speechSynthesis ? host.speechSynthesis : null;
    }

    function getUtteranceCtor() {
      return host && typeof host.SpeechSynthesisUtterance === 'function'
        ? host.SpeechSynthesisUtterance
        : null;
    }

    function getAudioCtx() {
      if (audioCtx) return audioCtx;
      const Ctor = host && (host.AudioContext || host.webkitAudioContext);
      if (typeof Ctor !== 'function') return null;
      try {
        audioCtx = new Ctor();
        return audioCtx;
      } catch (_err) {
        return null;
      }
    }

    function findClipSrc(phrase) {
      const manifests = getManifests();
      const preferredModel = VOICE_MODELS[voice] || VOICE_MODELS.amy;
      if (manifests[preferredModel] && manifests[preferredModel][phrase]) {
        return manifests[preferredModel][phrase];
      }
      for (const modelKey of Object.keys(manifests)) {
        if (manifests[modelKey] && manifests[modelKey][phrase]) {
          return manifests[modelKey][phrase];
        }
      }
      return null;
    }

    function stopCurrentPlayback() {
      if (currentClip) {
        try {
          currentClip.pause();
          currentClip.currentTime = 0;
        } catch (_err) { /* ignore */ }
        currentClip = null;
      }
      const synth = getSynth();
      if (synth && typeof synth.cancel === 'function') {
        try { synth.cancel(); } catch (_err) { /* ignore */ }
      }
    }

    function speakWithBrowser(phrase) {
      const synth = getSynth();
      const Utterance = getUtteranceCtor();
      if (!synth || !Utterance) return false;
      try {
        const u = new Utterance(phrase);
        u.lang = 'en-US';
        u.rate = slowVoice ? 0.75 : 1.0;
        if (typeof synth.getVoices === 'function') {
          const voices = synth.getVoices() || [];
          const pick = voices.find(v => /en[-_]US/i.test(v.lang) && /natural|neural|google|samantha|aria|ava|zira/i.test(v.name))
            || voices.find(v => /en[-_]US/i.test(v.lang));
          if (pick) u.voice = pick;
        }
        synth.speak(u);
        return true;
      } catch (_err) {
        return false;
      }
    }

    return {
      canSpeak() {
        const hasBrowserSpeech = Boolean(getSynth() && getUtteranceCtor());
        const hasClips = Boolean(getAudioCtor() && Object.keys(getManifests()).length > 0);
        return hasBrowserSpeech || hasClips;
      },

      speak(text) {
        const phrase = normalizePhrase(text);
        if (muted || !phrase) return false;

        stopCurrentPlayback();

        const AudioCtor = getAudioCtor();
        const clipSrc = AudioCtor ? findClipSrc(phrase) : null;
        if (clipSrc) {
          try {
            let clip = clipCache.get(clipSrc);
            if (!clip) {
              clip = new AudioCtor(clipSrc);
              clip.preload = 'auto';
              clipCache.set(clipSrc, clip);
            }
            clip.playbackRate = slowVoice ? 0.75 : 1.0;
            try { clip.currentTime = 0; } catch (_e) { /* ignore */ }
            currentClip = clip;
            const playPromise = clip.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => speakWithBrowser(phrase));
            }
            return true;
          } catch (_err) {
            return speakWithBrowser(phrase);
          }
        }

        return speakWithBrowser(phrase);
      },

      playSfx(kind) {
        if (muted) return false;
        const seq = TONES[kind] || TONES.pop;
        const ctx = getAudioCtx();
        if (!ctx) return false;
        try {
          if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
            ctx.resume();
          }
          let t = ctx.currentTime || 0;
          for (const note of seq) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = kind === 'oops' ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(note.freq, t);
            gain.gain.setValueAtTime(0.001, t);
            gain.gain.exponentialRampToValueAtTime(0.14, t + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, t + note.dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + note.dur + 0.01);
            t += note.dur;
          }
          return true;
        } catch (_err) {
          return false;
        }
      },

      setVoice(nextVoice) {
        if (nextVoice === 'amy' || nextVoice === 'ryan') {
          voice = nextVoice;
        }
      },

      getVoice() {
        return voice;
      },

      cycleVoice() {
        voice = voice === 'amy' ? 'ryan' : 'amy';
        return voice;
      },

      setMuted(val) {
        muted = Boolean(val);
        if (muted) stopCurrentPlayback();
      },

      isMuted() {
        return muted;
      },

      setSlowVoice(val) {
        slowVoice = Boolean(val);
        clipCache.forEach(c => { c.playbackRate = slowVoice ? 0.75 : 1.0; });
      },

      isSlowVoice() {
        return slowVoice;
      }
    };
  }

  const exported = { VOICE_MODELS, createAudioController };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.Audio = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
