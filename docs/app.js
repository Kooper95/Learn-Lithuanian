// Learn Lithuanian by Ear: a player for the course's 238 audio lessons, built around its own rules
// (README: How to study): one new lesson a day, repeat a lesson you got less than ~80% of, repeat the
// last lesson after a few days off. Progress is kept per learner, in this browser and (with the sync
// worker) across devices through a personal link.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const LESSONS = window.LESSONS, CHAPTERS = window.CHAPTERS;
  const BY_ID = Object.fromEntries(LESSONS.map((l, i) => [l.id, { ...l, i }]));
  const APP_V = +(new URL(document.currentScript.src).searchParams.get('v') || 0);

  // The audio files live in the repository itself (too big for GitHub Pages, which serves this site).
  // On GitHub Pages it is the repository this page comes from, so a fork plays its own files.
  const PAGES = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/), REPO = PAGES && location.pathname.split('/')[1];
  const REPO_RAW = `https://raw.githubusercontent.com/${PAGES && REPO ? `${PAGES[1]}/${REPO}` : 'Kooper95/Learn-Lithuanian'}/main/`;
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const AUDIO_BASE = LOCAL ? '../' : REPO_RAW;
  const audioUrl = id => `${AUDIO_BASE}Lesson_${id}.mp3`;
  // Sync between devices: the address of the Cloudflare Worker in worker/, once it is deployed
  // (README: The website). While it is empty, progress stays on the device and the backup file moves it.
  const SYNC_URL = '';
  const AUDIO_CACHE = 'learn-lithuanian-audio-v1';
  // What the page says about personal links only shows once there is a server for them.
  if (SYNC_URL) { document.querySelectorAll('.needs-sync').forEach(el => { el.hidden = false; }); document.querySelectorAll('.no-sync').forEach(el => { el.hidden = true; }); }

  // ---------- learners and storage ----------
  const KEY = slug => `learn-lithuanian:${slug}`;
  const PROFILE_KEY = 'learn-lithuanian-profile', PROFILES_KEY = 'learn-lithuanian-profiles';
  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
    del: k => { try { localStorage.removeItem(k); } catch {} },
  };
  const titleCase = w => (w ? w[0].toUpperCase() + w.slice(1) : w);
  const urlUser = (new URLSearchParams(location.search).get('u') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
  let profiles = [];
  try { profiles = JSON.parse(ls.get(PROFILES_KEY)) || []; } catch {}
  if (urlUser) {
    if (!profiles.some(p => p.slug === urlUser)) profiles.push({ slug: urlUser, name: titleCase(urlUser.replace(/-[a-z0-9]{4}$/, '')) });
    ls.set(PROFILES_KEY, JSON.stringify(profiles));
    ls.set(PROFILE_KEY, urlUser);
  }
  let profile = ls.get(PROFILE_KEY);
  const blank = () => ({ name: '', settings: { woman: false, start: 'S1', askRating: true, speed: 1 }, items: {}, log: {}, secs: {}, lessons: {} });
  let store = blank();
  function load() {
    store = blank();
    if (!profile) return;
    try {
      const s = JSON.parse(ls.get(KEY(profile)));
      if (s) store = { ...store, ...s, settings: { ...store.settings, ...(s.settings || {}) } };
    } catch {}
    if (!store.name) store.name = profiles.find(p => p.slug === profile)?.name || titleCase(profile);
  }
  load();
  const S = () => store.settings;
  const save = (push = true) => { if (profile) ls.set(KEY(profile), JSON.stringify(store)); if (push) queuePush(); };
  const item = id => store.items[id] || (store.items[id] = { pos: 0, played: 0, done: false, reps: 0, updated: 0 });
  const touch = id => { item(id).updated = Date.now(); };

  // ---------- days ----------
  const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const DAY = 86400000;
  const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  function streak() {
    let n = 0;
    for (let t = startOfDay(); ; t -= DAY) {
      const k = dayKey(t);
      if ((store.secs[k] || 0) >= 60 || store.log[k]) n++;
      else if (t !== startOfDay()) break; // today not started yet doesn't break the streak
      else continue;
      if (n > 3650) break;
    }
    return n;
  }

  // ---------- the course in order ----------
  const order = () => LESSONS.filter(l => S().start !== '11' || !l.id.startsWith('S') || store.items[l.id]?.done);
  const lessonName = id => (id.startsWith('S') ? `Starter lesson ${id}` : `Lesson ${id}`);
  const fmt = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? `${h}:${String(m).padStart(2, '0')}` : m) + ':' + String(x).padStart(2, '0'); };
  const mins = s => `${Math.round(s / 60)} min`;
  const nextLesson = () => order().find(l => !store.items[l.id]?.done) || null;
  const lastDone = () => LESSONS.filter(l => store.items[l.id]?.doneAt).sort((a, b) => store.items[b.id].doneAt - store.items[a.id].doneAt)[0] || null;
  const newToday = () => LESSONS.find(l => store.items[l.id]?.firstDone === dayKey()) || null;
  const lastActive = () => Math.max(0, ...Object.values(store.items).map(x => x.updated || 0));
  function lessonNote(l) {
    const n = +l.id;
    if (l.id === 'S1') return 'The first starter lesson: greetings and goodbyes. Have the sound on and be ready to speak out loud.';
    if (n === 11) return 'Lesson 11 is where the main course starts (the numbering follows on from the first 10 Pimsleur lessons; nothing is missing).';
    if (l.practice) return 'A practice lesson: no new words. It brings a stretch of the course together in longer conversations, and it counts as your new lesson for today.';
    if (n === 148) return 'From this lesson a Lithuanian narrator starts giving some of the instructions.';
    if (n === 172) return 'From here, most instructions are in Lithuanian. They only use words you already know.';
    return '';
  }

  // ---------- views ----------
  const TABS = ['today', 'lessons', 'letters', 'songs', 'progress', 'more'];
  let tab = 'today';
  function show(view) {
    for (const v of ['setup', ...TABS]) $(v).hidden = v !== view;
    $('tabbar').hidden = view === 'setup';
    document.querySelectorAll('#tabbar [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === view));
    if (TABS.includes(view)) { tab = view; if (location.hash.slice(1) !== view) history.replaceState(null, '', '#' + view + (location.search ? '' : '')); }
    renderMini();
    if (view === 'today') renderToday();
    if (view === 'lessons') renderLessons();
    if (view === 'progress') renderProgress();
    if (view === 'more') renderMore();
    if (view !== 'letters' && view !== 'songs') window.EXTRAS?.stop();
    if (view === 'letters' || view === 'songs') window.EXTRAS?.render(view);
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('#tabbar [data-tab]').forEach(b => { b.onclick = () => show(b.dataset.tab); });
  // More: its own tabs
  function setPane(p) {
    document.querySelectorAll('#more .seg [data-pane]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.pane === p)));
    document.querySelectorAll('#more .pane').forEach(el => { el.hidden = el.dataset.pane !== p; });
    if (p === 'offline') renderOffline();
    if (p === 'sync') renderSync();
  }
  document.querySelectorAll('#more .seg [data-pane]').forEach(b => { b.onclick = () => setPane(b.dataset.pane); });

  // ---------- Today ----------
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function actionButton(label, fn, primary) { const b = el('button', primary ? 'primary' : '', label); b.onclick = fn; return b; }
  function renderToday() {
    $('whoName').textContent = store.name || 'You';
    $('streak').textContent = streak();
    const box = $('todayCard');
    box.textContent = '';
    const next = nextLesson(), last = lastDone(), today = newToday();
    const tag = (cls, t) => el('span', 'tag ' + cls, t);
    const head = el('p', 'muted small');
    const h = el('h2');
    const p = el('p', 'small');
    const actions = el('div', 'actions');
    const away = last && Date.now() - lastActive() > 3 * DAY;
    if (!next) {
      head.append(tag('done', 'Finished'));
      h.textContent = 'You have finished the course!';
      p.textContent = 'All 238 lessons. Revise any lesson from the Lessons tab, or start again from the beginning.';
      actions.append(actionButton('Revise a lesson', () => show('lessons'), true));
    } else if (today) {
      head.append(tag('done', 'Done for today'));
      h.textContent = `${lessonName(today.id)} ✓`;
      const again = store.items[today.id].rating === 'repeat';
      p.textContent = `One new lesson a day: your memory needs a night's sleep between them. Tomorrow: ${again ? `${lessonName(today.id)} again, since you got less than about 80% right` : lessonName(next.id)}. Today you can listen to this one again, or revise an older lesson.`;
      actions.append(actionButton(`Listen again`, () => openLesson(today.id, true), true), actionButton('Revise an older lesson', () => show('lessons')));
    } else if (last && store.items[last.id].rating === 'repeat') {
      head.append(tag('repeat', 'Repeat first'));
      h.textContent = `${lessonName(last.id)} again`;
      p.textContent = `Last time you got less than about 80% right, so the course says: do the same lesson again before going on. It counts as today's lesson.`;
      actions.append(actionButton(`Repeat ${lessonName(last.id)}`, () => openLesson(last.id, true), true), actionButton(`Go on to ${lessonName(next.id)}`, () => openLesson(next.id, true)));
    } else if (away && last.id !== next.id) {
      head.append(tag('repeat', 'Welcome back'));
      h.textContent = `${lessonName(last.id)} first`;
      p.textContent = `After a few days off, repeat the last lesson you did before starting a new one. Then tomorrow, ${lessonName(next.id)}.`;
      actions.append(actionButton(`Repeat ${lessonName(last.id)}`, () => openLesson(last.id, true), true), actionButton(`Start ${lessonName(next.id)}`, () => openLesson(next.id, true)));
    } else {
      const it = store.items[next.id];
      const going = it && it.pos > 60 && !it.done;
      head.append(tag('', 'Today'), document.createTextNode(`${CHAPTERS[next.ch].name} · ${mins(next.dur)}${next.practice ? ' · practice lesson' : ''}`));
      h.textContent = lessonName(next.id);
      p.textContent = going ? `You're ${fmt(it.pos)} in. Carry on where you stopped: ${fmt(next.dur - it.pos)} to go.` : CHAPTERS[next.ch].topic + '.';
      actions.append(actionButton(going ? '▶  Carry on' : '▶  Start the lesson', () => openLesson(next.id, true), true));
    }
    box.append(head, h, p);
    const note = next && !today ? lessonNote(next) : '';
    if (note) box.append(el('p', 'player-note small', note));
    box.append(actions);
    // The feminine forms, while the course is about "I am..."
    $('womanTip').hidden = !(S().woman && next && next.ch <= 2);
  }

  // ---------- the player ----------
  const audio = $('audio');
  let current = null, blobUrl = null, loading = false, lastTick = 0, lastWall = 0, saveTimer = 0, switching = false;
  async function savedBlobUrl(id) {
    if (!('caches' in window)) return null;
    try {
      const c = await caches.open(AUDIO_CACHE);
      const r = await c.match(audioUrl(id));
      return r ? URL.createObjectURL(new Blob([await r.blob()], { type: 'audio/mpeg' })) : null;
    } catch { return null; }
  }
  async function openLesson(id, autoplay) {
    const l = BY_ID[id];
    if (!l) return;
    if (current !== id) {
      // Switching: nothing is recorded until the new lesson is loaded (the old one could still report its time).
      switching = true;
      audio.pause();
      if (current) savePos(true);
      const old = blobUrl;
      const saved = await savedBlobUrl(id);
      if (old) URL.revokeObjectURL(old);
      blobUrl = saved;
      current = id;
      $('rating').hidden = true;
      status('');
      audio.src = blobUrl || audioUrl(id);
      lastTick = 0;
      switching = false;
      audio.playbackRate = audio.defaultPlaybackRate = +S().speed || 1;
      const pos = store.items[id]?.done && !store.items[id]?.pos ? 0 : store.items[id]?.pos || 0;
      audio.currentTime = 0;
      audio.addEventListener('loadedmetadata', () => { if (pos > 5 && pos < (audio.duration || l.dur) - 20) audio.currentTime = pos; }, { once: true });
    }
    $('player').hidden = false;
    $('pTitle').textContent = lessonName(id);
    $('pChapter').textContent = `${CHAPTERS[l.ch].name} · ${CHAPTERS[l.ch].topic}`;
    $('pNote').textContent = lessonNote(l);
    $('pSeek').max = l.dur;
    mediaSession(l);
    if (tab !== 'today') show('today');
    $('player').scrollIntoView({ block: 'start', behavior: 'smooth' });
    if (autoplay) play();
    renderPlayer();
  }
  function play() {
    if (!current) return;
    audio.play().catch(err => { if (err.name !== 'AbortError') status('Press ▶ to start.'); });
  }
  function status(t) { $('pStatus').textContent = t; }
  // Some browsers (iPhone) won't play the files as GitHub labels them: then load the whole lesson and play it from memory.
  audio.addEventListener('error', async () => {
    if (!current || blobUrl || loading) return;
    loading = true;
    const id = current;
    try {
      status('Loading the lesson…');
      const blob = await fetchLesson(id, pct => status(`Loading the lesson… ${pct}%`));
      if (current !== id) return;
      blobUrl = URL.createObjectURL(blob);
      const pos = store.items[id]?.pos || 0;
      audio.src = blobUrl;
      audio.addEventListener('loadedmetadata', () => { if (pos > 5) audio.currentTime = pos; }, { once: true });
      status('');
      play();
    } catch { status('Could not load this lesson. Check your connection and press ▶ again.'); }
    finally { loading = false; }
  });
  async function fetchLesson(id, onPct) {
    const r = await fetch(audioUrl(id), { mode: 'cors' });
    if (!r.ok) throw new Error(r.status);
    const total = +r.headers.get('content-length') || BY_ID[id].mb * 1048576;
    const reader = r.body.getReader();
    const parts = [];
    let got = 0, shown = -1;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); got += value.length;
      const pct = Math.min(100, Math.floor((got / total) * 100));
      if (pct !== shown) { shown = pct; onPct?.(pct); }
    }
    return new Blob(parts, { type: 'audio/mpeg' });
  }
  function renderPlayer() {
    const l = current && BY_ID[current];
    if (!l) return;
    const dur = audio.duration && isFinite(audio.duration) ? audio.duration : l.dur;
    const t = audio.currentTime || store.items[current]?.pos || 0;
    $('pSeek').max = Math.round(dur);
    if (!seeking) $('pSeek').value = Math.round(t);
    $('pTime').textContent = fmt(t);
    $('pLeft').textContent = '-' + fmt(dur - t);
    const playing = !audio.paused;
    $('pPlay').textContent = playing ? '❚❚' : '▶';
    $('pPlay').setAttribute('aria-label', playing ? 'Pause' : 'Play');
    $('miniPlay').textContent = playing ? '❚❚' : '▶';
    renderMini();
  }
  function renderMini() {
    $('mini').hidden = !current || tab === 'today' || $('setup').hidden === false;
    if (current) $('miniOpen').textContent = `${lessonName(current)} · ${fmt(audio.currentTime || 0)}`;
  }
  let seeking = false;
  $('pSeek').addEventListener('input', () => { seeking = true; $('pTime').textContent = fmt(+$('pSeek').value); });
  $('pSeek').addEventListener('change', () => { audio.currentTime = +$('pSeek').value; seeking = false; lastTick = audio.currentTime; });
  $('pPlay').onclick = () => (audio.paused ? play() : audio.pause());
  $('miniPlay').onclick = () => (audio.paused ? play() : audio.pause());
  $('miniOpen').onclick = () => { show('today'); $('player').scrollIntoView({ block: 'start' }); };
  const skip = s => { if (!current) return; audio.currentTime = Math.max(0, Math.min((audio.duration || 1e9) - 1, audio.currentTime + s)); lastTick = audio.currentTime; renderPlayer(); };
  $('pBack').onclick = () => skip(-10);
  $('pFwd').onclick = () => skip(10);
  $('pSpeed').onchange = e => { S().speed = +e.target.value; audio.playbackRate = audio.defaultPlaybackRate = S().speed; save(false); };
  // Listening time: only real listening counts toward finishing a lesson (not skipping to the end).
  audio.addEventListener('play', () => { lastTick = audio.currentTime; lastWall = Date.now(); renderPlayer(); });
  audio.addEventListener('pause', () => { savePos(true); renderPlayer(); });
  audio.addEventListener('timeupdate', () => {
    if (!current || switching) return;
    const it = item(current);
    const t = audio.currentTime, now = Date.now();
    if (!audio.paused) {
      const dt = t - lastTick, dw = (now - lastWall) / 1000;
      if (dt > 0 && dt < 3) it.played = Math.min(BY_ID[current].dur, (it.played || 0) + dt);
      if (dw > 0 && dw < 3) { const k = dayKey(); store.secs[k] = Math.round(((store.secs[k] || 0) + dw) * 10) / 10; }
    }
    lastTick = t; lastWall = now;
    it.pos = t;
    renderPlayer();
    if (now - saveTimer > 5000) savePos();
    const dur = audio.duration || BY_ID[current].dur;
    if (!it.finishing && t >= dur - 15 && it.played >= dur * 0.5) complete(current);
  });
  audio.addEventListener('ended', () => { if (current) { if (!store.items[current]?.finishing && (item(current).played || 0) >= BY_ID[current].dur * 0.5) complete(current); item(current).pos = 0; savePos(true); } });
  function savePos(push) { if (!current) return; saveTimer = Date.now(); touch(current); save(!!push); }
  // Once a lesson has been started, ask the browser not to erase the progress and the saved lessons.
  audio.addEventListener('playing', () => {
    navigator.storage?.persisted?.().then(p => p || navigator.storage.persist()).catch(() => {});
  }, { once: true });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') savePos(true); else pullNow(); });
  $('pDone').onclick = () => { if (current) complete(current); };
  // A lesson finished: count it, then ask how it went (the course's 80% rule).
  function complete(id) {
    const it = item(id);
    it.finishing = true;
    const first = !it.done;
    it.done = true; it.doneAt = Date.now(); it.reps = (it.reps || 0) + 1;
    if (first) it.firstDone = dayKey();
    store.lessons[id] = it.doneAt;
    const k = dayKey(); store.log[k] = (store.log[k] || 0) + 1;
    touch(id); save();
    setTimeout(() => { it.finishing = false; }, 60000);
    if (S().askRating) {
      const l = BY_ID[id], ch = CHAPTERS[l.ch];
      $('rateBook').textContent = ch.book ? `If you have the Sėkmės! textbook (book ${ch.book}), now is the time to read the dialogue or exercise the lesson pointed to. After the lesson, never during.` : '';
      $('rating').hidden = false;
      $('rating').scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    renderToday();
  }
  function rate(r) {
    if (!current) return;
    item(current).rating = r; touch(current); save();
    $('rating').hidden = true;
    status(r === 'good' ? 'Well done. See you tomorrow for the next lesson.' : 'Then tomorrow, do this lesson again. That is normal and it works.');
    renderToday();
  }
  $('rateGood').onclick = () => rate('good');
  $('rateRepeat').onclick = () => rate('repeat');
  // Lock screen and headphone controls.
  function mediaSession(l) {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: lessonName(l.id), artist: 'Learn Lithuanian by Ear', album: CHAPTERS[l.ch].name, artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    const set = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch {} };
    set('play', play); set('pause', () => audio.pause());
    set('seekbackward', () => skip(-10)); set('seekforward', () => skip(10));
  }
  document.addEventListener('keydown', e => {
    if (!current || /input|select|textarea/i.test(e.target.tagName)) return;
    if (e.key === ' ') { e.preventDefault(); audio.paused ? play() : audio.pause(); }
    else if (e.key === 'ArrowLeft') skip(-10);
    else if (e.key === 'ArrowRight') skip(10);
  });

  // ---------- Lessons ----------
  let saved = new Set();
  async function refreshSaved() {
    saved = new Set();
    if (!('caches' in window)) return;
    try { const c = await caches.open(AUDIO_CACHE); for (const r of await c.keys()) { const m = r.url.match(/Lesson_([^/]+)\.mp3$/); if (m) saved.add(m[1]); } } catch {}
  }
  const openCh = new Set();
  function renderLessons() {
    const box = $('lessonList');
    box.textContent = '';
    const next = nextLesson(), last = lastDone();
    CHAPTERS.forEach((ch, ci) => {
      const ls = LESSONS.filter(l => l.ch === ci);
      const done = ls.filter(l => store.items[l.id]?.done).length;
      const d = el('details', 'chapter');
      d.open = openCh.size ? openCh.has(ci) : next ? next.ch === ci : ci === 0;
      d.ontoggle = () => (d.open ? openCh.add(ci) : openCh.delete(ci));
      const sum = el('summary');
      const nm = el('span', 'ch-name');
      nm.append(el('span', null, ch.name), el('span', 'muted small', `${done} of ${ls.length}`));
      const bar = el('div', 'ch-bar'); const fill = el('i'); fill.style.width = (done / ls.length) * 100 + '%'; bar.append(fill);
      sum.append(nm, el('span', 'ch-topic', ch.topic), bar);
      d.append(sum);
      for (const l of ls) {
        const it = store.items[l.id];
        const row = el('div', 'lesson' + (it?.done ? ' done' : '') + (next?.id === l.id ? ' next' : '') + (it?.rating === 'repeat' && last?.id === l.id ? ' repeat' : ''));
        row.tabIndex = 0; row.setAttribute('role', 'button');
        row.onclick = () => openLesson(l.id, true);
        row.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLesson(l.id, true); } };
        const st = el('span', 'state', it?.done ? '✓' : next?.id === l.id ? '▶' : '');
        const txt = el('span');
        const name = el('span', 'name', lessonName(l.id));
        if (l.practice) name.append(el('span', 'pill', 'practice'));
        const meta = el('span', 'meta', ` · ${mins(l.dur)}` + (it?.reps > 1 ? ` · done ${it.reps}×` : '') + (it?.rating === 'repeat' ? ' · repeat it' : ''));
        txt.append(name, meta);
        row.append(st, txt, el('span', 'saved', saved.has(l.id) ? '⤓ saved' : ''));
        if (it && !it.done && it.pos > 30) { const mb = el('span', 'mini-bar'); const f = el('i'); f.style.width = Math.min(100, (it.pos / l.dur) * 100) + '%'; mb.append(f); row.append(mb); }
        d.append(row);
      }
      box.append(d);
    });
  }

  // ---------- Progress ----------
  function renderProgress() {
    const done = LESSONS.filter(l => store.items[l.id]?.done).length;
    $('stDone').textContent = done;
    const secs = Object.values(store.secs).reduce((a, b) => a + b, 0);
    $('stHours').textContent = secs >= 36000 ? Math.round(secs / 3600) : (Math.round(secs / 360) / 10).toString();
    $('stStreak').textContent = streak();
    const act = $('activity'); act.textContent = '';
    const days = [...Array(14)].map((_, i) => startOfDay() - (13 - i) * DAY);
    const vals = days.map(t => (store.secs[dayKey(t)] || 0) / 60);
    const max = Math.max(30, ...vals);
    days.forEach((t, i) => {
      const b = el('div', (vals[i] < 0.5 ? 'zero' : '') + (i === 13 ? ' today' : ''));
      b.style.height = Math.max(3, (vals[i] / max) * 100) + '%';
      b.title = `${new Date(t).toLocaleDateString()}: ${Math.round(vals[i])} min`;
      act.append(b);
    });
    const box = $('chapterBars'); box.textContent = '';
    CHAPTERS.forEach((ch, ci) => {
      const ls = LESSONS.filter(l => l.ch === ci), d = ls.filter(l => store.items[l.id]?.done).length;
      const row = el('div', 'chbar');
      row.append(el('span', null, ch.name), el('span', 'muted', `${d}/${ls.length}`));
      const bar = el('div', 'bar'); const f = el('i'); f.style.width = (d / ls.length) * 100 + '%'; bar.append(f); row.append(bar);
      box.append(row);
    });
  }

  // ---------- More ----------
  function renderMore() {
    $('setWoman').checked = !!S().woman;
    $('setAuto').checked = S().askRating !== false;
    $('setStart').value = S().start || 'S1';
    $('appVersion').textContent = `Version ${APP_V}`;
    if (!document.querySelector('#more .seg [aria-selected="true"]')) setPane('guide');
  }
  $('setWoman').onchange = e => { S().woman = e.target.checked; save(); };
  $('setAuto').onchange = e => { S().askRating = e.target.checked; save(); };
  $('setStart').onchange = e => { S().start = e.target.value; save(); };
  $('showWomanTip').onclick = () => { show('today'); $('womanTip').hidden = false; $('womanTip').scrollIntoView({ block: 'start' }); };
  $('switchLearner').onclick = () => { audio.pause(); current = null; $('player').hidden = true; showSetup(); };
  $('whoName').onclick = () => $('switchLearner').click();
  $('resetBtn').onclick = () => {
    const b = $('resetBtn');
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Press again to erase all progress'; setTimeout(() => { b.dataset.sure = ''; b.textContent = 'Reset progress'; }, 4000); return; }
    store = { ...blank(), name: store.name, settings: store.settings }; save(); show('today');
  };
  // Offline
  function renderOffline() {
    refreshSaved().then(() => {
      const list = [...saved].sort((a, b) => BY_ID[a].i - BY_ID[b].i);
      $('dlList').textContent = list.length ? `Saved on this device: ${list.map(lessonName).join(', ')}` : 'No lessons saved yet.';
    });
    if (navigator.storage?.estimate) navigator.storage.estimate().then(e => { $('dlSpace').textContent = `Space used by this app: ${Math.round((e.usage || 0) / 1048576)} MB.`; });
  }
  $('dlNext').onclick = async () => {
    if (!('caches' in window)) return ($('dlStatus').textContent = 'This browser cannot save lessons for offline.');
    const next = nextLesson();
    if (!next) return;
    const list = order().slice(order().findIndex(l => l.id === next.id)).slice(0, 3);
    const c = await caches.open(AUDIO_CACHE);
    $('dlNext').disabled = true;
    try {
      for (const l of list) {
        if (await c.match(audioUrl(l.id))) continue;
        const blob = await fetchLesson(l.id, pct => { $('dlStatus').textContent = `Saving ${lessonName(l.id)}… ${pct}%`; });
        await c.put(audioUrl(l.id), new Response(blob, { headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(blob.size) } }));
      }
      $('dlStatus').textContent = `Saved: ${list.map(l => lessonName(l.id)).join(', ')}. They play without a connection.`;
    } catch { $('dlStatus').textContent = 'Saving stopped: check your connection, or free some space on the device.'; }
    $('dlNext').disabled = false;
    renderOffline();
  };
  $('dlClear').onclick = async () => { try { await caches.delete(AUDIO_CACHE); } catch {} $('dlStatus').textContent = 'Saved lessons removed.'; renderOffline(); };
  // Backup
  $('backupBtn').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...store, profile }, null, 1)], { type: 'application/json' }));
    a.download = `${profile || 'learner'}-lithuanian.json`;
    a.click();
  };
  $('restoreBtn').onclick = () => $('restoreFile').click();
  $('restoreFile').onchange = async e => {
    try { const d = JSON.parse(await e.target.files[0].text()); merge(d); if (d.settings) Object.assign(store.settings, d.settings); save(); show('today'); }
    catch (err) { $('syncStatus').textContent = 'Could not read that file.'; }
  };

  // ---------- sync between devices ----------
  const DEVICE = Math.random().toString(36).slice(2, 8);
  let syncing = false, pushTimer = 0, pushAgain = false, ws = null, lastSync = 0, syncError = '';
  function merge(remote) {
    for (const [id, r] of Object.entries(remote.items || {})) {
      const l = store.items[id];
      if (!l || (r.updated || 0) > (l.updated || 0)) {
        if (id === current && !audio.paused) continue; // don't move a lesson that is playing here
        store.items[id] = r;
      }
    }
    for (const k of ['log', 'secs']) for (const [d, v] of Object.entries(remote[k] || {})) store[k][d] = Math.max(store[k][d] || 0, v);
    for (const [id, v] of Object.entries(remote.lessons || {})) store.lessons[id] = Math.max(store.lessons[id] || 0, v);
  }
  const snapshot = () => JSON.stringify({ name: store.name, items: store.items, log: store.log, secs: store.secs, lessons: store.lessons, settings: store.settings });
  async function api(method, body) {
    const r = await fetch(`${SYNC_URL}/u/${encodeURIComponent(profile)}`, { method, cache: 'no-store', headers: { 'X-Device': DEVICE, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`the sync server said ${r.status}`);
    return r.json();
  }
  function applyRemote(d, fresh) {
    if (!d) return;
    merge(d);
    if (fresh && d.settings) store.settings = { ...store.settings, ...d.settings };
    lastSync = Date.now(); syncError = '';
    save(false);
    if (!$('setup').hidden) return;
    if (tab === 'today') renderToday(); else if (tab === 'lessons') renderLessons(); else if (tab === 'progress') renderProgress();
    renderSync();
  }
  async function pushNow() {
    if (!SYNC_URL || !profile) return;
    if (syncing) { pushAgain = true; return; }
    syncing = true;
    try { applyRemote(await api('PUT', snapshot())); } catch (e) { syncError = e.message; renderSync(); }
    finally { syncing = false; if (pushAgain) { pushAgain = false; pushNow(); } }
  }
  async function pullNow(fresh) {
    if (!SYNC_URL || !profile || syncing) return;
    syncing = true;
    try { applyRemote(await api('GET'), fresh); } catch (e) { syncError = e.message; renderSync(); }
    finally { syncing = false; }
  }
  function queuePush() { if (!SYNC_URL || !profile) return; clearTimeout(pushTimer); pushTimer = setTimeout(pushNow, 2000); }
  function connectLive() {
    if (!SYNC_URL || !profile || ws) return;
    try {
      ws = new WebSocket(`${SYNC_URL.replace(/^http/, 'ws')}/u/${encodeURIComponent(profile)}/ws`);
      ws.onmessage = e => { try { const d = JSON.parse(e.data); if (d.from !== DEVICE) pullNow(); } catch {} };
      ws.onclose = ws.onerror = () => { ws = null; setTimeout(connectLive, 8000); };
    } catch { ws = null; }
  }
  setInterval(() => { try { ws?.send('ping'); } catch {} }, 50000);
  const myLink = () => new URL(profile, new URL('./', location.href)).href;
  function renderSync() {
    if (!profile) return;
    $('myLink').value = myLink();
    $('syncStatus').textContent = !SYNC_URL ? 'Sync between devices is not switched on yet: your progress is saved on this device. To move it to another device, use the backup file below.' : syncError ? `Could not sync: ${syncError}. Your progress is safe on this device; it will try again.` : lastSync ? `Synced · ${new Date(lastSync).toLocaleTimeString()}` : 'Syncing…';
  }
  $('copyLink').onclick = () => { const i = $('myLink'); i.select(); navigator.clipboard?.writeText(i.value).then(() => { $('syncStatus').textContent = 'Link copied.'; }, () => {}); };
  $('syncNow').onclick = () => { pushNow(); };

  // ---------- first run ----------
  const newSlug = name => `${(name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'learner').slice(0, 20)}-${Math.random().toString(36).slice(2, 6)}`;
  function showSetup() {
    const list = $('profileList'); list.textContent = '';
    $('existing').hidden = !profiles.length;
    for (const p of profiles) {
      const b = el('button', null, `I'm ${p.name}`);
      b.onclick = () => useProfile(p.slug);
      list.append(b);
    }
    show('setup');
  }
  function useProfile(slug) {
    profile = slug; ls.set(PROFILE_KEY, slug);
    load();
    show(['lessons', 'letters', 'songs', 'progress', 'more'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today');
    pullNow(!store.items || !Object.keys(store.items).length); connectLive();
  }
  document.querySelectorAll('[data-start]').forEach(b => b.onclick = () => {
    const name = $('nameInput').value.trim() || 'Learner';
    const slug = urlUser || newSlug(name);
    if (!profiles.some(p => p.slug === slug)) profiles.push({ slug, name });
    ls.set(PROFILES_KEY, JSON.stringify(profiles));
    profile = slug; ls.set(PROFILE_KEY, slug);
    load();
    store.name = name;
    store.settings.start = b.dataset.start;
    store.settings.woman = $('setupWoman').checked;
    save();
    useProfile(slug);
  });

  // ---------- start ----------
  $('pSpeed').value = String(S().speed || 1);
  // Someone who is already a learner on another device becomes that learner here by the name in their
  // personal link; their progress then arrives from the sync server.
  $('openLink').onclick = () => {
    const raw = $('linkName').value.trim(), m = raw.match(/[?&]u=([^&#]+)/);
    const name = (m ? m[1] : raw.replace(/[?#].*$/, '').replace(/\/+$/, '').replace(/^.*\//, '')).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
    if (!name) return $('linkName').focus();
    location.href = new URL(`?u=${encodeURIComponent(name)}`, location.href).href;
  };
  $('linkName').onkeydown = e => { if (e.key === 'Enter') $('openLink').click(); };
  if (urlUser) $('haveLink').hidden = true;
  refreshSaved();
  if (profile && (Object.keys(store.items).length || ls.get(KEY(profile)))) {
    show(TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today');
    pullNow(); connectLive();
  } else if (urlUser) {
    // A personal link opened on a new device: take the progress from the server, or set up.
    profile = urlUser;
    (SYNC_URL ? api('GET').catch(() => null) : Promise.resolve(null)).then(d => {
      if (d && (d.settings || d.items)) { store = { ...blank(), ...d, settings: { ...blank().settings, ...(d.settings || {}) } }; save(false); show('today'); lastSync = Date.now(); connectLive(); }
      else { $('nameInput').value = titleCase(urlUser.replace(/-[a-z0-9]{4}$/, '')); showSetup(); }
    });
  } else showSetup();
  if ('serviceWorker' in navigator && !LOCAL) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
