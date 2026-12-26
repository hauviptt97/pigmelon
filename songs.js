// The tunes of Pigmelon, read by music.js. Numbers are steps of the scale, ' an octave up, - holds, . rests, | bar.
const SONGS = {
  garden: { // the garden: a thumb piano on a sunny morning
    bpm: 100, key: 65, swing: .12, lead: ['kalimba', 'flute', 'bell'], form: ['I', 'A', 'A+', 'B', 'A'],
    parts: {
      I: { ch: '1 4', mel: '. . . . . . . . | . . . . . . . .' },
      A: { ch: '1 5 6 4 1 5 4 1', mel: "3 . 5 - 1' - 5 - | 2' - 7 - 5 - . 5 | 6 . 1' - 3' - 1' - | 6 - - - 4 - 5 - | 3 . 5 - 1' - 5 - | 2' - 3' - 2' - 7 - | 1' - 6 - 4 - 6 - | 1' - - - - - . ." },
      B: { ch: '4 5 3 6 2 5 1 1', mel: "1' - 4' - 1' - 6 - | 2' - - 7 5 - 7 - | 7 - 3' - 2' - 7 - | 1' - - 6 3 - 6 - | 6 - 2' - 1' - 6 - | 7 - 1' - 2' - 5 - | 3' - - 2' 1' - 5 - | 1' - - - . . . ." },
    },
    comp: { ins: 'pluck', pat: '0 . 1 2 . 1 2 .', oct: 0, v: .06, len: 1.6 }, pad: { ins: 'soft', v: .014 }, bass: { pat: '0 . . . 5 . . .', v: .2, len: 2.4 },
    drums: { kick: 'x.......x.......', shake: 'o.x.o.x.o.x.o.xo', block: '......x.....x...' },
  },
  trip: { // the hill trip: a brisk walk with a rucksack
    bpm: 116, key: 62, sing: 12, swing: .08, lead: ['marimba', 'reed', 'kalimba'], form: ['I', 'A', 'B', 'A+', 'B'],
    parts: {
      I: { ch: '1 5', mel: '. . . . . . . . | . . . . . . . .' },
      A: { ch: '1 1 4 5 1 6 2 5', mel: "1 1 3 5 - 3 5 - | 1' - 5 - 3 - . 5 | 6 6 1' 6 - 4 6 - | 5 - 7 - 2' - . . | 1' 1' 5 3 - 5 1' - | 6 - 1' - 3' - . 1' | 2' - 1' - 6 - 4 - | 5 - 6 - 7 - 2' -" },
      B: { ch: '4 5 3 6 4 5 1 1', mel: "1' - - 6 4 - 6 - | 2' - - 7 5 - 7 - | 3' - - 7 5 - 7 - | 1' - - - 6 - 5 - | 4 - 6 - 1' - 6 - | 7 - 2' - 7 - 5 - | 1' - - 5 3 - 5 - | 1' - - - . . . ." },
    },
    comp: { ins: 'pizz', pat: '. . x . . . x .', oct: 0, v: .06 }, arp: { ins: 'kalimba', pat: '. 2 . 1 . 2 . 3', oct: 12, v: .022, from: .9 }, bass: { pat: '0 . . . 5 . . 0', v: .21, len: 1.8 },
    drums: { kick: 'x...x...x...x..x', snare: '..o...o...o...oo', shake: 'xoxoxoxoxoxoxoxo' },
  },
  basket: { // the fruit basket: a small waltz
    bpm: 132, key: 60, sing: 12, steps: 6, beats: 3, lead: ['bell', 'marimba', 'flute'], form: ['I', 'A', 'B', 'A+', 'B+'],
    parts: {
      I: { ch: '1 5', mel: '. . . . . . | . . . . . .' },
      A: { ch: '1 4 5 1 6 2 5 1', mel: "5 - 3 - 5 - | 6 - - - 4 - | 7 - 5 - 7 - | 1' - - - 5 - | 1' - 6 - 1' - | 2' - - - 6 - | 7 - 2' - 5 - | 1' - - - . ." },
      B: { ch: '4 1 5 6 4 1 5 1', mel: "1' 6 4 6 1' - | 5 3 1 3 5 - | 2' 7 5 7 2' - | 1' - 3' - 1' - | 4' - 1' - 6 - | 3' - 1' - 5 - | 2' - 7 - 5 - | 1' - - - . ." },
    },
    comp: { ins: 'pluck', pat: '. . x . x .', oct: 0, v: .05 }, pad: { ins: 'soft', v: .012 }, bass: { pat: '0 . . . . .', v: .21, len: 3 },
    drums: { kick: 'o...........', brush: '..x.x...x.x.' },
  },
};
