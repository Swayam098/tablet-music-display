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
**[Download Music Display 2.1 (APK)](https://github.com/Swayam098/tablet-music-display/releases/download/v2.1/music-display.apk)**, or see [all releases](https://github.com/Swayam098/tablet-music-display/releases).

It shows the page full screen, keeps the screen on, opens at startup, lets the volume slider work, and plays the songs you pick through the tablet's own Spotify app. Made for a Fire HD 8 (8th generation) and needs Android 8 or newer.

1. Install Spotify on the tablet and sign in.
2. Open the APK on the tablet and install it.
3. In Music Display, open Settings and connect Spotify.
4. Open Devices, tap **This tablet**, and agree if Spotify asks.

The APK opens this repository's own page and uses its Client ID, so it works only for the owner's Spotify account and accounts they have added. To make your own, change `HOME` in `MainActivity.java`, `CLIENT_ID` in `TabletSpotify.java` and `config.js`, build with `tablet-app/build.sh`, and add your package name and SHA1 fingerprint in the Spotify dashboard.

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
