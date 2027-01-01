// Finds lyrics on LRCLIB (lrclib.net), a free community database. Sends only the song, artist and length.
window.Lyrics = (function () {
  const API = 'https://lrclib.net/api', found = new Map();
  function parse(lrc) {
    const out = [];
    lrc.split('\n').forEach(l => {
      const at = l.match(/\[\d+:\d+(?:[.:]\d+)?\]/g);
      if (!at) return;
      const text = l.replace(/\[[^\]]*\]/g, '').replace(/<\d+:\d+[^>]*>/g, '').trim();
      at.forEach(s => { const m = s.match(/(\d+):(\d+(?:\.\d+)?)/); out.push({ at: (+m[1] * 60 + +m[2]) * 1000, text: text || '♪' }); });
    });
    return out.sort((a, b) => a.at - b.at);
  }
  // "Song (feat. X) - 2011 Remaster" is usually filed as "Song"
  const plainTitle = t => t.replace(/\s*[([](feat|ft|with)\b[^)\]]*[)\]]/i, '').replace(/\s+-\s+.*(remaster|version|edit|mix|live|mono|stereo).*$/i, '').trim() || t;
  async function ask(path, q) {
    window.Limit.take('lyrics');
    const r = await fetch(API + path + '?' + new URLSearchParams(q));
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('The lyrics service is busy');
    return r.json();
  }
  const shape = r => {
    if (r.instrumental) return { instrumental: true };
    const lines = r.syncedLyrics ? parse(r.syncedLyrics) : [];
    return lines.length ? { lines } : r.plainLyrics ? { plain: r.plainLyrics.split('\n') } : null;
  };
  async function look(t) {
    const secs = Math.round(t.duration / 1000), q = { track_name: plainTitle(t.title), artist_name: t.lead || t.artist };
    const exact = await ask('/get', Object.assign({ duration: secs }, q));
    const first = exact && shape(exact);
    if (first && !first.plain) return first;
    // No timed match: try other copies. Timed lyrics only fit a recording of the same length.
    const all = await ask('/search', q) || [];
    const timed = all.find(r => r.syncedLyrics && Math.abs(r.duration - secs) <= 3);
    return timed ? shape(timed) : first || all.filter(r => r.plainLyrics).map(r => shape({ plainLyrics: r.plainLyrics }))[0] || null;
  }
  return {
    parse,
    get(t) {
      if (/:episode:/.test(t.uri)) return Promise.resolve(null);
      if (!found.has(t.uri)) {
        const p = look(t);
        found.set(t.uri, p);
        p.catch(() => found.delete(t.uri)); // a Wi-Fi drop is not "no lyrics"
        if (found.size > 40) found.delete(found.keys().next().value);
      }
      return found.get(t.uri);
    }
  };
})();
