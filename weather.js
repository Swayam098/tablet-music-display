// Weather for the clock screen from Open-Meteo.com (free, no account). Sends only the town you choose.
window.Weather = (function () {
  const words = c => c === 0 ? 'Clear' : c <= 2 ? 'Partly cloudy' : c === 3 ? 'Cloudy' : c <= 48 ? 'Foggy' : c <= 57 ? 'Drizzle' : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : c <= 86 ? 'Snow showers' : 'Thunderstorm';
  async function ask(url, q) {
    const r = await fetch(url + '?' + new URLSearchParams(q));
    if (!r.ok) throw new Error('The weather service is busy');
    return r.json();
  }
  return {
    async find(name) {
      const r = await ask('https://geocoding-api.open-meteo.com/v1/search', { name, count: 5 });
      return (r.results || []).map(p => ({ name: p.name, area: [p.admin1, p.country].filter(Boolean).join(', '), lat: p.latitude, lon: p.longitude }));
    },
    async now(place, unit) {
      const r = await ask('https://api.open-meteo.com/v1/forecast', { latitude: place.lat, longitude: place.lon, current: 'temperature_2m,weather_code', temperature_unit: unit === 'F' ? 'fahrenheit' : 'celsius' });
      return Math.round(r.current.temperature_2m) + '° ' + words(r.current.weather_code);
    }
  };
})();
