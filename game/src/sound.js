// Optional oscillator notes are made locally, only after the player's sound-button gesture.
(() => {
  const W = window.Wordtide;
  let audio = null;
  W.soundEnabled = false;
  W.toggleSound = () => {
    W.soundEnabled = !W.soundEnabled;
    if (W.soundEnabled && !audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio?.state === 'suspended') audio.resume();
    return W.soundEnabled;
  };
  W.playNote = (type = 'tile', length = 0) => {
    if (!audio || !W.soundEnabled) return;
    const notes = type === 'surge' ? [220, 330, 440, 660] : type === 'success' ? [440, 554, 660] : type === 'error' ? [160, 120] : [330 + length * 45];
    notes.forEach((frequency, i) => {
      const oscillator = audio.createOscillator(), gain = audio.createGain();
      const when = audio.currentTime + i * 0.075;
      oscillator.type = 'sine'; oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, when); gain.gain.linearRampToValueAtTime(0.045, when + 0.015); gain.gain.exponentialRampToValueAtTime(0.001, when + 0.24);
      oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(when); oscillator.stop(when + 0.25);
    });
  };
})();
