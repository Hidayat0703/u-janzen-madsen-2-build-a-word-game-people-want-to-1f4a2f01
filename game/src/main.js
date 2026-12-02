// Boot a deterministic voyage; every change flows through real input and the same rules.
(() => {
  const W = window.Wordtide;
  const supplied = Number(new URLSearchParams(location.search).get('seed'));
  const seed = Number.isInteger(supplied) && supplied > 0 ? supplied : W.DEFAULT_SEED;
  let state = W.createVoyage(seed);
  let tideTimer = null;
  const render = () => W.updateUI(state);
  const controls = {
    state: () => state, render,
    start() { if (state.phase !== 'title') return; W.startVoyage(state); render(); },
    select(index) { if (W.selectTile(state, index)) W.playNote('tile', state.selected.length); render(); },
    clear() { if (state.phase !== 'play') return; state.selected = []; state.feedback = 'A fresh path. Find the word only you can see.'; state.feedbackType = ''; render(); },
    undo() { if (state.phase !== 'play') return; state.selected.pop(); state.feedback = 'One letter back. Keep your bearings.'; state.feedbackType = ''; render(); },
    submit() {
      const result = W.catchWord(state);
      if (result.type === 'none') return;
      W.playNote(result.type === 'error' ? 'error' : result.type === 'surge' ? 'surge' : 'success');
      render();
      if (result.type === 'surge') {
        clearTimeout(tideTimer);
        tideTimer = setTimeout(() => { W.settleVoyage(state); render(); }, 1900);
      }
    },
    hint() { W.useHint(state); render(); },
    continue() { W.nextShore(state); render(); },
    restart() { clearTimeout(tideTimer); state = W.createVoyage(seed); W.startVoyage(state); render(); },
    help() { if (state.phase !== 'play') return; state.guide = !state.guide; render(); },
    sound() { const enabled = W.toggleSound(); document.getElementById('sound').innerHTML = `♪<small>${enabled ? 'ON' : 'OFF'}</small>`; document.getElementById('sound').setAttribute('aria-label', enabled ? 'Disable sound' : 'Enable sound'); W.playNote(); }
  };
  W.bindInput(controls);
  W.startWaves(document.getElementById('waves'));
  window.wordtideSnapshot = () => W.snapshot(state);
  render();
})();
