// A surge shifts every non-anchor in each row; anchors keep their identity and position.
(() => {
  const W = window.Wordtide;
  W.surgeTide = state => {
    const direction = W.DIRECTIONS[state.tides % 2];
    const before = state.board.map(t => ({ ...t }));
    for (let row = 0; row < 7; row++) {
      const moving = Array.from({ length: 7 }, (_, c) => row * 7 + c).filter(i => !before[i].anchor);
      for (let n = 0; n < moving.length; n++) {
        const source = moving[(n - direction.step + moving.length) % moving.length];
        state.board[moving[n]] = { ...before[source], from: source };
      }
      // The wrapping letter washes out at the incoming edge, replaced from the same seeded bag.
      const incoming = direction.step > 0 ? moving[0] : moving.at(-1);
      state.board[incoming].letter = state.drawLetter();
    }
    state.tides++;
    W.ensurePlayable(state);
    state.lastTide = { direction: direction.name, arrow: direction.arrow, before: before.map(t => t.letter).join(''), after: state.board.map(t => t.letter).join(''), anchors: W.ANCHORS.map(i => ({ index: i, id: state.board[i].id, letter: state.board[i].letter })) };
    state.phase = 'surge';
    state.feedback = `Tide ${state.tides} surges ${direction.name.toLowerCase()}! Anchors hold. A new sea of words.`;
    state.feedbackType = 'surge';
    return state.lastTide;
  };
})();
