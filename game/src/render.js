// The only canvas is scenery. Letters, controls, rules and feedback are accessible DOM elements.
(() => {
  const W = window.Wordtide;
  W.startWaves = canvas => {
    const context = canvas.getContext('2d');
    let width, height;
    function resize() { width = canvas.width = innerWidth; height = canvas.height = innerHeight; }
    resize(); window.addEventListener('resize', resize);
    function frame(time) {
      const t = time / 6000;
      context.clearRect(0, 0, width, height);
      for (let line = 0; line < 13; line++) {
        context.beginPath();
        for (let x = -10; x <= width + 10; x += 12) {
          const y = height * 0.38 + line * 45 + Math.sin(x / 150 + t + line * 0.6) * (14 + line * 2);
          if (x === -10) context.moveTo(x, y); else context.lineTo(x, y);
        }
        context.strokeStyle = `rgba(118,186,181,${0.045 + line * 0.003})`; context.lineWidth = 1; context.stroke();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };
  W.paintBoard = state => {
    const board = document.getElementById('board');
    board.replaceChildren();
    state.board.forEach((tile, i) => {
      const selected = state.selected.indexOf(i), hint = state.hintPath.indexOf(i);
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'tile' + (tile.anchor ? ' anchor' : '') + (tile.current ? ' current' : '') + (selected >= 0 ? ' selected' : '') + (hint >= 0 ? ' hinted' : '') + (state.focus === i ? ' cursor' : '');
      button.dataset.index = String(i);
      button.setAttribute('aria-label', `${tile.letter}, row ${Math.floor(i / 7) + 1} column ${i % 7 + 1}${tile.anchor ? ', fixed anchor' : ''}${tile.current ? ', double current' : ''}`);
      button.setAttribute('aria-pressed', String(selected >= 0));
      button.tabIndex = state.focus === i ? 0 : -1;
      const letter = document.createElement('span'); letter.className = 'letter'; letter.textContent = tile.letter;
      const value = document.createElement('small'); value.className = 'value'; value.textContent = W.VALUES[tile.letter];
      button.append(letter, value);
      if (tile.anchor || tile.current) { const mark = document.createElement('span'); mark.className = 'tile-mark'; mark.textContent = tile.anchor ? '⚓' : '≈'; button.append(mark); }
      if (selected >= 0 || hint >= 0) { const order = document.createElement('span'); order.className = 'order'; order.textContent = (selected >= 0 ? selected : hint) + 1; button.append(order); }
      if (state.phase === 'surge' && !tile.anchor) {
        button.classList.add('surging');
        const distance = Math.max(-2, Math.min(2, tile.from % 7 - i % 7));
        button.style.setProperty('--drift', `${distance * 68}px`);
      }
      board.append(button);
    });
    // Straight DOM connectors communicate the selected path without a second canvas.
    state.selected.slice(1).forEach((index, n) => {
      const previous = state.selected[n];
      const x = previous % 7, y = Math.floor(previous / 7), dx = index % 7 - x, dy = Math.floor(index / 7) - y;
      const line = document.createElement('i'); line.className = 'path-link';
      line.style.left = `${(x + 0.5) / 7 * 100}%`; line.style.top = `${(y + 0.5) / 7 * 100}%`;
      line.style.width = `${Math.hypot(dx, dy) / 7 * 100}%`; line.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
      board.append(line);
    });
  };
})();
