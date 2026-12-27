"""Make docs/lessons.js, the website's list of lessons, from the audio files and the chapter table.
Run from the repository root after adding or changing lessons:  python tools/make_lessons.py   (needs ffprobe)
The chapters, topics and practice lessons are those of README.md (Course structure)."""
import json, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHAPTERS = [
    ('Starter', 'S1', 'S3', 'Greetings, speaking Lithuanian, here and there, at my place / at your place'),
    ('1', 11, 19, 'Meeting people, names, nationality, "I am", "you are"'),
    ('2', 20, 27, "How are you, calling people by name, introducing a friend, where you're from, languages"),
    ('3', 28, 39, 'Where you live, work and study; numbers, phone numbers, addresses, places in town'),
    ('4', 40, 53, 'Going places, days of the week, times, making plans and invitations'),
    ('5', 54, 66, 'Family, "to have", plurals, numbers with nouns, likes and dislikes'),
    ('6', 67, 78, 'Whose things are, my / his / her / our / their, describing people'),
    ('7', 79, 94, 'Food and drink, saying what you want, meals'),
    ('8', 95, 106, 'The market: prices, kilos, fruit and vegetables, colours, the future tense'),
    ('9', 107, 120, 'Cafés and restaurants: ordering, paying, what food is like'),
    ('10', 121, 133, 'Getting around: buses, trolleybuses, trains, tickets, directions, ordinals'),
    ('11', 134, 146, 'Cars: petrol stations, breakdowns, car wash, renting a car, roads, parking'),
    ('12', 147, 159, 'Flats: renting, rooms, furniture, describing a home'),
    ('13', 160, 171, 'Appliances, things breaking, calling a repairman, housework'),
    ('14', 172, 183, 'Clothes, sizes and colours, trying things on, weather and seasons'),
    ('15', 184, 195, "Comparing, accessories, the dry cleaner's, the tailor's, repairs, gifts"),
    ('16', 196, 208, 'Feeling unwell, aches and pains, age, months and dates, the hospital'),
    ('17', 209, 220, 'Illnesses, the doctor, prescriptions, the pharmacy, tests'),
    ('18', 221, 232, 'Work: professions, the office, emails, meetings, business trips'),
    ('19', 233, 245, 'University: courses, lectures and seminars, homework, exams'),
]
PRACTICE = {19, 27, 39} | set(range(45, 244, 6))


def probe(path):
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)], encoding='utf-8')
    return round(float(out)), path.stat().st_size


chapters, lessons = [], []
for ci, (name, a, b, topic) in enumerate(CHAPTERS):
    ids = ['S1', 'S2', 'S3'] if name == 'Starter' else [str(n) for n in range(a, b + 1)]
    chapters.append({'name': 'Starter lessons' if name == 'Starter' else f'Chapter {name}', 'topic': topic,
                     'book': None if name == 'Starter' else (1 if int(name) <= 9 else 2)})
    for i in ids:
        dur, size = probe(ROOT / f'Lesson_{i}.mp3')
        n = None if i.startswith('S') else int(i)
        lessons.append({'id': i, 'ch': ci, 'dur': dur, 'mb': round(size / 1048576, 1), 'practice': bool(n and n in PRACTICE),
                        'narrator': 'lt' if n and n >= 172 else ('mixed' if n and n >= 148 else 'en')})
src = ('// The lessons: generated from the audio files and the course README (durations by ffprobe).\n'
       '// Do not edit by hand: tools/make_lessons.py makes it again.\n'
       "//   id: 'S1'... or '11'...; ch: chapter index; dur: seconds; mb: file size; practice: a practice lesson\n"
       "//   (no new words); narrator: 'en', 'mixed' (148-171, a Lithuanian narrator starts) or 'lt' (172 on).\n"
       'window.CHAPTERS = ' + json.dumps(chapters, ensure_ascii=False, indent=1) + ';\n'
       'window.LESSONS = ' + json.dumps(lessons, separators=(',', ':')).replace('},{', '},\n{') + ';\n')
(ROOT / 'docs' / 'lessons.js').write_text(src, encoding='utf-8')
print(f'{len(lessons)} lessons, {sum(l["practice"] for l in lessons)} practice lessons')
