(function (root) {
  'use strict';

  const STORAGE_KEY = 'star_world_a1_v1';

  const DEFAULT_LEVELS = [
    { name: 'New Explorer', icon: '🌱', minStars: 0 },
    { name: 'PK Star Player', icon: '🎮', minStars: 30 },
    { name: 'Magic Storyteller', icon: '📖', minStars: 80 },
    { name: 'Star World Champion', icon: '👑', minStars: 150 }
  ];

  const DEFAULT_ACCESSORIES = [
    { id: 'crown', minStars: 10 },
    { id: 'glasses', minStars: 25 },
    { id: 'headphones', minStars: 45 },
    { id: 'wings', minStars: 70 },
    { id: 'wizard', minStars: 100 },
    { id: 'wand', minStars: 140 }
  ];

  function createDefaultState() {
    return {
      stars: 0,
      profile: {
        name: '',
        hairColor: '#ff5ca8',
        outfitColor: '#18b8a8',
        likes: [],
        traits: [],
        dreams: []
      },
      wordSteps: {},
      solved: {
        questions: [],
        puzzles: [],
        reading: [],
        grammar: []
      },
      hatchedPets: [],
      equippedPet: null,
      equippedAccessory: null,
      unlockedBadges: [],
      speakingBonuses: 0,
      prefs: {
        muted: false,
        slowVoice: false,
        voice: 'amy',
        teacherMode: false,
        relaxedBubblePop: false
      }
    };
  }

  function cloneState(s) {
    return JSON.parse(JSON.stringify(s));
  }

  function getLevelForStars(stars, levels) {
    const list = Array.isArray(levels) && levels.length ? levels : DEFAULT_LEVELS;
    const score = Math.max(0, Number(stars) || 0);
    let idx = 0;
    for (let i = 0; i < list.length; i++) {
      if (score >= list[i].minStars) idx = i;
    }
    const cur = list[idx];
    const next = list[idx + 1] ? list[idx + 1].minStars : null;
    return { name: cur.name, icon: cur.icon, minStars: cur.minStars, nextMinStars: next };
  }

  function getUnlockedAccessories(stars, accessories) {
    const list = Array.isArray(accessories) && accessories.length ? accessories : DEFAULT_ACCESSORIES;
    const score = Math.max(0, Number(stars) || 0);
    return list.filter(a => score >= a.minStars).map(a => a.id);
  }

  function countGoldWords(wordSteps) {
    if (!wordSteps || typeof wordSteps !== 'object') return 0;
    let count = 0;
    for (const k of Object.keys(wordSteps)) {
      const steps = wordSteps[k];
      if (Array.isArray(steps) && steps.length >= 4) count += 1;
    }
    return count;
  }

  function evaluateBadges(state) {
    const out = [];
    const p = (state && state.profile) || {};
    const hasProfile =
      Array.isArray(p.likes) && p.likes.length >= 1 &&
      Array.isArray(p.traits) && p.traits.length >= 1 &&
      Array.isArray(p.dreams) && p.dreams.length >= 1;

    if (hasProfile || (Number(state.stars) || 0) >= 10) out.push('star-creator');
    if (countGoldWords(state.wordSteps) >= 8) out.push('vocab-champion');
    if (state.solved && Array.isArray(state.solved.questions) && state.solved.questions.length >= 10) out.push('question-hero');
    if (state.solved && Array.isArray(state.solved.puzzles) && state.solved.puzzles.length >= 10) out.push('puzzle-master');
    if (state.solved && Array.isArray(state.solved.reading) && state.solved.reading.length >= 10) out.push('story-explorer');
    if (state.solved && Array.isArray(state.solved.grammar) && state.solved.grammar.length >= 10) out.push('grammar-star');
    return out;
  }

  function mergeLoadedState(raw) {
    const def = createDefaultState();
    if (!raw || typeof raw !== 'object') return def;

    const merged = cloneState(def);
    merged.stars = Math.max(0, Number(raw.stars) || 0);
    if (raw.profile && typeof raw.profile === 'object') {
      merged.profile.name = typeof raw.profile.name === 'string' ? raw.profile.name : '';
      merged.profile.hairColor = typeof raw.profile.hairColor === 'string' ? raw.profile.hairColor : def.profile.hairColor;
      merged.profile.outfitColor = typeof raw.profile.outfitColor === 'string' ? raw.profile.outfitColor : def.profile.outfitColor;
      merged.profile.likes = Array.isArray(raw.profile.likes) ? raw.profile.likes.filter(x => typeof x === 'string') : [];
      merged.profile.traits = Array.isArray(raw.profile.traits) ? raw.profile.traits.filter(x => typeof x === 'string') : [];
      merged.profile.dreams = Array.isArray(raw.profile.dreams) ? raw.profile.dreams.filter(x => typeof x === 'string') : [];
    }
    if (raw.wordSteps && typeof raw.wordSteps === 'object') {
      for (const k of Object.keys(raw.wordSteps)) {
        if (Array.isArray(raw.wordSteps[k])) {
          const valid = Array.from(new Set(raw.wordSteps[k].filter(n => [1, 2, 3, 4].includes(n)))).sort();
          if (valid.length) merged.wordSteps[k] = valid;
        }
      }
    }
    if (raw.solved && typeof raw.solved === 'object') {
      for (const pillar of ['questions', 'puzzles', 'reading', 'grammar']) {
        if (Array.isArray(raw.solved[pillar])) {
          merged.solved[pillar] = Array.from(new Set(raw.solved[pillar].filter(x => typeof x === 'string')));
        }
      }
    }
    if (Array.isArray(raw.hatchedPets)) {
      merged.hatchedPets = Array.from(new Set(raw.hatchedPets.filter(x => typeof x === 'string')));
    }
    merged.equippedPet = typeof raw.equippedPet === 'string' && merged.hatchedPets.includes(raw.equippedPet) ? raw.equippedPet : null;
    merged.equippedAccessory = typeof raw.equippedAccessory === 'string' ? raw.equippedAccessory : null;
    merged.speakingBonuses = Math.max(0, Number(raw.speakingBonuses) || 0);
    if (raw.prefs && typeof raw.prefs === 'object') {
      merged.prefs.muted = Boolean(raw.prefs.muted);
      merged.prefs.slowVoice = Boolean(raw.prefs.slowVoice);
      merged.prefs.voice = raw.prefs.voice === 'ryan' ? 'ryan' : 'amy';
      merged.prefs.teacherMode = Boolean(raw.prefs.teacherMode);
      merged.prefs.relaxedBubblePop = Boolean(raw.prefs.relaxedBubblePop);
    }
    merged.unlockedBadges = evaluateBadges(merged);
    return merged;
  }

  function getSafeDefaultStorage() {
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch (_err) {
      return null;
    }
  }

  function createStore(options) {
    const opts = options || {};
    const data = opts.data || (root.StarWorld && root.StarWorld.DataWordsQuiz) || {};
    const accessories = data.ACCESSORIES || DEFAULT_ACCESSORIES;
    const storage = opts.storage !== undefined ? opts.storage : getSafeDefaultStorage();

    let state = createDefaultState();
    if (storage && typeof storage.getItem === 'function') {
      try {
        const rawText = storage.getItem(STORAGE_KEY);
        if (rawText) {
          state = mergeLoadedState(JSON.parse(rawText));
        }
      } catch (_err) {
        state = createDefaultState();
      }
    }

    const listeners = new Set();

    function persist() {
      if (!storage || typeof storage.setItem !== 'function') return;
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (_err) {
        // Fallback silently to in-memory state when storage is full or blocked.
      }
    }

    function reconcileAndNotify(prevBadges, prevAcc, extraMeta) {
      const nextBadges = evaluateBadges(state);
      const nextAcc = getUnlockedAccessories(state.stars, accessories);
      const newlyUnlockedBadges = nextBadges.filter(b => !prevBadges.includes(b));
      const newlyUnlockedAccessories = nextAcc.filter(a => !prevAcc.includes(a));
      state.unlockedBadges = nextBadges;
      persist();
      const snapshot = cloneState(state);
      const meta = Object.assign({ newlyUnlockedBadges, newlyUnlockedAccessories, isReset: false }, extraMeta || {});
      for (const fn of listeners) {
        try { fn(snapshot, meta); } catch (_err) { /* isolate listener errors */ }
      }
      return meta;
    }

    return {
      getState() {
        return cloneState(state);
      },

      subscribe(listener) {
        if (typeof listener !== 'function') return function () {};
        listeners.add(listener);
        return function () { listeners.delete(listener); };
      },

      updateProfile(patch) {
        const p = patch || {};
        const prevBadges = state.unlockedBadges.slice();
        const prevAcc = getUnlockedAccessories(state.stars, accessories);
        if (typeof p.name === 'string') state.profile.name = p.name.slice(0, 40);
        if (typeof p.hairColor === 'string') state.profile.hairColor = p.hairColor;
        if (typeof p.outfitColor === 'string') state.profile.outfitColor = p.outfitColor;
        if (Array.isArray(p.likes)) state.profile.likes = Array.from(new Set(p.likes.filter(x => typeof x === 'string')));
        if (Array.isArray(p.traits)) state.profile.traits = Array.from(new Set(p.traits.filter(x => typeof x === 'string')));
        if (Array.isArray(p.dreams)) state.profile.dreams = Array.from(new Set(p.dreams.filter(x => typeof x === 'string')));
        return reconcileAndNotify(prevBadges, prevAcc);
      },

      completeWordStep(wordId, stepNum) {
        if (typeof wordId !== 'string' || !wordId || ![1, 2, 3, 4].includes(stepNum)) {
          return { added: false, starsAwarded: 0, stepsDone: 0, masteredNow: false, newlyUnlockedBadges: [], newlyUnlockedAccessories: [] };
        }
        const prevBadges = state.unlockedBadges.slice();
        const prevAcc = getUnlockedAccessories(state.stars, accessories);
        const existing = Array.isArray(state.wordSteps[wordId]) ? state.wordSteps[wordId] : [];
        if (existing.includes(stepNum)) {
          return { added: false, starsAwarded: 0, stepsDone: existing.length, masteredNow: false, newlyUnlockedBadges: [], newlyUnlockedAccessories: [] };
        }
        const nextSteps = existing.concat([stepNum]).sort();
        state.wordSteps[wordId] = nextSteps;
        const masteredNow = nextSteps.length === 4;
        const starsAwarded = 1 + (masteredNow ? 2 : 0);
        state.stars += starsAwarded;
        const meta = reconcileAndNotify(prevBadges, prevAcc);
        return {
          added: true,
          starsAwarded,
          stepsDone: nextSteps.length,
          masteredNow,
          newlyUnlockedBadges: meta.newlyUnlockedBadges,
          newlyUnlockedAccessories: meta.newlyUnlockedAccessories
        };
      },

      recordSolvedItem(pillar, itemId, starsAwarded) {
        if (!['questions', 'puzzles', 'reading', 'grammar'].includes(pillar) || typeof itemId !== 'string' || !itemId) {
          return { alreadySolved: false, starsAdded: 0, newlyUnlockedBadges: [], newlyUnlockedAccessories: [] };
        }
        const list = state.solved[pillar];
        if (list.includes(itemId)) {
          return { alreadySolved: true, starsAdded: 0, newlyUnlockedBadges: [], newlyUnlockedAccessories: [] };
        }
        const prevBadges = state.unlockedBadges.slice();
        const prevAcc = getUnlockedAccessories(state.stars, accessories);
        list.push(itemId);
        const starsAdded = Math.max(0, Number(starsAwarded) || 0);
        state.stars += starsAdded;
        const meta = reconcileAndNotify(prevBadges, prevAcc);
        return {
          alreadySolved: false,
          starsAdded,
          newlyUnlockedBadges: meta.newlyUnlockedBadges,
          newlyUnlockedAccessories: meta.newlyUnlockedAccessories
        };
      },

      hatchPet(petId) {
        if (typeof petId !== 'string' || !petId) {
          return { newlyHatched: false, starsAwarded: 0, newlyUnlockedBadges: [], newlyUnlockedAccessories: [] };
        }
        if (state.hatchedPets.includes(petId)) {
          return { newlyHatched: false, starsAwarded: 0, newlyUnlockedBadges: [], newlyUnlockedAccessories: [] };
        }
        const prevBadges = state.unlockedBadges.slice();
        const prevAcc = getUnlockedAccessories(state.stars, accessories);
        state.hatchedPets.push(petId);
        state.equippedPet = petId;
        const starsAwarded = 12;
        state.stars += starsAwarded;
        const meta = reconcileAndNotify(prevBadges, prevAcc);
        return {
          newlyHatched: true,
          starsAwarded,
          newlyUnlockedBadges: meta.newlyUnlockedBadges,
          newlyUnlockedAccessories: meta.newlyUnlockedAccessories
        };
      },

      equipPet(petId) {
        if (petId === null) {
          state.equippedPet = null;
          reconcileAndNotify(state.unlockedBadges.slice(), getUnlockedAccessories(state.stars, accessories));
          return true;
        }
        if (!state.hatchedPets.includes(petId)) return false;
        state.equippedPet = petId;
        reconcileAndNotify(state.unlockedBadges.slice(), getUnlockedAccessories(state.stars, accessories));
        return true;
      },

      equipAccessory(accessoryId) {
        if (accessoryId === null) {
          state.equippedAccessory = null;
          reconcileAndNotify(state.unlockedBadges.slice(), getUnlockedAccessories(state.stars, accessories));
          return true;
        }
        const unlocked = getUnlockedAccessories(state.stars, accessories);
        if (!unlocked.includes(accessoryId)) return false;
        state.equippedAccessory = accessoryId;
        reconcileAndNotify(state.unlockedBadges.slice(), unlocked);
        return true;
      },

      awardStars(amount, reason) {
        const delta = Math.max(0, Number(amount) || 0);
        const prevBadges = state.unlockedBadges.slice();
        const prevAcc = getUnlockedAccessories(state.stars, accessories);
        state.stars += delta;
        if (reason === 'speaking') state.speakingBonuses += 1;
        const meta = reconcileAndNotify(prevBadges, prevAcc);
        return {
          stars: state.stars,
          newlyUnlockedBadges: meta.newlyUnlockedBadges,
          newlyUnlockedAccessories: meta.newlyUnlockedAccessories
        };
      },

      setPreferences(prefs) {
        if (!prefs || typeof prefs !== 'object') return;
        for (const k of ['muted', 'slowVoice', 'teacherMode', 'relaxedBubblePop']) {
          if (typeof prefs[k] === 'boolean') state.prefs[k] = prefs[k];
        }
        if (prefs.voice === 'amy' || prefs.voice === 'ryan') {
          state.prefs.voice = prefs.voice;
        }
        reconcileAndNotify(state.unlockedBadges.slice(), getUnlockedAccessories(state.stars, accessories));
      },

      reset() {
        state = createDefaultState();
        if (storage && typeof storage.removeItem === 'function') {
          try { storage.removeItem(STORAGE_KEY); } catch (_err) { /* ignore */ }
        }
        reconcileAndNotify([], [], { isReset: true });
        return cloneState(state);
      }
    };
  }

  const exported = {
    STORAGE_KEY,
    createDefaultState,
    getLevelForStars,
    getUnlockedAccessories,
    evaluateBadges,
    createStore
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.State = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
