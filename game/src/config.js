(() => {
  const W = window.Wordtide = {};
  W.SIZE = 7;
  W.WORD_LIMIT = 30;
  W.DEFAULT_SEED = 1407;
  W.SHORES = [
    { name: 'Saltglass Bay', target: 80, length: 5, count: 1, story: 'Where small words learn to sail.' },
    { name: 'Coral Reach', target: 250, length: 6, count: 1, story: 'Longer catches hide among the coral.' },
    { name: 'Whisper Shoal', target: 520, length: 6, count: 2, story: 'Keep your long-word rhythm alive.' },
    { name: 'Stormbreak Sound', target: 900, length: 7, count: 2, story: 'Hold your anchors. Read the currents.' },
    { name: 'Dawnlight Isle', target: 1400, length: 8, count: 1, story: 'One magnificent word. One last horizon.' }
  ];
  W.VALUES = Object.fromEntries('AEILNORSTU'.split('').map(c => [c, 1]));
  for (const [letters, value] of [['DG', 2], ['BCMP', 3], ['FHVWY', 4], ['K', 5], ['JX', 8], ['QZ', 10]]) {
    for (const c of letters) W.VALUES[c] = value;
  }
  W.DIRECTIONS = [{ name: 'EAST', arrow: '→', step: 1 }, { name: 'WEST', arrow: '←', step: -1 }];
  W.ANCHORS = [9, 24, 39];
  W.CURRENTS = [2, 12, 20, 28, 43, 47];
  W.SEA_WORDS = ['SEASHELL', 'STARFISH', 'SUNLIGHT', 'SEABIRDS', 'SAILBOAT', 'TREASURE', 'DRIFTWOOD', 'SHORELINE', 'HORIZONS', 'WILDFLOWER', 'DAYLIGHT', 'SHELTER', 'HARBORS', 'CURRENT', 'CAPTAIN', 'ANCHORS', 'JOURNEY', 'ISLANDS', 'MORNING', 'WHISPER', 'CRYSTAL', 'THUNDER', 'FEATHER', 'GARDENS', 'SPARKLE', 'FLOWERS', 'LANTERN', 'WONDERS', 'BREEZES', 'CORALS', 'PEARLS', 'WAVES', 'TIDES', 'SAILS', 'STARS'];
})();
