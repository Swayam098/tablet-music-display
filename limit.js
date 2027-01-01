// A brake for every outside service, so a fault in this page can never flood one of them.
// Normal use stays far below these numbers.
window.Limit = (function () {
  const MOST = { spotify: 90, lyrics: 12, weather: 6, facts: 12 }, used = {}; // requests per minute
  return {
    take(name) {
      const now = Date.now(), list = used[name] = (used[name] || []).filter(t => now - t < 60000);
      if (list.length >= MOST[name]) throw Object.assign(new Error('Too many requests in a short time. Pausing for a moment'), { code: 'limit' });
      list.push(now);
    },
    count: name => (used[name] || []).filter(t => Date.now() - t < 60000).length
  };
})();
