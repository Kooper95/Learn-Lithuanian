// The Letters and Songs tabs (docs/extras.js): what they teach. The audio for every Lithuanian string here is
// made by tools/make_extras_audio.py (Microsoft's Lithuanian voices: Leonas, and Ona for the songs).
// After changing anything here, run:   python tools/make_extras_audio.py

// Letters: [letter, its name (what the voice says), the sound for an English speaker, [[word, meaning], ...]]
window.ALPHABET = [
  {
    key: 'vowels', title: 'The short vowels',
    note: 'Lithuanian is written almost exactly as it is said. Every letter is said, and always the same way. These five vowels are short; y is the long i, like ee in see.',
    items: [
      ['A', 'a', 'a as in father, but short', [['labas', 'hi'], ['ačiū', 'thank you']]],
      ['E', 'e', 'a as in cat, with the mouth open', [['ežeras', 'a lake'], ['metai', 'a year']]],
      ['I', 'i', 'i as in bit', [['ir', 'and'], ['pilis', 'a castle']]],
      ['Y', 'y', 'ee as in see, long (the "long i")', [['yra', 'there is; is'], ['vyras', 'a man; a husband']]],
      ['O', 'o', 'o as in more, mostly long', [['oras', 'the weather; the air'], ['obuolys', 'an apple']]],
      ['U', 'u', 'u as in put, short', [['upė', 'a river'], ['su', 'with']]],
    ],
  },
  {
    key: 'marked', title: 'Vowels with a tail, a dot or a line',
    note: 'The little tail (ą, ę, į, ų) once meant a nasal vowel. Today it only means the vowel is long. ė is a long, closed e, and ū a long u.',
    items: [
      ['Ą', 'nosinė a', 'a as in father, long', [['ąžuolas', 'an oak'], ['žąsis', 'a goose']]],
      ['Ę', 'nosinė e', 'a as in cat, long', [['pavargęs', 'tired (a man)'], ['tęsti', 'to continue']]],
      ['Ė', 'ė', 'a long, closed e, like the a in late but without the y at the end', [['mėsa', 'meat'], ['tėvas', 'a father']]],
      ['Į', 'nosinė i', 'ee as in see, long: the same sound as y', [['į', 'into; to'], ['įėjimas', 'an entrance']]],
      ['Ų', 'nosinė u', 'oo as in food, long', [['lietuvių', 'of the Lithuanians'], ['vaikų', 'of the children']]],
      ['Ū', 'ilgoji u', 'oo as in food, long', [['ačiū', 'thank you'], ['jūra', 'the sea']]],
    ],
  },
  {
    key: 'easy', title: 'Consonants you know',
    note: 'These sound much as in English. Say p, t and k without a puff of air, and roll the r. Before i, e, ė and the y sound, consonants go soft, as if a little y followed: čia, šiandien.',
    items: [
      ['B', 'bė', 'b as in bed', [['batai', 'shoes'], ['bankas', 'a bank']]],
      ['D', 'dė', 'd as in dog', [['diena', 'a day'], ['duona', 'bread']]],
      ['F', 'ef', 'f as in fun (only in borrowed words)', [['telefonas', 'a phone'], ['fotografija', 'a photo']]],
      ['G', 'gė', 'g as in go, never as in gem', [['geras', 'good'], ['gatvė', 'a street']]],
      ['H', 'ha', 'h as in hat (only in borrowed words)', [['humoras', 'humour'], ['harmonija', 'harmony']]],
      ['K', 'ka', 'k, without a puff of air', [['kava', 'coffee'], ['kur', 'where']]],
      ['L', 'el', 'l; hard and dark before a, o, u, soft before i and e', [['laikas', 'time'], ['lietus', 'rain']]],
      ['M', 'em', 'm as in me', [['mama', 'mum'], ['miestas', 'a city']]],
      ['N', 'en', 'n as in no', [['namas', 'a house'], ['ne', 'no']]],
      ['P', 'pė', 'p, without a puff of air', [['pienas', 'milk'], ['prašom', 'please; here you are']]],
      ['R', 'er', 'a rolled r, as in Spanish or Italian', [['rytas', 'the morning'], ['ranka', 'a hand']]],
      ['S', 'es', 's as in sun, never z', [['sūris', 'cheese'], ['sesuo', 'a sister']]],
      ['T', 'tė', 't, without a puff of air', [['taip', 'yes'], ['tu', 'you (to a friend)']]],
      ['V', 'vė', 'v as in very', [['vanduo', 'water'], ['vakaras', 'the evening']]],
      ['Z', 'zė', 'z as in zoo', [['zuikis', 'a hare'], ['zoologijos sodas', 'a zoo']]],
    ],
  },
  {
    key: 'new', title: 'Consonants that are new',
    note: 'The little hat (č, š, ž) turns a sound into its hushing partner: c is ts, č is ch. j is always the y of yes.',
    items: [
      ['C', 'cė', 'ts as in cats', [['cukrus', 'sugar'], ['centras', 'the centre']]],
      ['Č', 'čė', 'ch as in church', [['čia', 'here'], ['ačiū', 'thank you']]],
      ['Š', 'eš', 'sh as in shop', [['šuo', 'a dog'], ['šiandien', 'today']]],
      ['Ž', 'žė', 's as in pleasure', [['žmogus', 'a person'], ['žiema', 'winter']]],
      ['J', 'jot', 'y as in yes', [['jūs', 'you (politely)'], ['jis', 'he']]],
      ['CH', 'cha', 'ch as in the Scottish loch', [['choras', 'a choir'], ['chemija', 'chemistry']]],
      ['DŽ', 'dž', 'j as in jam', [['džiaugsmas', 'joy'], ['džinsai', 'jeans']]],
      ['DZ', 'dz', 'ds as in kids', [['dzūkas', 'a man from Dzūkija, in the south']]],
    ],
  },
  {
    key: 'pairs', title: 'Vowel pairs',
    note: 'Two vowels together glide into one syllable. ie and uo are the ones English speakers miss: say them as one quick sound, not two.',
    items: [
      ['AI', 'ai', 'like eye', [['laikas', 'time'], ['taip', 'yes']]],
      ['AU', 'au', 'like ow in now', [['draugas', 'a friend'], ['auksas', 'gold']]],
      ['EI', 'ei', 'like ay in day', [['eiti', 'to go'], ['reikia', 'it is needed']]],
      ['IE', 'ie', 'ee gliding into a short e: ye-a, in one beat', [['pienas', 'milk'], ['diena', 'a day']]],
      ['UI', 'ui', 'like ooey, in one beat', [['muilas', 'soap'], ['zuikis', 'a hare']]],
      ['UO', 'uo', 'oo gliding into o: wo, in one beat', [['šuo', 'a dog'], ['duona', 'bread']]],
    ],
  },
];

