// Makes this page a Spotify player of its own, with Spotify's Web Playback SDK. Loaded only when switched on.
window.Here = (function () {
  const NAME = window.tabletVolume ? 'Music Display' : 'Music Display (browser)'; // so Silk and the app are not mixed up
  const log = [], note = t => { log.unshift(new Date().toLocaleTimeString() + ' ' + t); log.length = Math.min(log.length, 8); };
  let sdk = null, id = '', loading = null, problem = '', misses = 0, spot = '';
  function load() {
    if (!loading) loading = new Promise((done, no) => {
      window.onSpotifyWebPlaybackSDKReady = done;
      const s = document.createElement('script');
      s.src = 'https://sdk.scdn.co/spotify-player.js';
      s.onerror = () => { loading = null; s.remove(); no(new Error('The Spotify web player did not load. Check the Wi-Fi')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  const api = {
    NAME, log, note,
    on: () => !!sdk || !!loading && !id && !problem,
    id: () => id,
    status: () => sdk ? problem || (id ? 'ready' : 'starting') : problem || 'off',
    async start(token, on) {
      if (sdk) return;
      problem = '';
      try { await load(); } catch (e) { problem = e.message; throw e; }
      if (sdk) return;
      const p = sdk = new window.Spotify.Player({ name: NAME, volume: 1, getOAuthToken: cb => token().then(cb, () => {}) });
      const bad = (type, words) => p.addListener(type, e => { problem = words + (e && e.message ? ' (' + e.message + ')' : ''); note(type + ' ' + (e && e.message || '')); on.problem(words); });
      p.addListener('ready', e => { id = e.device_id; problem = ''; note('ready as ' + id.slice(0, 6)); on.ready(id); });
      // Spotify's player reconnects by itself. Step in only if it has not managed after a while
      p.addListener('not_ready', () => { id = ''; note('lost the connection'); setTimeout(() => { if (sdk === p && !id) { note('connecting again'); p.connect(); } }, 15000); });
      p.addListener('player_state_changed', s => {
        // Real progress through a song means the sound works
        const t = s && s.track_window && s.track_window.current_track;
        if (s && !s.paused && s.position > 3000 && t && spot === t.uri) misses = 0;
        spot = t ? t.uri : '';
        on.change();
      });
      p.addListener('autoplay_failed', () => on.problem('Tap play once to start the sound'));
      bad('initialization_error', 'This browser cannot play Spotify by itself');
      bad('authentication_error', 'Spotify wants you to sign in again to play here');
      bad('account_error', 'This Spotify plan does not allow playing in a web player');
      // After a failed song Spotify's player skips to the next. Stop at the second failure, or it runs through the whole list
      p.addListener('playback_error', e => {
        problem = 'This tablet could not play the sound' + (e && e.message ? ' (' + e.message + ')' : '');
        if (++misses < 2) return;
        misses = 0; p.pause().catch(() => {}); on.failed(problem);
      });
      note('connecting');
      if (!await p.connect()) { note('connection refused'); problem = problem || 'could not connect'; }
    },
    stop() { if (sdk) { note('stopped'); sdk.disconnect(); } sdk = null; id = ''; problem = ''; },
    wake() { if (sdk && sdk.activateElement) sdk.activateElement(); }
  };
  return api;
})();
