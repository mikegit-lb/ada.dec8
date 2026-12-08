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

  function mountProfileView(container, deps) {
    const doc = container.ownerDocument;
    const { data, visuals, store, activityLogic, audio, onMascotSay } = deps;

    function render() {
      const state = store.getState();
      const profile = state.profile;
      const opts = data.PROFILE_OPTIONS;
      container.textContent = '';

      const header = el(doc, 'div', { className: 'stage-header' });
      const titleBox = el(doc, 'div');
      titleBox.appendChild(el(doc, 'h2', { className: 'stage-title' }, '🌟 All About Me — My PK XD Star Profile'));
      titleBox.appendChild(el(doc, 'p', { className: 'stage-subtitle' }, 'Build your Star Avatar, pick what you love, who you are, and your big dreams!'));
      header.appendChild(titleBox);
      container.appendChild(header);

      const helper = el(doc, 'div', { className: 'pkxd-helper-banner' });
      const helperAva = el(doc, 'div', { className: 'pkxd-helper-avatar' });
      helperAva.innerHTML = visuals.renderPkxdCharacterSvg('nova', 66);
      helper.appendChild(helperAva);
      const helperTxt = el(doc, 'div');
      helperTxt.appendChild(el(doc, 'span', { className: 'pkxd-helper-name' }, '✨ Nova · PK XD Star Guide'));
      helperTxt.appendChild(el(doc, 'p', { className: 'pkxd-helper-line' }, 'Hi superstar! Tap your favorite chips below and hear your own English story! 🌸'));
      helper.appendChild(helperTxt);
      container.appendChild(helper);

      const grid = el(doc, 'div', { className: 'profile-grid' });

      // Left column: Live SVG Avatar Studio
      const left = el(doc, 'div', { className: 'avatar-studio-card' });
      const avatarWrap = el(doc, 'div', { className: 'avatar-preview-wrap' });
      avatarWrap.innerHTML = visuals.renderAvatarSvg({
        hairColor: profile.hairColor,
        outfitColor: profile.outfitColor,
        accessoryId: state.equippedAccessory,
        petId: state.equippedPet,
        size: 164
      });
      left.appendChild(avatarWrap);

      left.appendChild(el(doc, 'label', { for: 'profileNameInput', style: 'font-weight:800;display:block;' }, 'What is your Star Name?'));
      const nameInput = el(doc, 'input', {
        id: 'profileNameInput',
        type: 'text',
        className: 'studio-name-input',
        placeholder: 'Type your name here...',
        maxlength: '40'
      });
      nameInput.value = profile.name || '';
      const linesBox = el(doc, 'div', { className: 'intro-speech-lines' });

      function fillIntroLines(curProfile) {
        const list = activityLogic.buildAboutMeSentences(curProfile, opts);
        linesBox.textContent = '';
        for (const s of list) {
          linesBox.appendChild(el(doc, 'p', null, s));
        }
        return list;
      }

      nameInput.addEventListener('input', () => {
        store.updateProfile({ name: nameInput.value });
        fillIntroLines(store.getState().profile);
      });
      nameInput.addEventListener('change', () => {
        audio.playSfx('sparkle');
        onMascotSay('Yay! Welcome to Star World, ' + (nameInput.value.trim() || 'Super Star') + '!');
      });
      left.appendChild(nameInput);

      // Hair color picker
      left.appendChild(el(doc, 'div', { style: 'font-weight:800;font-size:0.9rem;' }, 'Hair Color'));
      const hairRow = el(doc, 'div', { className: 'swatch-row' });
      for (const c of opts.hairColors) {
        const sw = el(doc, 'button', {
          type: 'button',
          className: 'color-swatch' + (profile.hairColor === c.hex ? ' is-selected' : ''),
          style: 'background:' + c.hex,
          'aria-label': 'Hair ' + c.label,
          title: c.label
        });
        sw.addEventListener('click', () => {
          audio.playSfx('pop');
          store.updateProfile({ hairColor: c.hex });
          render();
        });
        hairRow.appendChild(sw);
      }
      left.appendChild(hairRow);

      // Outfit color picker
      left.appendChild(el(doc, 'div', { style: 'font-weight:800;font-size:0.9rem;' }, 'Outfit Color'));
      const outfitRow = el(doc, 'div', { className: 'swatch-row' });
      for (const c of opts.outfitColors) {
        const sw = el(doc, 'button', {
          type: 'button',
          className: 'color-swatch' + (profile.outfitColor === c.hex ? ' is-selected' : ''),
          style: 'background:' + c.hex,
          'aria-label': 'Outfit ' + c.label,
          title: c.label
        });
        sw.addEventListener('click', () => {
          audio.playSfx('pop');
          store.updateProfile({ outfitColor: c.hex });
          render();
        });
        outfitRow.appendChild(sw);
      }
      left.appendChild(outfitRow);

      const tPrompt = el(doc, 'div', { className: 'teacher-prompt-box' },
        '🗣️ Class Prompt: Ask her to describe her avatar in English! ("My avatar has pink hair and a turquoise shirt!")'
      );
      left.appendChild(tPrompt);
      grid.appendChild(left);

      // Right column: Likes, Personality Traits, Big Dreams & Spoken Intro Card
      const right = el(doc, 'div');

      function makeMultiSection(title, fieldKey, optionList, sayPrefix) {
        const card = el(doc, 'div', { className: 'profile-section-card' });
        card.appendChild(el(doc, 'h3', null, title));
        const wall = el(doc, 'div', { className: 'chip-wall' });
        const selected = Array.isArray(profile[fieldKey]) ? profile[fieldKey] : [];
        for (const opt of optionList) {
          const isOn = selected.includes(opt.label);
          const chip = el(doc, 'button', {
            type: 'button',
            className: 'choice-chip' + (isOn ? ' is-selected' : ''),
            'aria-pressed': String(isOn)
          }, opt.emoji + ' ' + opt.label);
          chip.addEventListener('click', () => {
            const next = isOn
              ? selected.filter(x => x !== opt.label)
              : selected.concat([opt.label]);
            store.updateProfile({ [fieldKey]: next });
            audio.playSfx(isOn ? 'pop' : 'chime');
            if (!isOn) audio.speak(sayPrefix + ' ' + opt.label);
            render();
          });
          wall.appendChild(chip);
        }
        card.appendChild(wall);
        return card;
      }

      right.appendChild(makeMultiSection('💖 1. What I Like (tap your favorites!)', 'likes', opts.likes, 'I like'));
      right.appendChild(makeMultiSection('✨ 2. What Kind of Person I Am', 'traits', opts.traits, 'I am'));
      right.appendChild(makeMultiSection('🌈 3. My Big Dreams', 'dreams', opts.dreams, 'My dream is to'));

      // Live English Intro Card
      fillIntroLines(profile);
      const introCard = el(doc, 'div', { className: 'intro-speech-card' });
      introCard.appendChild(el(doc, 'h3', { style: 'margin:0 0 8px;color:#b45309;' }, '🎤 My English Star Intro (Read it together!)'));
      introCard.appendChild(linesBox);

      const speakBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary', style: 'margin-top:10px;' }, '🔊 Listen to My Intro!');
      speakBtn.addEventListener('click', () => {
        const latestSentences = activityLogic.buildAboutMeSentences(store.getState().profile, opts);
        audio.speak(latestSentences.join(' '));
        onMascotSay('Awesome! Now try reading one sentence aloud to your teacher!');
      });
      introCard.appendChild(speakBtn);
      right.appendChild(introCard);

      grid.appendChild(right);
      container.appendChild(grid);
    }

    return { render };
  }

  function mountWordsView(container, deps) {
    const doc = container.ownerDocument;
    const { data, visuals, store, activityLogic, audio, onMascotSay } = deps;

    let activeCategory = 'all';
    let mode = 'cards'; // 'cards' | 'gym'
    let gymWordId = data.WORDS[0].id;
    let gymStep = 1;
    let currentDrill = null;
    let gymFeedback = '';
    let gymFeedbackOk = false;
    let showStep3Clue = false;

    function openGymFor(wordId, stepNum) {
      const state = store.getState();
      const doneSteps = state.wordSteps[wordId] || [];
      gymWordId = wordId;
      if (stepNum) {
        gymStep = stepNum;
      } else {
        const firstTodo = [1, 2, 3, 4].find(n => !doneSteps.includes(n));
        gymStep = firstTodo || 1;
      }
      currentDrill = activityLogic.buildVocabDrill(data.getWordById(gymWordId), data.WORDS, gymStep);
      gymFeedback = '';
      gymFeedbackOk = false;
      showStep3Clue = !audio.canSpeak();
      mode = 'gym';
      render();
      if (gymStep === 1 || gymStep === 3) {
        audio.speak(currentDrill.word.word);
      }
    }

    function renderCardsMode(state) {
      const catBar = el(doc, 'div', { className: 'pill-bar' });
      const allCats = [{ id: 'all', title: 'All 24 Words', icon: '✨' }].concat(data.CATEGORIES);
      for (const c of allCats) {
        const btn = el(doc, 'button', {
          type: 'button',
          className: 'filter-pill' + (activeCategory === c.id ? ' is-active' : '')
        }, c.icon + ' ' + c.title);
        btn.addEventListener('click', () => {
          activeCategory = c.id;
          render();
        });
        catBar.appendChild(btn);
      }
      container.appendChild(catBar);

      const words = data.getWordsByCategory(activeCategory);
      const grid = el(doc, 'div', { className: 'words-grid' });

      for (const w of words) {
        const steps = state.wordSteps[w.id] || [];
        const isGold = steps.length >= 4;

        const wrap = el(doc, 'div', { className: 'flashcard-wrap' });
        const card = el(doc, 'div', {
          className: 'flashcard',
          'aria-label': 'Flashcard ' + w.word
        });

        // Front face
        const front = el(doc, 'div', { className: 'flashcard-face flashcard-front' + (isGold ? ' is-gold' : '') });
        const art = el(doc, 'div');
        art.innerHTML = visuals.renderWordArtSvg(w);
        front.appendChild(art);

        front.appendChild(el(doc, 'div', { className: 'word-title' }, w.word));
        front.appendChild(el(doc, 'span', { className: 'say-it-pill' }, '🗣️ Say: ' + (w.sayIt || w.word)));
        const syl = el(doc, 'div', { className: 'word-syllables' });
        for (const s of w.syllables) syl.appendChild(el(doc, 'span', { className: 'syllable-pill' }, s));
        front.appendChild(syl);

        const dots = el(doc, 'div', { className: 'mastery-dots' });
        for (let n = 1; n <= 4; n++) {
          dots.appendChild(el(doc, 'span', { className: 'm-dot' + (steps.includes(n) ? ' is-filled' : '') }));
        }
        dots.appendChild(el(doc, 'span', null, isGold ? ' Gold! ⭐' : ' ' + steps.length + '/4'));
        front.appendChild(dots);

        const frontBtns = el(doc, 'div', { style: 'display:flex;gap:6px;flex-wrap:wrap;justify-content:center;' });
        const hearBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm' }, '🔊 Hear');
        hearBtn.addEventListener('click', ev => {
          ev.stopPropagation();
          audio.speak(w.word);
        });
        const flipBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm' }, '🔄 Meaning');
        flipBtn.addEventListener('click', ev => {
          ev.stopPropagation();
          card.classList.toggle('is-flipped');
          audio.playSfx('pop');
        });
        const trainBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary btn-sm' }, '🔁 Practice 4x');
        trainBtn.addEventListener('click', ev => {
          ev.stopPropagation();
          openGymFor(w.id);
        });
        frontBtns.appendChild(hearBtn);
        frontBtns.appendChild(flipBtn);
        frontBtns.appendChild(trainBtn);
        front.appendChild(frontBtns);

        // Back face
        const back = el(doc, 'div', { className: 'flashcard-face flashcard-back' + (isGold ? ' is-gold' : '') });
        back.appendChild(el(doc, 'div', { style: 'font-size:1.7rem;' }, w.emoji + ' ' + w.word));
        back.appendChild(el(doc, 'span', { className: 'say-it-pill' }, '🗣️ ' + (w.sayIt || w.word)));
        back.appendChild(el(doc, 'p', { style: 'margin:4px 0;font-size:0.9rem;font-weight:800;' }, w.definition));
        back.appendChild(el(doc, 'p', { style: 'margin:2px 0;font-size:0.86rem;color:#5c527a;font-style:italic;' }, '"' + w.example + '"'));
        if (w.sentenceFrame) {
          back.appendChild(el(doc, 'div', { className: 'sentence-frame-box' }, '💬 Try saying: "' + w.sentenceFrame + '"'));
        }

        const backBtns = el(doc, 'div', { style: 'display:flex;gap:6px;flex-wrap:wrap;justify-content:center;' });
        const backSpeak = el(doc, 'button', { type: 'button', className: 'btn btn-mint btn-sm' }, '🔊 Sentence');
        backSpeak.addEventListener('click', ev => {
          ev.stopPropagation();
          audio.speak(w.speakText);
        });
        const backFlip = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm' }, '🔄 Front');
        backFlip.addEventListener('click', ev => {
          ev.stopPropagation();
          card.classList.toggle('is-flipped');
          audio.playSfx('pop');
        });
        backBtns.appendChild(backSpeak);
        backBtns.appendChild(backFlip);
        back.appendChild(backBtns);
        back.appendChild(el(doc, 'div', { className: 'teacher-prompt-box', style: 'margin-top:4px;padding:6px 8px;font-size:0.78rem;' }, '🗣️ ' + w.teacherPrompt));

        card.appendChild(front);
        card.appendChild(back);

        card.addEventListener('click', () => {
          card.classList.toggle('is-flipped');
          audio.playSfx('pop');
        });

        wrap.appendChild(card);
        grid.appendChild(wrap);
      }

      container.appendChild(grid);
    }

    function renderGymMode(state) {
      const word = data.getWordById(gymWordId) || data.WORDS[0];
      if (!currentDrill || currentDrill.word.id !== word.id || currentDrill.step !== gymStep) {
        currentDrill = activityLogic.buildVocabDrill(word, data.WORDS, gymStep);
      }
      const doneSteps = state.wordSteps[word.id] || [];

      const panel = el(doc, 'div', { className: 'gym-panel' });

      // Word quick picker
      const topRow = el(doc, 'div', { style: 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px;' });
      const backBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm' }, '← All 24 Words');
      backBtn.addEventListener('click', () => { mode = 'cards'; render(); });
      topRow.appendChild(backBtn);

      const wordPicker = el(doc, 'div', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;' });
      const prevBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm' }, '◀ Prev Word');
      const nextBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm' }, 'Next Word ▶');
      const idx = data.WORDS.findIndex(w => w.id === word.id);
      prevBtn.addEventListener('click', () => openGymFor(data.WORDS[(idx - 1 + data.WORDS.length) % data.WORDS.length].id));
      nextBtn.addEventListener('click', () => openGymFor(data.WORDS[(idx + 1) % data.WORDS.length].id));
      wordPicker.appendChild(prevBtn);
      wordPicker.appendChild(el(doc, 'strong', null, word.emoji + ' ' + word.word.toUpperCase() + ' (' + doneSteps.length + '/4)'));
      wordPicker.appendChild(nextBtn);
      topRow.appendChild(wordPicker);
      panel.appendChild(topRow);

      // 4 Repetitive Step Pills
      const stepLabels = [
        { n: 1, text: '1. See & Say' },
        { n: 2, text: '2. Visual Match' },
        { n: 3, text: '3. Hear & Catch' },
        { n: 4, text: '4. Missing Letter' }
      ];
      const stepsBar = el(doc, 'div', { className: 'gym-steps-bar' });
      for (const s of stepLabels) {
        const isDone = doneSteps.includes(s.n);
        const btn = el(doc, 'button', {
          type: 'button',
          className: 'gym-step-pill' + (isDone ? ' is-done' : '') + (gymStep === s.n ? ' is-active' : '')
        }, (isDone ? '✓ ' : '') + s.text);
        btn.addEventListener('click', () => openGymFor(word.id, s.n));
        stepsBar.appendChild(btn);
      }
      panel.appendChild(stepsBar);

      function completeStepSuccess() {
        const res = store.completeWordStep(word.id, gymStep);
        gymFeedbackOk = true;
        if (res.masteredNow) {
          audio.playSfx('fanfare');
          gymFeedback = '🌟 GOLD MASTERY! You practiced "' + word.word + '" 4 times! (+' + res.starsAwarded + ' ⭐)';
          onMascotSay('WOW! "' + word.word + '" is now a Gold Star Word!');
        } else if (res.added) {
          audio.playSfx('chime');
          gymFeedback = 'Great repeat! Step ' + gymStep + '/4 done! (+' + res.starsAwarded + ' ⭐)';
        } else {
          audio.playSfx('chime');
          gymFeedback = 'Awesome extra practice on "' + word.word + '"!';
        }
        render();
      }

      // Render active drill body
      const body = el(doc, 'div', { style: 'text-align:center;' });
      if (currentDrill.kind === 'see-say') {
        const artBox = el(doc, 'div');
        artBox.innerHTML = visuals.renderWordArtSvg(word);
        body.appendChild(artBox);
        body.appendChild(el(doc, 'h3', { style: 'font-size:1.95rem;margin:6px 0 4px;' }, word.word));
        body.appendChild(el(doc, 'span', { className: 'say-it-pill' }, '🗣️ Say it like: ' + (word.sayIt || word.word)));
        body.appendChild(el(doc, 'p', { style: 'font-weight:700;margin-top:8px;' }, word.definition + ' — "' + word.example + '"'));
        if (word.sentenceFrame) {
          body.appendChild(el(doc, 'div', { className: 'sentence-frame-box', style: 'max-width:460px;margin:8px auto;' }, '💬 Your turn to speak: "' + word.sentenceFrame + '"'));
        }
        const row = el(doc, 'div', { style: 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px;' });
        const hearBtn = el(doc, 'button', { type: 'button', className: 'btn btn-mint' }, '🔊 Listen & Repeat');
        hearBtn.addEventListener('click', () => audio.speak(word.speakText));
        const alreadyEarnedStep1 = doneSteps.includes(1);
        const doneBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary' },
          alreadyEarnedStep1 ? '🗣️ Practice Saying It Again! ✓' : '🗣️ I Said It Out Loud! (+1 ⭐)'
        );
        doneBtn.addEventListener('click', completeStepSuccess);
        row.appendChild(hearBtn);
        row.appendChild(doneBtn);
        body.appendChild(row);
      } else if (currentDrill.kind === 'visual-match') {
        body.appendChild(el(doc, 'p', { className: 'prompt-heading' }, 'Round 2: Look at the art and tap the matching English word!'));
        const artBox = el(doc, 'div');
        artBox.innerHTML = visuals.renderWordArtSvg(word);
        body.appendChild(artBox);
        const grid = el(doc, 'div', { className: 'choices-grid' });
        for (const opt of currentDrill.options) {
          const btn = el(doc, 'button', { type: 'button', className: 'choice-btn' }, opt.word);
          btn.addEventListener('click', () => {
            if (activityLogic.checkVocabDrillAnswer(currentDrill, opt.id).correct) {
              audio.speak(word.word);
              completeStepSuccess();
            } else {
              audio.playSfx('oops');
              gymFeedbackOk = false;
              gymFeedback = 'Almost! Look closely at the picture and try again — clue: starts with "' + word.word[0].toUpperCase() + '"!';
              render();
            }
          });
          grid.appendChild(btn);
        }
        body.appendChild(grid);
      } else if (currentDrill.kind === 'listen-catch') {
        body.appendChild(el(doc, 'p', { className: 'prompt-heading' }, 'Round 3: Hear the word and catch the matching picture!'));
        const audioRow = el(doc, 'div', { style: 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:12px;' });
        const playBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary' }, '🔊 Play Word');
        playBtn.addEventListener('click', () => audio.speak(word.word));
        const clueBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft' }, showStep3Clue ? 'Hide Clue' : '💡 Show Text Clue');
        clueBtn.addEventListener('click', () => { showStep3Clue = !showStep3Clue; render(); });
        audioRow.appendChild(playBtn);
        audioRow.appendChild(clueBtn);
        body.appendChild(audioRow);

        if (showStep3Clue) {
          body.appendChild(el(doc, 'p', { style: 'font-weight:800;color:#5c3cd9;' }, currentDrill.fallbackClue));
        }

        const grid = el(doc, 'div', { className: 'choices-grid' });
        for (const opt of currentDrill.options) {
          const btn = el(doc, 'button', { type: 'button', className: 'choice-btn' });
          const artDiv = el(doc, 'div');
          artDiv.innerHTML = visuals.renderWordArtSvg(opt);
          btn.appendChild(artDiv);
          btn.appendChild(el(doc, 'div', null, opt.emoji));
          btn.addEventListener('click', () => {
            if (activityLogic.checkVocabDrillAnswer(currentDrill, opt.id).correct) {
              completeStepSuccess();
            } else {
              audio.playSfx('oops');
              gymFeedbackOk = false;
              gymFeedback = 'Good try! Tap "Play Word" again or use the Text Clue!';
              render();
            }
          });
          grid.appendChild(btn);
        }
        body.appendChild(grid);
      } else if (currentDrill.kind === 'missing-letter') {
        body.appendChild(el(doc, 'p', { className: 'prompt-heading' }, 'Round 4: Tap the missing letter to make this word Gold!'));
        const artBox = el(doc, 'div');
        artBox.innerHTML = visuals.renderWordArtSvg(word);
        body.appendChild(artBox);
        body.appendChild(el(doc, 'div', { className: 'masked-word-display' }, currentDrill.maskedWord.toUpperCase()));
        const hearBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm', style: 'margin-bottom:10px;' }, '🔊 Hear "' + word.word + '"');
        hearBtn.addEventListener('click', () => audio.speak(word.word));
        body.appendChild(hearBtn);

        const rack = el(doc, 'div', { className: 'tile-rack' });
        for (const ch of currentDrill.letterChoices) {
          const btn = el(doc, 'button', { type: 'button', className: 'letter-tile' }, ch.toUpperCase());
          btn.addEventListener('click', () => {
            if (activityLogic.checkVocabDrillAnswer(currentDrill, ch).correct) {
              audio.speak(word.word);
              completeStepSuccess();
            } else {
              audio.playSfx('oops');
              gymFeedbackOk = false;
              gymFeedback = 'Not "' + ch.toUpperCase() + '" — listen closely and try another letter!';
              render();
            }
          });
          rack.appendChild(btn);
        }
        body.appendChild(rack);
      }

      if (gymFeedback) {
        const fb = el(doc, 'div', { className: 'feedback-banner ' + (gymFeedbackOk ? 'is-ok' : 'is-try') });
        fb.appendChild(el(doc, 'span', null, gymFeedback));
        if (gymFeedbackOk) {
          const nextActionBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary btn-sm' },
            gymStep < 4 ? 'Next Repeat Step →' : 'Practice Next Word →'
          );
          nextActionBtn.addEventListener('click', () => {
            if (gymStep < 4) {
              openGymFor(word.id, gymStep + 1);
            } else {
              openGymFor(data.WORDS[(idx + 1) % data.WORDS.length].id, 1);
            }
          });
          fb.appendChild(nextActionBtn);
        }
        body.appendChild(fb);
      }

      body.appendChild(el(doc, 'div', { className: 'teacher-prompt-box' }, '🗣️ Teacher Prompt: ' + word.teacherPrompt));
      panel.appendChild(body);
      container.appendChild(panel);
    }

    function render() {
      const state = store.getState();
      const goldCount = Object.keys(state.wordSteps).filter(k => (state.wordSteps[k] || []).length >= 4).length;
      container.textContent = '';

      const header = el(doc, 'div', { className: 'stage-header' });
      const titleBox = el(doc, 'div');
      titleBox.appendChild(el(doc, 'h2', { className: 'stage-title' }, '📚 Word Chest & Repetitive Vocab Gym'));
      titleBox.appendChild(el(doc, 'p', { className: 'stage-subtitle' },
        goldCount + ' / 24 Gold Words — practice each word 4 fun ways until it sticks!'
      ));
      header.appendChild(titleBox);

      const modeSwitch = el(doc, 'div', { style: 'display:flex;gap:8px;flex-wrap:wrap;' });
      const btnCards = el(doc, 'button', { type: 'button', className: 'btn btn-sm ' + (mode === 'cards' ? 'btn-primary' : 'btn-soft') }, '🃏 24 Visual Cards');
      const btnGym = el(doc, 'button', { type: 'button', className: 'btn btn-sm ' + (mode === 'gym' ? 'btn-primary' : 'btn-soft') }, '🔁 4-Step Vocab Gym');
      btnCards.addEventListener('click', () => { mode = 'cards'; render(); });
      btnGym.addEventListener('click', () => openGymFor(gymWordId));
      modeSwitch.appendChild(btnCards);
      modeSwitch.appendChild(btnGym);
      header.appendChild(modeSwitch);
      container.appendChild(header);

      if (mode === 'cards') renderCardsMode(state);
      else renderGymMode(state);
    }

    return { render };
  }

  const exported = {
    mountProfileView,
    mountWordsView
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.UIProfileWords = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
