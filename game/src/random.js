(() => {
  const W = window.Wordtide;
  W.createRandom = seed => {
    let state = seed | 0;
    return () => {
      state = (state + 0x6d2b79f5) | 0;
      let n = Math.imul(state ^ state >>> 15, 1 | state);
      n = (n + Math.imul(n ^ n >>> 7, 61 | n)) ^ n;
      return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
  };
  W.shuffle = (items, random) => {
    const bag = [...items];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    return bag;
  };
  W.makeLetterBag = random => {
    let bag = [];
    return () => {
      if (!bag.length) bag = W.shuffle('AAAAAAAAAEEEEEEEEEEEEIIIIIIIIIOOOOOOOONNNNNNRRRRRRSSSSSSTTTTTTLLLLUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ'.split(''), random);
      return bag.pop();
    };
  };
})();
