// Read-only observations for reproducible real-input playtests. No setters or staged scenes.
(() => {
  const W = window.Wordtide;
  W.snapshot = state => ({
    phase: state.phase, seed: state.seed, score: state.score, shore: state.shore,
    shoresReached: state.shoresReached, shoreLongWords: state.shoreLongWords,
    streak: state.streak, maxStreak: state.maxStreak, tides: state.tides,
    hints: state.hints, hintsUsed: state.hintsUsed, hintPath: [...state.hintPath],
    selected: [...state.selected], focus: state.focus, guide: state.guide,
    board: state.board.map(tile => ({ ...tile })), log: state.log.map(word => ({ ...word, path: [...word.path] })),
    best: state.best ? { ...state.best } : null, stats: { ...state.stats },
    feedback: state.feedback, lastTide: state.lastTide ? structuredClone(state.lastTide) : null,
    goal: { ...W.SHORES[state.shore] }, rank: W.rankVoyage(state),
    playable: W.findWords(state.board, state.used).map(item => ({ ...item, score: W.wordPoints(state, item.path, item.word.length >= 5 ? state.streak + 1 : 0).total }))
  });
})();
