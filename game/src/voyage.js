// The complete voyage: valid guesses, combos, five shore challenges, hints and a final rank.
(() => {
  const W = window.Wordtide;
  W.createVoyage = seed => {
    const random = W.createRandom(seed);
    const state = { seed, random, drawLetter: W.makeLetterBag(random), board: W.createBoard(), phase: 'title', selected: [], used: new Set(), log: [], score: 0, shore: 0, shoresReached: 0, shoreLongWords: 0, streak: 0, maxStreak: 0, tides: 0, hints: 3, hintsUsed: 0, hintPath: [], focus: 0, guide: true, feedback: 'A quiet sea. A thousand possibilities.', feedbackType: '', best: null, lastTide: null, pendingArrival: false, pendingEnd: false, stats: { letters: 0, length: 0, combo: 0, current: 0, errors: 0 } };
    W.ensurePlayable(state);
    return state;
  };
  W.startVoyage = state => { state.phase = 'play'; state.guide = false; state.feedback = 'Link touching letters. Your first shore is waiting.'; };
  W.selectTile = (state, index) => {
    if (state.phase !== 'play') return false;
    const at = state.selected.indexOf(index);
    if (at >= 0) state.selected = state.selected.slice(0, at + 1);
    else if (!state.selected.length || W.neighbors[state.selected.at(-1)].includes(index)) state.selected.push(index);
    else {
      state.feedback = 'That tile is out of reach. Link a touching letter, or clear your path.';
      state.feedbackType = 'error'; return false;
    }
    state.focus = index;
    state.feedbackType = '';
    state.feedback = `${state.selected.length} letter${state.selected.length === 1 ? '' : 's'} linked · diagonals welcome · Enter to catch`;
    const word = W.wordAt(state);
    if (W.DICTIONARY.has(word) && !state.used.has(word)) {
      const points = W.wordPoints(state, state.selected, word.length >= 5 ? state.streak + 1 : 0);
      state.feedback = `${word} is ready to catch · +${points.total} points${points.current === 2 ? ' · CURRENT ×2' : ''}`;
      state.feedbackType = 'success';
    } else if (state.used.has(word)) {
      state.feedback = `${word} is already aboard. Find a fresh word.`;
      state.feedbackType = 'error';
    }
    return true;
  };
  W.rejectWord = (state, message) => {
    state.feedback = message; state.feedbackType = 'error'; state.stats.errors++;
    return { type: 'error' };
  };
  W.catchWord = state => {
    if (state.phase !== 'play') return { type: 'none' };
    const word = W.wordAt(state);
    if (word.length < 3) return W.rejectWord(state, 'Too small a catch. Link at least 3 letters.');
    if (!W.DICTIONARY.has(word)) return W.rejectWord(state, `“${word}” is not in this pocket lexicon. Try another path.`);
    if (state.used.has(word)) return W.rejectWord(state, `“${word}” is already aboard. Find a fresh word.`);
    state.streak = word.length >= 5 ? Math.min(8, state.streak + 1) : 0;
    state.maxStreak = Math.max(state.maxStreak, state.streak);
    const points = W.wordPoints(state, state.selected);
    state.score += points.total;
    state.used.add(word);
    const item = { word, points: points.total, shore: state.shore + 1, current: points.current === 2, combo: points.combo, length: word.length, path: [...state.selected] };
    state.log.push(item);
    if (!state.best || item.points > state.best.points) state.best = item;
    state.stats.letters += points.letters;
    state.stats.length += points.length;
    const ordinary = points.letters + points.length;
    const withCombo = Math.round(ordinary * points.combo);
    state.stats.combo += withCombo - ordinary;
    state.stats.current += points.total - withCombo;
    if (word.length >= W.SHORES[state.shore].length) state.shoreLongWords++;
    for (const i of state.selected) if (!state.board[i].anchor) state.board[i].letter = state.drawLetter();
    state.selected = []; state.hintPath = [];
    state.feedback = `${word} +${points.total} · ${points.current === 2 ? 'current ×2 · ' : ''}${points.combo.toFixed(2)}× combo. Beautiful catch!`;
    state.feedbackType = 'success';
    const shore = W.SHORES[state.shore];
    if (state.score >= shore.target && state.shoreLongWords >= shore.count) {
      state.shoresReached++;
      if (state.shore === 4) state.pendingEnd = true;
      else state.pendingArrival = true;
    }
    if (state.log.length >= W.WORD_LIMIT) state.pendingEnd = true;
    W.ensurePlayable(state);
    if (state.log.length % 3 === 0) { W.surgeTide(state); return { type: 'surge', word, points }; }
    W.settleVoyage(state);
    return { type: state.phase, word, points };
  };
  W.settleVoyage = state => {
    if (state.pendingEnd) { state.phase = 'end'; state.guide = false; }
    else if (state.pendingArrival) state.phase = 'arrival';
    else state.phase = 'play';
  };
  W.nextShore = state => {
    if (state.phase !== 'arrival') return;
    state.shore++; state.shoreLongWords = 0; state.pendingArrival = false; state.phase = 'play';
    W.ensurePlayable(state);
    state.feedback = `${W.SHORES[state.shore].name} ahead. A new length challenge awaits.`;
    state.feedbackType = 'success';
  };
  W.useHint = state => {
    if (state.phase !== 'play') return;
    if (!state.hints) { state.feedback = 'Your three stars are spent. Trust your own eye.'; state.feedbackType = 'error'; return; }
    const goal = W.SHORES[state.shore];
    const options = W.findWords(state.board, state.used).sort((a, b) => {
      const aGoal = a.word.length >= goal.length ? 1000 : 0;
      const bGoal = b.word.length >= goal.length ? 1000 : 0;
      return bGoal + W.wordPoints(state, b.path, state.streak + 1).total - aGoal - W.wordPoints(state, a.path, state.streak + 1).total || a.word.localeCompare(b.word);
    });
    if (!options.length) return;
    state.hints--; state.hintsUsed++; state.selected = []; state.hintPath = options[0].path;
    state.feedback = `The stars spell ${options[0].word}. Follow the numbered path.`;
    state.feedbackType = 'hint';
  };
  W.rankVoyage = state => state.shoresReached === 5 ? 'MASTER OF THE WORDTIDE' : state.score >= 1000 ? 'DEEPWATER WORDSMITH' : state.score >= 500 ? 'KEEPER OF CURRENTS' : state.score >= 200 ? 'COASTAL CARTOGRAPHER' : 'BRIGHT-EYED DECKHAND';
})();
