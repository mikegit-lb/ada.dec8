(function (root) {
  'use strict';

  function el(doc, tag, attrs, text) {
    const node = doc.createElement(tag);
    if (attrs) {
      for (const k of Object.keys(attrs)) {
        if (k === 'className') node.className = attrs[k];
        else if (k === 'disabled') node.disabled = Boolean(attrs[k]);
        else node.setAttribute(k, attrs[k]);
      }
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function sanitizeLearnerName(raw) {
    const cleaned = typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ') : '';
    return cleaned ? cleaned.slice(0, 40) : 'Super Star';
  }

  function mountWordGamesView(container, deps) {
    const doc = container.ownerDocument;
    const { data, visuals, store, gamesLogic, audio, onMascotSay } = deps;

    let activeMini = 'egg'; // 'egg' | 'bubble' | 'memory'
    let eggState = null;
    let eggFeedback = '';
    let bubbleState = null;
    let bubbleTimer = null;
    let bubbleMetaEl = null;
    let bubbleFeedback = '';
    let memoryState = null;
    let memoryTimer = null;
    let memoryFeedback = '';

    function formatBubbleMeta(st) {
      return '🎈 Popped: ' + st.hits + '/8 · Combo: ' + st.combo + '🔥' +
        (st.relaxed ? ' · 🌿 Relaxed Mode' : ' · ⏱️ ' + st.timeLeft + 's');
    }

    function stopTimers() {
      if (bubbleTimer) {
        clearInterval(bubbleTimer);
        bubbleTimer = null;
      }
      if (memoryTimer) {
        clearTimeout(memoryTimer);
        memoryTimer = null;
        if (memoryState && memoryState.pendingHide) {
          gamesLogic.hideUnmatchedCards(memoryState);
        }
      }
    }

    function ensureBubbleTimer() {
      if (bubbleTimer || !bubbleState || bubbleState.relaxed || bubbleState.completed || bubbleState.timedOut) {
        return;
      }
      bubbleTimer = setInterval(() => {
        if (!bubbleState || bubbleState.completed || bubbleState.timedOut) {
          stopTimers();
          return;
        }
        const t = gamesLogic.tickBubblePop(bubbleState, 1);
        if (t.timedOut) {
          stopTimers();
          audio.playSfx('oops');
          bubbleFeedback = 'Time is up! You popped ' + bubbleState.hits + '/8 words — try again or turn on Relaxed Mode!';
          render();
        } else if (bubbleMetaEl) {
          bubbleMetaEl.textContent = formatBubbleMeta(bubbleState);
        }
      }, 1000);
    }

    function startBubblePop() {
      stopTimers();
      const relaxed = Boolean(store.getState().prefs.relaxedBubblePop);
      bubbleState = gamesLogic.createBubblePopRound(data.WORDS, { targetCount: 8, bubbleCount: 5, durationSec: 30, relaxed });
      bubbleFeedback = '';
      render();
      ensureBubbleTimer();
    }

    function startMemory() {
      stopTimers();
      memoryState = gamesLogic.createMemoryGame(data.WORDS, { pairs: 6 });
      memoryFeedback = '';
      render();
    }

    function startEgg(petEgg) {
      stopTimers();
      eggState = gamesLogic.createEggHatcher(petEgg, data.WORDS);
      eggFeedback = 'Answer 3 quick picture words to crack open ' + petEgg.name + '!';
      render();
    }

    function renderEggGame(state) {
      if (!eggState) {
        const intro = el(doc, 'div', { className: 'activity-card' });
        intro.appendChild(el(doc, 'h3', { className: 'prompt-heading', style: 'margin-top:0;' }, '🥚 PK XD Pet Egg Hatcher — Pick an Egg to Hatch!'));
        intro.appendChild(el(doc, 'p', { style: 'margin:0 0 12px;color:#5c527a;font-weight:700;' },
          'Answer 3 quick repeated vocab words to crack an egg and add a cute SVG pet to your Star Avatar!'
        ));
        const grid = el(doc, 'div', { className: 'egg-grid' });
        for (const pet of data.PET_EGGS) {
          const isHatched = state.hatchedPets.includes(pet.id);
          const card = el(doc, 'button', {
            type: 'button',
            className: 'egg-card' + (isHatched ? ' is-hatched' : '')
          });
          const svgBox = el(doc, 'div');
          svgBox.innerHTML = visuals.renderPetEggSvg(pet.id, isHatched ? 3 : 0);
          card.appendChild(svgBox);
          card.appendChild(el(doc, 'div', { style: 'font-weight:900;margin-top:4px;' }, pet.name));
          card.appendChild(el(doc, 'div', { style: 'font-size:0.82rem;color:#5c527a;font-weight:700;' },
            isHatched ? '✓ Hatched! (Play again)' : '🥚 Tap to Hatch (+12 ⭐)'
          ));
          card.addEventListener('click', () => startEgg(pet));
          grid.appendChild(card);
        }
        intro.appendChild(grid);
        container.appendChild(intro);
        return;
      }

      const card = el(doc, 'div', { className: 'activity-card egg-stage-box' });
      const topRow = el(doc, 'div', { style: 'width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;' });
      const backBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm' }, '← All 6 Eggs');
      backBtn.addEventListener('click', () => { eggState = null; render(); });
      topRow.appendChild(backBtn);
      topRow.appendChild(el(doc, 'span', { className: 'type-tag' }, 'Crack Progress: ' + eggState.crackStage + ' / 3'));
      card.appendChild(topRow);

      const eggSvg = el(doc, 'div', { className: eggState.crackStage > 0 ? 'egg-wiggle' : '' });
      eggSvg.innerHTML = visuals.renderPetEggSvg(eggState.petEgg.id, eggState.crackStage);
      card.appendChild(eggSvg);

      if (eggState.hatched) {
        card.appendChild(el(doc, 'h3', { style: 'margin:0;color:#5c3cd9;font-size:1.45rem;' }, '🎉 ' + eggState.petEgg.name + ' Hatched!'));
        card.appendChild(el(doc, 'p', { style: 'margin:0;font-weight:700;' }, eggState.petEgg.funFact));
        const anotherBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary' }, 'Hatch Another Pet Egg! 🥚');
        anotherBtn.addEventListener('click', () => { eggState = null; render(); });
        card.appendChild(anotherBtn);
      } else if (eggState.currentTarget) {
        card.appendChild(el(doc, 'p', { style: 'font-weight:800;margin:4px 0;' }, eggFeedback));
        const wordArt = el(doc, 'div');
        wordArt.innerHTML = visuals.renderWordArtSvg(eggState.currentTarget);
        card.appendChild(wordArt);

        const hearBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm' }, '🔊 Hear Word Clue');
        hearBtn.addEventListener('click', () => audio.speak(eggState.currentTarget.word));
        card.appendChild(hearBtn);

        const grid = el(doc, 'div', { className: 'choices-grid', style: 'width:100%;' });
        for (const opt of eggState.options) {
          const btn = el(doc, 'button', { type: 'button', className: 'choice-btn' }, opt.word);
          btn.addEventListener('click', () => {
            const res = gamesLogic.answerEggStep(eggState, opt.id);
            if (res.ignored) return;
            if (res.correct) {
              audio.speak(opt.word);
              if (res.hatched) {
                const h = store.hatchPet(eggState.petEgg.id);
                audio.playSfx('hatch');
                onMascotSay('CRACK! ' + eggState.petEgg.name + ' hatched and joined your avatar!' + (h.newlyHatched ? ' (+12 ⭐)' : ''));
              } else {
                audio.playSfx('chime');
                eggFeedback = 'Crack ' + res.crackStage + '/3! The egg is shaking! One more word!';
              }
            } else {
              audio.playSfx('oops');
              eggFeedback = 'Almost! Look closely at the picture or tap Hear Word Clue!';
            }
            render();
          });
          grid.appendChild(btn);
        }
        card.appendChild(grid);
      }

      container.appendChild(card);
    }

    function renderBubbleGame(state) {
      if (!bubbleState) {
        startBubblePop();
        return;
      }
      const card = el(doc, 'div', { className: 'activity-card', style: 'text-align:center;' });
      const top = el(doc, 'div', { className: 'activity-meta' });
      bubbleMetaEl = el(doc, 'span', { className: 'type-tag' }, formatBubbleMeta(bubbleState));
      top.appendChild(bubbleMetaEl);
      ensureBubbleTimer();

      const rightCtrl = el(doc, 'div', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;' });
      const relaxLabel = el(doc, 'label', { style: 'font-weight:800;font-size:0.88rem;display:inline-flex;align-items:center;gap:6px;cursor:pointer;' });
      const relaxCb = el(doc, 'input', { type: 'checkbox' });
      relaxCb.checked = Boolean(state.prefs.relaxedBubblePop);
      relaxCb.addEventListener('change', () => {
        store.setPreferences({ relaxedBubblePop: relaxCb.checked });
        startBubblePop();
      });
      relaxLabel.appendChild(relaxCb);
      relaxLabel.appendChild(el(doc, 'span', null, 'No Timer (Relaxed)'));
      rightCtrl.appendChild(relaxLabel);

      const restartBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm' }, '🔄 New Round');
      restartBtn.addEventListener('click', startBubblePop);
      rightCtrl.appendChild(restartBtn);
      top.appendChild(rightCtrl);
      card.appendChild(top);

      if (bubbleState.completed || bubbleState.timedOut) {
        card.appendChild(el(doc, 'h3', { className: 'prompt-heading' },
          bubbleState.completed ? '🎉 Bubble Pop Champion! You popped all 8 words!' : '⏰ Round Finished!'
        ));
        if (bubbleFeedback) card.appendChild(el(doc, 'p', { style: 'font-weight:800;' }, bubbleFeedback));
        const again = el(doc, 'button', { type: 'button', className: 'btn btn-primary' }, 'Play Bubble Pop Again! 🎈');
        again.addEventListener('click', startBubblePop);
        card.appendChild(again);
        container.appendChild(card);
        return;
      }

      if (bubbleState.currentTarget) {
        card.appendChild(el(doc, 'h3', { className: 'prompt-heading', style: 'margin-bottom:8px;' }, 'Pop the bubble that matches this picture!'));
        const art = el(doc, 'div');
        art.innerHTML = visuals.renderWordArtSvg(bubbleState.currentTarget);
        card.appendChild(art);

        const hearBtn = el(doc, 'button', { type: 'button', className: 'btn btn-mint btn-sm', style: 'margin-top:6px;' }, '🔊 Hear Word');
        hearBtn.addEventListener('click', () => audio.speak(bubbleState.currentTarget.word));
        card.appendChild(hearBtn);

        const arena = el(doc, 'div', { className: 'bubble-arena' });
        for (const b of bubbleState.bubbles) {
          const btn = el(doc, 'button', {
            type: 'button',
            className: 'word-bubble' + (b.popped ? ' is-popped' : ''),
            disabled: b.popped
          }, b.label);
          btn.addEventListener('click', () => {
            const res = gamesLogic.popBubble(bubbleState, b.bubbleId);
            if (res.ignored) return;
            if (res.hit) {
              store.awardStars(res.starsAwarded, 'bubblepop');
              audio.playSfx(res.completed ? 'fanfare' : 'pop');
              audio.speak(b.label);
              if (res.completed) {
                stopTimers();
                bubbleFeedback = 'Woohoo! +10 Completion Bonus ⭐!';
                onMascotSay('POP POP POP! You cleared all 8 word bubbles!');
              } else {
                bubbleFeedback = 'Pop! "' + b.label + '" (+' + res.starsAwarded + ' ⭐)';
              }
            } else {
              audio.playSfx('oops');
              bubbleFeedback = 'Oops, that was "' + b.label + '" — pop the one that matches the art!';
            }
            render();
          });
          arena.appendChild(btn);
        }
        card.appendChild(arena);
        if (bubbleFeedback) card.appendChild(el(doc, 'p', { style: 'font-weight:800;color:#5c3cd9;margin:0;' }, bubbleFeedback));
      }

      container.appendChild(card);
    }

    function renderMemoryGame() {
      if (!memoryState) {
        startMemory();
        return;
      }
      const card = el(doc, 'div', { className: 'activity-card', style: 'text-align:center;' });
      const top = el(doc, 'div', { className: 'activity-meta' });
      top.appendChild(el(doc, 'span', { className: 'type-tag' },
        '🃏 Pairs: ' + memoryState.matchedPairs + '/' + memoryState.totalPairs + ' · Moves: ' + memoryState.moves
      ));
      const restartBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm' }, '🔄 Shuffle New Cards');
      restartBtn.addEventListener('click', startMemory);
      top.appendChild(restartBtn);
      card.appendChild(top);

      const grid = el(doc, 'div', { className: 'memory-grid' });
      for (const c of memoryState.cards) {
        const isOpen = c.flipped || c.matched;
        const btn = el(doc, 'button', {
          type: 'button',
          className: 'memory-card' + (isOpen ? ' is-open' : '') + (c.matched ? ' is-matched' : ''),
          disabled: c.matched,
          'aria-label': isOpen ? (c.kind === 'art' ? c.word.word + ' picture' : c.word.word) : 'Hidden card'
        });
        if (!isOpen) {
          btn.textContent = '⭐';
        } else if (c.kind === 'art') {
          const mini = el(doc, 'div', { style: 'transform:scale(0.72);line-height:0;' });
          mini.innerHTML = visuals.renderWordArtSvg(c.word);
          btn.appendChild(mini);
        } else {
          btn.textContent = c.word.word;
        }
        btn.addEventListener('click', () => {
          const res = gamesLogic.flipMemoryCard(memoryState, c.uid);
          if (res.ignored) return;
          audio.playSfx('pop');
          if (res.match === true) {
            const matchedWord = data.getWordById(res.matchedWordId);
            if (matchedWord) audio.speak(matchedWord.word);
            audio.playSfx(res.completed ? 'fanfare' : 'chime');
            if (res.completed) {
              store.awardStars(res.starsAwarded, 'memory');
              memoryFeedback = '🎉 Memory Champion! Finished in ' + memoryState.moves + ' moves (+' + res.starsAwarded + ' ⭐)!';
              onMascotSay('Amazing memory! You matched every pair!');
            } else {
              memoryFeedback = 'Nice match: "' + (matchedWord ? matchedWord.word : '') + '"!';
            }
          } else if (res.needsHide) {
            memoryTimer = setTimeout(() => {
              gamesLogic.hideUnmatchedCards(memoryState);
              render();
            }, 750);
          }
          render();
        });
        grid.appendChild(btn);
      }
      card.appendChild(grid);
      if (memoryFeedback) card.appendChild(el(doc, 'p', { style: 'font-weight:800;color:#065f46;margin:8px 0 0;' }, memoryFeedback));
      container.appendChild(card);
    }

    function render() {
      const state = store.getState();
      container.textContent = '';

      const header = el(doc, 'div', { className: 'stage-header' });
      const titleBox = el(doc, 'div');
      titleBox.appendChild(el(doc, 'h2', { className: 'stage-title' }, '🎈 Fun Little Word Games'));
      titleBox.appendChild(el(doc, 'p', { className: 'stage-subtitle' },
        'Quick replayable mini-games to hatch PK XD pets, pop word bubbles, and boost vocabulary!'
      ));
      header.appendChild(titleBox);
      container.appendChild(header);

      const switcher = el(doc, 'div', { className: 'pill-bar' });
      const games = [
        { id: 'egg', label: '🥚 PK XD Pet Egg Hatcher (' + state.hatchedPets.length + '/6)' },
        { id: 'bubble', label: '🎈 Word Bubble Pop' },
        { id: 'memory', label: '🃏 Visual Memory Match' }
      ];
      for (const g of games) {
        const btn = el(doc, 'button', {
          type: 'button',
          className: 'filter-pill' + (activeMini === g.id ? ' is-active' : '')
        }, g.label);
        btn.addEventListener('click', () => {
          stopTimers();
          activeMini = g.id;
          if (g.id === 'bubble') startBubblePop();
          else if (g.id === 'memory') startMemory();
          else render();
        });
        switcher.appendChild(btn);
      }
      container.appendChild(switcher);

      if (activeMini === 'egg') renderEggGame(state);
      else if (activeMini === 'bubble') renderBubbleGame(state);
      else renderMemoryGame();
    }

    function resetState() {
      stopTimers();
      eggState = null;
      eggFeedback = '';
      bubbleState = null;
      bubbleMetaEl = null;
      bubbleFeedback = '';
      memoryState = null;
      memoryFeedback = '';
    }

    return { render, cleanup: stopTimers, resetState };
  }

  function mountRewardsView(container, deps) {
    const doc = container.ownerDocument;
    const { data, visuals, store, stateMod, audio, onMascotSay } = deps;
    let confirmReset = false;

    function launchConfetti() {
      const reduced = typeof window !== 'undefined' && window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      const burst = el(doc, 'div', { className: 'confetti-burst', 'aria-hidden': 'true' });
      const colors = ['#ff5ca8', '#7c5cff', '#facc15', '#18b8a8', '#38bdf8', '#10b981'];
      for (let i = 0; i < 36; i++) {
        const piece = el(doc, 'span', {
          className: 'confetti-piece',
          style: 'left:' + Math.round((i / 36) * 100) + '%;background:' + colors[i % colors.length] + ';animation-delay:' + ((i % 6) * 0.08) + 's;'
        });
        burst.appendChild(piece);
      }
      doc.body.appendChild(burst);
      setTimeout(() => { if (burst.parentNode) burst.parentNode.removeChild(burst); }, 2200);
    }

    function render() {
      const state = store.getState();
      const profile = state.profile;
      const level = stateMod.getLevelForStars(state.stars, data.LEVELS);
      const unlockedAcc = stateMod.getUnlockedAccessories(state.stars, data.ACCESSORIES);
      const goldWords = Object.keys(state.wordSteps).filter(k => (state.wordSteps[k] || []).length >= 4).length;

      container.textContent = '';

      // Top header (hidden in print)
      const header = el(doc, 'div', { className: 'stage-header no-print' });
      const titleBox = el(doc, 'div');
      titleBox.appendChild(el(doc, 'h2', { className: 'stage-title' }, '🏆 My Star World — Wardrobe, Pets & Passport'));
      titleBox.appendChild(el(doc, 'p', { className: 'stage-subtitle' },
        level.icon + ' ' + level.name + ' · ⭐ ' + state.stars + ' Stars' +
        (level.nextMinStars ? ' (' + (level.nextMinStars - state.stars) + ' more to next rank!)' : ' — MAX RANK!')
      ));
      header.appendChild(titleBox);
      container.appendChild(header);

      // Class Progress Board (hidden in print)
      const meters = el(doc, 'div', { className: 'progress-bars-grid no-print' });
      const pillars = [
        { label: '📚 Gold Words', done: goldWords, total: 24 },
        { label: '❓ Questions', done: state.solved.questions.length, total: 20 },
        { label: '🧩 Puzzles', done: state.solved.puzzles.length, total: 20 },
        { label: '📖 Reading', done: state.solved.reading.length, total: 20 },
        { label: '🎮 Grammar', done: state.solved.grammar.length, total: 20 }
      ];
      for (const p of pillars) {
        const pct = Math.min(100, Math.round((p.done / p.total) * 100));
        const mCard = el(doc, 'div', { className: 'meter-card' });
        mCard.appendChild(el(doc, 'div', { style: 'font-weight:900;' }, p.label + ': ' + p.done + '/' + p.total));
        const track = el(doc, 'div', { className: 'meter-track' });
        track.appendChild(el(doc, 'div', { className: 'meter-fill', style: 'width:' + pct + '%;' }));
        mCard.appendChild(track);
        meters.appendChild(mCard);
      }
      container.appendChild(meters);

      // Avatar Wardrobe & Hatched Pets (hidden in print)
      const wardrobeSec = el(doc, 'div', { className: 'no-print' });
      wardrobeSec.appendChild(el(doc, 'h3', { style: 'color:#5c3cd9;margin:10px 0 6px;' }, '👑 Avatar Accessory Wardrobe'));
      const wGrid = el(doc, 'div', { className: 'wardrobe-grid' });
      for (const acc of data.ACCESSORIES) {
        const isUnlocked = unlockedAcc.includes(acc.id);
        const isEquipped = state.equippedAccessory === acc.id;
        const item = el(doc, 'div', {
          className: 'wardrobe-item' + (isEquipped ? ' is-equipped' : '') + (!isUnlocked ? ' is-locked' : '')
        });
        item.appendChild(el(doc, 'div', { style: 'font-size:2rem;' }, acc.icon));
        item.appendChild(el(doc, 'div', { style: 'font-weight:900;' }, acc.title));
        if (!isUnlocked) {
          item.appendChild(el(doc, 'div', { style: 'font-size:0.82rem;color:#5c527a;font-weight:700;' }, 'Unlock at ⭐ ' + acc.minStars));
        } else {
          const wearBtn = el(doc, 'button', {
            type: 'button',
            className: 'btn btn-sm ' + (isEquipped ? 'btn-gold' : 'btn-primary'),
            style: 'margin-top:6px;'
          }, isEquipped ? 'Wearing ✓' : 'Wear!');
          wearBtn.addEventListener('click', () => {
            store.equipAccessory(isEquipped ? null : acc.id);
            audio.playSfx('sparkle');
            render();
          });
          item.appendChild(wearBtn);
        }
        wGrid.appendChild(item);
      }
      wardrobeSec.appendChild(wGrid);

      // Hatched Pet Collection
      wardrobeSec.appendChild(el(doc, 'h3', { style: 'color:#5c3cd9;margin:10px 0 6px;' }, '🐾 My Hatched PK XD Pets (' + state.hatchedPets.length + '/6)'));
      const pGrid = el(doc, 'div', { className: 'wardrobe-grid' });
      for (const pet of data.PET_EGGS) {
        const isHatched = state.hatchedPets.includes(pet.id);
        const isEq = state.equippedPet === pet.id;
        const pCard = el(doc, 'div', {
          className: 'wardrobe-item' + (isEq ? ' is-equipped' : '') + (!isHatched ? ' is-locked' : '')
        });
        const svgBox = el(doc, 'div');
        svgBox.innerHTML = visuals.renderPetEggSvg(pet.id, isHatched ? 3 : 0);
        pCard.appendChild(svgBox);
        pCard.appendChild(el(doc, 'div', { style: 'font-weight:900;' }, pet.name));
        if (isHatched) {
          const eqBtn = el(doc, 'button', {
            type: 'button',
            className: 'btn btn-sm ' + (isEq ? 'btn-gold' : 'btn-mint'),
            style: 'margin-top:6px;'
          }, isEq ? 'Active Buddy ✓' : 'Pick Buddy');
          eqBtn.addEventListener('click', () => {
            store.equipPet(isEq ? null : pet.id);
            audio.playSfx('pop');
            render();
          });
          pCard.appendChild(eqBtn);
        } else {
          pCard.appendChild(el(doc, 'div', { style: 'font-size:0.8rem;color:#5c527a;' }, 'Hatch in Word Games!'));
        }
        pGrid.appendChild(pCard);
      }
      wardrobeSec.appendChild(pGrid);

      // 6 Badges Showcase
      wardrobeSec.appendChild(el(doc, 'h3', { style: 'color:#5c3cd9;margin:10px 0 6px;' }, '🏅 Achievement Badges (' + state.unlockedBadges.length + '/6)'));
      const bGrid = el(doc, 'div', { className: 'badges-grid' });
      for (const b of data.BADGES) {
        const has = state.unlockedBadges.includes(b.id);
        const bCard = el(doc, 'div', { className: 'badge-card ' + (has ? 'is-unlocked' : 'is-locked') });
        bCard.appendChild(el(doc, 'div', { style: 'font-size:2rem;' }, b.icon));
        bCard.appendChild(el(doc, 'div', { style: 'font-weight:900;' }, b.title));
        bCard.appendChild(el(doc, 'div', { style: 'font-size:0.82rem;color:#5c527a;' }, b.description));
        bGrid.appendChild(bCard);
      }
      wardrobeSec.appendChild(bGrid);
      container.appendChild(wardrobeSec);

      // Printable Star Passport Certificate (strictly textContent for user inputs!)
      const cert = el(doc, 'div', { className: 'passport-certificate' });
      cert.appendChild(el(doc, 'div', { style: 'font-weight:900;color:#db3785;letter-spacing:0.06em;' }, '✨ OFFICIAL MY STAR WORLD PASSPORT ✨'));
      const certAvatar = el(doc, 'div', { style: 'margin:10px 0;' });
      certAvatar.innerHTML = visuals.renderAvatarSvg({
        hairColor: profile.hairColor,
        outfitColor: profile.outfitColor,
        accessoryId: state.equippedAccessory,
        petId: state.equippedPet,
        size: 136
      });
      cert.appendChild(certAvatar);

      const safeName = sanitizeLearnerName(profile.name);
      cert.appendChild(el(doc, 'div', { className: 'passport-name' }, safeName));
      cert.appendChild(el(doc, 'p', { style: 'font-weight:800;margin:4px 0;' },
        level.icon + ' ' + level.name + ' · ⭐ ' + state.stars + ' Total Stars · 🏅 ' + state.unlockedBadges.length + '/6 Badges'
      ));

      const likesLine = profile.likes.length ? profile.likes.join(', ') : 'PK XD';
      const traitsLine = profile.traits.length ? profile.traits.join(', ') : 'kind, brave';
      const dreamsLine = profile.dreams.length ? profile.dreams.join(', ') : 'design a PK XD dream house';

      cert.appendChild(el(doc, 'p', { style: 'margin:6px 0;font-weight:700;' }, '💖 Things I Like: ' + likesLine));
      cert.appendChild(el(doc, 'p', { style: 'margin:6px 0;font-weight:700;' }, '✨ Who I Am: ' + traitsLine));
      cert.appendChild(el(doc, 'p', { style: 'margin:6px 0;font-weight:700;' }, '🌈 My Big Dream: ' + dreamsLine));

      const certActions = el(doc, 'div', { className: 'no-print', style: 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;' });
      const celebrateBtn = el(doc, 'button', { type: 'button', className: 'btn btn-pink' }, '🎉 Celebrate!');
      celebrateBtn.addEventListener('click', () => {
        audio.playSfx('fanfare');
        launchConfetti();
        onMascotSay('Hip hip hooray for ' + safeName + '! You are an English Star!');
      });
      const printBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary' }, '🖨️ Print Star Passport');
      printBtn.addEventListener('click', () => {
        if (typeof window !== 'undefined' && typeof window.print === 'function') window.print();
      });
      certActions.appendChild(celebrateBtn);
      certActions.appendChild(printBtn);

      if (!confirmReset) {
        const resetBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft' }, '🗑️ Reset Progress');
        resetBtn.addEventListener('click', () => { confirmReset = true; render(); });
        certActions.appendChild(resetBtn);
      } else {
        const yesReset = el(doc, 'button', { type: 'button', className: 'btn btn-gold' }, 'Yes, Reset Everything');
        yesReset.addEventListener('click', () => {
          confirmReset = false;
          store.reset();
          onMascotSay('Fresh start! Let\'s build your Star World again!');
          render();
        });
        const cancelReset = el(doc, 'button', { type: 'button', className: 'btn btn-soft' }, 'Cancel');
        cancelReset.addEventListener('click', () => { confirmReset = false; render(); });
        certActions.appendChild(yesReset);
        certActions.appendChild(cancelReset);
      }
      cert.appendChild(certActions);
      container.appendChild(cert);
    }

    return { render };
  }

  const exported = {
    sanitizeLearnerName,
    mountWordGamesView,
    mountRewardsView
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.UIWordGamesRewards = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
