// Tempo and key of a song from ReccoBeats (free, no account). Sends only the song's public Spotify ID.
window.Facts = (function () {
  const MAJOR = ['C', 'D♭ 5♭', 'D 2♯', 'E♭ 3♭', 'E 4♯', 'F 1♭', 'F♯ 6♯', 'G 1♯', 'A♭ 4♭', 'A 3♯', 'B♭ 2♭', 'B 5♯'];
  const MINOR = ['C 3♭', 'C♯ 4♯', 'D 1♭', 'E♭ 6♭', 'E 1♯', 'F 4♭', 'F♯ 3♯', 'G 2♭', 'G♯ 5♯', 'A', 'B♭ 5♭', 'B 2♯'];
  const found = new Map();
  function words(f) {
    if (!f) return '';
    const out = [];
    if (f.tempo > 0) out.push(Math.round(f.tempo) + ' BPM');
    const k = (f.mode === 1 ? MAJOR : f.mode === 0 ? MINOR : [])[f.key];
    if (k) { const p = k.split(' '); out.push(p[0] + (f.mode ? ' major' : ' minor') + (p[1] ? ' (' + p[1] + ')' : '')); }
    return out.join('  ·  ');
  }
  async function look(id) {
    window.Limit.take('facts');
    const r = await fetch('https://api.reccobeats.com/v1/audio-features?ids=' + encodeURIComponent(id));
    if (!r.ok) throw new Error('busy');
    return words((await r.json()).content[0]);
  }
  return {
    words,
    get(t) {
      if (!/^spotify:track:/.test(t.uri)) return Promise.resolve('');
      if (!found.has(t.id)) {
        const p = look(t.id); found.set(t.id, p);
        p.catch(() => setTimeout(() => found.delete(t.id), 60000)); // not more than one try a minute
        if (found.size > 200) found.delete(found.keys().next().value);
      }
      return found.get(t.id);
    }
  };
})();
