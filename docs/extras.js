// The Letters and Songs tabs: the alphabet, phrases to read, and songs taught line by line.
// Content in extras-data.js; recordings in extras-audio/ (tools/make_extras_audio.py, listed in extras-audio.js).
// app.js calls EXTRAS.render('letters' | 'songs') when the tab opens.
(() => {
  const $ = id => document.getElementById(id);
  const AUDIO = window.EXTRAS_AUDIO || { m: {}, f: {} };
  const player = new Audio();
  let run = 0; // bumped to stop a sequence that is playing

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function button(label, fn, cls) { const b = el('button', cls || '', label); b.type = 'button'; b.onclick = fn; return b; }
  const keep = k => ({ get() { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, set(v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } });
  const known = keep('learn-lithuanian-letters-known');

  // Play one text in a voice ('m' Leonas, 'f' Ona); resolves when it ends (or fails).
  function say(text, voice = 'm') {
    const file = AUDIO[voice][text] || AUDIO[voice === 'm' ? 'f' : 'm'][text];
    if (!file) return Promise.resolve(0);
    const lesson = $('audio'); if (lesson && !lesson.paused) lesson.pause();
    return new Promise(res => {
      const done = () => { player.onended = player.onerror = null; res(player.duration || 0); };
      player.onended = player.onerror = done;
      player.src = 'extras-audio/' + file;
      player.play().catch(done);
    });
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function stop() { run++; player.pause(); }
  // Play a list of steps (functions returning promises) until done or stopped.
  async function sequence(steps, onEnd) {
    const me = ++run;
    for (const step of steps) { if (me !== run) return; await step(); }
    if (me === run && onEnd) onEnd();
  }
  const playWord = (text, voice) => { stop(); say(text, voice); };
  function wordChip(text, en, voice) {
    const b = button('', () => playWord(text, voice), 'chip');
    b.append(el('span', 'lt', text), el('small', 'muted', en));
    b.lang = 'lt';
    return b;
  }

  // ---------- Letters ----------
  let lettersPane = 'learn';
  function renderLetters() {
    const root = $('letters'); root.replaceChildren();
    root.append(el('p', 'eyebrow', 'Letters · reading Lithuanian'), el('h1', '', 'The alphabet'));
    const seg = el('nav', 'seg'); seg.setAttribute('role', 'tablist');
    for (const [k, label] of [['learn', 'Letters'], ['read', 'Read']]) {
      const b = button(label, () => { lettersPane = k; stop(); renderLetters(); });
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(lettersPane === k));
      seg.append(b);
    }
    root.append(seg);
    if (lettersPane === 'read') return renderRead(root);

    const intro = el('div', 'card');
    intro.append(el('p', 'small', 'The lessons teach you by ear. When you want to read and write too, Lithuanian is kind: it is spelled the way it is said, with 32 letters. Tap a letter to hear its name and two words with it; tap a word to hear it alone. Practise turns them into quick cards.'));
    const all = window.ALPHABET.flatMap(g => g.items);
    const k = known.get() || {};
    const n = all.filter(it => k[it[0]]).length;
    intro.append(el('p', 'muted small', `${n} of ${all.length} cards marked known (the 32 letters and the pairs).`));
    const row = el('div', 'row');
    row.append(button(n < all.length ? 'Practise new letters' : 'Practise all the letters', () => practise(n < all.length ? all.filter(it => !k[it[0]]) : all), 'primary big'));
    intro.append(row);
    root.append(intro);

    for (const g of window.ALPHABET) {
      const card = el('div', 'card letters-group');
      const head = el('div', 'group-head');
      head.append(el('h2', 'card-title', g.title), button('Practise', () => practise(g.items), 'small-btn'));
      card.append(head, el('p', 'small muted', g.note));
      for (const it of g.items) card.append(letterRow(it, k));
      root.append(card);
    }
  }
  function letterRow([letter, name, sound, words], k) {
    const row = el('div', 'letter-row');
    const big = button('', () => sequence([() => say(name), () => wait(250), ...words.flatMap(([w]) => [() => say(w), () => wait(250)])]), 'letter-big');
    big.append(el('span', '', letter + ' ' + letter.toLowerCase()));
    big.lang = 'lt';
    big.setAttribute('aria-label', `Hear ${letter}`);
    const body = el('div', 'letter-body');
    const line = el('p', 'letter-sound');
    line.append(el('b', '', sound));
    if (k[letter]) line.append(el('span', 'tag done-tag', ' known'));
    const ws = el('div', 'chips');
    for (const [w, en] of words) ws.append(wordChip(w, en));
    body.append(line, ws);
    row.append(big, body);
    return row;
  }

  // Practise: a letter comes up; say its sound, then turn it over. Missed letters come back in the round.
  function practise(items) {
    stop();
    const root = $('letters'); root.replaceChildren();
    // The first few in the alphabet's order (new letters come a group at a time), shuffled.
    const queue = items.slice(0, 8).sort(() => Math.random() - 0.5);
    let done = 0;
    const total = queue.length;
    const k = known.get() || {};
    const card = el('div', 'card practise');
    root.append(el('p', 'eyebrow', 'Letters · practise'), card);
    const next = () => {
      card.replaceChildren();
      if (!queue.length) {
        card.append(el('h2', '', 'Round done!'), el('p', 'small', `${total} letters practised. Letters you got right are marked known.`));
        const r = el('div', 'row');
        r.append(button('Back to the letters', () => renderLetters(), 'primary big'));
        card.append(r);
        return;
      }
      const it = queue[0];
      const [letter, name, sound, words] = it;
      card.append(el('p', 'muted small center', `${done + 1} of ${done + queue.length}`));
      const face = el('div', 'practise-letter', letter + ' ' + letter.toLowerCase()); face.lang = 'lt';
      const hint = el('p', 'small center muted', 'Say its sound out loud, then turn it over.');
      card.append(face, hint);
      const r = el('div', 'row');
      r.append(button('Turn over', () => {
        hint.remove();
        r.remove();
        const back = el('div', 'practise-back');
        back.append(el('p', 'center', ''), el('p', 'center letter-sound', sound));
        back.firstChild.append(el('b', '', `Its name: ${name}`));
        const ws = el('div', 'chips center-chips');
        for (const [w, en] of words) ws.append(wordChip(w, en));
        back.append(ws);
        const rr = el('div', 'row');
        rr.append(button('Again', () => { queue.push(queue.shift()); delete k[letter]; known.set(k); next(); }),
          button('Got it', () => { queue.shift(); done++; k[letter] = 1; known.set(k); next(); }, 'primary'));
        back.append(rr);
        card.insertBefore(back, card.lastChild);
        sequence([() => say(name), () => wait(250), ...words.flatMap(([w]) => [() => say(w), () => wait(250)])]);
      }, 'primary big'));
      card.append(r);
      const leave = el('p', 'center'); leave.append(button('Stop', () => { stop(); renderLetters(); }, 'link'));
      card.append(leave);
    };
    next();
  }

  function renderRead(root) {
    const card = el('div', 'card');
    card.append(el('p', 'small', 'Phrases from the lessons. Read each one out loud first, then tap it to check.'));
    for (const [lt, en] of window.READ) {
      const b = button('', () => playWord(lt), 'read-line');
      b.lang = 'lt';
      b.append(el('span', 'lt', lt), el('small', 'muted', en));
      card.append(b);
    }
    root.append(card);
  }

  // ---------- Songs ----------
  function renderSongs() {
    stop();
    const root = $('songs'); root.replaceChildren();
    root.append(el('p', 'eyebrow', 'Songs · learn them by ear'), el('h1', '', 'Songs'));
    root.append(el('p', 'small muted', 'Learn a song a line at a time: hear a line, say it back in the pause, hear it again. Then the whole song. The voice speaks the words; for the tune, hear it sung.'));
    for (const s of window.SONGS_LT) root.append(songCard(s));
  }
  function songCard(s) {
    const card = el('div', 'card song');
    card.append(el('h2', 'card-title', `${s.title} · ${s.titleEn}`));
    card.lastChild.lang = 'lt';
    card.append(el('p', 'small', s.about));
    const status = el('p', 'muted small', '');
    const lines = s.lines.map(([lt, en], i) => {
      const b = button('', () => { stop(); highlight(i); say(lt, 'f').then(() => highlight(-1)); }, 'read-line');
      b.lang = 'lt';
      b.append(el('span', 'lt', lt), el('small', 'muted', en));
      return b;
    });
    const highlight = i => lines.forEach((b, j) => b.classList.toggle('on', j === i));
    const row = el('div', 'row');
    const learn = button('▶ Learn it line by line', () => {
      status.textContent = 'Say each line back in the pause.';
      sequence([
        ...s.lines.flatMap(([lt], i) => [
          () => { highlight(i); return say(lt, 'f'); },
          async () => { await wait(Math.max(1500, player.duration * 1100)); },
          () => say(lt, 'f'), () => wait(700),
        ]),
        () => { status.textContent = 'Now the whole song.'; return wait(600); },
        ...s.lines.flatMap(([lt], i) => [() => { highlight(i); return say(lt, 'f'); }, () => wait(350)]),
      ], () => { highlight(-1); status.textContent = 'Well done! Again tomorrow, and it will stick.'; });
    }, 'primary');
    const all = button('Play it all', () => {
      status.textContent = '';
      sequence(s.lines.flatMap(([lt], i) => [() => { highlight(i); return say(lt, 'f'); }, () => wait(350)]), () => highlight(-1));
    });
    const stopB = button('Stop', () => { stop(); highlight(-1); status.textContent = ''; });
    row.append(learn, all, stopB);
    card.append(row, status, ...lines);
    const words = el('div', 'chips');
    for (const [w, en] of s.words) words.append(wordChip(w, en));
    card.append(el('h3', 'small-head', 'Key words'), words);
    if (s.sung) {
      const a = el('a', 'small', 'Hear it sung ↗');
      a.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(s.sung);
      a.target = '_blank'; a.rel = 'noopener';
      const p = el('p', ''); p.append(a); card.append(p);
    }
    return card;
  }

  window.EXTRAS = {
    render(view) { if (view === 'letters') renderLetters(); if (view === 'songs') renderSongs(); },
    stop,
  };
})();
