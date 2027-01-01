// Talks to Spotify from the browser. Signs in with PKCE, so no secret is stored anywhere.
window.SpotifyPlayer = function (clientId) {
  const API = 'https://api.spotify.com/v1', AUTH = 'https://accounts.spotify.com', KEY = 'spotify-display';
  const SCOPES = 'user-read-playback-state user-modify-playback-state user-read-recently-played playlist-read-private playlist-read-collaborative user-library-read user-library-modify user-top-read playlist-modify-private playlist-modify-public';
  // Asked for only by people who switch on playing in the browser itself
  const scopes = () => SCOPES + (localStorage.getItem('inside') === 'on' ? ' streaming user-read-email user-read-private' : '');
  const redirect = location.origin + location.pathname.replace(/index\.html$/, '');
  let tok = JSON.parse(localStorage.getItem(KEY) || 'null'), refreshing = null, blocked = readBlocks();
  const trouble = []; // recent refusals, for the Check for problems page
  // Spotify can ask for a long pause. Keep to it over a reload too
  function readBlocks() { try { return JSON.parse(localStorage.getItem('spotify-pause')) || {}; } catch (e) { return {}; } }
  const save = t => { tok = t; t ? localStorage.setItem(KEY, JSON.stringify(t)) : localStorage.removeItem(KEY); };
  const b64 = bytes => btoa(String.fromCharCode.apply(null, bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const rand = () => b64(crypto.getRandomValues(new Uint8Array(48)));
  const fail = (code, msg) => Object.assign(new Error(msg || code), { code });

  // Give up on a request that gets no answer, so the display can never wait for ever
  async function get(url, opts) {
    window.Limit.take('spotify');
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 10000);
    try { return await fetch(url, Object.assign({ signal: stop.signal }, opts)); }
    catch (e) { throw e.name === 'AbortError' ? fail('slow', 'Spotify is slow to answer. Trying again') : e; }
    finally { clearTimeout(t); }
  }
  async function token(params) {
    params.client_id = clientId;
    const r = await get(AUTH + '/api/token', { method: 'POST', body: new URLSearchParams(params) });
    if (!r.ok) {
      // Only a rejected grant ends the login. Outages and Wi-Fi drops keep it.
      if (r.status === 400) { save(null); throw fail('login', 'Please sign in to Spotify again'); }
      throw fail('server', 'Spotify sign-in is not responding');
    }
    const j = await r.json();
    save({ access: j.access_token, refresh: j.refresh_token || (tok && tok.refresh), scope: j.scope || (tok && tok.scope) || '', until: Date.now() + (j.expires_in - 60) * 1000 });
  }
  function refresh() {
    if (!refreshing) {
      const done = () => { refreshing = null; };
      refreshing = token({ grant_type: 'refresh_token', refresh_token: tok.refresh });
      refreshing.then(done, done);
    }
    return refreshing;
  }
  async function call(method, path, body, retried) {
    if (!tok) throw fail('login', 'Please sign in to Spotify');
    // A short rate limit pauses everything. A used-up quota pauses only the feature that hit it.
    const spot = method + path.split('?')[0], until = Math.max(blocked.all || 0, blocked[spot] || 0);
    if (Date.now() < until) throw fail('limit', limitText(until));
    if (Date.now() > tok.until) await refresh();
    const r = await get(API + path, { method, headers: Object.assign({ Authorization: 'Bearer ' + tok.access }, body ? { 'Content-Type': 'application/json' } : {}), body: body && JSON.stringify(body) });
    if (r.status === 401 && !retried) { await refresh(); return call(method, path, body, true); }
    const text = await r.text();
    let j = null;
    try { j = JSON.parse(text); } catch (e) { /* control calls can answer with no JSON */ }
    if (!r.ok) {
      const er = (j && j.error) || {};
      trouble.unshift(new Date().toLocaleTimeString() + ' ' + method + ' ' + path.split('?')[0] + ': ' + r.status + ' ' + (er.reason || '') + ' ' + (er.message || text.slice(0, 80))); trouble.length = Math.min(trouble.length, 6);
      if (r.status === 429) {
        const t = Date.now() + (+r.headers.get('Retry-After') || 10) * 1000;
        blocked[er.reason === 'QUOTA_EXCEEDED' ? spot : 'all'] = t;
        localStorage.setItem('spotify-pause', JSON.stringify(blocked));
        throw fail('limit', limitText(t));
      }
      // Spotify answers in plain text when this account is not on the app's allowlist
      if (r.status === 403 && /may not be registered/i.test(text)) throw fail('notlisted', 'This Spotify account is not allowed to use the app yet. Add its email under User Management in the Spotify developer dashboard, or sign out in Settings and use the account that made the app.');
      if (r.status === 403 && /restriction violated/i.test(er.message || '')) throw fail('restricted', 'Spotify does not allow that right now');
      throw fail(er.reason === 'NO_ACTIVE_DEVICE' ? 'device' : 'http' + r.status, er.message || 'Spotify answered with error ' + r.status);
    }
    return j;
  }
  const limitText = t => 'Spotify’s usage limit was reached. Available again in ' + Math.max(1, Math.ceil((t - Date.now()) / 60000)) + ' min';
  const kept = {};
  const keep = (k, run) => kept[k] && Date.now() - kept[k].at < 300000 ? Promise.resolve(kept[k].v) : run().then(v => { kept[k] = { at: Date.now(), v }; return v; });
  const pic = (imgs, small) => imgs && imgs.length ? imgs[small ? imgs.length - 1 : 0].url : '';
  const mid = imgs => imgs && imgs.length ? imgs[imgs.length > 1 ? 1 : 0].url : ''; // about 300px, light on old tablets
  const track = t => {
    const imgs = (t.album || t.show || t).images;
    return { id: t.id, uri: t.uri, title: t.name, artists: (t.artists || []).filter(a => a.id).map(a => ({ id: a.id, name: a.name })), lead: t.artists && t.artists[0] ? t.artists[0].name : '', artist: t.artists ? t.artists.map(a => a.name).join(', ') : (t.show ? t.show.name : ''), album: t.album ? t.album.name : '', art: pic(imgs), thumb: pic(imgs, true), mid: mid(imgs), duration: t.duration_ms };
  };
  const list = p => {
    const n = (p.items || p.tracks || {}).total;
    return { id: p.id, uri: p.uri, kind: 'playlists', own: p.owner && p.owner.id, shared: p.collaborative, title: p.name, sub: n == null ? 'Playlist' : n + ' songs', art: mid(p.images) };
  };
  const album = a => ({ id: a.id, uri: a.uri, kind: 'albums', title: a.name, sub: (a.artists || []).map(x => x.name).join(', '), art: mid(a.images) });
  const person = a => ({ id: a.id, name: a.name, uri: a.uri, title: a.name, sub: 'Artist', art: mid(a.images) });
  const E = encodeURIComponent, likes = {};
  // Name the device that is playing: a bare "play" is sometimes accepted and then ignored
  let deviceId = '';
  // A player that has just started is unknown to Spotify for a few seconds
  const settle = async run => {
    for (const ms of [700, 1500, 2500, 4000, 0]) {
      try { return await run(); } catch (e) { if (e.code !== 'http404') throw e; if (!ms) throw fail('lost', 'Spotify cannot find this app’s player'); await new Promise(r => setTimeout(r, ms)); }
    }
  };
  const begin = async full => {
    if (window.Remote.takes()) return window.Remote.begin(full);
    const o = full.offset, body = o ? Object.assign({}, full, { offset: o.uri ? { uri: o.uri } : { position: o.position } }) : full;
    deviceId = deviceId || window.Here.id();
    if (!deviceId) return call('PUT', '/me/player/play', body);
    if (deviceId === window.Here.id()) return settle(() => call('PUT', '/me/player/play?device_id=' + E(deviceId), body));
    try { return await call('PUT', '/me/player/play?device_id=' + E(deviceId), body); } catch (e) {
      if (e.code !== 'http404') throw e;
      const gone = deviceId, own = window.Here.id(); deviceId = '';
      if (own && own !== gone) { await settle(() => call('PUT', '/me/player/play?device_id=' + E(own), body)); return; }
      return call('PUT', '/me/player/play', body);
    }
  };
  const history50 = () => keep('recent', async () => (await call('GET', '/me/player/recently-played?limit=50')).items.filter(x => x.track));
  const put = (p, b) => call('PUT', p, b);

  return {
    redirect, trouble,
    signedIn: () => !!tok,
    // Sign-ins made before a feature was added lack its permission
    has: s => !!tok && (tok.scope || '').split(' ').includes(s),
    signOut: () => save(null),
    async login() {
      const verifier = rand(), state = rand();
      sessionStorage.setItem(KEY, JSON.stringify({ verifier, state }));
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
      location.href = AUTH + '/authorize?' + new URLSearchParams({ client_id: clientId, response_type: 'code', redirect_uri: redirect, scope: scopes(), state, show_dialog: 'true', code_challenge_method: 'S256', code_challenge: b64(hash) });
    },
    async finishLogin() {
      const q = new URLSearchParams(location.search);
      if (!q.get('code') && !q.get('error')) return;
      const s = JSON.parse(sessionStorage.getItem(KEY) || '{}');
      sessionStorage.removeItem(KEY);
      history.replaceState(null, '', redirect);
      if (q.get('error')) throw fail('login', 'Spotify sign-in was cancelled');
      if (!s.state || s.state !== q.get('state')) throw fail('login', 'Sign-in did not match. Please try again');
      await token({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: redirect, code_verifier: s.verifier });
    },
    async state() {
      const s = await call('GET', '/me/player?additional_types=track,episode');
      if (!s || !s.item) return null;
      const t = track(s.item);
      if (likes[t.uri] === undefined) {
        likes[t.uri] = false;
        call('GET', '/me/library/contains?uris=' + E(t.uri)).then(r => { likes[t.uri] = !!r[0]; }, () => {});
      }
      const d = s.device || {};
      deviceId = d.id || '';
      return { context: s.context ? s.context.uri : '', playing: s.is_playing, progress: s.progress_ms || 0, track: t, shuffle: s.shuffle_state, repeat: s.repeat_state, liked: likes[t.uri], device: d.name || 'Choose a device', type: d.type || '', no: (s.actions && s.actions.disallows) || {}, volume: d.supports_volume === false ? null : d.volume_percent };
    },
    play: () => window.Remote.takes() ? window.Remote.call('resume') : put('/me/player/play'), pause: () => put('/me/player/pause'),
    next: () => call('POST', '/me/player/next'), prev: () => call('POST', '/me/player/previous'),
    seek: ms => put('/me/player/seek?position_ms=' + Math.round(ms)),
    shuffle: v => put('/me/player/shuffle?state=' + v), repeat: v => put('/me/player/repeat?state=' + v),
    volume: v => put('/me/player/volume?volume_percent=' + v),
    async like(t, v) { await call(v ? 'PUT' : 'DELETE', '/me/library?uris=' + E(t.uri)); likes[t.uri] = v; },
    async queue() { return (await call('GET', '/me/player/queue')).queue.map(track); },
    enqueue: t => call('POST', '/me/player/queue?uri=' + E(t.uri)),
    playlists: () => keep('lists', async () => (await call('GET', '/me/playlists?limit=50')).items.filter(Boolean).map(list)),
    recent: async () => {
      const seen = {};
      return (await history50()).map(x => track(x.track)).filter(t => !seen[t.uri] && (seen[t.uri] = true)).slice(0, 12);
    },
    // Playlists that recent songs were played from, on any device
    origins: async () => (await history50()).map(x => x.context ? x.context.uri || x.context.type : ''),
    sources: async () => (await history50()).map(x => x.context && x.context.uri || '').filter(u => /playlist:/.test(u)),
    account: async () => { const m = await keep('me', () => call('GET', '/me')); return m.display_name || m.id; },
    playlist: async uri => {
      const p = await call('GET', '/playlists/' + E(uri.split(':').pop()) + '?fields=' + E('id,uri,name,images,owner(id)'));
      return Object.assign(list(p), { sub: 'Made by Spotify' });
    },
    async search(q) {
      const r = await call('GET', '/search?type=track,artist,album,playlist&limit=10&q=' + E(q));
      return { tracks: r.tracks.items.filter(Boolean).map(track), artists: r.artists ? r.artists.items.filter(Boolean).slice(0, 5).map(person) : [], albums: r.albums ? r.albums.items.filter(Boolean).map(album) : [], playlists: r.playlists.items.filter(Boolean).map(list) };
    },
    async devices() { return (await call('GET', '/me/player/devices')).devices.filter(d => d.id && !d.is_restricted).map(d => ({ id: d.id, name: d.name, type: d.type, active: d.is_active })); },
    transfer: (id, play) => {
      const go = () => put('/me/player', play ? { device_ids: [id], play: true } : { device_ids: [id] });
      return id === window.Here.id() ? settle(go) : go();
    },
    key: async () => { if (!tok) throw fail('login', 'Please sign in to Spotify'); if (Date.now() > tok.until) await refresh(); return tok.access; },
    playContext: (uri, offset) => begin(offset ? { context_uri: uri, offset } : { context_uri: uri }),
    albums: () => keep('albums', async () => (await call('GET', '/me/albums?limit=50')).items.map(x => x.album).filter(Boolean).map(album)),
    songs: async (l, offset) => {
      const r = await call('GET', '/' + l.kind + '/' + E(l.id) + (l.kind === 'albums' ? '/tracks' : '/items') + '?limit=50&offset=' + offset);
      const ts = l.kind === 'albums' ? r.items : r.items.map(x => x.is_local ? null : x.item || x.track);
      // Remember each song's place: the tablet's Spotify app starts an album or playlist by position
      const place = new Map(ts.map((t, i) => [t, offset + i]));
      return { total: r.total, tracks: ts.filter(t => t && t.uri).map(t => Object.assign(l.kind === 'albums' ? Object.assign(track(t), { art: l.art, thumb: l.art, mid: l.art }) : track(t), { at: place.get(t) })) };
    },
    artist: a => keep('artist ' + a.id, async () => {
      const r = await Promise.all([call('GET', '/artists/' + E(a.id)), call('GET', '/artists/' + E(a.id) + '/albums?include_groups=album,single&limit=10'), call('GET', '/artists/' + E(a.id) + '/albums?include_groups=album,single&limit=10&offset=10')]);
      return Object.assign(person(r[0]), { albums: r[1].items.concat(r[2].items).filter(Boolean).map(album) });
    }),
    // Spotify no longer gives apps an artist's top songs, so search by name, keeping only that exact artist
    artistSongs: (a, offset) => keep('songs ' + a.id + offset, async () => {
      const pages = await Promise.all([0, 10, 20].map(n => call('GET', '/search?type=track&limit=10&offset=' + (offset + n) + '&q=' + E('artist:"' + a.name.replace(/"/g, '') + '"'))));
      const all = pages.reduce((l, p) => l.concat(p.tracks.items.filter(Boolean)), []);
      return { more: all.length === 30 && offset < 270, tracks: all.map(track).filter(t => t.artists.some(x => x.id === a.id)) };
    }),
    top: async range => {
      const q = '?limit=50&time_range=' + range;
      const r = await Promise.all([call('GET', '/me/top/artists' + q), call('GET', '/me/top/tracks' + q)]);
      return { artists: r[0].items.slice(0, 12).map(person), tracks: r[1].items.map(track) };
    },
    ownLists: async () => {
      const me = await keep('me', () => call('GET', '/me'));
      return (await call('GET', '/me/playlists?limit=50')).items.filter(Boolean).map(list).filter(l => l.own === me.id || l.shared);
    },
    addTo: (l, t) => call('POST', '/playlists/' + E(l.id) + '/items', { uris: [t.uri] }),
    liked: async offset => {
      const r = await call('GET', '/me/tracks?limit=50&offset=' + offset);
      return { total: r.total, tracks: r.items.map(x => x.track).filter(Boolean).map(track) };
    },
    playTracks: ts => begin({ uris: ts.map(t => t.uri) }),
    playTrack: t => begin({ uris: [t.uri] })
  };
};
