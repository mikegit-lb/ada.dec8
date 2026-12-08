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

  function createAudioController(env, prefs) {
    const host = env !== undefined ? env : root;
    const p = prefs || {};
    let muted = typeof p.muted === 'boolean' ? p.muted : Boolean(host && host.muted);
    let slowVoice = typeof p.slowVoice === 'boolean' ? p.slowVoice : Boolean(host && host.slowVoice);
    let audioCtx = null;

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

    return {
      canSpeak() {
        return Boolean(getSynth() && getUtteranceCtor());
      },

      speak(text) {
        if (muted || typeof text !== 'string' || !text.trim()) return false;
        const synth = getSynth();
        const Utterance = getUtteranceCtor();
        if (!synth || !Utterance) return false;
        try {
          if (typeof synth.cancel === 'function') synth.cancel();
          const u = new Utterance(text.trim());
          u.lang = 'en-US';
          u.rate = slowVoice ? 0.75 : 1.0;
          synth.speak(u);
          return true;
        } catch (_err) {
          return false;
        }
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

      setMuted(val) {
        muted = Boolean(val);
        if (muted) {
          const synth = getSynth();
          if (synth && typeof synth.cancel === 'function') {
            try { synth.cancel(); } catch (_err) { /* ignore */ }
          }
        }
      },

      isMuted() {
        return muted;
      },

      setSlowVoice(val) {
        slowVoice = Boolean(val);
      },

      isSlowVoice() {
        return slowVoice;
      }
    };
  }

  const exported = { createAudioController };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.Audio = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
