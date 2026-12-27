# Lithuanian Audio Course

An audio course in spoken Lithuanian, taught in the style of the Pimsleur method.

- **238 lessons:** Starter Lessons S1–S3, then Lessons 11–245.
- **25–41 minutes each**, about 120 hours in all.
- **From your first words to the A1 (breakthrough) level**, with one story running through the whole course.

You only listen and speak. There is nothing to read and nothing to write.

---

## Contents

- [The website](#the-website)
- [Where to start](#where-to-start)
- [How to study](#how-to-study)
- [The textbook](#the-textbook)
- [Course structure](#course-structure)
- [The files](#the-files)
- [Questions](#questions)
- [Disclaimer](#disclaimer)
- [Licence](#licence)

---

## The website

The lessons can be played on a website made for this course: **https://kooper95.github.io/Learn-Lithuanian/**
It plays the same MP3 files, and keeps to the rules in [How to study](#how-to-study):

- **Today** tells you which lesson to do: one new lesson a day; the same lesson again if you got less than about 80 %
  right (it asks at the end of each lesson); and your last lesson again after a few days off.
- **The player** remembers where you stopped, has ↺ 10 s and ↻ 10 s buttons for when a pause is too short, a speed
  control, and works from a phone's lock screen.
- **Lessons** lists all 238 in order, by chapter, with the practice lessons marked; **Progress** shows your streak,
  hours listened and each chapter.
- **Offline**: save the next lessons to your phone and listen without a connection.
- For women learners, it shows the feminine forms (see [A note for women learning](#a-note-for-women-learning)).
- **Your progress** is saved on your device, with a backup file to move it to another one (More › Sync).
- **Sync between devices** (off until it is set up): each learner gets a personal link, and every device that opens it
  shares the same progress, live. To switch it on, deploy the small Cloudflare Worker in `worker/` (`npm install`, then
  `npx wrangler deploy`; the free plan is enough) and put its address in `SYNC_URL` in `docs/app.js`.

- **Letters** (optional): the 32 letters of the Lithuanian alphabet and the vowel pairs, each with its sound for an
  English speaker and two words to hear, quick practice cards, and **Read**: phrases from the lessons to read aloud.
- **Songs** (optional): a greetings chant, the folk song *Du gaideliai* and the national anthem, taught line by line:
  hear a line, say it back in the pause, hear it again.

The lessons themselves still have no transcripts. The Letters and Songs content is in `docs/extras-data.js`; its
recordings (Microsoft's Leonas and Ona voices) are made by `python tools/make_extras_audio.py`.

**How it's published:** GitHub Pages, from branch `main`. The app itself is in `docs/`; it streams the audio straight from
this repository's MP3 files (raw.githubusercontent.com), which works however Pages is set. To switch it on: Settings › Pages › Deploy from a branch › `main`, folder `/docs`.
Pages can publish either the root folder or `/docs`: with the root, the `index.html` and `404.html` at the top send visitors and personal links on to
`docs/`, so both work. After adding or changing lessons, run `python tools/make_lessons.py`.

---

## Where to start

| If you… | Start with |
| --- | --- |
| have done the first 10 Pimsleur Lithuanian lessons (sold on Audible) | **Lesson 11** |
| have not done them, or don't want to | **S1 → S2 → S3**, then **Lesson 11** |

**Why the numbers start at 11.** The course was written to carry on straight after the first 10 Pimsleur Lithuanian lessons, so its first lesson is Lesson 11. You don't need the Pimsleur lessons, though. The three starter lessons teach what Lesson 11 onwards takes for granted:

- greetings and goodbyes;
- "do you speak Lithuanian?", "I understand", "I know";
- here and there, where people are, "at my place" and "at your place".

The numbering looks odd as a result, but nothing is missing: there is no Lesson 1–10 here on purpose. With S1–S3 in place, the course stands on its own. It needs no other course, app or book.

---

## How to study

The method works when you keep to a few simple rules.

1. **Speak out loud, every time.** When you are asked to say something, say it aloud in the pause, before the speaker gives the answer. Answering in your head doesn't count: you are training your mouth as well as your memory. If a pause is too short, pause the player and finish your answer.

2. **Don't write anything down.** No notes, no word lists, no looking things up during a lesson. The course works through your ears, and it brings every word back at the right time, so you don't need notes. Seeing the spelling too early also pulls your pronunciation towards the letters. That is why the lesson scripts are not published here.

3. **One new lesson per day.** Your memory needs a night's sleep between new lessons. You can repeat the day's lesson, or go back and revise an older one, as often as you like. But never start more than **one new lesson** in a day.

4. **Answer, then listen.** Mistakes are part of the method. Say your answer, listen to the model, and if yours was different, say the model's version once more.

5. **Repeat a lesson when you need to.** If you got much less than about 80 % right, do the same lesson again the next day before going on. Repeating lessons is normal, especially in the later chapters.

6. **Give it your full attention.** Choose a time and place where you can talk out loud and concentrate: a walk, the kitchen, a quiet room. It doesn't work as background noise.

7. **Keep going daily.** A lesson every day works better than several in one weekend. If you miss a few days, repeat the last lesson you did before starting a new one.

---

## The textbook

The topics and vocabulary loosely follow the chapters of this textbook:

> Virginija Stumbrienė, Inga Daraškienė, Lina Vaškevičienė — ***Sėkmės! Vadovėlis lietuvių kalbos A1 (lūžio) lygiui pasiekti***, books 1 and 2 (Vilniaus universiteto leidykla / Vilnius University Press).

Chapters 1–9 of the course follow book 1, and chapters 10–19 follow book 2.

**This audio course was made independently.** It is not affiliated with, endorsed by or connected to the authors, Vilnius University or its press. It does not contain the books' own recordings.

That said, **following along in the books is a good idea** if you'd like to see the words written down, read longer texts, do written exercises or study further. Most lessons end by pointing to the dialogue, phrase list or exercise in the book that matches what you have just learned. The page numbers are those of the edition used to write the course, so other editions may differ. **Do this reading after the lesson, never during it.** The books are sold by Vilnius University's bookshop: <https://www.knygynas.vu.lt/sekmes>.

---

## Course structure

### Chapters

The practice lessons are included in these ranges.

| Chapter | Lessons | Topics |
| --- | --- | --- |
| Starter | S1–S3 | Greetings, speaking Lithuanian, here and there, at my place / at your place |
| 1 | 11–19 | Meeting people, names, nationality, "I am", "you are" |
| 2 | 20–27 | How are you, calling people by name, introducing a friend, where you're from, languages |
| 3 | 28–39 | Where you live, work and study; numbers, phone numbers, addresses, places in town |
| 4 | 40–53 | Going places, days of the week, times, making plans and invitations |
| 5 | 54–66 | Family, "to have", plurals, numbers with nouns, likes and dislikes |
| 6 | 67–78 | Whose things are, my / his / her / our / their, describing people |
| 7 | 79–94 | Food and drink, saying what you want, meals |
| 8 | 95–106 | The market: prices, kilos, fruit and vegetables, colours, the future tense |
| 9 | 107–120 | Cafés and restaurants: ordering, paying, what food is like |
| 10 | 121–133 | Getting around: buses, trolleybuses, trains, tickets, directions, ordinals |
| 11 | 134–146 | Cars: petrol stations, breakdowns, car wash, renting a car, roads, parking |
| 12 | 147–159 | Flats: renting, rooms, furniture, describing a home |
| 13 | 160–171 | Appliances, things breaking, calling a repairman, housework |
| 14 | 172–183 | Clothes, sizes and colours, trying things on, weather and seasons |
| 15 | 184–195 | Comparing, accessories, the dry cleaner's, the tailor's, repairs, gifts |
| 16 | 196–208 | Feeling unwell, aches and pains, age, months and dates, the hospital |
| 17 | 209–220 | Illnesses, the doctor, prescriptions, the pharmacy, tests |
| 18 | 221–232 | Work: professions, the office, emails, meetings, business trips |
| 19 | 233–245 | University: courses, lectures and seminars, homework, exams |

### Practice lessons

37 lessons teach **no new words**. They bring a whole stretch of the course together in longer conversations, stories and role-plays: Lessons **19, 27, 39**, then every sixth lesson from **45 to 243** (45, 51, 57 … 237, 243). A practice lesson counts as your new lesson for the day.

### Inside a lesson

Every lesson has about five new words or phrases. Each new word is built up from the end, syllable by syllable, until you can say it smoothly. Around that, a lesson usually has:

- **Warm-up**: words and phrases from earlier lessons.
- **New words and Recall**: the new items, then quick questions that make you use them.
- **Listen and say it in English**: short sentences to understand.
- **Listening scenes**: characters talking at natural speed, followed by questions.
- **Extended review**: older words coming back on a schedule.
- **Longer sentences**: building up to full, natural sentences.
- **Conversations**: first with hints. Then the same conversation is played again **on your own**, with the hints taken away, so you answer the other person directly.
- **About you**: open questions you answer about your own life.
- **Final review**: answer as fast as you can.

### Revision

Old words don't disappear. Each word comes back on a graduated schedule: often while it is new, then less and less often, but never left unheard for long. Every lesson also revises the lesson before it. You don't need to revise on your own; just do the lessons in order.

### More and more Lithuanian

The lessons start with an English narrator. From **Lesson 148**, a Lithuanian narrator begins to give some of the instructions. Between Lessons 160 and 171 he takes over more and more of them, and **from Lesson 172 most instructions are in Lithuanian**.

Every Lithuanian instruction uses only words you have already learned. English stays for the meanings of new words, short grammar notes, and the "say it in English" exercises.

### The story

You play **Tomas**, an Australian from Perth who studies at Vilnius University and lives in a flat in Vilnius's Old Town. You meet:

- your neighbours Ona and Bronius;
- your friends Klausas, Margarita, Maiklas and Ana;
- your family, who come to visit.

Over the course you go shopping, take trips around Lithuania (including a week in Palanga), help a friend find and fix a flat, see doctors, take a part-time job in an office, and sit university exams. The course ends just before Christmas.

### A note for women learning

The model answers are spoken by Tomas, so words that describe the speaker are in the masculine. The course teaches both forms, so when you talk about yourself, use the feminine:

| Masculine (Tomas) | Feminine (you) |
| --- | --- |
| *Aš studentas.* | *Aš studentė.* |
| *Aš australas.* | *Aš australė.* |
| *Aš pavargęs.* | *Aš pavargusi.* |
| *Aš alkanas.* | *Aš alkana.* |

### The voices

All the voices are computer-generated with neural text-to-speech:

- **Lithuanian:** Microsoft's Leonas (male) and Ona (female) voices, with a different pitch and speed for each character.
- **English narrator:** an Australian English voice.

Lithuanian words inside the English narration are read by the Lithuanian voice, a little more slowly.

These voices are trained on real Lithuanian speech, so whole words and sentences are reliable models. When a new word is built up from single syllables, a fragment that isn't a word on its own can occasionally carry a slightly odd stress. **Trust the whole word.** If you can, check your pronunciation with a native speaker now and then.

---

## The files

```
Lesson_S1.mp3   Lesson_S2.mp3   Lesson_S3.mp3
Lesson_11.mp3   Lesson_12.mp3   …   Lesson_245.mp3
```

The files are MP3, mono, one per lesson.

**Play them in number order, not in the order the files are listed.** GitHub and most file managers sort by name, which puts `Lesson_100.mp3` before `Lesson_11.mp3`. The correct order is S1, S2, S3, 11, 12, 13 … 245.

---

## Questions

**Can I do two new lessons in one day?**
No. One new lesson per day. You can listen to as many repeats and revision lessons as you like.

**I've done the Pimsleur lessons, but it was a while ago.**
Do S1–S3 as a refresher anyway. They are short, and they make sure Lesson 11 goes smoothly.

**Can I start in the middle?**
Not easily. Every lesson builds on the ones before it. If you already know some Lithuanian, start early and move quickly through lessons you find easy.

**Where are the transcripts?**
They are left out on purpose (see [How to study](#how-to-study), rule 2). For written Lithuanian, use the textbook after each lesson.

**I can't keep up with the pauses.**
Pause the player whenever you need to. Pauses grow with the length of the answer, but a pause button is always fine.

---

## Disclaimer

This course is an independent, non-commercial project.

- **Pimsleur.** The course follows the general Pimsleur-style approach: graduated recall, learning by ear, answering out loud. It is **not affiliated with, endorsed by or connected to Pimsleur** or its owners. "Pimsleur" is a trademark of its owner. The name is used here only to describe the learning method and to refer to the first 10 Pimsleur Lithuanian lessons that this course follows on from.
- **The textbook.** As described [above](#the-textbook), the course loosely follows the topics and vocabulary of *Sėkmės!*. It was written and produced **independently** of the textbook's authors and publisher, and is not endorsed by them.
- **The voices** are synthetic (text-to-speech). They are not recordings of real speakers.

---

## Licence

The course (the lessons and this README): MIT, see [`LICENSE`](LICENSE).
The website in `docs/` and `worker/` adapts parts of [Learn Thai by Ear](https://github.com/newhopelaw/learn-thai)
and is under CC BY-SA 4.0, as that project is. See [`NOTICE`](NOTICE).