// Read: short phrases from the course, to read aloud once you know the letters.
window.READ = [
  ['Labas!', 'Hi!'],
  ['Laba diena.', 'Good afternoon.'],
  ['Ačiū.', 'Thank you.'],
  ['Prašom.', "Please; you're welcome."],
  ['Atsiprašau.', 'Excuse me; sorry.'],
  ['Taip. Ne.', 'Yes. No.'],
  ['Kaip sekasi?', 'How are things?'],
  ['Gerai, ačiū.', 'Fine, thanks.'],
  ['Aš studentas.', "I'm a student (a man)."],
  ['Aš studentė.', "I'm a student (a woman)."],
  ['Ar jūs kalbate angliškai?', 'Do you speak English?'],
  ['Aš truputį kalbu lietuviškai.', 'I speak a little Lithuanian.'],
  ['Kur yra stotis?', 'Where is the station?'],
  ['Viso gero!', 'Goodbye!'],
  ['Iki pasimatymo!', 'See you!'],
];

// Songs: lines [Lithuanian, English]; words: key words [Lithuanian, English]; sung: where to hear it sung.
window.SONGS_LT = [
  {
    id: 'greetings', title: 'Labas rytas', titleEn: 'Good morning',
    about: 'A short chant written for this course: the greetings for every part of the day. Say each line back in the pause, then clap along.',
    lines: [
      ['Labas rytas, labas rytas!', 'Good morning, good morning!'],
      ['Laba diena, laba diena!', 'Good afternoon, good afternoon!'],
      ['Labas vakaras, vakaras!', 'Good evening, evening!'],
      ['Labanakt, labanakt!', 'Good night, good night!'],
      ['Ačiū, ačiū! Iki, iki!', 'Thanks, thanks! Bye, bye!'],
    ],
    words: [['rytas', 'the morning'], ['diena', 'a day'], ['vakaras', 'the evening'], ['labanakt', 'good night'], ['iki', 'bye; until']],
  },
  {
    id: 'roosters', title: 'Du gaideliai', titleEn: 'Two little roosters',
    about: 'A folk song every Lithuanian child knows, often sung as a round. Here is the first verse.',
    lines: [
      ['Du gaideliai, du gaideliai', 'Two little roosters, two little roosters'],
      ['Baltus žirnius kūlė.', 'were threshing white peas.'],
      ['Dvi vištelės, dvi vištelės', 'Two little hens, two little hens'],
      ['Į malūną nešė.', 'carried them to the mill.'],
    ],
    words: [['du', 'two (with a masculine word)'], ['dvi', 'two (with a feminine word)'], ['gaidelis', 'a little rooster'], ['vištelė', 'a little hen'], ['baltas', 'white'], ['malūnas', 'a mill']],
    sung: 'Du gaideliai daina',
  },
  {
    id: 'anthem', title: 'Tautiška giesmė', titleEn: 'The national anthem',
    about: "Lithuania's national anthem, words and music by Vincas Kudirka (1898). Here are its first and last verses. The last two lines, Vardan tos Lietuvos vienybė težydi, are known by every Lithuanian.",
    lines: [
      ['Lietuva, Tėvyne mūsų,', 'Lithuania, our homeland,'],
      ['Tu didvyrių žeme,', 'you land of heroes,'],
      ['Iš praeities Tavo sūnūs', 'from the past may your sons'],
      ['Te stiprybę semia.', 'draw their strength.'],
      ['Tegul meilė Lietuvos', 'May the love of Lithuania'],
      ['Dega mūsų širdyse,', 'burn in our hearts,'],
      ['Vardan tos Lietuvos', 'in the name of that Lithuania'],
      ['Vienybė težydi!', 'may unity flourish!'],
    ],
    words: [['Lietuva', 'Lithuania'], ['tėvynė', 'a homeland'], ['mūsų', 'our'], ['meilė', 'love'], ['širdis', 'a heart'], ['vienybė', 'unity']],
    sung: 'Tautiška giesmė',
  },
];
