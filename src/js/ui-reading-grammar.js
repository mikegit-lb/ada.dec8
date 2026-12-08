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

  function mountReadingView(container, deps) {
    const doc = container.ownerDocument;
    const { data, visuals, store, activityLogic, audio, onMascotSay } = deps;

    let session = activityLogic.createReadingSession(data.STORIES, 0);
    let highlightedSentenceIdx = -1;
    let questionFeedback = {};

    function resetState() {
      session = activityLogic.createReadingSession(data.STORIES, 0);
      highlightedSentenceIdx = -1;
      questionFeedback = {};
    }

    function render() {
      const state = store.getState();
      const solvedIds = state.solved.reading || [];
      const story = data.STORIES[session.storyIndex] || data.STORIES[0];
      const profile = state.profile;
      container.textContent = '';

      const header = el(doc, 'div', { className: 'stage-header' });
      const titleBox = el(doc, 'div');
      titleBox.appendChild(el(doc, 'h2', { className: 'stage-title' }, '📖 Story Corner — Reading Comprehension (20 Questions)'));
      titleBox.appendChild(el(doc, 'p', { className: 'stage-subtitle' },
        solvedIds.length + ' / 20 questions solved — tap any sentence to hear it read aloud, or tap Find the Clue!'
      ));
      header.appendChild(titleBox);
      container.appendChild(header);

      if (visuals && typeof visuals.renderPkxdCharacterSvg === 'function') {
        const helper = el(doc, 'div', { className: 'pkxd-helper-banner' });
        const helperAva = el(doc, 'div', { className: 'pkxd-helper-avatar' });
        helperAva.innerHTML = visuals.renderPkxdCharacterSvg('starpet', 62);
        helper.appendChild(helperAva);
        const helperTxt = el(doc, 'div');
        helperTxt.appendChild(el(doc, 'span', { className: 'pkxd-helper-name' }, '🦄 Star Unicorn-Kitty · Story Friend'));
        helperTxt.appendChild(el(doc, 'p', { className: 'pkxd-helper-line' }, 'Tap the warm-up flower pills first, then tap ANY sentence in the story to hear it read aloud! 🌸'));
        helper.appendChild(helperTxt);
        container.appendChild(helper);
      }

      // 4 Story tabs
      const tabs = el(doc, 'div', { className: 'pill-bar' });
      data.STORIES.forEach((st, idx) => {
        const doneCount = st.questions.filter(q => solvedIds.includes(q.id)).length;
        const btn = el(doc, 'button', {
          type: 'button',
          className: 'filter-pill' + (session.storyIndex === idx ? ' is-active' : '')
        }, (idx + 1) + '. ' + st.title + ' (' + doneCount + '/5)');
        btn.addEventListener('click', () => {
          activityLogic.selectStory(session, idx);
          highlightedSentenceIdx = -1;
          render();
        });
        tabs.appendChild(btn);
      });
      container.appendChild(tabs);

      // Illustrated SVG Story Scene Banner
      const banner = el(doc, 'div', { className: 'story-banner' });
      banner.innerHTML = visuals.renderStorySceneSvg(story.sceneKind);
      container.appendChild(banner);

      // Pre-Reading Key Words Warm-Up Strip (Tap to Hear!)
      if (Array.isArray(story.keyWords) && story.keyWords.length) {
        const kwBox = el(doc, 'div', { className: 'keywords-box' });
        kwBox.appendChild(el(doc, 'strong', { style: 'color:#9d174d;' }, '🌸 Warm-Up Key Words (Tap a pill to hear it before reading!):'));
        const kwStrip = el(doc, 'div', { className: 'keywords-strip' });
        for (const kw of story.keyWords) {
          const pill = el(doc, 'button', { type: 'button', className: 'keyword-pill' });
          pill.appendChild(el(doc, 'span', null, kw.emoji + ' ' + kw.word));
          pill.appendChild(el(doc, 'span', { className: 'keyword-meaning' }, '— ' + kw.meaning));
          pill.addEventListener('click', () => {
            audio.speak(kw.word + '. ' + kw.meaning);
            onMascotSay('Nice warm-up! "' + kw.word + '" means: ' + kw.meaning + '!');
          });
          kwStrip.appendChild(pill);
        }
        kwBox.appendChild(kwStrip);
        container.appendChild(kwBox);
      }

      // Story Book with clickable sentence spans (strictly textContent!)
      const book = el(doc, 'div', { className: 'story-book', id: 'activeStoryBook' });
      const bookTop = el(doc, 'div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;' });
      bookTop.appendChild(el(doc, 'h3', { style: 'margin:0;color:#5c3cd9;' }, story.title));

      const interpolatedSentences = story.sentences.map(s => activityLogic.interpolateStoryText(s, profile));
      const readAllBtn = el(doc, 'button', { type: 'button', className: 'btn btn-mint btn-sm' }, '🔊 Read Whole Story');
      readAllBtn.addEventListener('click', () => audio.speak(interpolatedSentences.join(' ')));
      bookTop.appendChild(readAllBtn);
      book.appendChild(bookTop);

      const para = el(doc, 'p', { style: 'margin:0;' });
      interpolatedSentences.forEach((sentText, sIdx) => {
        const span = el(doc, 'span', {
          className: 'story-sentence' + (highlightedSentenceIdx === sIdx ? ' clue-highlight' : ''),
          tabindex: '0',
          role: 'button',
          title: 'Tap to hear this sentence'
        }, sentText + ' ');
        const speakSentence = () => {
          audio.speak(sentText);
          highlightedSentenceIdx = sIdx;
          render();
        };
        span.addEventListener('click', speakSentence);
        span.addEventListener('keydown', ev => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            speakSentence();
          }
        });
        para.appendChild(span);
      });
      book.appendChild(para);
      container.appendChild(book);

      // 5 Questions for this story
      story.questions.forEach((q, qIdx) => {
        const isSolved = solvedIds.includes(q.id);
        const qCard = el(doc, 'div', { className: 'activity-card', style: 'margin-bottom:14px;' });

        const meta = el(doc, 'div', { className: 'activity-meta' });
        meta.appendChild(el(doc, 'span', { className: 'type-tag' },
          'Question ' + (qIdx + 1) + ' of 5' + (isSolved ? ' ✓ Solved' : '')
        ));
        const clueBtn = el(doc, 'button', { type: 'button', className: 'btn btn-gold btn-sm' }, '🔎 Find the Clue in the Story');
        clueBtn.addEventListener('click', () => {
          const clue = activityLogic.revealStoryClue(session, q.id);
          if (clue) {
            highlightedSentenceIdx = clue.clueSentenceIndex;
            audio.playSfx('sparkle');
            audio.speak(activityLogic.interpolateStoryText(clue.sentenceText, profile));
            onMascotSay('Look at the glowing yellow sentence in the story — the answer is hiding right there!');
            render();
            const bookEl = doc.getElementById('activeStoryBook');
            if (bookEl && typeof bookEl.scrollIntoView === 'function') {
              bookEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          }
        });
        meta.appendChild(clueBtn);
        qCard.appendChild(meta);

        qCard.appendChild(el(doc, 'h4', { className: 'prompt-heading', style: 'font-size:1.1rem;' },
          activityLogic.interpolateStoryText(q.prompt, profile)
        ));

        const grid = el(doc, 'div', { className: 'choices-grid' });
        q.choices.forEach((choiceRaw, cIdx) => {
          const choiceText = activityLogic.interpolateStoryText(choiceRaw, profile);
          const fb = questionFeedback[q.id];
          let cls = 'choice-btn';
          if (isSolved && cIdx === q.answerIndex) cls += ' is-correct';
          else if (fb && !fb.correct && fb.pickedIndex === cIdx) cls += ' is-wrong';

          const btn = el(doc, 'button', {
            type: 'button',
            className: cls,
            disabled: isSolved
          }, choiceText);
          btn.addEventListener('click', () => {
            const res = activityLogic.submitReadingAnswer(session, q.id, cIdx);
            if (res.ignored) return;
            questionFeedback[q.id] = { correct: res.correct, pickedIndex: cIdx, text: activityLogic.interpolateStoryText(res.explanation, profile) };
            if (res.correct) {
              highlightedSentenceIdx = res.clueSentenceIndex;
              const saved = store.recordSolvedItem('reading', q.id, res.starsAwarded);
              audio.playSfx('chime');
              onMascotSay('Story Detective! You found the right answer!' + (saved.alreadySolved ? '' : ' (+' + saved.starsAdded + ' ⭐)'));
            } else {
              audio.playSfx('oops');
              onMascotSay('Good try! Tap "Find the Clue in the Story" to light up the answer!');
            }
            render();
          });
          grid.appendChild(btn);
        });
        qCard.appendChild(grid);

        const fb = questionFeedback[q.id];
        if (fb) {
          qCard.appendChild(el(doc, 'div', { className: 'feedback-banner ' + (fb.correct ? 'is-ok' : 'is-try') },
            (fb.correct ? '🌟 Yes! ' : '💛 Try again or tap Find the Clue! ') + (fb.correct ? fb.text : '')
          ));
        }

        qCard.appendChild(el(doc, 'div', { className: 'teacher-prompt-box' },
          '🗣️ Teacher Prompt: ' + activityLogic.interpolateStoryText(q.teacherPrompt, profile)
        ));
        container.appendChild(qCard);
      });
    }

    return { render, resetState };
  }

  function mountGrammarView(container, deps) {
    const doc = container.ownerDocument;
    const { dataGrammar, store, gamesLogic, audio, onMascotSay } = deps;

    let activeGame = 'balloon';
    let itemIdx = 0;
    let showHint = false;
    let feedback = '';
    let feedbackOk = false;
    let answeredCurrent = false;
    let blocksState = null;
    let fixerSpotted = false;

    function getItems() {
      return dataGrammar.getGrammarByGame(activeGame);
    }

    function loadGrammarItem(game, idx) {
      activeGame = game;
      const list = getItems();
      itemIdx = Math.max(0, Math.min(list.length - 1, idx));
      const item = list[itemIdx];
      showHint = false;
      feedback = '';
      feedbackOk = false;
      answeredCurrent = false;
      fixerSpotted = false;
      blocksState = item && item.game === 'blocks' ? gamesLogic.createBlocksState(item) : null;
      render();
    }

    function markGrammarSolved(item, stars) {
      answeredCurrent = true;
      feedbackOk = true;
      const saved = store.recordSolvedItem('grammar', item.id, stars);
      audio.playSfx('chime');
      audio.speak(item.fullSentence);
      feedback = '🌟 Awesome! "' + item.fullSentence + '"' + (saved.alreadySolved ? '' : ' (+' + saved.starsAdded + ' ⭐)');
      onMascotSay('Grammar Star! Say "' + item.fullSentence + '" out loud!');
      render();
    }

    function render() {
      const state = store.getState();
      const solvedIds = state.solved.grammar || [];
      const list = getItems();
      const item = list[itemIdx] || list[0];
      if (item.game === 'blocks' && (!blocksState || blocksState.item.id !== item.id)) {
        blocksState = gamesLogic.createBlocksState(item);
      }

      container.textContent = '';

      const header = el(doc, 'div', { className: 'stage-header' });
      const titleBox = el(doc, 'div');
      titleBox.appendChild(el(doc, 'h2', { className: 'stage-title' }, '🎮 Grammar Arcade (20 Games)'));
      titleBox.appendChild(el(doc, 'p', { className: 'stage-subtitle' },
        solvedIds.length + ' / 20 grammar games cleared across 4 fun mini-games!'
      ));
      header.appendChild(titleBox);
      container.appendChild(header);

      if (deps.visuals && typeof deps.visuals.renderPkxdCharacterSvg === 'function') {
        const helper = el(doc, 'div', { className: 'pkxd-helper-banner' });
        const helperAva = el(doc, 'div', { className: 'pkxd-helper-avatar' });
        helperAva.innerHTML = deps.visuals.renderPkxdCharacterSvg('botxd', 62);
        helper.appendChild(helperAva);
        const helperTxt = el(doc, 'div');
        helperTxt.appendChild(el(doc, 'span', { className: 'pkxd-helper-name' }, '🤖 Bot-XD · Grammar Coach'));
        helperTxt.appendChild(el(doc, 'p', { className: 'pkxd-helper-line' }, 'Check the 60-second Mini Lesson pills first, then pop balloons, sort backpacks & fix silly sentences!'));
        helper.appendChild(helperTxt);
        container.appendChild(helper);
      }

      // 4 Grammar Game selector tabs
      const gameTabs = [
        { id: 'balloon', label: '🎈 Balloon Pop (am/is/are)' },
        { id: 'sorter', label: '🎒 Backpack Sorter (a/an/some)' },
        { id: 'blocks', label: '🧱 Sentence Blocks' },
        { id: 'fixer', label: '🔍 Silly Mistake Fixer' }
      ];
      const tabBar = el(doc, 'div', { className: 'pill-bar' });
      for (const g of gameTabs) {
        const gItems = dataGrammar.getGrammarByGame(g.id);
        const doneCount = gItems.filter(x => solvedIds.includes(x.id)).length;
        const btn = el(doc, 'button', {
          type: 'button',
          className: 'filter-pill' + (activeGame === g.id ? ' is-active' : '')
        }, g.label + ' (' + doneCount + '/5)');
        btn.addEventListener('click', () => loadGrammarItem(g.id, 0));
        tabBar.appendChild(btn);
      }
      container.appendChild(tabBar);

      // 1-5 jump pills for active grammar game
      const strip = el(doc, 'div', { className: 'jump-strip' });
      list.forEach((it, idx) => {
        const dot = el(doc, 'button', {
          type: 'button',
          className: 'jump-dot' + (solvedIds.includes(it.id) ? ' is-solved' : '') + (idx === itemIdx ? ' is-current' : '')
        }, String(idx + 1));
        dot.addEventListener('click', () => loadGrammarItem(activeGame, idx));
        strip.appendChild(dot);
      });
      container.appendChild(strip);

      // 60-Second Visual A1 Grammar Mini-Lesson Card ("Learn It First!")
      const guide = dataGrammar.GRAMMAR_GUIDES && dataGrammar.GRAMMAR_GUIDES[activeGame];
      if (guide) {
        const gCard = el(doc, 'div', { className: 'grammar-guide-card' });
        gCard.appendChild(el(doc, 'strong', { style: 'font-size:1.05rem;color:#5c3cd9;display:block;' }, guide.title));
        gCard.appendChild(el(doc, 'p', { style: 'margin:3px 0 0;font-weight:700;color:#5c527a;font-size:0.92rem;' }, guide.summary + ' (Tap any rule card to hear examples!)'));
        const rGrid = el(doc, 'div', { className: 'grammar-rules-grid' });
        for (const r of guide.rules) {
          const rBtn = el(doc, 'button', { type: 'button', className: 'grammar-rule-item' });
          rBtn.appendChild(el(doc, 'span', { className: 'grammar-rule-pill' }, r.pill));
          rBtn.appendChild(el(doc, 'div', { style: 'font-weight:800;font-size:0.9rem;color:#241942;' }, '🔊 ' + r.example));
          rBtn.addEventListener('click', () => audio.speak(r.example));
          rGrid.appendChild(rBtn);
        }
        gCard.appendChild(rGrid);
        container.appendChild(gCard);
      }

      const card = el(doc, 'div', { className: 'activity-card', style: 'text-align:center;' });
      const meta = el(doc, 'div', { className: 'activity-meta' });
      meta.appendChild(el(doc, 'span', { className: 'type-tag' }, 'Challenge ' + (itemIdx + 1) + ' of 5'));
      const hintBtn = el(doc, 'button', { type: 'button', className: 'btn btn-gold btn-sm' }, showHint ? 'Hide Hint' : '💡 Grammar Tip');
      hintBtn.addEventListener('click', () => { showHint = !showHint; render(); });
      meta.appendChild(hintBtn);
      card.appendChild(meta);

      if (showHint) {
        card.appendChild(el(doc, 'p', { style: 'font-weight:800;color:#b45309;margin:6px 0;' }, '💡 Tip: ' + item.hint));
      }

      card.appendChild(el(doc, 'div', { style: 'font-size:2.8rem;' }, item.emoji));

      if (item.game === 'balloon') {
        card.appendChild(el(doc, 'h3', { className: 'prompt-heading' },
          item.sentenceBefore + '  [ ___ ]  ' + item.sentenceAfter
        ));
        card.appendChild(el(doc, 'p', { style: 'margin:0;color:#5c527a;font-weight:700;' }, 'Pop the right floating balloon!'));
        const row = el(doc, 'div', { className: 'balloon-row' });
        for (const ch of item.choices) {
          const btn = el(doc, 'button', { type: 'button', className: 'balloon-btn', disabled: answeredCurrent }, ch);
          btn.addEventListener('click', () => {
            const res = gamesLogic.checkBalloonAnswer(item, ch, { usedHint: showHint, alreadyAnswered: answeredCurrent });
            if (res.ignored) return;
            if (res.correct) markGrammarSolved(item, res.starsAwarded);
            else {
              audio.playSfx('oops');
              feedbackOk = false;
              feedback = 'Pop! Not "' + ch + '" — tap Grammar Tip or pop another balloon!';
              render();
            }
          });
          row.appendChild(btn);
        }
        card.appendChild(row);
      } else if (item.game === 'sorter') {
        card.appendChild(el(doc, 'h3', { className: 'prompt-heading' }, 'Drop "___ ' + item.nounPhrase + '" into the right PK XD Backpack!'));
        const baskets = el(doc, 'div', { className: 'sorter-baskets' });
        for (const b of ['a', 'an', 'some']) {
          const btn = el(doc, 'button', { type: 'button', className: 'basket-btn', disabled: answeredCurrent }, '🎒 ' + b);
          btn.addEventListener('click', () => {
            const res = gamesLogic.checkSorterAnswer(item, b, { usedHint: showHint, alreadyAnswered: answeredCurrent });
            if (res.ignored) return;
            if (res.correct) markGrammarSolved(item, res.starsAwarded);
            else {
              audio.playSfx('oops');
              feedbackOk = false;
              feedback = 'Almost! Check the first sound of "' + item.nounPhrase + '" and try another backpack!';
              render();
            }
          });
          baskets.appendChild(btn);
        }
        card.appendChild(baskets);
      } else if (item.game === 'blocks') {
        card.appendChild(el(doc, 'h3', { className: 'prompt-heading' }, 'Tap the blocks in order to build the A1 sentence!'));
        const builtSlots = el(doc, 'div', { className: 'tile-slots' });
        if (blocksState.selectedIndices.length === 0) {
          builtSlots.appendChild(el(doc, 'span', { style: 'color:#5c527a;font-weight:700;' }, 'Tap word blocks below to build your sentence...'));
        } else {
          for (const bi of blocksState.selectedIndices) {
            const blk = blocksState.blocks.find(b => b.blockIndex === bi);
            builtSlots.appendChild(el(doc, 'span', { className: 'letter-slot' }, blk.text));
          }
        }
        card.appendChild(builtSlots);

        const rack = el(doc, 'div', { className: 'tile-rack' });
        for (const blk of blocksState.blocks) {
          const used = blocksState.selectedIndices.includes(blk.blockIndex);
          const btn = el(doc, 'button', { type: 'button', className: 'word-block', disabled: used || blocksState.solved }, blk.text);
          btn.addEventListener('click', () => {
            gamesLogic.pickBlock(blocksState, blk.blockIndex);
            audio.playSfx('pop');
            render();
          });
          rack.appendChild(btn);
        }
        card.appendChild(rack);

        const controls = el(doc, 'div', { style: 'display:flex;gap:8px;justify-content:center;flex-wrap:wrap;' });
        const undoBtn = el(doc, 'button', { type: 'button', className: 'btn btn-soft btn-sm', disabled: blocksState.solved || blocksState.selectedIndices.length === 0 }, '↩ Undo');
        undoBtn.addEventListener('click', () => { gamesLogic.undoBlock(blocksState); feedback = ''; render(); });
        const checkBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary btn-sm', disabled: blocksState.solved || blocksState.selectedIndices.length !== item.tokens.length }, '✅ Check Sentence');
        checkBtn.addEventListener('click', () => {
          const res = gamesLogic.checkBlocksAnswer(blocksState, { usedHint: showHint });
          if (res.ignored) return;
          if (res.correct) markGrammarSolved(item, res.starsAwarded);
          else {
            audio.playSfx('oops');
            feedbackOk = false;
            feedback = 'Ooh, close! Tap Undo and check which word should go first!';
            render();
          }
        });
        controls.appendChild(undoBtn);
        controls.appendChild(checkBtn);
        card.appendChild(controls);
      } else if (item.game === 'fixer') {
        card.appendChild(el(doc, 'h3', { className: 'prompt-heading' },
          fixerSpotted
            ? 'Step 2: Great catch! Now pick the right word to fix it!'
            : 'Step 1: Mochi wrote a silly mistake! Tap the ONE wrong word!'
        ));

        const tokRow = el(doc, 'div', { className: 'tile-rack' });
        item.wrongTokens.forEach((tok, idx) => {
          const isTarget = fixerSpotted && idx === item.wrongIndex;
          const btn = el(doc, 'button', {
            type: 'button',
            className: 'fixer-token' + (isTarget ? ' is-spotted' : ''),
            disabled: answeredCurrent || fixerSpotted
          }, tok);
          btn.addEventListener('click', () => {
            const res = gamesLogic.checkFixerAnswer(item, { tappedIndex: idx }, { usedHint: showHint, alreadyAnswered: answeredCurrent });
            if (res.ignored) return;
            if (res.foundWrongWord) {
              fixerSpotted = true;
              audio.playSfx('sparkle');
              feedbackOk = false;
              feedback = 'Yes! "' + tok + '" is the silly word! Now pick the fix below!';
            } else {
              audio.playSfx('oops');
              feedbackOk = false;
              feedback = '"' + tok + '" is actually okay! Look for the silly verb or a/an word!';
            }
            render();
          });
          tokRow.appendChild(btn);
        });
        card.appendChild(tokRow);

        if (fixerSpotted && !answeredCurrent) {
          const fixRow = el(doc, 'div', { className: 'choices-grid' });
          for (const fix of item.fixChoices) {
            const btn = el(doc, 'button', { type: 'button', className: 'choice-btn' }, '✨ ' + fix);
            btn.addEventListener('click', () => {
              const res = gamesLogic.checkFixerAnswer(item, { tappedIndex: item.wrongIndex, chosenFix: fix }, { usedHint: showHint, alreadyAnswered: answeredCurrent });
              if (res.ignored) return;
              if (res.solved) markGrammarSolved(item, res.starsAwarded);
              else {
                audio.playSfx('oops');
                feedbackOk = false;
                feedback = 'Not "' + fix + '" — try one of the other magic fixes!';
                render();
              }
            });
            fixRow.appendChild(btn);
          }
          card.appendChild(fixRow);
        }
      }

      if (feedback) {
        const fb = el(doc, 'div', { className: 'feedback-banner ' + (feedbackOk ? 'is-ok' : 'is-try') });
        fb.appendChild(el(doc, 'span', null, feedback));
        if (feedbackOk) {
          const nextBtn = el(doc, 'button', { type: 'button', className: 'btn btn-primary btn-sm' },
            itemIdx + 1 < list.length ? 'Next Challenge →' : 'Play Next Grammar Game →'
          );
          nextBtn.addEventListener('click', () => {
            if (itemIdx + 1 < list.length) {
              loadGrammarItem(activeGame, itemIdx + 1);
            } else {
              const order = ['balloon', 'sorter', 'blocks', 'fixer'];
              const nextGame = order[(order.indexOf(activeGame) + 1) % order.length];
              loadGrammarItem(nextGame, 0);
            }
          });
          fb.appendChild(nextBtn);
        }
        card.appendChild(fb);
      }

      card.appendChild(el(doc, 'div', { className: 'teacher-prompt-box', style: 'text-align:left;' }, '🗣️ Teacher Prompt: ' + item.teacherPrompt));
      container.appendChild(card);
    }

    function resetState() {
      activeGame = 'balloon';
      itemIdx = 0;
      showHint = false;
      feedback = '';
      feedbackOk = false;
      answeredCurrent = false;
      blocksState = null;
      fixerSpotted = false;
    }

    return { render, resetState };
  }

  const exported = {
    mountReadingView,
    mountGrammarView
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.UIReadingGrammar = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
