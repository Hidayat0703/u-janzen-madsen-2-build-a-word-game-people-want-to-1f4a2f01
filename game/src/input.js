// Real pointer and keyboard actions share the same rules. No screenshot-only state mutation.
(() => {
  const W = window.Wordtide;
  W.bindInput = controls => {
    const $ = id => document.getElementById(id);
    $('board').addEventListener('click', event => {
      const tile = event.target.closest('[data-index]');
      if (tile) controls.select(Number(tile.dataset.index));
    });
    for (const [id, action] of [['start', 'start'], ['submit', 'submit'], ['clear', 'clear'], ['hint', 'hint'], ['continue', 'continue'], ['restart', 'restart'], ['help', 'help'], ['close-guide', 'help'], ['sound', 'sound']]) $(id).addEventListener('click', () => controls[action]());
    window.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.repeat) return;
      const s = controls.state();
      if (event.code === 'Enter') {
        event.preventDefault();
        if (s.phase === 'title') controls.start();
        else if (s.phase === 'arrival') controls.continue();
        else if (s.phase === 'end') controls.restart();
        else controls.submit();
      } else if (event.code === 'Escape') { event.preventDefault(); controls.clear(); }
      else if (event.code === 'Backspace') { event.preventDefault(); controls.undo(); }
      else if (event.code === 'KeyH') { event.preventDefault(); controls.hint(); }
      else if (event.code === 'Space') { event.preventDefault(); controls.select(s.focus); }
      else if (event.code.startsWith('Arrow') && s.phase === 'play') {
        event.preventDefault();
        const dr = event.code === 'ArrowDown' ? 1 : event.code === 'ArrowUp' ? -1 : 0;
        const dc = event.code === 'ArrowRight' ? 1 : event.code === 'ArrowLeft' ? -1 : 0;
        s.focus = Math.max(0, Math.min(6, Math.floor(s.focus / 7) + dr)) * 7 + Math.max(0, Math.min(6, s.focus % 7 + dc));
        controls.render();
      }
    });
  };
})();
