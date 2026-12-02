// All visible counters and panels are projections of the real voyage state.
(() => {
  const W = window.Wordtide;
  const $ = id => document.getElementById(id);
  const text = (id, value) => { $(id).textContent = value; };
  W.updateUI = state => {
    const shore = W.SHORES[state.shore], direction = W.DIRECTIONS[state.tides % 2];
    document.body.dataset.phase = state.phase;
    text('score', String(state.score).padStart(4, '0'));
    text('combo', `×${(1 + Math.min(8, state.streak) * 0.25).toFixed(2)}`);
    $('combo-bars').innerHTML = Array.from({ length: 8 }, (_, i) => `<i class="${i < state.streak ? 'lit' : ''}"></i>`).join('');
    $('route').innerHTML = W.SHORES.map((s, i) => `<div class="route-stop ${i === state.shore ? 'active' : ''} ${i < state.shoresReached ? 'visited' : ''}"><span>${i < state.shoresReached ? '✓' : '0' + (i + 1)}</span><b>${s.name}</b></div>`).join('');
    text('shore-label', `SHORE 0${state.shore + 1} / 05`); text('sea-title', shore.name);
    text('budget', `${W.WORD_LIMIT - state.log.length} words left`);
    text('compact-target', `${state.score} / ${shore.target} pts`);
    text('shore-name', shore.name); text('shore-story', shore.story);
    text('mission-score', `${state.score} / ${shore.target}`);
    $('mission-fill').style.width = `${Math.min(100, state.score / shore.target * 100)}%`;
    text('challenge', `${shore.count} word${shore.count > 1 ? 's' : ''} of ${shore.length}+ letters`);
    text('challenge-progress', `${Math.min(shore.count, state.shoreLongWords)} / ${shore.count} caught on this shore`);
    const isSurge = state.phase === 'surge';
    text('tide-arrow', isSurge ? state.lastTide.arrow : direction.arrow);
    text('tide-title', isSurge ? `TIDE SURGE ${state.lastTide.direction}` : `NEXT TIDE: ${direction.name}`);
    text('tide-detail', isSurge ? 'Rows are shifting. The anchors hold.' : `Rows slide after ${3 - state.log.length % 3} more word${3 - state.log.length % 3 === 1 ? '' : 's'}`);
    $('tide-panel').classList.toggle('active-surge', isSurge);
    $('tide-dots').innerHTML = [0, 1, 2].map(i => `<i class="${i < state.log.length % 3 || isSurge ? 'lit' : ''}"></i>`).join('');
    $('surge-caption').hidden = !isSurge;
    text('surge-caption', isSurge ? `${state.lastTide.arrow} A NEW SEA OF POSSIBILITIES` : '');
    const selectedWord = W.wordAt(state);
    text('selection', isSurge ? 'Anchors hold. Words await.' : selectedWord || 'Pick a first letter');
    text('selection-caption', isSurge ? `TIDE 0${state.tides} SAILED ${state.lastTide.direction}` : selectedWord ? `${selectedWord.length} LETTERS LINKED` : 'YOUR CATCH');
    const nextStreak = selectedWord.length >= 5 ? state.streak + 1 : 0;
    const points = W.wordPoints(state, state.selected, nextStreak);
    text('preview', isSurge ? state.lastTide.arrow : selectedWord ? `+${points.total}${points.current === 2 ? ' ≈' : ''}` : '—');
    $('selection').classList.toggle('long-selection', selectedWord.length > 10);
    text('feedback', state.feedback); $('feedback').className = `feedback ${state.feedbackType}`;
    text('word-count', String(state.log.length).padStart(2, '0'));
    $('lexicon-list').innerHTML = state.log.length ? [...state.log].reverse().map(item => `<div class="log-word"><div><b>${item.word}</b><small>SHORE 0${item.shore}${item.current ? ' · ≈ ×2' : ''}${item.combo > 1 ? ' · COMBO' : ''}</small></div><strong>+${item.points}</strong></div>`).join('') : '<p class="empty-log">Every voyage begins<br>with a single word.<span>≈</span></p>';
    text('best-word', state.best ? `${state.best.word} · ${state.best.points} pts` : 'Still out at sea');
    text('hints', `${state.hints} / 3`);
    text('hint-note', state.hintPath.length ? 'Click the starred tiles in numbered order.' : 'No timer. Take the scenic route.');
    $('hint').disabled = state.phase !== 'play' || !state.hints;
    $('submit').disabled = state.phase !== 'play'; $('clear').disabled = state.phase !== 'play';
    $('guide').hidden = !state.guide; $('shore-card').hidden = state.guide;
    $('start').hidden = state.phase !== 'title'; $('close-guide').hidden = state.phase === 'title';
    text('seed-label', state.seed);
    $('shore-overlay').hidden = state.phase !== 'arrival';
    if (state.phase === 'arrival') {
      text('arrival-title', `${shore.name}, charted.`);
      text('arrival-copy', `${state.score} points and ${shore.count} length challenge${shore.count > 1 ? 's' : ''} complete. Next: ${W.SHORES[state.shore + 1].name}.`);
    }
    $('end-overlay').hidden = state.phase !== 'end';
    if (state.phase === 'end') {
      text('end-title', state.shoresReached === 5 ? 'The whole sea, in words.' : 'Back to the harbour.');
      text('rank', W.rankVoyage(state)); text('final-score', state.score.toLocaleString('en-US'));
      $('end-stats').innerHTML = [[state.log.length, 'WORDS FOUND'], [`${state.shoresReached}/5`, 'SHORES CHARTED'], [state.tides, 'TIDES SAILED'], [`×${(1 + state.maxStreak * 0.25).toFixed(2)}`, 'BEST COMBO']].map(([v, label]) => `<div><strong>${v}</strong><span>${label}</span></div>`).join('');
      $('breakdown').innerHTML = [['Letter values', state.stats.letters], ['Length bonuses', state.stats.length], ['Combo bonuses', state.stats.combo], ['Current doubles', state.stats.current]].map(([label, value]) => `<div><span>${label}</span><b>+${value}</b></div>`).join('');
      text('end-best', state.best ? `${state.best.word} · ${state.best.points} points` : 'The next word is yours.');
      text('end-message', `${state.hintsUsed} of 3 stars used. ${state.shoresReached === 5 ? 'Every shore has your name on its chart.' : 'Your lexicon stays behind the chart. A fresh voyage awaits.'}`);
    }
    W.paintBoard(state);
  };
})();
