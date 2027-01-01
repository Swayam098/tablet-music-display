// Drives the Spotify app on this tablet directly, through the Music Display app (see tablet-app).
// Commands sent over the internet are sometimes ignored by that app. These are not sent over the internet.
window.Remote = (function () {
  const link = () => window.tabletSpotify, waiting = {}, log = [];
  const note = t => { log.unshift(new Date().toLocaleTimeString() + ' ' + t); log.length = Math.min(log.length, 8); };
  const HELP = [
    [/CouldNotFindSpotifyApp/, 'Install Spotify on this tablet first'],
    [/NotLoggedIn/, 'Open the Spotify app on this tablet and sign in'],
    [/UserNotAuthorized|AuthenticationFailed/, 'Spotify has not allowed this app yet. Check the two lines in the developer dashboard, then tap Connect'],
    [/OfflineMode/, 'The Spotify app on this tablet is in offline mode']
  ];
  let count = 0, ready = false, joining = null, list = [], ahead = '', playing = '';
  const fail = text => Object.assign(new Error((HELP.find(h => h[0].test(text)) || [0, 'The Spotify app on this tablet did not respond'])[1]), { code: 'remote', detail: text });
  function send(ms, go) {
    return new Promise((done, no) => {
      const id = ++count, t = setTimeout(() => { delete waiting[id]; note('no answer'); no(fail('no answer')); }, ms);
      waiting[id] = (ok, text) => { clearTimeout(t); ok ? done() : (note(text), no(fail(text))); };
      go(id);
    });
  }
  const api = {
    log, client: () => '', here: () => false, changed: () => {},
    available: () => !!link(),
    status: () => ready ? 'connected' : joining ? 'connecting' : 'not connected',
    enabled: () => { try { return !!link() && localStorage.getItem('remote') === 'on'; } catch (e) { return false; } },
    takes: () => api.enabled() && api.here(),
    // Called by the tablet app
    answer(id, ok, text) { const w = waiting[id]; delete waiting[id]; if (w) w(ok, text); },
    event(kind, text) {
      if (kind === 'lost') { ready = false; note('lost: ' + text); return; }
      const uri = text.split(' ')[0];
      if (uri !== playing) { playing = uri; moved(uri); }
      api.changed(uri, / playing$/.test(text));
    },
    start(ask) {
      if (ready) return Promise.resolve();
      if (!joining || ask) {
        const mine = joining = send(ask ? 120000 : 15000, id => link().connectAs ? link().connectAs(id, !!ask, api.client()) : link().connect(id, !!ask)).then(() => {
          ready = true; note('connected'); try { localStorage.setItem('remote', 'on'); } catch (e) { /* works until restart */ }
        });
        const end = () => { if (joining === mine) joining = null; };
        mine.then(end, end);
      }
      return joining;
    },
    async call(what, uri, number) {
      await api.start(false);
      const go = () => send(8000, id => link().run(id, what, uri || '', number || 0));
      try { await go(); } catch (e) {
        if (!/Disconnected|Terminated|DeadObject|no answer/.test(e.detail || '')) throw e;
        ready = false; await api.start(false); await go(); // the Spotify app had been closed: it is started again
      }
      note(what + ' ' + (uri ? uri.split(':').slice(1).join(' ').slice(0, 30) : '') + (what === 'at' ? ' #' + number : '') + ' ok');
    },
    // Same request as Spotify's web "play"
    async begin(body) {
      const at = body.offset && (body.offset.at !== undefined ? body.offset.at : body.offset.position);
      if (body.context_uri && body.offset && at === undefined) throw Object.assign(new Error('Position not known'), { code: 'http404' }); // callers then send the songs
      // One song of an older list may still be queued. Step onto it, so it does not turn up later
      if (ahead && ahead !== playing) await api.call('next').catch(() => {});
      ahead = ''; list = [];
      if (body.context_uri) return at === undefined ? api.call('play', body.context_uri) : api.call('at', body.context_uri, at);
      await api.call('play', body.uris[0]);
      list = body.uris.slice(1); more();
    },
    forget() { list = []; ahead = ''; },
    rest: () => (ahead ? [ahead] : []).concat(list)
  };
  // Loose songs have no playlist behind them, so keep exactly one song queued ahead
  function more() { if (!ahead && list.length) { const u = ahead = list.shift(); api.call('queue', u).catch(() => { if (ahead === u) ahead = ''; }); } }
  function moved(uri) { if (ahead && uri === ahead) { ahead = ''; more(); } }
  return api;
})();
