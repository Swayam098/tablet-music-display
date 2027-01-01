// Sample player used until Spotify is connected. Invented songs, drawn covers, no sound.
window.DemoPlayer = (function () {
  const svg = s => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">' + s + '</svg>');
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const art = {
    dune: svg('<rect width="600" height="600" fill="#f08a4b"/><circle cx="410" cy="200" r="110" fill="#ffe0a3"/><path d="M0 340Q160 250 330 350T600 320V600H0z" fill="#d1573a"/><path d="M0 430Q210 330 400 440T600 430V600H0z" fill="#9c3535"/><path d="M0 520Q240 430 600 540V600H0z" fill="#5e2130"/>'),
    tide: svg('<rect width="600" height="600" fill="#0d3b66"/>' + seq(9, i => `<path d="M-20 ${210 + i * 46}q80 -60 160 0t160 0t160 0t160 0V620H-20z" fill="hsl(${205 - i * 4} 62% ${30 + i * 6}%)"/>`) + '<circle cx="300" cy="130" r="62" fill="#fdf3d8"/>'),
    fig: svg('<rect width="600" height="600" fill="#5b2a6e"/><path d="M300 90C330 190 480 250 480 390a180 180 0 01-360 0C120 250 270 190 300 90z" fill="#8c3f8f"/><path d="M300 190c20 70 120 110 120 200a120 120 0 01-240 0c0-90 100-130 120-200z" fill="#f3b6c0"/><path d="M300 270c14 40 66 70 66 122a66 66 0 01-132 0c0-52 52-82 66-122z" fill="#d6456b"/>' + seq(12, i => `<circle cx="${300 + 42 * Math.cos(i * .5236)}" cy="${392 + 42 * Math.sin(i * .5236)}" r="6" fill="#ffe3b8"/>`)),
    city: svg('<rect width="600" height="600" fill="#123c3a"/><circle cx="170" cy="170" r="76" fill="#e9f5c9"/>' + [[0, 300, 120], [110, 220, 100], [200, 350, 110], [300, 160, 110], [400, 290, 90], [480, 230, 130]].map((b, k) => `<path d="M${b[0]} ${b[1]}h${b[2]}V600h-${b[2]}z" fill="${k % 2 ? '#1f6f63' : '#2a9580'}"/>` + seq(12, i => (i * 7 + k * 3) % 5 < 2 ? `<path d="M${b[0] + 20 + i % 3 * 28} ${b[1] + 30 + Math.floor(i / 3) * 52}h14v24h-14z" fill="#f4e285"/>` : '')).join('')),
    orbit: svg('<rect width="600" height="600" fill="#e63946"/>' + seq(6, i => `<circle cx="300" cy="300" r="${270 - i * 44}" fill="${i % 2 ? '#e63946' : '#fbe9dc'}"/>`) + '<circle cx="490" cy="112" r="42" fill="#1d2d50"/>'),
    leaf: svg('<rect width="600" height="600" fill="#e9c46a"/>' + seq(7, i => `<path d="M300 560Q${300 + (i - 3) * 130} ${390 - 24 * (3 - Math.abs(i - 3))} ${300 + (i - 3) * 92} ${150 + Math.abs(i - 3) * 44}Q${300 + (i - 3) * 34} ${360} 300 560z" fill="${i % 2 ? '#2d6a4f' : '#40916c'}"/>`)),
    glass: svg('<rect width="600" height="600" fill="#22577a"/>' + [['#38a3a5', 230, 240], ['#f4a261', 370, 240], ['#e76f51', 300, 370]].map(c => `<circle cx="${c[1]}" cy="${c[2]}" r="150" fill="${c[0]}" fill-opacity=".82"/>`).join('')),
    road: svg('<rect width="600" height="330" fill="#f2b5a7"/><circle cx="300" cy="300" r="120" fill="#fff1d6"/><path d="M0 330L150 220 260 330 400 190 600 330z" fill="#7a5c86"/><path d="M0 330h600v270H0z" fill="#3b3355"/><path d="M285 330h30l180 270H105z" fill="#221d36"/>' + seq(4, i => `<path d="M${297 - i * 3} ${352 + i * i * 20 + i * 14}h${6 + i * 6}l${i + 2} ${18 + i * 11}h-${10 + i * 8}z" fill="#fff1d6"/>`))
  };
  const T = (id, title, artist, album, cover, sec) => ({ id, uri: 'demo:track:' + id, title, artist, artists: [{ id: artist, name: artist }], album, art: art[cover], thumb: art[cover], duration: sec * 1000 });
  const tracks = [
    T('1', 'Long Way Down the Coast', 'Mara Vey', 'Salt Roads', 'dune', 227),
    T('2', 'Low Tide', 'The Harbour Lights', 'Nine Waves', 'tide', 198),
    T('3', 'Figs in September', 'Oona Pell', 'Orchard', 'fig', 243),
    T('4', 'Last Train, Lit Windows', 'Night Atlas', 'Upper Floors', 'city', 261),
    T('5', 'Round Again', 'Copper Kettle Club', 'Orbit', 'orbit', 184),
    T('6', 'Greenhouse', 'Lio Marsh', 'Greenhouse', 'leaf', 212),
    T('7', 'Three Colours at Once', 'Saffron Ives', 'Glassworks', 'glass', 235),
    T('8', 'Headlights', 'Mara Vey', 'Salt Roads', 'road', 219)
  ];
  const lists = [['Evening drive', 'road'], ['Slow mornings', 'leaf'], ['Room to think', 'glass'], ['Dinner with friends', 'fig'], ['City after dark', 'city'], ['By the water', 'tide'], ['Loud ones', 'orbit'], ['Summer leftovers', 'dune']]
    .map((l, i) => ({ uri: 'demo:list:' + i, kind: 'playlists', title: l[0], sub: '8 songs', art: art[l[1]] }));
  const albums = [0, 1, 2, 3, 4, 6].map(i => ({ uri: 'demo:album:' + i, kind: 'albums', title: tracks[i].album, sub: tracks[i].artist, art: tracks[i].art }));
  const inside = l => { const n = +l.uri.split(':')[2]; return l.kind === 'albums' ? tracks.filter(t => t.album === l.title) : tracks.slice(n).concat(tracks.slice(0, n)); };
  let devices = [{ id: 'a', name: 'Bedroom speaker', type: 'Speaker', active: true }, { id: 'b', name: 'Phone', type: 'Smartphone', active: false }, { id: 'c', name: 'Laptop', type: 'Computer', active: false }];
  let i = 0, extra = [], current = tracks[0], playing = true, pos = 74000, at = Date.now(), shuffle = false, repeat = 'off', vol = 55;
  // Written for this demo
  const words = {
    1: ['Left the town with the windows down', 'Salt on the glass and the radio low', 'You were asleep before the bridge', 'I let the last exit go', '♪', 'It’s a long way down the coast', 'And I’m not counting the miles', 'Every light that I love the most', 'Is a light we pass for a while', '♪', 'Gas station coffee at half past two', 'A paper map we never could fold', 'You said that the sea looked new', 'I said that it only looked cold', '♪', 'It’s a long way down the coast', 'And the morning is taking its time', 'Of all the roads I could choose the most', 'I’d still choose yours over mine'],
    2: ['The boats lie down on the sand', 'Like they finally heard the news', 'I walk where the water was', 'And carry both my shoes', '♪', 'Low tide, low tide', 'Show me what you hide', 'Everything I threw away', 'Is waiting on the other side']
  };
  const liked = { 1: true, 3: true, 4: true, 7: true };
  const now = () => playing ? pos + Date.now() - at : pos;
  const set = p => { pos = p; at = Date.now(); };
  const go = d => { if (d > 0 && extra.length) current = extra.shift(); else { i = (i + d + tracks.length) % tracks.length; current = tracks[i]; } set(0); };
  const start = n => { i = n; current = tracks[n]; playing = true; set(0); };
  return {
    demo: true,
    has: () => true,
    async albums() { return albums; },
    async songs(l, offset) { const t = inside(l); return { total: t.length, tracks: t.slice(offset) }; },
    async top(range) { const t = range === 'short_term' ? tracks : tracks.slice().reverse(); return { artists: t.slice(0, 5).map(x => ({ id: x.artist, name: x.artist, uri: 'demo:artist:' + tracks.indexOf(x), title: x.artist, sub: 'Artist', art: x.art })), tracks: t }; },
    async artist(a) { const t = tracks.filter(x => x.artist === a.id); return { id: a.id, name: a.name, uri: 'demo:artist:' + tracks.indexOf(t[0]), title: a.name, art: t[0].art, albums: albums.filter(x => x.sub === a.name) }; },
    async artistSongs(a) { return { more: false, tracks: tracks.filter(x => x.artist === a.id) }; },
    async ownLists() { return lists; }, async addTo() {},
    async state() {
      if (now() >= current.duration) repeat === 'track' ? set(0) : go(1);
      return { playing, progress: now(), track: current, shuffle, repeat, liked: !!liked[current.id], device: devices.find(d => d.active).name, volume: vol };
    },
    async play() { set(now()); playing = true; }, async pause() { set(now()); playing = false; },
    async next() { go(1); }, async prev() { now() > 4000 ? set(0) : go(-1); },
    async seek(ms) { set(ms); }, async shuffle(v) { shuffle = v; }, async repeat(v) { repeat = v; },
    async volume(v) { vol = v; }, async like(t, v) { liked[t.id] = v; },
    async lyrics(t) {
      const w = words[t.id];
      return w ? { lines: w.map((text, k) => ({ at: 8000 + k * 6000, text })) } : null;
    },
    async facts(t) { return ['104 BPM  ·  D major (2♯)', '88 BPM  ·  A minor', '122 BPM  ·  E♭ major (3♭)'][t.id % 3]; },
    async queue() { return extra.concat(tracks.slice(i + 1), tracks.slice(0, i)); },
    async enqueue(t) { extra.push(t); },
    async playlists() { return lists; },
    async recent() { return tracks.slice(2, 8); },
    async search(q) {
      const m = s => s.toLowerCase().includes(q.toLowerCase());
      return { tracks: tracks.filter(t => m(t.title + ' ' + t.artist)), artists: tracks.filter((t, k) => m(t.artist) && tracks.findIndex(x => x.artist === t.artist) === k).map(x => ({ id: x.artist, name: x.artist, uri: 'demo:artist:' + tracks.indexOf(x), title: x.artist, sub: 'Artist', art: x.art })), albums: albums.filter(a => m(a.title + ' ' + a.sub)), playlists: lists.filter(l => m(l.title)) };
    },
    async devices() { return devices; },
    async transfer(id) { devices = devices.map(d => Object.assign({}, d, { active: d.id === id })); },
    async playContext(uri, offset) { offset && offset.uri ? start(tracks.findIndex(t => t.uri === offset.uri)) : start(+uri.split(':')[2]); },
    async liked(offset) { const l = tracks.filter(t => liked[t.id]); return { total: l.length, tracks: l.slice(offset) }; },
    async playTracks(ts) { start(tracks.findIndex(x => x.id === ts[0].id)); extra = ts.slice(1); },
    async playTrack(t) { start(tracks.findIndex(x => x.id === t.id)); }
  };
})();
