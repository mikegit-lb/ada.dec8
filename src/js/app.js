(function (root) {
  'use strict';

  function initApp(doc) {
    const d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d) return null;

    const SW = root.StarWorld || {};
    const dataWordsQuiz = SW.DataWordsQuiz;
    const dataPuzzlesReading = SW.DataPuzzlesReading;
    const dataGrammar = SW.DataGrammar;
    const visuals = SW.Visuals;
    const stateMod = SW.State;
    const activityLogic = SW.ActivityLogic;
    const gamesLogic = SW.GamesLogic;
    const audioMod = SW.Audio;

    const store = stateMod.createStore({ data: dataWordsQuiz });
    const initialPrefs = store.getState().prefs;
    const audio = audioMod.createAudioController(root, {
      manifests: SW.AudioManifest,
      muted: initialPrefs.muted,
      slowVoice: initialPrefs.slowVoice,
      voice: initialPrefs.voice
    });

    const worldDecorRibbon = d.getElementById('worldDecorRibbon');
    const headerAvatarSlot = d.getElementById('headerAvatarSlot');
    const mascotBubble = d.getElementById('mascotBubble');
    const hudStars = d.getElementById('hudStars');
    const hudLevel = d.getElementById('hudLevel');
    const hudNextGoal = d.getElementById('hudNextGoal');

    if (worldDecorRibbon && typeof visuals.renderFlowerBackdropSvg === 'function') {
      worldDecorRibbon.innerHTML = visuals.renderFlowerBackdropSvg();
    }
    const btnVoice = d.getElementById('btnVoice');
    const btnSlowVoice = d.getElementById('btnSlowVoice');
    const btnMute = d.getElementById('btnMute');
    const btnTeacherMode = d.getElementById('btnTeacherMode');
    const teacherBar = d.getElementById('teacherBar');
    const btnSpeakingStar = d.getElementById('btnSpeakingStar');
    const btnBrainBreak = d.getElementById('btnBrainBreak');
    const brainBreakBox = d.getElementById('brainBreakBox');
    const trailNav = d.getElementById('trailNav');
    const toastRegion = d.getElementById('toastRegion');

    function onMascotSay(msg) {
      if (mascotBubble) mascotBubble.textContent = String(msg || '');
    }

    function showToast(text) {
      if (!toastRegion) return;
      const toast = d.createElement('div');
      toast.className = 'toast-item';
      toast.textContent = text;
      toastRegion.appendChild(toast);
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 3600);
    }

    const stages = {
      profile: d.getElementById('stage-profile'),
      words: d.getElementById('stage-words'),
      quiz: d.getElementById('stage-quiz'),
      puzzles: d.getElementById('stage-puzzles'),
      reading: d.getElementById('stage-reading'),
      grammar: d.getElementById('stage-grammar'),
      wordgames: d.getElementById('stage-wordgames'),
      rewards: d.getElementById('stage-rewards')
    };

    const views = {
      profile: SW.UIProfileWords.mountProfileView(stages.profile, {
        data: dataWordsQuiz, visuals, store, activityLogic, audio, onMascotSay
      }),
      words: SW.UIProfileWords.mountWordsView(stages.words, {
        data: dataWordsQuiz, visuals, store, activityLogic, audio, onMascotSay
      }),
      quiz: SW.UIQuizPuzzles.mountQuizView(stages.quiz, {
        data: dataWordsQuiz, visuals, store, activityLogic, audio, onMascotSay
      }),
      puzzles: SW.UIQuizPuzzles.mountPuzzlesView(stages.puzzles, {
        data: dataPuzzlesReading, visuals, store, gamesLogic, audio, onMascotSay
      }),
      reading: SW.UIReadingGrammar.mountReadingView(stages.reading, {
        data: dataPuzzlesReading, visuals, store, activityLogic, audio, onMascotSay
      }),
      grammar: SW.UIReadingGrammar.mountGrammarView(stages.grammar, {
        dataGrammar, visuals, store, gamesLogic, audio, onMascotSay
      }),
      wordgames: SW.UIWordGamesRewards.mountWordGamesView(stages.wordgames, {
        data: dataWordsQuiz, visuals, store, gamesLogic, audio, onMascotSay
      }),
      rewards: SW.UIWordGamesRewards.mountRewardsView(stages.rewards, {
        data: dataWordsQuiz, visuals, store, stateMod, audio, onMascotSay
      })
    };

    let currentStage = 'profile';

    function syncHud(state) {
      const level = stateMod.getLevelForStars(state.stars, dataWordsQuiz.LEVELS);
      if (hudStars) hudStars.textContent = '⭐ ' + state.stars;
      if (hudLevel) hudLevel.textContent = level.icon + ' ' + level.name;
      if (hudNextGoal) {
        const nextAcc = dataWordsQuiz.ACCESSORIES.find(a => state.stars < a.minStars);
        hudNextGoal.textContent = nextAcc
          ? '🎯 ' + (nextAcc.minStars - state.stars) + '⭐ to ' + nextAcc.icon + ' ' + nextAcc.title
          : '👑 All Avatar Items Unlocked!';
      }

      if (headerAvatarSlot) {
        headerAvatarSlot.innerHTML = visuals.renderAvatarSvg({
          hairColor: state.profile.hairColor,
          outfitColor: state.profile.outfitColor,
          accessoryId: state.equippedAccessory,
          petId: state.equippedPet,
          size: 74
        });
      }

      const goldWords = Object.keys(state.wordSteps).filter(k => (state.wordSteps[k] || []).length >= 4).length;
      const badgeUpdates = {
        profile: state.profile.name ? '✨ ' + SW.UIWordGamesRewards.sanitizeLearnerName(state.profile.name).slice(0, 10) : 'Me!',
        words: goldWords + '/24',
        quiz: state.solved.questions.length + '/20',
        puzzles: state.solved.puzzles.length + '/20',
        reading: state.solved.reading.length + '/20',
        grammar: state.solved.grammar.length + '/20',
        wordgames: state.hatchedPets.length + '/6 Pets',
        rewards: state.unlockedBadges.length + '/6'
      };
      for (const k of Object.keys(badgeUpdates)) {
        const badgeEl = d.querySelector('[data-badge-stage="' + k + '"]');
        if (badgeEl) badgeEl.textContent = badgeUpdates[k];
      }

      audio.setMuted(state.prefs.muted);
      audio.setSlowVoice(state.prefs.slowVoice);
      audio.setVoice(state.prefs.voice || 'amy');

      if (btnVoice) {
        btnVoice.textContent = state.prefs.voice === 'ryan' ? '👦 Ryan' : '👧 Amy';
      }
      if (btnSlowVoice) {
        btnSlowVoice.setAttribute('aria-pressed', String(state.prefs.slowVoice));
        btnSlowVoice.textContent = state.prefs.slowVoice ? '🐢 Slow ON' : '🐢 Slow';
      }
      if (btnMute) {
        btnMute.setAttribute('aria-pressed', String(state.prefs.muted));
        btnMute.textContent = state.prefs.muted ? '🔇 Muted' : '🔊 Sound';
      }
      if (btnTeacherMode) {
        btnTeacherMode.setAttribute('aria-pressed', String(state.prefs.teacherMode));
      }
      if (teacherBar) {
        teacherBar.hidden = !state.prefs.teacherMode;
      }
      if (d.body) {
        d.body.classList.toggle('is-teacher-mode', Boolean(state.prefs.teacherMode));
      }
    }

    function navigate(stageName) {
      if (!stages[stageName]) return;
      if (currentStage === 'wordgames' && stageName !== 'wordgames') {
        views.wordgames.cleanup();
      }
      currentStage = stageName;
      for (const key of Object.keys(stages)) {
        const isTarget = key === stageName;
        stages[key].hidden = !isTarget;
        stages[key].classList.toggle('is-active', isTarget);
      }
      if (trailNav) {
        const tabs = trailNav.querySelectorAll('[data-stage]');
        tabs.forEach(tab => {
          tab.classList.toggle('is-active', tab.getAttribute('data-stage') === stageName);
        });
      }
      views[stageName].render();
    }

    // Wire Trail navigation
    if (trailNav) {
      trailNav.querySelectorAll('[data-stage]').forEach(btn => {
        btn.addEventListener('click', () => {
          audio.playSfx('pop');
          navigate(btn.getAttribute('data-stage'));
        });
      });
    }

    if (headerAvatarSlot) {
      headerAvatarSlot.addEventListener('click', () => {
        audio.playSfx('sparkle');
        navigate('rewards');
      });
    }

    // Wire HUD toggles
    if (btnVoice) {
      btnVoice.addEventListener('click', () => {
        const next = store.getState().prefs.voice === 'ryan' ? 'amy' : 'ryan';
        audio.setVoice(next);
        store.setPreferences({ voice: next });
        audio.speak('Hello! Let us learn English together!');
        onMascotSay(next === 'ryan' ? '👦 Ryan neural voice is ON!' : '👧 Amy neural voice is ON!');
      });
    }

    if (btnSlowVoice) {
      btnSlowVoice.addEventListener('click', () => {
        const next = !store.getState().prefs.slowVoice;
        audio.setSlowVoice(next);
        store.setPreferences({ slowVoice: next });
        onMascotSay(next ? '🐢 Slow English voice is ON! Easy to hear every sound!' : 'Normal English voice is ON!');
      });
    }

    if (btnMute) {
      btnMute.addEventListener('click', () => {
        const next = !store.getState().prefs.muted;
        audio.setMuted(next);
        store.setPreferences({ muted: next });
      });
    }

    if (btnTeacherMode) {
      btnTeacherMode.addEventListener('click', () => {
        const next = !store.getState().prefs.teacherMode;
        store.setPreferences({ teacherMode: next });
        onMascotSay(next ? '👩‍🏫 Class Mode ON! Speaking prompts, bonus stars, and Brain Breaks are ready!' : 'Class Mode hidden.');
      });
    }

    if (btnSpeakingStar) {
      btnSpeakingStar.addEventListener('click', () => {
        store.awardStars(3, 'speaking');
        audio.playSfx('sparkle');
        onMascotSay('🗣️ Amazing speaking in class! Teacher gave you +3 Bonus Stars! ⭐⭐⭐');
      });
    }

    if (btnBrainBreak) {
      let lastBreakIdx = -1;
      btnBrainBreak.addEventListener('click', () => {
        const list = dataWordsQuiz.BRAIN_BREAKS;
        let idx = Math.floor(Math.random() * list.length);
        if (idx === lastBreakIdx) idx = (idx + 1) % list.length;
        lastBreakIdx = idx;
        const brk = list[idx];
        audio.playSfx('fanfare');
        audio.speak(brk.title + '. ' + brk.instruction);
        if (brainBreakBox) {
          brainBreakBox.hidden = false;
          brainBreakBox.textContent = brk.icon + ' ' + brk.title + ' — ' + brk.instruction;
        }
        onMascotSay('🎡 Brain Break Time! ' + brk.title);
      });
    }

    // Subscribe to store updates for HUD sync and unlock celebrations
    store.subscribe((nextState, meta) => {
      if (meta && meta.isReset) {
        for (const key of Object.keys(views)) {
          if (views[key] && typeof views[key].resetState === 'function') {
            views[key].resetState();
          }
        }
      }
      syncHud(nextState);
      if (meta.newlyUnlockedBadges.length > 0) {
        audio.playSfx('fanfare');
        for (const bid of meta.newlyUnlockedBadges) {
          const b = dataWordsQuiz.BADGES.find(x => x.id === bid);
          if (b) showToast('🏅 Badge Unlocked: ' + b.icon + ' ' + b.title + '!');
        }
      }
      if (meta.newlyUnlockedAccessories.length > 0) {
        audio.playSfx('sparkle');
        for (const aid of meta.newlyUnlockedAccessories) {
          const a = dataWordsQuiz.ACCESSORIES.find(x => x.id === aid);
          if (a) showToast('✨ New Avatar Item Unlocked: ' + a.icon + ' ' + a.title + '! Try it on in My World!');
        }
      }
    });

    const startState = store.getState();
    syncHud(startState);
    const hasName = typeof startState.profile.name === 'string' && startState.profile.name.trim().length > 0;
    const startStage = hasName && startState.profile.likes.length ? 'words' : 'profile';
    navigate(startStage);

    return { navigate };
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => initApp(document));
  }

  const exported = { initApp };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.App = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
