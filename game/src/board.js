// Adjacency, dictionary path search and the seeded supply of playable letters.
(() => {
  const W = window.Wordtide;
  W.neighbors = Array.from({ length: 49 }, (_, i) => {
    const result = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const r = Math.floor(i / 7) + dr, c = i % 7 + dc;
      if ((dr || dc) && r >= 0 && r < 7 && c >= 0 && c < 7) result.push(r * 7 + c);
    }
    return result;
  });
  W.createBoard = () => 'HARBORSTIDESEACORALSTANCHORSPEARLEDSHELTERSEABIRD'.split('').map((letter, i) => ({ id: i, letter, anchor: W.ANCHORS.includes(i), current: W.CURRENTS.includes(i), from: i }));
  W.findWords = (board, used = new Set()) => {
    const found = new Map();
    const visited = new Set();
    const path = [];
    function visit(index, parent) {
      const node = parent[board[index].letter];
      if (!node) return;
      visited.add(index); path.push(index);
      if (node.word && !used.has(node.word) && !found.has(node.word)) found.set(node.word, [...path]);
      if (path.length < 12) for (const next of W.neighbors[index]) if (!visited.has(next)) visit(next, node);
      visited.delete(index); path.pop();
    }
    for (let i = 0; i < 49; i++) visit(i, W.TRIE);
    return [...found].map(([word, path]) => ({ word, path }));
  };
  W.plantWord = (board, word, random) => {
    // Walk a genuine adjacent path; immutable anchor letters can only be reused as themselves.
    let budget = 4000;
    function walk(path) {
      if (--budget < 0) return null;
      if (path.length === word.length) return path;
      const choices = path.length ? W.neighbors[path.at(-1)] : Array.from({ length: 49 }, (_, i) => i);
      for (const i of W.shuffle(choices, random)) {
        if (path.includes(i) || board[i].anchor && board[i].letter !== word[path.length]) continue;
        const result = walk([...path, i]);
        if (result) return result;
      }
      return null;
    }
    const path = walk([]);
    if (path) path.forEach((i, n) => { if (!board[i].anchor) board[i].letter = word[n]; });
    return path;
  };
  W.ensurePlayable = state => {
    const needed = W.SHORES[state.shore].length;
    let found = W.findWords(state.board, state.used);
    if (found.some(f => f.word.length >= Math.max(needed, 8)) && found.length >= 18) return;
    const candidates = W.shuffle(W.SEA_WORDS.filter(w => !state.used.has(w) && w.length >= Math.max(needed, 8)), state.random);
    if (candidates.length) W.plantWord(state.board, candidates[0], state.random);
    found = W.findWords(state.board, state.used);
    if (found.length < 18) {
      const shorter = W.shuffle(W.SEA_WORDS.filter(w => !state.used.has(w) && w.length <= 7), state.random);
      if (shorter.length) W.plantWord(state.board, shorter[0], state.random);
    }
    // The second path may cross the first: recheck the actual board before exposing it.
    if (!W.findWords(state.board, state.used).some(f => f.word.length >= needed) && candidates.length) W.plantWord(state.board, candidates[0], state.random);
  };
  W.wordAt = (state, path = state.selected) => path.map(i => state.board[i].letter).join('');
  W.wordPoints = (state, path, streak = state.streak) => {
    const letters = path.reduce((total, i) => total + W.VALUES[state.board[i].letter], 0);
    const length = Math.max(0, path.length - 2) * 3;
    const combo = 1 + Math.min(8, streak) * 0.25;
    const current = path.some(i => state.board[i].current) ? 2 : 1;
    return { letters, length, combo, current, total: Math.round((letters + length) * combo * current) };
  };
})();
