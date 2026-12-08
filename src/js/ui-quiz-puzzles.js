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

  function mountQuizView(container, deps) {
    const doc = container.ownerDocument;
    const { data, visuals, store, activityLogic, audio, onMascotSay } = deps;

    let deck = activityLogic.createQuestionDeck(data.QUESTIONS);
    let lastResult = null;
    let showListenFallback = !audio.canSpeak();

    function resetPerQuestionUi() {
      lastResult = null;
      showListenFallback = !audio.canSpeak();
    }

    function render() {
      const state = store.getState();
      const solvedIds = state.solved.questions || [];
      container.textContent = '';

      const header = el(doc, 'div', { className: 'stage-header' });
      const titleBox = el(doc, 'div');
      titleBox.appendChild(el(doc, 'h2', { className: 'stage-title' }, '❓ Question Quest (20 Questions)'));
      titleBox.appendChild(el(doc, 'p', { className: 'stage-subtitle' },
        solvedIds.length + ' / 20 solved — use 50/50 Hint anytime, and retry anything you miss!'
      ));
      header.appendChild(titleBox);

      const restartBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm' }, '🔄 Restart Quest');
      restartBtn.addEventListener('click', () => {
        deck = activityLogic.createQuestionDeck(data.QUESTIONS);
        resetPerQuestionUi();
        render();
      });
      header.appendChild(restartBtn);
      container.appendChild(header);

      if (visuals && typeof visuals.renderPkxdCharacterSvg === 'function') {
        const helper = el(doc, 'div', { className: 'pkxd-helper-banner' });
        const helperAva = el(doc, 'div', { className: 'pkxd-helper-avatar' });
        helperAva.innerHTML = visuals.renderPkxdCharacterSvg('botxd', 62);
        helper.appendChild(helperAva);
        const helperTxt = el(doc, 'div');
        helperTxt.appendChild(el(doc, 'span', { className: 'pkxd-helper-name' }, '🤖 Bot-XD · Plaza Quiz Guide'));
        helperTxt.appendChild(el(doc, 'p', { className: 'pkxd-helper-line' }, 'Beep boop! Ready for 20 fun PK XD & All About You questions? Use 50/50 Hint anytime!'));
        helper.appendChild(helperTxt);
        container.appendChild(helper);
      }

      // 1-20 jump strip
      const strip = el(doc, 'div', { className: 'jump-strip', 'aria-label': 'Jump to question' });
      data.QUESTIONS.forEach((q, idx) => {
        const isSolved = solvedIds.includes(q.id);
        const isCurrent = !deck.done && !deck.inRetryMode && deck.currentIndex === idx;
        const dot = el(doc, 'button', {
          type: 'button',
          className: 'jump-dot' + (isSolved ? ' is-solved' : '') + (isCurrent ? ' is-current' : '')
        }, String(idx + 1));
        dot.addEventListener('click', () => {
          activityLogic.jumpToQuestion(deck, idx);
          resetPerQuestionUi();
          render();
        });
        strip.appendChild(dot);
      });
      container.appendChild(strip);

      const q = activityLogic.getActiveQuestion(deck);
      if (!q) {
        const doneCard = el(doc, 'div', { className: 'activity-card', style: 'text-align:center;' });
        doneCard.appendChild(el(doc, 'h3', { style: 'font-size:1.6rem;' }, '🎉 Question Quest Round Complete!'));
        doneCard.appendChild(el(doc, 'p', null, 'You have solved ' + solvedIds.length + ' / 20 questions! Want to play again or jump to any number above?'));
        const againBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary' }, 'Play All 20 Again! 🚀');
        againBtn.addEventListener('click', () => {
          deck = activityLogic.createQuestionDeck(data.QUESTIONS);
          resetPerQuestionUi();
          render();
        });
        doneCard.appendChild(againBtn);
        container.appendChild(doneCard);
        return;
      }

      const card = el(doc, 'div', { className: 'activity-card' });
      const meta = el(doc, 'div', { className: 'activity-meta' });
      const typeNames = {
        choice: '🎯 Multiple Choice',
        fill: '✏️ Fill the Blank',
        listen: '🎧 Listen & Pick',
        picture: '🎨 Picture Art Match'
      };
      meta.appendChild(el(doc, 'span', { className: 'type-tag' },
        (deck.inRetryMode ? '🔁 Retry Round · ' : 'Q' + (deck.currentIndex + 1) + '/20 · ') + (typeNames[q.type] || 'Question')
      ));

      const rightMeta = el(doc, 'div', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;' });
      if (deck.streak >= 2) {
        rightMeta.appendChild(el(doc, 'span', { className: 'stat-pill stat-stars' }, '🔥 ' + deck.streak + ' Streak!'));
      }
      const hintBtn = el(doc, 'button', {
        type: 'button',
        className: 'btn btn-gold btn-sm',
        disabled: deck.usedHintCurrent || deck.answeredCurrent
      }, '💡 50/50 Hint');
      hintBtn.addEventListener('click', () => {
        const hRes = activityLogic.useFiftyFiftyHint(deck);
        if (hRes.applied) {
          audio.playSfx('pop');
          onMascotSay('Poof! Two tricky choices vanished — you got this!');
          render();
        }
      });
      rightMeta.appendChild(hintBtn);
      meta.appendChild(rightMeta);
      card.appendChild(meta);

      card.appendChild(el(doc, 'h3', { className: 'prompt-heading' }, q.prompt));

      if (q.type === 'picture' && q.visualWordId) {
        const w = data.getWordById(q.visualWordId);
        if (w) {
          const artWrap = el(doc, 'div', { style: 'text-align:center;margin:10px 0;' });
          artWrap.innerHTML = visuals.renderWordArtSvg(w);
          card.appendChild(artWrap);
        }
      }

      if (q.type === 'listen') {
        const listenBar = el(doc, 'div', { style: 'display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px;' });
        const playBtn = el(doc, 'button', { type: 'button', className: 'btn btn-mint' }, '🔊 Listen Now');
        playBtn.addEventListener('click', () => audio.speak(q.speakText));
        const clueBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft' }, showListenFallback ? 'Hide Text Clue' : '📝 Show Text Clue');
        clueBtn.addEventListener('click', () => {
          showListenFallback = !showListenFallback;
          render();
        });
        listenBar.appendChild(playBtn);
        listenBar.appendChild(clueBtn);
        card.appendChild(listenBar);
        if (showListenFallback && q.fallbackHint) {
          card.appendChild(el(doc, 'p', { style: 'font-weight:800;color:#5c3cd9;margin:6px 0;' }, q.fallbackHint));
        }
      }

      const choicesGrid = el(doc, 'div', { className: 'choices-grid' });
      q.choices.forEach((choiceText, idx) => {
        const isElim = deck.eliminatedIndices.includes(idx);
        let cls = 'choice-btn';
        if (isElim) cls += ' is-eliminated';
        if (lastResult && idx === lastResult.correctIndex) cls += ' is-correct';
        else if (lastResult && !lastResult.correct && idx === lastResult.pickedIndex) cls += ' is-wrong';

        const btn = el(doc, 'button', {
          type: 'button',
          className: cls,
          disabled: isElim || deck.answeredCurrent
        }, choiceText);

        btn.addEventListener('click', () => {
          const res = activityLogic.submitQuestionAnswer(deck, idx);
          if (res.ignored) return;
          lastResult = Object.assign({ pickedIndex: idx }, res);
          if (res.correct) {
            const saved = store.recordSolvedItem('questions', q.id, res.starsAwarded);
            audio.playSfx('chime');
            const bonusNote = saved.alreadySolved ? '' : ' (+' + saved.starsAdded + ' ⭐)';
            onMascotSay('Woohoo! Great answer!' + bonusNote);
          } else {
            audio.playSfx('oops');
            onMascotSay('Nice try! We will save this one for a super easy Retry Round!');
          }
          render();
        });
        choicesGrid.appendChild(btn);
      });
      card.appendChild(choicesGrid);

      if (lastResult) {
        const fb = el(doc, 'div', { className: 'feedback-banner ' + (lastResult.correct ? 'is-ok' : 'is-try') });
        fb.appendChild(el(doc, 'span', null,
          (lastResult.correct ? '🌟 Correct! ' : '💛 Good try! ') + lastResult.explanation
        ));
        const nextBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary btn-sm' }, 'Next Question →');
        nextBtn.addEventListener('click', () => {
          const step = activityLogic.nextQuestion(deck);
          resetPerQuestionUi();
          if (step.enteredRetry) {
            onMascotSay('🔁 Bonus Retry Round! Let\'s conquer the ones we missed!');
          }
          render();
        });
        fb.appendChild(nextBtn);
        card.appendChild(fb);
      }

      card.appendChild(el(doc, 'div', { className: 'teacher-prompt-box' }, '🗣️ Teacher Prompt: ' + q.teacherPrompt));
      container.appendChild(card);
    }

    function resetState() {
      deck = activityLogic.createQuestionDeck(data.QUESTIONS);
      resetPerQuestionUi();
    }

    return { render, resetState };
  }

  function mountPuzzlesView(container, deps) {
    const doc = container.ownerDocument;
    const { data, store, gamesLogic, audio, onMascotSay } = deps;

    let filterType = 'all';
    let currentPuzzleId = data.PUZZLES[0].id;
    let scrambleState = null;
    let showHint = false;
    let feedback = '';
    let feedbackOk = false;
    let answeredCurrent = false;
    let pickedChoiceIdx = -1;

    function getFilteredPuzzles() {
      if (filterType === 'all') return data.PUZZLES;
      return data.PUZZLES.filter(p => p.type === filterType);
    }

    function loadPuzzle(puzzleId) {
      const p = data.PUZZLES.find(item => item.id === puzzleId) || data.PUZZLES[0];
      currentPuzzleId = p.id;
      scrambleState = p.type === 'scramble' ? gamesLogic.createScrambleState(p) : null;
      showHint = false;
      feedback = '';
      feedbackOk = false;
      answeredCurrent = false;
      pickedChoiceIdx = -1;
      render();
    }

    function onKeyDown(ev) {
      if (container.hidden) return;
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (!scrambleState || scrambleState.solved) return;
      const tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea') return;

      if (ev.key === 'Backspace') {
        if (gamesLogic.undoScrambleTile(scrambleState)) {
          ev.preventDefault();
          audio.playSfx('pop');
          render();
        }
        return;
      }
      if (/^[a-zA-Z]$/.test(ev.key)) {
        const ch = ev.key.toLowerCase();
        const tile = scrambleState.tiles.find(
          t => t.char === ch && !scrambleState.selectedIndices.includes(t.tileIndex)
        );
        if (tile) {
          ev.preventDefault();
          handleScramblePick(tile.tileIndex);
        }
      }
    }

    doc.addEventListener('keydown', onKeyDown);

    function handleScramblePick(tileIndex) {
      const res = gamesLogic.pickScrambleTile(scrambleState, tileIndex);
      if (res.ignored) return;
      if (res.solved) {
        const saved = store.recordSolvedItem('puzzles', scrambleState.puzzle.id, res.starsAwarded);
        audio.playSfx('chime');
        audio.speak(scrambleState.puzzle.answer);
        feedbackOk = true;
        feedback = '🎉 You unscrambled "' + scrambleState.puzzle.answer.toUpperCase() + '"!' + (saved.alreadySolved ? '' : ' (+' + saved.starsAdded + ' ⭐)');
        onMascotSay('Puzzle Pro! You spelled "' + scrambleState.puzzle.answer + '"!');
      } else if (res.wrong) {
        audio.playSfx('oops');
        feedbackOk = false;
        feedback = 'Oops, almost! Tap Undo or Clear to try another order!';
      } else {
        audio.playSfx('pop');
      }
      render();
    }

    function goNextPuzzle() {
      const list = getFilteredPuzzles();
      const idx = list.findIndex(p => p.id === currentPuzzleId);
      const next = list[(idx + 1) % list.length];
      if (next) loadPuzzle(next.id);
    }

    function render() {
      const state = store.getState();
      const solvedIds = state.solved.puzzles || [];
      const list = getFilteredPuzzles();
      let puzzle = list.find(p => p.id === currentPuzzleId);
      if (!puzzle) {
        puzzle = list[0];
        currentPuzzleId = puzzle.id;
        scrambleState = puzzle.type === 'scramble' ? gamesLogic.createScrambleState(puzzle) : null;
      }
      if (puzzle.type === 'scramble' && (!scrambleState || scrambleState.puzzle.id !== puzzle.id)) {
        scrambleState = gamesLogic.createScrambleState(puzzle);
      }

      container.textContent = '';

      const header = el(doc, 'div', { className: 'stage-header' });
      const titleBox = el(doc, 'div');
      titleBox.appendChild(el(doc, 'h2', { className: 'stage-title' }, '🧩 Puzzle Palace (20 Puzzles)'));
      titleBox.appendChild(el(doc, 'p', { className: 'stage-subtitle' },
        solvedIds.length + ' / 20 puzzles cracked — Word Scrambles, Mystery Riddles & Odd-One-Out!'
      ));
      header.appendChild(titleBox);
      container.appendChild(header);

      if (deps.visuals && typeof deps.visuals.renderPkxdCharacterSvg === 'function') {
        const helper = el(doc, 'div', { className: 'pkxd-helper-banner' });
        const helperAva = el(doc, 'div', { className: 'pkxd-helper-avatar' });
        helperAva.innerHTML = deps.visuals.renderPkxdCharacterSvg('builder', 62);
        helper.appendChild(helperAva);
        const helperTxt = el(doc, 'div');
        helperTxt.appendChild(el(doc, 'span', { className: 'pkxd-helper-name' }, '🧢 Sunny Builder · Puzzle Helper'));
        helperTxt.appendChild(el(doc, 'p', { className: 'pkxd-helper-line' }, 'Crack 20 fun Scrambles, Riddles & Odd-One-Out brain teasers to win shiny stars! 🌼'));
        helper.appendChild(helperTxt);
        container.appendChild(helper);
      }

      // Type filter pills
      const fBar = el(doc, 'div', { className: 'pill-bar' });
      const filters = [
        { id: 'all', label: '✨ All 20' },
        { id: 'scramble', label: '🔤 Scrambles (8)' },
        { id: 'riddle', label: '🔮 Riddles (6)' },
        { id: 'oddone', label: '👀 Odd One Out (6)' }
      ];
      for (const f of filters) {
        const b = el(doc, 'button', {
          type: 'button',
          className: 'filter-pill' + (filterType === f.id ? ' is-active' : '')
        }, f.label);
        b.addEventListener('click', () => {
          filterType = f.id;
          const nextList = getFilteredPuzzles();
          loadPuzzle(nextList[0].id);
        });
        fBar.appendChild(b);
      }
      container.appendChild(fBar);

      // Numbered jump strip
      const strip = el(doc, 'div', { className: 'jump-strip' });
      list.forEach((p, i) => {
        const dot = el(doc, 'button', {
          type: 'button',
          className: 'jump-dot' + (solvedIds.includes(p.id) ? ' is-solved' : '') + (p.id === puzzle.id ? ' is-current' : '')
        }, String(i + 1));
        dot.addEventListener('click', () => loadPuzzle(p.id));
        strip.appendChild(dot);
      });
      container.appendChild(strip);

      const card = el(doc, 'div', { className: 'activity-card' });
      const meta = el(doc, 'div', { className: 'activity-meta' });
      const labelMap = { scramble: '🔤 Word Scramble', riddle: '🔮 Mystery Riddle', oddone: '👀 Odd One Out' };
      meta.appendChild(el(doc, 'span', { className: 'type-tag' }, labelMap[puzzle.type]));
      const hintBtn = el(doc, 'button', { type: 'button', className: 'btn btn-gold btn-sm' },
        puzzle.type === 'scramble' ? '💡 Reveal Next Letter' : (showHint ? 'Hide Hint' : '💡 Show Hint')
      );
      hintBtn.addEventListener('click', () => {
        if (puzzle.type === 'scramble') {
          const hRes = gamesLogic.hintScramble(scrambleState);
          if (hRes.solved) {
            const saved = store.recordSolvedItem('puzzles', puzzle.id, hRes.starsAwarded);
            audio.playSfx('chime');
            audio.speak(puzzle.answer);
            feedbackOk = true;
            feedback = '🎉 Solved with a magic hint: "' + puzzle.answer.toUpperCase() + '"!' + (saved.alreadySolved ? '' : ' (+' + saved.starsAdded + ' ⭐)');
          } else {
            audio.playSfx('pop');
          }
          showHint = true;
          render();
        } else {
          showHint = !showHint;
          render();
        }
      });
      meta.appendChild(hintBtn);
      card.appendChild(meta);

      if (showHint && puzzle.hintText) {
        card.appendChild(el(doc, 'p', { style: 'font-weight:800;color:#b45309;margin:6px 0;' }, '💡 Hint: ' + puzzle.hintText));
      }

      if (puzzle.type === 'scramble') {
        card.appendChild(el(doc, 'div', { style: 'font-size:3rem;text-align:center;' }, puzzle.emoji));
        card.appendChild(el(doc, 'h3', { className: 'prompt-heading', style: 'text-align:center;' }, puzzle.clue));

        const slots = el(doc, 'div', { className: 'tile-slots' });
        for (let i = 0; i < scrambleState.answer.length; i++) {
          const pickedIdx = scrambleState.selectedIndices[i];
          const tile = pickedIdx !== undefined ? scrambleState.tiles.find(t => t.tileIndex === pickedIdx) : null;
          slots.appendChild(el(doc, 'span', { className: 'letter-slot' }, tile ? tile.char.toUpperCase() : ''));
        }
        card.appendChild(slots);

        const rack = el(doc, 'div', { className: 'tile-rack' });
        for (const t of scrambleState.tiles) {
          const used = scrambleState.selectedIndices.includes(t.tileIndex);
          const btn = el(doc, 'button', {
            type: 'button',
            className: 'letter-tile',
            disabled: used || scrambleState.solved
          }, t.char.toUpperCase());
          btn.addEventListener('click', () => handleScramblePick(t.tileIndex));
          rack.appendChild(btn);
        }
        card.appendChild(rack);

        const controls = el(doc, 'div', { style: 'display:flex;gap:8px;justify-content:center;flex-wrap:wrap;' });
        const undoBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm', disabled: scrambleState.solved || scrambleState.selectedIndices.length === 0 }, '↩ Undo');
        undoBtn.addEventListener('click', () => { gamesLogic.undoScrambleTile(scrambleState); feedback = ''; render(); });
        const clearBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm', disabled: scrambleState.solved || scrambleState.selectedIndices.length === 0 }, '🧹 Clear');
        clearBtn.addEventListener('click', () => { gamesLogic.clearScramble(scrambleState); feedback = ''; render(); });
        controls.appendChild(undoBtn);
        controls.appendChild(clearBtn);
        card.appendChild(controls);
      } else if (puzzle.type === 'riddle') {
        card.appendChild(el(doc, 'div', { style: 'font-size:2.8rem;text-align:center;' }, puzzle.emoji));
        card.appendChild(el(doc, 'h3', { className: 'prompt-heading', style: 'text-align:center;' }, '"' + puzzle.riddle + '"'));
        const grid = el(doc, 'div', { className: 'choices-grid' });
        puzzle.choices.forEach((choice, idx) => {
          let cls = 'choice-btn';
          if (answeredCurrent && idx === puzzle.answerIndex) cls += ' is-correct';
          else if (!feedbackOk && pickedChoiceIdx === idx) cls += ' is-wrong';
          const btn = el(doc, 'button', { type: 'button', className: cls, disabled: answeredCurrent }, choice);
          btn.addEventListener('click', () => {
            const res = gamesLogic.checkChoicePuzzle(puzzle, idx, { usedHint: showHint, alreadyAnswered: answeredCurrent });
            if (res.ignored) return;
            pickedChoiceIdx = idx;
            if (res.correct) {
              answeredCurrent = true;
              feedbackOk = true;
              const saved = store.recordSolvedItem('puzzles', puzzle.id, res.starsAwarded);
              audio.playSfx('chime');
              feedback = '🌟 Riddle Cracked! ' + puzzle.explanation + (saved.alreadySolved ? '' : ' (+' + saved.starsAdded + ' ⭐)');
              onMascotSay('Smart detective! You solved that riddle!');
            } else {
              audio.playSfx('oops');
              feedbackOk = false;
              feedback = 'Not quite! Read the riddle clue again and try another answer!';
            }
            render();
          });
          grid.appendChild(btn);
        });
        card.appendChild(grid);
      } else if (puzzle.type === 'oddone') {
        card.appendChild(el(doc, 'h3', { className: 'prompt-heading', style: 'text-align:center;' }, puzzle.prompt));
        const grid = el(doc, 'div', { className: 'choices-grid' });
        puzzle.items.forEach((item, idx) => {
          let cls = 'choice-btn';
          if (answeredCurrent && idx === puzzle.oddIndex) cls += ' is-correct';
          else if (!feedbackOk && pickedChoiceIdx === idx) cls += ' is-wrong';
          const btn = el(doc, 'button', { type: 'button', className: cls, disabled: answeredCurrent }, item.emoji + ' ' + item.label);
          btn.addEventListener('click', () => {
            const res = gamesLogic.checkChoicePuzzle(puzzle, idx, { usedHint: showHint, alreadyAnswered: answeredCurrent });
            if (res.ignored) return;
            pickedChoiceIdx = idx;
            if (res.correct) {
              answeredCurrent = true;
              feedbackOk = true;
              const saved = store.recordSolvedItem('puzzles', puzzle.id, res.starsAwarded);
              audio.playSfx('chime');
              feedback = '👀 Great eye! ' + puzzle.reason + (saved.alreadySolved ? '' : ' (+' + saved.starsAdded + ' ⭐)');
              onMascotSay('Awesome logic! You spotted the odd one out!');
            } else {
              audio.playSfx('oops');
              feedbackOk = false;
              feedback = 'Look closely! Three items belong together — try another one!';
            }
            render();
          });
          grid.appendChild(btn);
        });
        card.appendChild(grid);
      }

      if (feedback) {
        const fb = el(doc, 'div', { className: 'feedback-banner ' + (feedbackOk ? 'is-ok' : 'is-try') });
        fb.appendChild(el(doc, 'span', null, feedback));
        if (feedbackOk) {
          const nextBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary btn-sm' }, 'Next Puzzle →');
          nextBtn.addEventListener('click', goNextPuzzle);
          fb.appendChild(nextBtn);
        }
        card.appendChild(fb);
      }

      card.appendChild(el(doc, 'div', { className: 'teacher-prompt-box' }, '🗣️ Teacher Prompt: ' + puzzle.teacherPrompt));
      container.appendChild(card);
    }

    function resetState() {
      filterType = 'all';
      const first = data.PUZZLES[0];
      currentPuzzleId = first.id;
      scrambleState = first.type === 'scramble' ? gamesLogic.createScrambleState(first) : null;
      showHint = false;
      feedback = '';
      feedbackOk = false;
      answeredCurrent = false;
      pickedChoiceIdx = -1;
    }

    function cleanup() {
      doc.removeEventListener('keydown', onKeyDown);
    }

    return { render, cleanup, resetState };
  }

  const exported = {
    mountQuizView,
    mountPuzzlesView
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.UIQuizPuzzles = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
