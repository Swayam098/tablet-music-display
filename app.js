(function () {
  const $ = id => document.getElementById(id);
  const P = {
    play: 'M8 5v14l11-7z', pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z', next: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z', prev: 'M6 6h2v12H6zm3.5 6l8.5 6V6z',
    shuffle: 'M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z',
    repeat: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
    like: 'M12 20.5l-1.3-1.2C5.9 15 3 12.300 3 8.900 3 6.200 5.100 4.100 7.800 4.100c1.600 0 3.200.8 4.200 2 1-1.200 2.600-2 4.200-2 2.700 0 4.800 2.100 4.800 4.800 0 3.400-2.900 6.100-7.700 10.400z',
    lyrics: 'M4 5h16v2.200H4zM4 9.300h11v2.200H4zM4 13.600h16v2.200H4zM4 17.900h8v2.200H4z',
    add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z',
    sleep: 'M12 3a9 9 0 109 9c0-.460-.040-.920-.100-1.360a5.390 5.390 0 01-4.400 2.260 5.400 5.400 0 01-3.140-9.800C12.920 3.040 12.460 3 12 3z',
    top: 'M5 10h3v10H5zM10.500 4h3v16h-3zM16 13h3v7h-3z',
    now: 'M12 3v10.550A4 4 0 1014 17V7h4V3z',
    search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    library: 'M4 4h3v16H4zM9 4h3v16H9zM14.200 4.800l2.900-.8 4 15.200-2.900.8z',
    queue: 'M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z',
    devices: 'M17 2H7c-1.100 0-2 .9-2 2v16c0 1.100.9 2 2 2h10c1.100 0 2-.9 2-2V4c0-1.100-.9-2-2-2zm-5 2a2 2 0 110 4 2 2 0 010-4zm0 16a5 5 0 110-10 5 5 0 010 10zm0-8a3 3 0 100 6 3 3 0 000-6z',
    Smartphone: 'M7 1h10a2 2 0 012 2v18a2 2 0 01-2 2H7a2 2 0 01-2-2V3a2 2 0 012-2zm0 4v14h10V5z',
    Computer: 'M4 5h16a1 1 0 011 1v10H3V6a1 1 0 011-1zm1 2v7h14V7zM1 18h22v2H1z',
    settings: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
    volume: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.500 4.500 0 0014 7.970v8.050A4.500 4.500 0 0016.500 12z'
  };
  const icon = n => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (Object.prototype.hasOwnProperty.call(P, n) ? P[n] : P.devices) + '"/></svg>';
  const el = (tag, cls, kids, click) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    (Array.isArray(kids) ? kids : [kids]).forEach(k => { if (k != null) e.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); });
    if (click) e.addEventListener('click', click);
    return e;
  };
  const img = src => { const i = el('img', '', []); i.alt = ''; i.loading = 'lazy'; if (src) i.src = src; return i; };
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  const time = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };

  const framed = window.top !== window;
  let clientId = store.get('client-id', '') || window.CONFIG.clientId;
  // Lyrics, tempo and key come from other services, which Spotify's rules restrict. Off for new people, kept for those who had them
  if (store.get('extras', '') === '') store.set('extras', store.get('spotify-display', '') ? 'on' : 'off');
  const extras = () => player.demo || store.get('extras', 'off') === 'on';
  let spotify = null, player = window.DemoPlayer;
  let S = null, syncedAt = 0, holdUntil = 0, view = 'now', lastActive = Date.now(), seeking = false, sliding = false, wanted = null, artUrl = null, offline = false, timer;

  let toastTimer;
  function toast(m) { $('toast').textContent = m; $('toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3500); }
  function problem(e) {
    if (e.code === 'lost') return lostPlayer();
    if (e.code === 'device' || e.code === 'login') idle(false);
    if (e.code === 'device') { toast('Pick where to play first'); show('devices'); }
    else if (e.code === 'login') { toast(e.message); show('settings'); }
    else if (e.code === 'http403') toast(e.message || 'Spotify did not allow that');
    else if (e instanceof TypeError) toast('No connection. Check the Wi-Fi');
    else toast(e.message || 'That did not work');
  }

  // Colour the room from the album art
  function paint(h, s) {
    const r = document.documentElement.style;
    r.setProperty('--bg', `hsl(${h},${s}%,24%)`); r.setProperty('--deep', `hsl(${h},${s}%,13%)`); r.setProperty('--tint', `hsl(${h},${Math.min(s + 30, 90)}%,82%)`);
  }
  function colour(url) {
    const i = new Image(); i.crossOrigin = 'anonymous';
    i.onload = () => {
      if (url !== artUrl) return;
      try {
        const c = document.createElement('canvas'); c.width = c.height = 24;
        const x = c.getContext('2d'); x.drawImage(i, 0, 0, 24, 24);
        const d = x.getImageData(0, 0, 24, 24).data, bins = Array.from({ length: 12 }, () => [0, 0, 0, 0]);
        for (let k = 0; k < d.length; k += 4) {
          const r = d[k] / 255, g = d[k + 1] / 255, b = d[k + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), ch = mx - mn;
          if (ch < .08) continue;
          const h = (mx === r ? ((g - b) / ch + 6) % 6 : mx === g ? (b - r) / ch + 2 : (r - g) / ch + 4) * 60, n = bins[Math.floor(h / 30) % 12];
          n[0] += ch; n[1] += h * ch; n[2] += ch / mx * ch; n[3]++;
        }
        const b = bins.sort((p, q) => q[0] - p[0])[0];
        b[3] < 12 ? paint(0, 0) : paint(Math.round(b[1] / b[0]), Math.round(Math.min(b[2] / b[0], .62) * 100));
      } catch (e) { paint(0, 0); }
    };
    i.onerror = () => { if (url === artUrl) paint(0, 0); };
    i.src = url;
  }

  const progress = () => S ? Math.min(S.track.duration, S.progress + (S.playing ? Date.now() - syncedAt : 0)) : 0;
  function drawSeek(ms) {
    const d = S ? S.track.duration : 1, p = ms / d;
    if (!seeking) $('seek').value = p * 1000;
    $('seek').style.setProperty('--p', p * 100 + '%');
    $('elapsed').textContent = time(ms); $('total').textContent = S ? time(d) : '0:00';
  }
  // Volume. Phones and tablets refuse Spotify's volume control. If this tablet is the one playing,
  // our Music Display app (see tablet-app) can set its volume instead. Fully Kiosk can too. Stream 3 is media sound.
  const sound = () => window.tabletVolume || window.fully;
  const tabletLevel = () => { try { const v = sound().getAudioVolume(3); return typeof v === 'number' && v >= 0 ? v : null; } catch (e) { return null; } };
  function playsHere() {
    if (!S) return false;
    const said = read('here', {})[S.device];
    return said !== undefined ? said : S.type === 'Tablet' || /\bfire\b|amazon|^KF[A-Z]{3,}/i.test(S.device);
  }
  function volumeNow() {
    if (!S) return null;
    return S.volume != null ? S.volume : playsHere() ? tabletLevel() : null;
  }
  function drawVolume() {
    const v = volumeNow(), none = !!S && v == null;
    $('volume').disabled = !S; $('volume').hidden = $('volnum').hidden = none; $('volnote').hidden = !none;
    if (none) $('volnote').textContent = playsHere() ? 'Use the tablet’s volume buttons' : 'Use the volume buttons on ' + S.device;
    if (v != null && !sliding) $('volume').value = v;
    $('volume').style.setProperty('--p', $('volume').value + '%');
    $('volnum').textContent = S ? $('volume').value + '%' : '';
  }
  let lastUri = '';
  const read = (k, d) => { try { return JSON.parse(store.get(k, null)) || d; } catch (e) { return d; } };
  function setIcon(b, n) { if (b.dataset.icon !== n) { b.dataset.icon = n; b.innerHTML = icon(n); } }
  function draw() {
    const t = S && S.track;
    $('title').textContent = t ? t.title : 'Nothing playing';
    $('artist').textContent = t ? t.artist : 'Start a song, or pick something from your library';
    const a = t ? t.art : '';
    if (t && !player.demo && t.uri !== lastUri) { lastUri = t.uri; store.set('last', JSON.stringify({ art: a, title: t.title, artist: t.artist })); }
    if (a !== artUrl) { artUrl = a; if (a) { $('art').src = a; colour(a); } else { $('art').removeAttribute('src'); paint(0, 0); } }
    $('art').style.visibility = a ? '' : 'hidden';
    setIcon($('play'), S && S.playing ? 'pause' : 'play'); $('play').setAttribute('aria-label', S && S.playing ? 'Pause' : 'Play');
    const on = (id, v) => { $(id).classList.toggle('on', !!v); $(id).setAttribute('aria-pressed', !!v); };
    on('shuffle', S && S.shuffle); on('repeat', S && S.repeat !== 'off'); on('like', S && S.liked);
    $('repeat').classList.toggle('one', !!S && S.repeat === 'track');
    $('seek').disabled = $('like').disabled = $('addto-open').disabled = !S;
    const no = (S && S.no) || {};
    $('shuffle').classList.toggle('no', !!no.toggling_shuffle); $('next').classList.toggle('no', !!no.skipping_next);
    $('repeat').classList.toggle('no', !!(no.toggling_repeat_context && no.toggling_repeat_track));
    drawVolume();
    $('device').lastChild.textContent = S ? S.device : 'Choose a device';
    drawSeek(progress());
    $('ltitle').textContent = $('title').textContent; $('lartist').textContent = t ? t.artist : '';
    const th = t ? t.thumb || a : ''; if ($('lart').getAttribute('src') !== th) $('lart').src = th;
    $('lart').style.visibility = th ? '' : 'hidden';
    setIcon($('lplay'), $('play').dataset.icon); $('lplay').setAttribute('aria-label', $('play').getAttribute('aria-label'));
    if (view === 'lyrics') loadLyrics();
    drawIdle(); songChanged(); newSource(); drawFacts();
  }

  // Lyrics: looked up only while the screen is open, then followed by the song clock
  let lyricFor = null, lyric = null, lineAt = -1, freeUntil = 0;
  let shift = +store.get('lyrics-shift', '0') || 0;
  async function loadLyrics() {
    const t = S && S.track, key = t ? t.uri : '';
    if (key === lyricFor) return;
    lyricFor = key; lyric = null; lineAt = -1; freeUntil = 0;
    const box = $('lines'), say = (m, again) => { box.textContent = ''; box.className = ''; box.appendChild(note(m)); if (again) box.appendChild(el('button', 'pill', 'Try again', () => { lyricFor = null; loadLyrics(); })); };
    box.scrollTop = 0;
    if (!t) return say('Play a song to see its lyrics.');
    if (!extras()) return say('Lyrics are switched off. You can turn them on in Settings.');
    say('Looking for lyrics…');
    let r;
    try { r = await (player.demo ? player.lyrics(t) : window.Lyrics.get(t)); } catch (e) {
      if (lyricFor === key) say(e instanceof TypeError ? 'Could not reach the lyrics service. Check the Wi-Fi.' : e.message, true);
      return;
    }
    if (lyricFor !== key) return;
    if (!r) return say('No lyrics found for this song.');
    if (r.instrumental) return say('This one is instrumental.');
    box.textContent = '';
    if (r.plain) { box.className = 'plain'; r.plain.forEach(x => box.appendChild(el('p', '', x || '\u00a0'))); return; }
    box.className = 'timed'; lyric = r.lines;
    lyric.forEach(l => box.appendChild(el('button', '', l.text, () => { freeUntil = 0; act({ progress: l.at }, () => player.seek(l.at)); })));
    follow();
  }
  function follow() {
    if (view !== 'lyrics' || !lyric) return;
    const now = progress() + shift + 250, box = $('lines');
    let n = -1;
    while (n + 1 < lyric.length && lyric[n + 1].at <= now) n++;
    if (n !== lineAt) {
      if (box.children[lineAt]) box.children[lineAt].className = '';
      if (box.children[n]) box.children[n].className = 'on';
      lineAt = n; box.dataset.moved = '';
    }
    // Leave the scroll alone for a few seconds after a finger touches it
    if (box.dataset.moved !== 'yes' && Date.now() > freeUntil) {
      const l = box.children[Math.max(n, 0)];
      box.scrollTo({ top: l.offsetTop - box.clientHeight * .32, behavior: 'smooth' });
      box.dataset.moved = 'yes';
    }
  }

  // Ask the player what is happening. Just after a tap, trust the tap: Spotify takes a moment to catch up.
  let turn = 0;
  async function sync() {
    clearTimeout(timer);
    const from = player, began = Date.now(), mine = ++turn;
    if (player.demo || player.signedIn()) {
      try {
        const s = await player.state();
        if (from !== player || mine !== turn) return; // a newer look is on its way
        if (began >= holdUntil && !seeking && arrived(s)) { sleepSong(s); S = s; syncedAt = Date.now(); checkVolume(); draw(); }
        if (S && S.playing) { lastActive = Date.now(); if (!ambient() && !manual) idle(false); }
        offline = false;
      } catch (e) {
        if (mine !== turn) return;
        if (e.code === 'login') { S = null; draw(); problem(e); return; }
        if (!offline) { offline = true; problem(e); }
      }
    }
    clearTimeout(timer);
    if (!document.hidden) timer = setTimeout(sync, wait());
  }
  // Speakers can take a few seconds to report a new volume. Show what was asked for until then.
  function checkVolume() {
    if (!wanted || !S) return;
    if (S.device !== wanted.device || S.volume == null || Math.abs(S.volume - wanted.v) <= 3) wanted = null;
    else if (Date.now() < wanted.until) S.volume = wanted.v;
    else { wanted = null; toast(S.device + ' did not change its volume. Use its own volume buttons'); }
  }
  // Spotify counts requests, so check gently: sooner at the end of a song, rarely on the clock screen.
  function wait() {
    if (player.demo) return 1000;
    if (coming && !offline) return 1000;
    if (S && S.playing && !offline) return Math.min(5000, Math.max(1000, S.track.duration - progress() + 700));
    return $('idle').hidden ? 10000 : 30000;
  }
  // After picking a song, show it at once and look often until Spotify reports it too.
  // Without a known song (next, a whole playlist) just look often until the song changes.
  // Some players accept "play this" and then ignore it, though pausing and skipping work. So if nothing
  // changes: pause and ask again, and after that put the song next in the queue and skip to it.
  let coming = null;
  const picks = [], rest = ms => new Promise(r => setTimeout(r, ms));
  const HOW = ['first try', 'after a pause', 'through the queue'];
  function pickNote(c, words) { picks.unshift(new Date().toLocaleTimeString() + ' ' + (c.song ? c.song.title : 'playlist') + ': ' + words); picks.length = Math.min(picks.length, 5); }
  function arrived(s) {
    if (!coming) return true;
    const c = coming, now = s && s.track;
    const done = now && (c.song ? now.uri === c.song.uri || (now.title === c.song.title && now.uri !== c.old) : now.uri !== c.old || (c.context && same(s.context, c.context)));
    if (done) {
      coming = null;
      if (c.run) pickNote(c, 'started, ' + HOW[c.step] + ', ' + Math.round((Date.now() - c.at) / 1000) + ' s');
      if (c.step === 1) { const r = read('route', {}); r[S.device] = 1; store.set('route', JSON.stringify(r)); } // start with the pause next time
      return true;
    }
    if (Date.now() < c.until) {
      if (c.run && Date.now() >= c.next && c.step < (c.song ? 2 : 1)) { c.step++; c.next = Date.now() + 5000; push(c); }
      return !c.song;
    }
    coming = null;
    if (c.run) pickNote(c, 'ignored by ' + S.device);
    if (c.run && now && now.uri === c.old) toast('The Spotify app on ' + S.device + ' is not responding. Open it once, then try again');
    return true;
  }
  async function push(c) {
    try {
      if (c.step === 1) {
        await player.pause().catch(() => {}); await rest(400);
        if (coming === c) await c.run();
      } else {
        await player.enqueue(c.song); await rest(600);
        if (coming === c) await player.next();
      }
    } catch (e) { pickNote(c, HOW[c.step] + ' failed, ' + e.message); }
  }
  async function launch(run, song, more) {
    const local = !player.demo && window.Remote.takes(); // the tablet's Spotify app answers for itself, so no second tries
    const before = S, o = Object.assign({}, more, local ? { once: true } : {}), pauseFirst = !player.demo && !o.once && S && S.playing && read('route', {})[S.device] === 1;
    if (!player.demo) coming = { song: song || null, context: o.context, old: S ? S.track.uri : '', run: o.once ? null : run, step: pauseFirst ? 1 : 0, at: Date.now(), next: Date.now() + 4500, until: Date.now() + (local ? 15000 : o.once ? 8000 : song ? 16000 : 11000) };
    const mine = coming, go = pauseFirst ? async () => { await player.pause().catch(() => {}); await rest(400); if (coming === mine) await run(); } : run;
    const ok = await act(song && S ? { track: song, progress: 0, playing: true, liked: false } : null, go);
    if (!ok && coming === mine) { coming = null; if (before) { S = before; syncedAt = Date.now(); draw(); } }
    return ok;
  }
  async function act(change, run) {
    if (change && S) { S = Object.assign({}, S, { progress: progress() }, change); syncedAt = Date.now(); draw(); }
    holdUntil = Date.now() + (player.demo ? 0 : 1200);
    try { await run(); return true; } catch (e) { holdUntil = 0; problem(e); return false; }
    finally { clearTimeout(timer); timer = setTimeout(sync, player.demo ? 0 : 1250); }
  }

  const row = (t, side, go) => {
    const r = el('div', 'row', [el('button', 'main', [img(t.thumb || t.art), el('span', '', [el('b', '', t.title), el('small', '', t.artist || '')])], go || (() => playTrack(t)))]);
    if (side) r.appendChild(side);
    return r;
  };
  const tile = (t, go) => el('button', 'tile', [el('i', '', img(t.mid || t.art)), el('b', '', t.title), el('small', '', t.sub || t.artist || '')], go);
  async function playTrack(t) { if (await launch(() => player.playTrack(t), t)) show('now'); }
  async function playList(l) { if (await launch(() => player.playContext(l.uri), null, { context: l.uri })) show('now'); }
  // Playing a song from the list carries on down the list
  let loose = [];
  async function playFrom(ts) { loose = ts; markAutoplay(); if (await launch(() => player.playTracks(ts.slice(0, 100)), ts[0])) show('now'); }
  async function shuffleLiked(total) {
    let ts;
    try { ts = (await player.liked(Math.floor(Math.random() * Math.max(1, total - 49)))).tracks; } catch (e) { return problem(e); }
    for (let i = ts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), x = ts[i]; ts[i] = ts[j]; ts[j] = x; }
    if (ts.length) playFrom(ts);
  }
  const note = s => el('p', 'note', s);

  // The queue. Spotify shares only the next few songs, so the rest comes from the album, playlist or list being played.
  let queueAt = 0, queueMost = 50, whole = { uri: '', tracks: [], total: 0, next: 0, done: true }, autoplay = null, autoTimer;
  // Songs Spotify adds by itself after a loose list. Known from the start, so later additions must be somebody's
  function markAutoplay() {
    autoplay = null; clearTimeout(autoTimer);
    if (window.Remote.takes()) autoTimer = setTimeout(() => player.queue().then(q => { const own = new Set(loose.map(t => t.uri)); autoplay = new Set(q.map(t => t.uri).filter(u => !own.has(u))); }, () => {}), 4000);
  }
  async function wholePage() {
    const w = whole, m = w.uri.match(/:(album|playlist):([^:]+)$/);
    const r = /:collection$/.test(w.uri) ? await player.liked(w.next) : await player.songs({ kind: m[1] + 's', id: m[2], uri: w.uri, art: S ? S.track.mid || S.track.art : '' }, w.next);
    w.tracks = w.tracks.concat(r.tracks); w.total = r.total; w.next += 50; w.done = w.next >= r.total;
  }
  // Where Spotify's queue joins a known running order: [songs put in by hand before that point, place in the order]
  function join(q, order) {
    for (let j = 0; j < q.length; j++) {
      const k = order.findIndex(t => t.uri === q[j].uri);
      if (k >= 0 && (!order[k + 1] || (q[j + 1] ? q[j + 1].uri === order[k + 1].uri : j > 0 || q.length === 1))) return [j, k];
    }
    return null;
  }
  async function comingUp() {
    const seenIt = {}, q = (await player.queue()).filter(t => !seenIt[t.uri] && (seenIt[t.uri] = true)), ctx = S && S.context || '';
    const skipTo = i => () => launch(async () => { for (let n = 0; n <= i; n++) await player.next(); }, q[i]).then(ok => { if (ok) show('now'); });
    const mine = (t, i) => ({ t, mine: true, go: skipTo(i) });
    const loosely = (t, list) => ({ t, go: () => playFrom(list.slice(list.indexOf(t))) });
    // A list started on this tablet's Spotify app: one song is queued ahead, and songs added by hand come after it
    if (window.Remote.takes()) {
      const own = window.Remote.rest().map(u => loose.find(t => t.uri === u)).filter(Boolean);
      const p = own.length ? q.findIndex(t => t.uri === own[0].uri) : -1;
      if (own.length && p < 0 && S && !coming && loose.every(t => t.uri !== S.track.uri)) window.Remote.forget(); // something else was started since
      else if (own.length) {
        const after = q.slice(p + 1), end = autoplay ? after.findIndex(t => autoplay.has(t.uri)) : -1;
        const extra = end >= 0 ? after.slice(0, end) : !autoplay || autoplay.size === 0 || after.length <= 10 ? (autoplay ? after : []) : [];
        const hand = q.slice(0, Math.max(p, 0)).concat(extra.filter(t => own.every(o => o.uri !== t.uri)));
        return { list: q.slice(0, Math.max(p, 0)).map(t => mine(t, q.indexOf(t))).concat([loosely(own[0], own)], hand.slice(Math.max(p, 0)).map(t => mine(t, q.indexOf(t))), own.slice(1).map(t => loosely(t, own))) };
      }
    }
    const raw = { list: q.map((t, i) => ({ t, go: skipTo(i) })) };
    if (S && S.shuffle) return Object.assign(raw, { why: 'Shuffle is on, so only the songs Spotify has already chosen are shown.' });
    if (/:(album|playlist):|:collection$/.test(ctx)) {
      if (whole.uri !== ctx || Date.now() - whole.at > 300000) whole = { uri: ctx, at: Date.now(), tracks: [], total: 0, next: 0, done: false };
      let hit = join(q, whole.tracks);
      try { for (let n = 0; !hit && !whole.done && n < 10; n++) { await wholePage(); hit = join(q, whole.tracks); } } catch (e) {
        if (e.code !== 'http404' && e.code !== 'http403') throw e;
        whole.done = true;
        return Object.assign(raw, { why: 'Spotify shares only the next songs of its own playlists.' });
      }
      if (!hit) return raw;
      const play = /:collection$/.test(ctx) ? t => playFrom(whole.tracks.slice(whole.tracks.indexOf(t))) : t => playIn({ uri: ctx }, t);
      // After the last song Spotify carries on with songs of its own choice
      const after = whole.done ? q.map((t, i) => ({ t, go: skipTo(i) })).filter((x, i) => i > hit[0] && !whole.tracks.some(w => w.uri === x.t.uri)) : [];
      return { full: true, list: q.slice(0, hit[0]).map(mine).concat(whole.tracks.slice(hit[1]).map(t => ({ t, go: () => play(t) })), after) };
    }
    const hit = join(q, loose);
    return hit ? { list: q.slice(0, hit[0]).map(mine).concat(loose.slice(hit[1]).map(t => loosely(t, loose))) } : raw;
  }

  // A list of songs that loads 50 more at a time
  function pages(first, load, play) {
    const all = first.tracks.slice(), box = el('div', 'list', []), add = ts => ts.forEach(t => box.appendChild(row(t, null, () => play(t, all))));
    add(all);
    let offset = 50;
    const more = el('button', 'pill', 'Show more', async () => {
      more.disabled = true;
      try { const r = await load(offset); offset += 50; all.push.apply(all, r.tracks); add(r.tracks); more.hidden = offset >= first.total; } catch (e) { problem(e); }
      more.disabled = false;
    });
    more.hidden = offset >= first.total;
    return [box, more];
  }
  // Play in this app itself, without the tablet's Spotify app
  // The player can believe it is connected when Spotify has lost it. Only a fresh page clears that, so try one
  const session = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  function lostPlayer() {
    window.Here.note('unknown to Spotify');
    if (Date.now() - (+session.get('fresh') || 0) < 180000) {
      toast('Spotify still cannot find this app’s player. Pick another device for now'); return show('devices');
    }
    session.set('fresh', Date.now()); session.set('claim', '1');
    toast('Restarting the player…'); setTimeout(() => location.reload(), 1500);
  }
  let nudge, claim = session.get('claim') === '1';
  session.set('claim', '');
  async function takeOver(id) {
    claim = false;
    const ok = await act({ device: window.Here.NAME }, () => player.transfer(id, !!(S && S.playing)));
    if (ok) toast('Music now plays in this app');
    return ok;
  }
  // Picked in the list of devices: switch it on if needed, then move the music here
  // This tablet's own Spotify app, driven directly
  window.Remote.client = () => clientId;
  window.Remote.here = () => !S || !S.device || playsHere();
  let soon;
  window.Remote.changed = uri => {
    if (coming && coming.song && coming.song.uri === uri) { pickNote(coming, 'started on the tablet'); coming.until = Math.max(coming.until, Date.now() + 12000); }
    clearTimeout(soon); soon = setTimeout(sync, 700);
  };
  async function useTablet() {
    coming = null;
    try {
      toast('Connecting to Spotify on this tablet…');
      await window.Remote.start(true);
      if (S && !playsHere()) await window.Remote.call('here');
      clearTimeout(timer); timer = setTimeout(sync, 1000);
      toast('Connected. Music plays on this tablet'); show('now');
    } catch (e) { problem(e); }
  }
  function useInside() {
    if (window.Remote.available()) return useTablet();
    if (oldApp()) return toast('Install the newest Music Display app first');
    store.set('inside', 'on'); window.Here.wake();
    if (!player.has('streaming')) { toast('Spotify needs your OK for this'); return spotify.login().catch(problem); }
    if (window.Here.id()) return takeOver(window.Here.id()).then(ok => { if (ok) show('now'); });
    claim = true; toast('Starting the player…');
    if (!window.Here.on()) playInside(); // already on its way: just wait for it
  }
  function playInside() {
    if (framed || player.demo || window.tabletVolume || store.get('inside', 'off') !== 'on' || !player.has('streaming')) return;
    window.Here.start(() => spotify.key(), {
      ready(id) {
        // Take over from this tablet's Spotify app, or if nothing plays. Leave other speakers alone
        if (!claim && S && S.playing && !playsHere() && S.device !== window.Here.NAME) return;
        takeOver(id);
      },
      change() { clearTimeout(nudge); nudge = setTimeout(() => { if (!coming || Date.now() - coming.at > 800) sync(); }, 400); },
      problem: toast,
      failed(words) {
        store.set('inside', 'off'); store.set('inside-why', new Date().toLocaleTimeString() + ' ' + words);
        setTimeout(() => window.Here.stop(), 1000); // let the pause go out first
        coming = null;
        toast('Playing in this app does not work on this tablet, so it is off again'); show('devices');
      }
    }).catch(problem);
  }
  const oldApp = () => !!window.tabletVolume && (typeof window.tabletVolume.appVersion !== 'function' || window.tabletVolume.appVersion() < 6);
  const permission = why => [note(why), el('button', 'pill solid', 'Allow in Spotify', () => spotify.login().catch(problem))];
  // Artist page
  let singer = null;
  let factsFor = null;
  function drawFacts() {
    const t = S && S.track, key = t ? t.uri : '';
    if (key === factsFor) return;
    factsFor = key; $('facts').textContent = '';
    if (t && extras()) (player.demo ? player.facts(t) : window.Facts.get(t)).then(x => { if (factsFor === key) $('facts').textContent = x; }, () => { if (factsFor === key) factsFor = null; });
  }
  function openArtist(a, others) { singer = { a, others: others || [], from: view === 'singer' ? singer.from : view }; show('singer'); }
  function artistTapped() { const l = S && S.track.artists; if (l && l.length) openArtist(l[0], l); }
  let opened = null, range = 'short_term', adding = false;
  function openList(l) { opened = { list: l, from: view }; show('open'); }
  async function playIn(l, t) { if (await launch(() => player.playContext(l.uri, { uri: t.uri, at: t.at }), t)) show('now'); }
  async function shuffleList(l, total) {
    const go = async () => { await player.playContext(l.uri, total > 1 ? { position: Math.floor(Math.random() * total) } : undefined); await player.shuffle(true); };
    if (await launch(go, null, { context: l.uri })) show('now');
  }

  // Four one-tap playlists on the main screen: the pinned ones, or your first four until you pin some
  const pins = () => read('pins', []);
  function pin(l, on) {
    const p = pins().filter(x => x.uri !== l.uri);
    if (on && p.length >= 4) return toast('Four fit on the main screen. Unpin one first');
    if (on) p.push({ uri: l.uri, title: l.title, art: l.art });
    store.set('pins', JSON.stringify(p));
    toast(on ? 'Pinned to main screen' : 'Unpinned'); drawQuick(); show('open');
  }
  async function drawQuick() {
    const from = player, put = ls => {
      const q = $('quick'); q.textContent = '';
      ls.forEach(l => { const b = el('button', '', [img(l.art), el('span', '', l.title)], () => playList(l)); b.setAttribute('aria-label', 'Play ' + l.title); q.appendChild(b); });
    };
    const p = pins(); put(p);
    try {
      const ls = await player.playlists();
      if (from === player) put(p.length ? p.map(x => ls.find(l => l.uri === x.uri) || x) : ls.slice(0, 4));
    } catch (e) { /* the pinned ones still show */ }
  }

  // Sleep timer. Kept over a page reload.
  let sleeping = read('sleep', null);
  if (sleeping && !(sleeping.at > Date.now())) sleeping = null;
  const minutesLeft = () => Math.max(1, Math.ceil((sleeping.at - Date.now()) / 60000));
  function setSleep(v) { sleeping = v; store.set('sleep', JSON.stringify(v)); drawSleep(); }
  function drawSleep() {
    const b = $('sleep-open'), left = sleeping ? sleeping.song ? '♪' : String(minutesLeft()) : '';
    b.classList.toggle('on', !!sleeping); b.lastChild.textContent = left;
    b.setAttribute('aria-label', sleeping ? sleeping.song ? 'Sleep timer, after this song' : 'Sleep timer, ' + left + ' minutes left' : 'Sleep timer');
  }
  // Spotify refuses "pause" when already paused, and "play" when already playing. Then the wish is met
  async function setPlaying(on) {
    coming = null; // pressing pause also ends any retrying
    try { await (on ? player.play() : player.pause()); } catch (e) {
      if (on && e.code === 'device' && window.Here.id()) return player.transfer(window.Here.id(), true);
      if (e.code !== 'restricted') throw e;
      const s = await player.state();
      if (on ? !(s && s.playing) : s && s.playing) throw e;
    }
  }
  // Turns a refusal into plain words
  const unless = (run, words) => () => run().catch(e => { if (e.code === 'restricted') e.message = words; throw e; });
  async function stopMusic() {
    const was = sleeping; setSleep(null);
    if (!S || !S.playing) return;
    if (await act({ playing: false }, () => setPlaying(false))) toast('Sleep timer: music paused');
    else if ((was.tries || 0) < 5) setSleep({ at: Date.now() + 10000, tries: (was.tries || 0) + 1 }); // Wi-Fi may be back in a moment
  }
  function sleepTick() {
    if (!sleeping) return;
    if (sleeping.at ? Date.now() >= sleeping.at : S && S.playing && S.track.uri === sleeping.song && S.track.duration - progress() < 1500) stopMusic();
    else drawSleep();
  }
  // "End of this song": stop if it just ran out, but move along with a skip
  function sleepSong(next) {
    if (!sleeping || !sleeping.song || !S || !next || next.track.uri === sleeping.song) return;
    if (S.track.uri === sleeping.song && S.track.duration - progress() < 3000) setTimeout(stopMusic, 0);
    else setSleep({ song: next.track.uri });
  }

  // Spotify keeps the song list of its own playlists from other apps, but shares what is coming up.
  // So remember those songs as the playlist plays. Kept for a day, since these playlists change.
  const VERSION = 27, DAY = 86400000;
  // Spotify can write the same playlist's address in two ways, so compare the ID at the end
  const same = (a, b) => !!a && !!b && a.split(':').pop() === b.split(':').pop();
  const keyOf = uri => Object.keys(read('seen', {})).find(k => same(k, uri));
  const seen = uri => { const e = read('seen', {})[uri]; return e && Date.now() - e.at < DAY ? e : null; };
  function saveSeen(uri, e) {
    const all = read('seen', {}); all[uri] = e;
    Object.keys(all).sort((a, b) => all[b].at - all[a].at).slice(6).forEach(k => delete all[k]);
    store.set('seen', JSON.stringify(all));
  }
  async function learn(uri) {
    if (!S || !same(S.context, uri)) return 0;
    const now = S.track, q = await player.queue();
    if (!S || !same(S.context, uri)) return 0;
    const e = seen(uri) || { at: Date.now(), tracks: [] }, had = e.tracks.length;
    [now].concat(q).forEach(t => { if (e.tracks.length < 100 && !e.tracks.some(x => x.uri === t.uri)) e.tracks.push({ id: t.id, uri: t.uri, title: t.title, artist: t.artist, art: t.mid || t.art, thumb: t.thumb, duration: t.duration }); });
    saveSeen(uri, e);
    return e.tracks.length - had;
  }
  // Discover Weekly, Daily Mix and the like are missing from the library Spotify gives apps.
  // But songs say which playlist they came from, so keep each one that gets played anywhere.
  const idOf = uri => uri.split(':').pop();
  async function collect() {
    if (!player.sources) return [];
    const from = player, all = read('found', {}), live = S && /playlist:/.test(S.context || '') ? [S.context] : [];
    const uris = live.concat(await player.sources().catch(() => []));
    uris.forEach(u => { if (!all[idOf(u)]) all[idOf(u)] = { at: 0, last: 0 }; });
    live.forEach(u => { all[idOf(u)].last = Date.now(); });
    // IDs of Spotify's own playlists start with 37i9dQ. Show those whatever the lookup says
    const official = id => id.indexOf('37i9dQ') === 0;
    const basic = id => ({ id, uri: 'spotify:playlist:' + id, kind: 'playlists', title: 'Spotify playlist', sub: 'Made by Spotify', art: live.some(u => idOf(u) === id) ? S.track.mid || S.track.art : '' });
    const stale = Object.keys(all).filter(id => Date.now() - all[id].at > DAY || (official(id) && !all[id].list)).slice(0, 8);
    await Promise.all(stale.map(async id => {
      const e = all[id];
      try {
        const l = await player.playlist('spotify:playlist:' + id);
        e.list = l.own === 'spotify' || official(id) || e.added ? l : null; e.at = Date.now(); e.why = '';
      } catch (x) {
        e.why = x.message;
        // It can still be played even if its name is withheld
        if (!e.list && (official(id) || e.added)) e.list = basic(id);
        if (x.code === 'http404' || x.code === 'http403') e.at = Date.now(); // anything else: look again next time
      }
    }));
    if (from !== player) return [];
    const ids = Object.keys(all).sort((a, b) => all[b].last - all[a].last);
    ids.slice(60).forEach(id => delete all[id]);
    store.set('found', JSON.stringify(all));
    return ids.filter(id => all[id] && all[id].list).map(id => all[id].list);
  }
  function linkBox() {
    const i = el('input', '', []); i.id = 'link'; i.placeholder = 'Or add a Spotify playlist link'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Spotify playlist link');
    const go = () => addLink(i.value).catch(problem);
    i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    return el('div', 'find', [i, el('button', 'pill', 'Add', go)]);
  }
  async function addLink(text) {
    const m = text.match(/playlist[\/:]([A-Za-z0-9]{16,40})/) || text.trim().match(/^([A-Za-z0-9]{22})$/);
    if (!m) return toast('That is not a Spotify playlist link');
    const all = read('found', {}); all[m[1]] = { at: 0, last: Date.now(), added: true };
    store.set('found', JSON.stringify(all));
    const ls = await collect();
    toast(ls.some(l => l.id === m[1]) ? 'Added to your Library' : 'Could not add that playlist'); show('library');
  }
  let source = '';
  function newSource() {
    const c = S ? S.context || '' : '';
    if (c === source) return;
    source = c;
    if (!/playlist:/.test(c) || read('found', {})[idOf(c)]) return;
    collect().then(ls => { if (ls.some(l => same(l.uri, c)) && view === 'library') show('library'); }, () => {});
  }
  let heard = '';
  function songChanged() {
    const key = S ? S.context + S.track.uri : '', uri = S && keyOf(S.context);
    if (key === heard) return;
    heard = key;
    if (view === 'queue') setTimeout(() => { if (view === 'queue' && heard === key) show('queue'); }, 1500);
    if (!uri || !seen(uri)) return;
    // Give Spotify a moment to swap in the new queue
    const look = () => heard === key && learn(uri).then(n => { if (n && view === 'open' && same(opened.list.uri, uri)) show('open'); }, () => {});
    setTimeout(look, 1500); setTimeout(look, 6000);
  }
  async function playSeen(l, t, list) {
    const go = () => player.playContext(l.uri, { uri: t.uri }).catch(e => { if (e.code === 'device' || e.code === 'login' || e.code === 'limit') throw e; return player.playTracks(list.slice(list.indexOf(t))); });
    if (await launch(go, t)) show('now');
  }
  async function spotifyList(l, head, pinButton) {
    const here = S && same(S.context, l.uri);
    let why = '';
    if (here) await learn(l.uri).catch(e => { why = e.message; });
    const ts = (seen(l.uri) || { tracks: [] }).tracks;
    const begin = mixed => async () => { if (await launch(async () => { await player.playContext(l.uri); if (mixed) await player.shuffle(true); }, null, { context: l.uri })) toast('Playing ' + l.title); };
    const bar = el('div', 'bar', [el('button', 'pill solid', here ? 'Start again' : 'Play', begin(false)), el('button', 'pill', 'Shuffle', begin(true)), pinButton]);
    return [head, bar, note(why ? 'Could not get the coming songs: ' + why : ts.length ? 'Songs found so far. Spotify only shares what is coming up in its own playlists, so this list grows as it plays.'
      : 'Press Play and the coming songs will appear here. Spotify does not share the full list of its own playlists with other apps.'),
      el('div', 'list', ts.map(t => { const r = row(t, null, () => playSeen(l, t, ts)); if (S && S.track.uri === t.uri) r.classList.add('on'); return r; }))];
  }

  // Clock screen: shows by itself when nothing plays, and as a music display when nobody touches the tablet
  let weatherAt = 0, bgUrl = '', manual = false;
  const SKY = {
    sun: '<circle cx="12" cy="12" r="5"/><path d="M11 1h2v3h-2zM11 20h2v3h-2zM1 11h3v2H1zM20 11h3v2h-3zM3.500 4.900l1.400-1.400L7 5.600 5.600 7zM17 18.400l1.400-1.400 2.100 2.100-1.400 1.400zM3.500 19.100L5.600 17 7 18.400l-2.100 2.100zM17 5.600l2.100-2.100 1.400 1.400L18.400 7z"/>',
    partly: '<circle cx="9" cy="8" r="4.500" opacity=".65"/><path d="M9 21a4.500 4.500 0 01-.4-9 6 6 0 0111.300 1.600A3.800 3.800 0 0119 21z"/>',
    cloud: '<path d="M7 19a5 5 0 01-.5-10 6.500 6.500 0 0112.300 1.700A4.200 4.200 0 0118 19z"/>',
    rain: '<path d="M7 15a4.500 4.500 0 01-.4-9 6 6 0 0111.300 1.600A3.800 3.800 0 0117 15z"/><path d="M8 17h1.800l-1.200 5H6.800zM12.500 17h1.800l-1.200 5h-1.800zM17 17h1.800l-1.200 5h-1.800z"/>',
    snow: '<path d="M7 15a4.500 4.500 0 01-.4-9 6 6 0 0111.300 1.600A3.800 3.800 0 0117 15z"/><circle cx="8" cy="19" r="1.400"/><circle cx="12.500" cy="21" r="1.400"/><circle cx="17" cy="19" r="1.400"/>',
    storm: '<path d="M7 15a4.500 4.500 0 01-.4-9 6 6 0 0111.300 1.600A3.800 3.800 0 0117 15z"/><path d="M12.500 13l-4 6h3l-1 4.500 4.500-6.500h-3l1.500-4z"/>'
  };
  const ambient = () => store.get('ambient', 'on') === 'on';
  // Shrinking the cover and growing it back blurs it once, which old tablets handle better than a live blur
  function glow(url) {
    if (url === bgUrl) return;
    bgUrl = url;
    const c = $('idlebg'), x = c.getContext('2d'), fill = () => { x.fillStyle = '#1b1b1b'; x.fillRect(0, 0, c.width, c.height); };
    if (!url) return fill();
    const i = new Image();
    i.onload = () => {
      if (url !== bgUrl) return;
      let from = i;
      [8, 24, 80].forEach(n => { const t = document.createElement('canvas'); t.width = t.height = n; const y = t.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(from, 0, 0, n, n); from = t; });
      x.imageSmoothingQuality = 'high'; x.drawImage(from, 0, 15, 80, 50, 0, 0, c.width, c.height);
    };
    i.onerror = fill; i.src = url;
  }
  async function drawIdle() {
    if ($('idle').hidden) return;
    const t = S ? S.track : player.demo ? null : read('last', null), on = !!(S && S.playing), a = t ? t.art || '' : '';
    $('idle').classList.toggle('playing', on);
    $('idlesong').hidden = !t; $('rec').hidden = !a; $('idlebar').hidden = !S;
    if (t) { $('idlelabel').textContent = S ? S.device : 'Last played'; $('idletitle').textContent = t.title; $('idleartist').textContent = t.artist || ''; }
    ['idleart', 'idlecentre'].forEach(n => { if (a && $(n).getAttribute('src') !== a) $(n).src = a; });
    setIcon($('idleplay'), on ? 'pause' : 'play'); $('idleplay').setAttribute('aria-label', on ? 'Pause' : 'Play');
    glow(a); idleBar();
    const place = read('place', null), box = $('idleweather');
    if (!place) { box.textContent = ''; return; }
    if (Date.now() - weatherAt < 1800000) return;
    weatherAt = Date.now();
    try {
      const w = await window.Weather.now(place, store.get('unit', 'C'));
      box.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + SKY[w.kind] + '</svg>';
      box.appendChild(document.createTextNode(w.text + ' in ' + place.name));
    } catch (e) { box.textContent = ''; weatherAt = Date.now() - 1500000; } // try again in 5 minutes
  }
  function idleBar() { if (S) $('idlebar').firstChild.style.width = progress() / S.track.duration * 100 + '%'; }

  let codes = false; // Check for problems: names by default, Spotify's ID codes on request
  const views = {
    // No sign-in keys here, so a photo of it is safe to share with a helper
    async check() {
      const real = !player.demo, chrome = (navigator.userAgent.match(/Chrome\/(\d+)/) || [])[1] || 'unknown', facts = [];
      const add = (k, v) => facts.push(el('li', '', [el('b', '', k), ' ' + v]));
      add('App version', String(VERSION)); add('Browser version', chrome);
      add('Screen', innerWidth + ' × ' + innerHeight);
      add('Tablet animations', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'on');
      add('Spotify', real ? 'connected' : 'not connected, sample songs');
      if (real) {
        const mine = await player.playlists().catch(() => []);
        await collect().catch(() => []);
        const known = read('found', {});
        const nameOf = uri => {
          if (!uri) return 'no playlist';
          if (codes) return uri;
          const own = mine.find(l => same(l.uri, uri)), f = known[idOf(uri)];
          if (own) return own.title;
          if (f && f.list) return f.list.title;
          return /playlist:/.test(uri) ? 'another playlist' : /collection/.test(uri) ? 'Liked Songs' : 'an ' + (uri.split(':').slice(-2)[0] || 'unknown place');
        };
        add('Permissions', ['user-top-read', 'playlist-modify-private', 'playlist-modify-public'].every(s => player.has(s)) ? 'all allowed' : 'some missing: sign out and connect again');
        const line = async (name, run) => { try { add(name, await run()); } catch (e) { add(name, 'failed: ' + e.message); } };
        await line('Signed in as', () => player.account());
        await line('Playing now', async () => { const s = await player.state(); return s ? (s.playing ? 'yes' : 'paused') + ' on ' + s.device + ', from ' + nameOf(s.context) : 'nothing'; });
        add('Volume', !S ? 'nothing playing' : (S.type || 'device') + ', ' + (S.volume != null ? 'through Spotify' : 'Spotify control refused, ' + (playsHere() ? 'this tablet, slider ' + (tabletLevel() != null ? 'works' : 'needs the Music Display app') : 'other device')));
        await line('Coming songs', async () => { const q = await player.queue(); return q.length + ' songs, ' + new Set(q.map(t => t.uri)).size + ' different'; });
        await line('Songs came from', async () => {
          const n = {}; (await player.origins()).forEach(u => { const k = nameOf(u); n[k] = (n[k] || 0) + 1; });
          return Object.keys(n).map(k => n[k] + ' × ' + k).join(', ') || 'no history';
        });
        await line('Spotify playlists', async () => {
          const f = known;
          if (!codes) return Object.keys(f).filter(id => f[id].list).map(id => f[id].list.title).join(', ') || 'none found yet';
          return Object.keys(f).map(id => id + ' = ' + (f[id].list ? f[id].list.title : 'not by Spotify') + (f[id].why ? ' (' + f[id].why + ')' : '')).join(', ') || 'none found yet';
        });
        if (opened) add('Last playlist', opened.list.title + ', ' + (codes ? opened.list.uri + ', ' : '') + (seen(opened.list.uri) ? 'Spotify’s own, ' + seen(opened.list.uri).tracks.length + ' songs found' : 'normal'));
        add('Play in this app', store.get('inside', 'off') === 'on' ? window.Here.status() : 'off' + (store.get('inside-why', '') ? ', stopped ' + store.get('inside-why', '') : '')); if (window.tabletVolume) add('Tablet app', (window.tabletVolume.appVersion ? window.tabletVolume.appVersion() : 1) + (oldApp() ? ', a newer one is ready to install' : ''));
        if (window.Remote.available()) { add('Spotify on tablet', window.Remote.enabled() ? window.Remote.status() : 'not set up'); window.Remote.log.forEach(t => add('Tablet player', t)); }
        if (window.Here.id()) await line('Spotify sees', async () => { const d = await player.devices(); return (d.some(x => x.id === window.Here.id()) ? 'this app' : 'NOT this app') + (d.length ? '; all: ' + d.map(x => x.name).join(', ') : ''); });
        add('Requests', window.Limit.count('spotify') + ' to Spotify in the last minute (the app stops at 90)');
        if (!framed && !window.Remote.available()) add('Sound test', await window.SoundTest());
        window.Here.log.forEach(t => add('Player', t));
        if (window.tabletVolume && window.tabletVolume.lastErrors) window.tabletVolume.lastErrors().split('\n').filter(Boolean).forEach(t => add('App error', t));
        picks.forEach(t => add('Song picked', t));
        const no = player.trouble || [];
        if (codes) no.forEach(t => add('Refused', t)); else add('Refused by Spotify', no.length ? no.length + ' recent, see technical details' : 'nothing');
      }
      return [el('div', 'head', [el('button', 'pill', 'Back', () => show('settings')), el('h2', '', 'Check for problems')]), el('ul', 'facts', facts), el('div', 'bar', [el('button', 'pill', 'Check again', () => show('check')), el('button', 'pill', codes ? 'Hide technical details' : 'Show technical details', () => { codes = !codes; show('check'); })])];
    },
    async library() {
      const face = el('i', 'heart', []), heart = el('button', 'tile', [face, el('b', '', 'Liked Songs'), el('small', '', 'Songs you’ve liked')], () => show('liked'));
      face.innerHTML = icon('like');
      const bars = el('i', 'heart', []), best = el('button', 'tile', [bars, el('b', '', 'Your favourites'), el('small', '', 'Most played songs and artists')], () => show('top'));
      bars.innerHTML = icon('top');
      const r = await Promise.all([player.playlists(), player.recent().catch(() => []), player.albums().catch(() => []), collect().catch(() => [])]);
      const made = r[3].filter(l => !r[0].some(x => same(x.uri, l.uri)));
      return [el('h2', '', 'Your playlists'), el('div', 'tiles', [heart, best].concat(r[0].map(l => tile(l, () => openList(l))))), r[0].length ? null : note('No playlists yet.'),
        player.sources ? el('h2', '', 'Made by Spotify') : null, made.length ? el('div', 'tiles', made.map(l => tile(l, () => openList(l)))) : null,
        player.sources ? note(made.length ? 'Missing one? Play it once in Spotify on any device and it will join these.' : 'Play Discover Weekly, a Daily Mix or any other Spotify playlist once on your phone. It will then appear here to stay.') : null,
        player.sources ? linkBox() : null,
        r[2].length ? el('h2', '', 'Albums') : null, el('div', 'tiles', r[2].map(l => tile(l, () => openList(l)))),
        r[1].length ? el('h2', '', 'Recently played') : null, el('div', 'tiles', r[1].map((t, i) => tile(t, () => playFrom(r[1].slice(i)))))];
    },
    async liked() {
      const first = await player.liked(0), all = first.tracks.slice();
      const count = first.total + (first.total === 1 ? ' song' : ' songs');
      const top = el('div', 'head', [el('button', 'pill', 'Back', () => show('library')), el('h2', '', 'Liked Songs'), el('small', '', count)]);
      if (!all.length) return [top, note('Songs you like will show up here.')];
      top.appendChild(el('button', 'pill solid', 'Shuffle', () => shuffleLiked(first.total)));
      return [top].concat(pages(first, o => player.liked(o), (t, list) => playFrom(list.slice(list.indexOf(t)))));
    },
    async open() {
      const l = opened.list, head = el('div', 'head', [el('button', 'pill', 'Back', () => show(opened.from)), el('h2', '', l.title), el('small', '', l.sub || '')]);
      const pinned = pins().some(p => p.uri === l.uri);
      const pinButton = el('button', 'pill', pinned ? 'Unpin from main screen' : 'Pin to main screen', () => pin(l, !pinned));
      if (seen(l.uri)) return spotifyList(l, head, pinButton);
      const bar = el('div', 'bar', [el('button', 'pill solid', 'Play', () => playList(l)), el('button', 'pill', 'Shuffle', () => shuffleList(l, total)), pinButton]);
      let total = 0, first;
      try { first = await player.songs(l, 0); } catch (e) {
        if (e.code !== 'http404' && e.code !== 'http403') throw e;
        saveSeen(l.uri, { at: Date.now(), tracks: [] });
        return spotifyList(l, head, pinButton);
      }
      total = first.total;
      return [head, bar].concat(first.tracks.length ? pages(first, o => player.songs(l, o), t => playIn(l, t)) : note('There are no songs here yet.'));
    },
    async singer() {
      const a = singer.a, r = await Promise.all([player.artist(a), player.artistSongs(a, 0)]), who = r[0], all = r[1].tracks.slice();
      const box = el('div', 'list', []), add = ts => ts.forEach(t => box.appendChild(row(t, null, () => playFrom(all.slice(all.indexOf(t))))));
      add(all);
      let offset = 30;
      const more = el('button', 'pill', 'Show more', async () => {
        more.disabled = true;
        try { const n = await player.artistSongs(a, offset), fresh = n.tracks.filter(t => !all.some(x => x.uri === t.uri)); offset += 30; all.push.apply(all, fresh); add(fresh); more.hidden = !n.more; } catch (e) { problem(e); }
        more.disabled = false;
      });
      more.hidden = !r[1].more;
      const others = singer.others.filter(x => x.id !== a.id), list = singer.others;
      return [el('div', 'head', [el('button', 'pill', 'Back', () => show(singer.from))]),
        el('div', 'who', [who.art ? img(who.art) : null, el('div', '', [el('h2', '', who.title), el('div', 'bar', [el('button', 'pill solid', 'Play', () => playList(who)),
          el('button', 'pill', 'Shuffle', () => shuffleList(who, 0))].concat(others.map(x => el('button', 'pill', x.name, () => openArtist(x, list)))))])]),
        el('h2', '', 'Songs'), all.length ? box : note('No songs found.'), more,
        who.albums.length ? el('h2', '', 'Albums and singles') : null, el('div', 'tiles', who.albums.map(l => tile(l, () => openList(l))))];
    },
    async top() {
      const head = el('div', 'head', [el('button', 'pill', 'Back', () => show('library')), el('h2', '', 'Your favourites')]);
      if (!player.has('user-top-read')) return [head].concat(permission('To show your most played songs, Spotify needs your OK once more.'));
      const bar = el('div', 'bar', [['short_term', 'Last month'], ['medium_term', '6 months'], ['long_term', 'Year']].map(r => el('button', 'pill' + (range === r[0] ? ' solid' : ''), r[1], () => { range = r[0]; show('top'); })));
      const r = await player.top(range);
      if (!r.tracks.length && !r.artists.length) return [head, bar, note('Not enough listening in this period yet.')];
      return [head, bar, el('h2', '', 'Artists'), el('div', 'tiles', r.artists.map(a => tile(a, () => openArtist(a)))), el('h2', '', 'Songs'),
        el('div', 'list', r.tracks.map((t, i) => { const x = row(t, null, () => playFrom(r.tracks.slice(i))); x.insertBefore(el('span', 'rank', String(i + 1)), x.firstChild); return x; }))];
    },
    async addto() {
      const t = S && S.track, head = el('div', 'head', [el('button', 'pill', 'Back', () => show('now')), el('h2', '', 'Add to playlist'), el('small', '', t ? t.title : '')]);
      if (!t) return [head, note('Play a song first.')];
      if (!player.has('playlist-modify-private') || !player.has('playlist-modify-public')) return [head].concat(permission('To add songs to your playlists, Spotify needs your OK once more.'));
      const ls = await player.ownLists();
      if (!ls.length) return [head, note('You have no playlists of your own yet. Make one in Spotify first.')];
      return [head, el('div', 'list', ls.map(l => row({ title: l.title, artist: l.sub, art: l.art }, null, async () => {
        if (adding) return;
        adding = true;
        const ok = await act(null, () => player.addTo(l, t));
        adding = false;
        if (ok) { toast('Added to ' + l.title); show('now'); }
      })))];
    },
    async sleep() {
      const head = el('div', 'head', [el('button', 'pill', 'Back', () => show('now')), el('h2', '', 'Sleep timer')]);
      const choose = (label, v) => el('button', 'pill', label, () => { setSleep(v); toast('Music will stop ' + (v.song ? 'after this song' : 'in ' + label)); show('now'); });
      const out = [head, note(sleeping ? sleeping.song ? 'Stopping after this song.' : 'Stopping in ' + minutesLeft() + ' min.' : 'Pause the music after:'),
        el('div', 'bar big', [15, 30, 45, 60].map(m => choose(m + ' minutes', { at: Date.now() + m * 60000 })).concat(S ? choose('End of this song', { song: S.track.uri }) : []))];
      if (sleeping) out.push(el('button', 'pill solid', 'Turn off timer', () => { setSleep(null); toast('Sleep timer off'); show('now'); }));
      return out;
    },
    async search() {
      const q = $('q').value.trim();
      if (!q) return [note('Type a song, artist or playlist. Tap a result to play it, or add it to the queue.')];
      const r = await player.search(q);
      if (!r.tracks.length && !r.playlists.length && !r.albums.length && !r.artists.length) return [note('Nothing found for “' + q + '”.')];
      return [r.tracks.length ? el('h2', '', 'Songs') : null, el('div', 'list', r.tracks.map((t, i) => row(t, el('button', 'pill', 'Add to queue', async () => { if (await act(null, () => player.enqueue(t))) toast('Added to queue'); }), () => playFrom(r.tracks.slice(i))))),
        r.artists.length ? el('h2', '', 'Artists') : null, el('div', 'tiles', r.artists.map(a => tile(a, () => openArtist(a)))),
        r.albums.length ? el('h2', '', 'Albums') : null, el('div', 'tiles', r.albums.map(l => tile(l, () => openList(l)))),
        r.playlists.length ? el('h2', '', 'Playlists') : null, el('div', 'tiles', r.playlists.map(l => tile(l, () => openList(l))))];
    },
    async queue() {
      const at = S && S.track, r = await comingUp();
      queueAt = Date.now();
      const first = at ? row(at, null, () => show('now')) : null; if (first) first.classList.add('on');
      const line = (x, i) => row(x.mine ? Object.assign({}, x.t, { artist: x.t.artist + '  ·  Queued' }) : x.t, null, () => x.go(i));
      const more = el('button', 'pill', 'Show more', async () => {
        queueMost += 50;
        if (r.list.length < queueMost && whole.uri && !whole.done) await wholePage().catch(problem);
        show('queue');
      });
      more.hidden = r.list.length <= queueMost && (!r.full || whole.done || !whole.uri);
      return [at ? el('h2', '', 'Now playing') : null, first ? el('div', 'list', first) : null, el('h2', '', 'Next'),
        r.list.length ? el('div', 'list', r.list.slice(0, queueMost).map(line)) : note('Nothing is queued after this song.'), more, r.why ? note(r.why) : null];
    },
    async devices() {
      const inside = window.Here, all = await player.devices(), mine = !player.demo && !framed;
      // Spotify keeps listing players that have gone. Of those with our name, only this one is real
      const near = mine && window.Remote.available(), isTablet = x => x.type === 'Tablet' || (S && x.name === S.device && playsHere());
      const d = mine ? all.filter(x => x.name !== inside.NAME && !(near && isTablet(x))) : all;
      if (near) d.unshift({ id: 'tablet', name: 'This tablet', type: 'Speaker', active: all.some(x => x.active && isTablet(x)), here: true });
      else if (mine) d.unshift({ id: 'inside', name: 'This app (' + inside.NAME + ')', type: 'Speaker', active: !!(inside.id() && all.some(x => x.id === inside.id() && x.active)), here: true });
      return [el('h2', '', 'Play on'), d.length ? el('div', 'list', d.map(x => {
        const i = el('span', 'ico', []); i.innerHTML = icon(x.type);
        const b = el('button', 'main', [i, el('span', '', [el('b', '', x.name), el('small', '', x.active ? 'Playing here' : 'Tap to switch')])], async () => { if (x.here) return useInside(); coming = null; if (await act({ device: x.name }, () => player.transfer(x.id))) show('now'); });
        return el('div', 'row' + (x.active ? ' on' : ''), b);
      })) : note('No devices found. Open Spotify on your phone, computer or speaker, then tap Refresh.'), el('button', 'pill', 'Refresh', () => show('devices'))];
    },
    async settings() {
      const inn = spotify && spotify.signedIn(), out = [el('h2', '', 'Settings')];
      if (inn) out.push(set('Spotify', 'Connected', 'Sign out', () => { window.Here.stop(); spotify.signOut(); S = null; player = window.DemoPlayer; setSleep(null); store.set('last', 'null'); store.set('seen', '{}'); store.set('found', '{}'); store.set('pins', '[]'); drawQuick(); sync(); show('settings'); }));
      else if (framed) out.push(note('You are looking at a preview with sample songs. Spotify sign-in works once this runs at its own web address.'));
      else {
        const c = el('input', '', []); c.id = 'cid'; c.placeholder = 'Spotify Client ID'; c.value = clientId; c.autocomplete = 'off'; c.setAttribute('aria-label', 'Spotify Client ID');
        out.push(note('Showing sample songs. To connect, paste the Client ID of your own Spotify developer app. In that app, add this redirect address: ' + window.SpotifyPlayer('').redirect), c,
          el('div', 'set', [el('button', 'pill solid', 'Connect Spotify', () => {
            clientId = c.value.trim(); if (!clientId) return toast('Enter your Client ID first');
            store.set('client-id', clientId); spotify = window.SpotifyPlayer(clientId); spotify.login().catch(problem);
          })]));
      }
      const dim = store.get('night-dim', 'on') === 'on';
      out.push(set('Dim at night', 'Darker screen from 11 pm to 7 am', dim ? 'On' : 'Off', () => { store.set('night-dim', dim ? 'off' : 'on'); tick(); show('settings'); }));
      const place = read('place', null), unit = store.get('unit', 'C');
      if (place) {
        const w = set('Weather on clock', place.name + (place.area ? ', ' + place.area : '') + '. Weather data by Open-Meteo.com', unit === 'C' ? '°C' : '°F', () => { store.set('unit', unit === 'C' ? 'F' : 'C'); weatherAt = 0; show('settings'); });
        w.appendChild(el('button', 'pill', 'Remove', () => { store.set('place', 'null'); weatherAt = 0; show('settings'); }));
        out.push(w);
      } else {
        const town = el('input', '', []), found = el('div', 'bar', []); town.id = 'town'; town.placeholder = 'Your town or city'; town.autocomplete = 'off'; town.setAttribute('aria-label', 'Town for the weather');
        const look = async () => {
          if (!town.value.trim()) return toast('Type your town first');
          try {
            const r = await window.Weather.find(town.value.trim()); found.textContent = '';
            if (!r.length) return toast('No town found with that name');
            r.forEach(p => found.appendChild(el('button', 'pill', p.name + (p.area ? ', ' + p.area : ''), () => { store.set('place', JSON.stringify(p)); weatherAt = 0; toast('Weather set to ' + p.name); show('settings'); })));
          } catch (e) { problem(e); }
        };
        town.addEventListener('keydown', e => { if (e.key === 'Enter') look(); });
        out.push(el('div', 'set', [el('span', '', ['Weather on clock', el('small', '', 'Weather data by Open-Meteo.com')])]), el('div', 'find', [town, el('button', 'pill', 'Find', look)]), found);
      }
      if (inn && window.Remote.available()) {
        out.push(set('Spotify on this tablet', window.Remote.enabled() ? 'Plays the songs you pick. Now: ' + window.Remote.status() : 'Connect once, so the songs you pick play on this tablet', window.Remote.enabled() ? 'Reconnect' : 'Connect', useTablet));
      } else if (inn) {
        const on = store.get('inside', 'off') === 'on';
        out.push(set('Play music in this app', oldApp() ? 'Install the newest Music Display app first' : on ? 'The tablet’s Spotify app is not needed. Now: ' + window.Here.status() : 'Turn on if the tablet’s Spotify app ignores the songs you pick', on ? 'On' : 'Off', () => {
          if (oldApp()) return toast('Install the newest Music Display app first');
          store.set('inside', on ? 'off' : 'on');
          if (on) window.Here.stop();
          else if (!player.has('streaming')) { toast('Spotify needs your OK for this'); return spotify.login().catch(problem); }
          else { window.Here.wake(); playInside(); }
          show('settings');
        }));
      }
      if (S && S.volume == null) {
        const here = playsHere();
        out.push(set('Is “' + S.device + '” this tablet?', !here ? 'Say yes if the music comes from this tablet' : tabletLevel() != null ? 'The volume slider changes this tablet’s sound' : 'For the volume slider, open the display in the free Music Display app', here ? 'Yes' : 'No', () => { const h = read('here', {}); h[S.device] = !here; store.set('here', JSON.stringify(h)); draw(); show('settings'); }));
      }
      const move = d => () => { shift = Math.max(-5000, Math.min(5000, shift + d)); store.set('lyrics-shift', shift); show('settings'); };
      const timing = set('Lyrics timing', shift ? Math.abs(shift) / 1000 + ' s ' + (shift > 0 ? 'earlier' : 'later') : 'Matches the song. Adjust if your speaker lags', 'Later', move(-250));
      timing.appendChild(el('button', 'pill', 'Earlier', move(250)));
      out.push(timing);
      if (!player.demo) out.push(set('Lyrics, BPM and key', 'From LRCLIB and ReccoBeats, not from Spotify. Spotify’s rules for apps restrict this', extras() ? 'On' : 'Off', () => { store.set('extras', extras() ? 'off' : 'on'); lyricFor = factsFor = null; draw(); show('settings'); }));
      out.push(set('Clock screen', 'Appears after 2 minutes with nothing playing', 'Show now', () => { idle(true); manual = true; }));
      out.push(set('Show it while music plays', 'Cover, clock and spinning record after a minute without a touch', ambient() ? 'On' : 'Off', () => { store.set('ambient', ambient() ? 'off' : 'on'); show('settings'); }));
      const up = set('App version ' + VERSION, 'If something looks old or broken, load the newest version', 'Update', () => location.replace(location.pathname + '?fresh=' + Date.now()));
      up.appendChild(el('button', 'pill', 'Check for problems', () => show('check')));
      out.push(up);
      if (document.documentElement.requestFullscreen) out.push(set('Full screen', 'Hide the browser bars', document.fullscreenElement ? 'Exit' : 'Enter', () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => toast('Full screen is not available here')); }));
      return out;
    }
  };
  const set = (name, sub, label, go) => el('div', 'set', [el('span', '', [name, el('small', '', sub)]), el('button', 'pill', label, go)]);

  let ticket = 0;
  async function show(v) {
    const same = v === view, mine = ++ticket; view = v;
    document.querySelectorAll('.view').forEach(s => { s.hidden = s.id !== v; });
    document.querySelectorAll('#rail button').forEach(b => { const on = b.dataset.view === ({ liked: 'library', open: 'library', singer: singer && { top: 'library', open: 'library' }[singer.from] || (singer && singer.from), top: 'library', addto: 'now', sleep: 'now', check: 'settings' }[v] || v); b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
    if (v === 'lyrics') { loadLyrics(); $('lines').dataset.moved = ''; follow(); }
    if (!views[v]) return;
    const body = $(v).querySelector('.body');
    if (!same) { body.textContent = ''; $(v).scrollTop = 0; if (v === 'queue') queueMost = 50; }
    let kids;
    try { kids = await views[v](); } catch (e) {
      if (mine !== ticket) return;
      if (e.code === 'login') return problem(e);
      kids = [note('Could not load this. ' + (e instanceof TypeError ? 'Check the Wi-Fi.' : e.message)), el('button', 'pill', 'Try again', () => show(v))];
    }
    if (mine !== ticket) return;
    body.textContent = ''; kids.forEach(k => k && body.appendChild(k));
  }

  function idle(on) { if (!on) manual = false; if ($('idle').hidden === on) { $('idle').hidden = !on; if (on) { drawIdle(); drift(); } } }
  function drift() { $('idlebox').style.transform = 'translate(' + Math.round(Math.random() * 24 - 12) + 'px,' + Math.round(Math.random() * 20 - 10) + 'px)'; }
  let minute = -1;
  function tick() {
    const d = new Date(), h = d.getHours(), t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[ap]\.?m\.?$/i, '');
    $('clock').textContent = $('idletime').textContent = t;
    $('idledate').textContent = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
    $('dim').classList.toggle('on', store.get('night-dim', 'on') === 'on' && (h >= 23 || h < 7) && Date.now() - lastTouch > 20000);
    if (d.getMinutes() !== minute) { minute = d.getMinutes(); if (!$('idle').hidden) { drawIdle(); drift(); } } // moves each minute so nothing burns in
    if (S && S.playing ? ambient() && view === 'now' && Date.now() - lastTouch > 60000 : Date.now() - lastActive > 120000) idle(true);
    if (!$('idle').hidden) idleBar();
    if (S && S.playing && !seeking && view === 'now') drawSeek(progress());
    if (S && S.volume == null && view === 'now' && !sliding) drawVolume(); // follow the tablet's own buttons
    // Songs added from a phone should turn up while the queue is open
    if (view === 'queue' && Date.now() - queueAt > 10000 && Date.now() - lastTouch > 4000 && !document.hidden) { queueAt = Date.now(); show('queue'); }
    sleepTick();
  }

  let lastTouch = Date.now();
  document.addEventListener('pointerdown', () => { lastTouch = lastActive = Date.now(); window.Here.wake(); $('dim').classList.remove('on'); }, true);
  $('idle').addEventListener('click', () => { idle(false); sync(); });
  $('idleplay').addEventListener('click', e => { e.stopPropagation(); $('play').click(); });

  $('tabs').innerHTML = [['now', 'Now playing'], ['lyrics', 'Lyrics'], ['library', 'Library'], ['search', 'Search'], ['queue', 'Queue'], ['devices', 'Devices']].map(t => `<button id="tab-${t[0]}" data-view="${t[0]}" aria-label="${t[1]}">${icon(t[0])}</button>`).join('');
  ['shuffle', 'prev', 'next', 'repeat', 'like'].forEach(n => { $(n).innerHTML = icon(n); });
  $('lprev').innerHTML = icon('prev'); $('lnext').innerHTML = icon('next'); $('tab-settings').innerHTML = icon('settings'); $('volicon').innerHTML = icon('volume'); $('addto-open').innerHTML = icon('add'); $('sleep-open').innerHTML = icon('sleep') + '<span></span>'; $('burst').innerHTML = icon('like'); $('queue-open').innerHTML = icon('queue') + '<span>Queue</span>'; $('device').innerHTML = icon('devices') + '<span></span>';
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));

  $('artist').onclick = $('lartist').onclick = artistTapped;
  $('play').onclick = () => { const p = S && S.playing; act({ playing: !p }, () => setPlaying(!p)); };
  $('lplay').onclick = () => $('play').click(); $('lnext').onclick = () => $('next').click(); $('lprev').onclick = () => $('prev').click();
  ['pointerdown', 'touchmove', 'wheel'].forEach(n => $('lines').addEventListener(n, () => { freeUntil = Date.now() + 5000; $('lines').dataset.moved = ''; }, { passive: true }));
  $('next').onclick = () => launch(unless(() => player.next(), 'There is no next song. Pick a playlist to keep going'), null, { once: true });
  // With no previous song, start this one again, as Spotify itself does
  $('prev').onclick = () => launch(() => player.prev().catch(e => { if (e.code !== 'restricted') throw e; return player.seek(0); }), null, { once: true });
  $('shuffle').onclick = () => { const v = !(S && S.shuffle); act({ shuffle: v }, unless(() => player.shuffle(v), 'Shuffle is not available for what is playing')); };
  $('repeat').onclick = () => { const v = { off: 'context', context: 'track', track: 'off' }[S ? S.repeat : 'off']; act({ repeat: v }, unless(() => player.repeat(v), 'Repeat is not available for what is playing')); };
  const setLike = v => { const t = S.track; act({ liked: v }, () => player.like(t, v)).then(ok => { if (ok) toast(v ? 'Added to Liked Songs' : 'Removed from Liked Songs'); }); };
  $('like').onclick = () => { if (S) setLike(!S.liked); };
  // Swipe the cover to skip, double-tap it to like
  let grab = null, tapped = 0;
  const art = $('art'), slide = x => { art.style.transform = x ? 'translateX(' + x + 'px)' : ''; };
  $('cover').addEventListener('pointerdown', e => { if (!S) return; grab = { x: e.clientX, y: e.clientY }; art.style.transition = 'none'; try { $('cover').setPointerCapture(e.pointerId); } catch (x) { /* fine without */ } });
  $('cover').addEventListener('pointermove', e => { if (grab) slide((e.clientX - grab.x) * .6); });
  $('cover').addEventListener('pointercancel', () => { grab = null; art.style.transition = ''; slide(0); });
  $('cover').addEventListener('pointerup', e => {
    if (!grab) return;
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y; grab = null; art.style.transition = ''; slide(0);
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { tapped = 0; $(dx < 0 ? 'next' : 'prev').click(); return; }
    if (Math.abs(dx) > 12 || Math.abs(dy) > 12) return;
    if (Date.now() - tapped > 350) { tapped = Date.now(); return; }
    tapped = 0; if (!S) return;
    const b = $('burst'); b.className = ''; void b.offsetWidth; b.className = 'go';
    S.liked ? toast('Already in Liked Songs') : setLike(true);
  });
  $('seek').oninput = e => { seeking = true; drawSeek(e.target.value / 1000 * S.track.duration); };
  $('seek').onchange = e => { const ms = e.target.value / 1000 * S.track.duration; seeking = false; act({ progress: ms }, unless(() => player.seek(ms), 'You cannot jump ahead in this one')); };
  $('volume').oninput = e => { sliding = true; drawVolume(); if (S && S.volume == null) setHere(+e.target.value); };
  const setHere = v => { try { sound().setAudioVolume(v, 3); } catch (e) { toast('The tablet did not allow the volume change'); } };
  $('volume').onchange = e => {
    const v = +e.target.value; sliding = false;
    if (S.volume == null) { setHere(v); return drawVolume(); }
    wanted = { v, device: S.device, until: Date.now() + 6000 };
    act({ volume: v }, () => player.volume(v)).then(ok => { if (!ok) wanted = null; });
  };
  $('volume').addEventListener('pointercancel', () => { sliding = false; });
  let typing;
  $('q').oninput = () => { clearTimeout(typing); typing = setTimeout(() => show('search'), 700); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { sync(); awake(); } });
  window.addEventListener('online', sync);
  function awake() { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); }

  async function start() {
    if (window.Remote.enabled()) window.Remote.start(false).catch(() => {}); // wakes the Spotify app too
    show('now'); tick(); setInterval(tick, 1000); setInterval(follow, 250); awake();
    if (clientId && !framed) {
      spotify = window.SpotifyPlayer(clientId);
      try { await spotify.finishLogin(); } catch (e) { problem(e); }
      if (spotify.signedIn()) player = spotify;
    }
    drawQuick(); drawSleep(); playInside();
    sync();
  }
  start();
})();
