# tablet-music-display

A full-screen Spotify remote for an old Fire tablet. It is a static web page with no build step or server.
Without a Client ID it runs on sample songs.

## Connect Spotify
1. Host this folder at an HTTPS address.
2. Create an app at developer.spotify.com/dashboard (needs Premium) and choose Web API.
3. Add the page's address as a redirect URI. Settings in the app shows the exact text to use.
4. Put the Client ID in `config.js`, or type it in Settings. Never use the Client Secret.

Spotify sign-ins last 6 months. After that the tablet asks you to sign in again.

Other Spotify accounts must be added under User Management in the dashboard (up to 5), or Spotify answers with error 403.

## Tablet app
`music-display.apk` is a small Android app that shows the page full screen, keeps the screen on, opens at startup and lets the volume slider work. Its source is in `tablet-app`.

## Files
- `app.js`: screens and controls
- `spotify.js`: sign-in and Spotify calls
- `lyrics.js`: lyrics from LRCLIB (lrclib.net), a free community database
- `weather.js`: weather for the clock screen from Open-Meteo.com
- `facts.js`: tempo and key from ReccoBeats
- `here.js`: optional, plays music in the page itself with Spotify's Web Playback SDK
- `soundtest.js`: checks protected sound, for the problem page
- `remote.js`: drives the tablet's Spotify app through the tablet app, which uses Spotify's App Remote kit and Gson (both Apache 2.0)
- `demo.js`: sample songs
- `config.js`: your Client ID
