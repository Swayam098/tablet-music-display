<div align="center">

# Music Display

**Turn an old tablet into a beautiful, always-on screen for your Spotify.**

[**Open the web app**](https://swayam098.github.io/tablet-music-display/) &nbsp;·&nbsp; [**Download the tablet app**](https://github.com/Swayam098/tablet-music-display/raw/main/music-display.apk) &nbsp;·&nbsp; [**Set it up**](#set-it-up)

<img src="docs/now-playing.png" width="820" alt="The main screen: large album art on the left, song title, play controls and volume on the right">

</div>

Music Display shows what is playing in big, clear type with buttons you can hit from across the desk. Pick songs, browse your library, and choose which speaker plays, all without reaching for your phone.

It was made for an unused Amazon Fire HD 8, and the web app works in any modern browser.

> **Try it first.** Open the [web app](https://swayam098.github.io/tablet-music-display/) and you can tap around straight away with made-up songs. No account needed, and no sound.

---

## Contents

- [What it can do](#what-it-can-do)
- [Web app or tablet app?](#web-app-or-tablet-app)
- [What you need](#what-you-need)
- [Set it up](#set-it-up)
  - [Step 1: Get your own Client ID](#step-1-get-your-own-client-id)
  - [Step 2: Use the web app](#step-2-use-the-web-app)
  - [Step 3: Install the tablet app (optional)](#step-3-install-the-tablet-app-optional)
- [Everyday use](#everyday-use)
- [Fixing problems](#fixing-problems)
- [Privacy and safety](#privacy-and-safety)
- [For developers](#for-developers)
- [Good to know](#good-to-know)
- [Licence](#licence)

---

## What it can do

| | |
|---|---|
| **Big player** | Album art, play, skip, seek, shuffle, repeat, like and volume. The screen takes its colour from the cover. |
| **Gestures** | Swipe the cover to change song. Double-tap it to like. |
| **Your library** | Playlists, albums, Liked Songs, recently played, and your most played songs and artists. |
| **Search and artists** | Find anything, or tap an artist's name to see their songs and albums. |
| **Queue** | See the rest of the album or playlist, plus songs queued from your phone, and jump to any of them. |
| **Speakers** | Move the music to your phone, computer or speaker. |
| **Quick play** | Pin four playlists to the main screen. |
| **Sleep timer** | Stop after 15 to 60 minutes, or at the end of the song. |
| **Clock screen** | A large clock with the weather and a spinning record. |
| **Extras, off by default** | Lyrics that follow the song, plus tempo and key. [Read this first.](#good-to-know) |

<table>
<tr>
<td width="50%"><img src="docs/clock.jpg" alt="Clock screen with the time, weather and a record sliding out of its cover"><br><b>Clock screen</b></td>
<td width="50%"><img src="docs/library.png" alt="Library with a grid of playlist covers"><br><b>Library</b></td>
</tr>
<tr>
<td><img src="docs/lyrics.png" alt="Lyrics in large type with the current line lit up"><br><b>Lyrics</b></td>
<td><img src="docs/artist.png" alt="Artist page with songs and albums"><br><b>Artist page</b></td>
</tr>
</table>

<sub>The songs, artists and covers in these pictures are invented.</sub>

---

## Web app or tablet app?

Both show the same screens. **Start with the web app.** Add the tablet app only if you have an Android or Fire tablet that should be a permanent display.

| | Web app | Tablet app |
|---|---|---|
| Works on | Any modern browser | Android 8 or newer, including Fire tablets |
| Install | Nothing | One file |
| Full screen | Tap a button each time | Always |
| Keeps the screen on | In most browsers | Yes |
| Opens when the tablet starts | No | Yes |
| Plays on the tablet itself | In browsers that support it | Yes, through the Spotify app |
| Volume slider for the tablet | While the browser plays the music | Yes |

---

## What you need

- **Spotify Premium.** Spotify requires it for this.
- **About 10 minutes** for the one-time setup.
- A phone or computer for Step 1, since it involves some copying and pasting.

---

## Set it up

### Step 1: Get your own Client ID

Spotify only lets a small app like this serve its owner and a few invited people. So everyone who uses Music Display makes their own free "developer app". It is a short form, with no coding.

1. Open the [Spotify developer dashboard](https://developer.spotify.com/dashboard) and sign in with your Premium account.
2. Choose **Create app**.
3. Give it any name and description, such as `My display`.
4. Under **Redirect URIs**, paste this exactly, including the last slash, and choose **Add**:
   ```
   https://swayam098.github.io/tablet-music-display/
   ```
5. Under the question about which APIs you will use, tick **Web API**, **Web Playback SDK** and **Android**.
6. Accept the terms and **Save**.
7. Copy the **Client ID** shown on your app's page. It is 32 letters and numbers.

> [!IMPORTANT]
> You only need the **Client ID**, which is not secret. Never share or type in the **Client Secret**. Music Display never asks for it.

### Step 2: Use the web app

1. Open **<https://swayam098.github.io/tablet-music-display/>** on the device you want to use.
2. Tap the **sliders icon** at the bottom of the side menu to open **Settings**.
3. Replace what is in the **Spotify Client ID** box with your own Client ID.
4. Tap **Connect Spotify**, sign in, and agree.
5. Play a song in Spotify on any device. It appears on the display within a few seconds.

**To choose where the music plays,** open **Devices** (the speaker icon) and tap a device. If a device is missing, open Spotify on it first.

**To play the music in the browser itself,** go to **Settings**, turn on **Play music in this app**, and agree when Spotify asks. This needs full Premium. Mobile-only plans do not work here.

**To fill the whole screen,** go to **Settings → Full screen → Enter**.

That is all you need. The next step is only for tablets that should act as a permanent display.

### Step 3: Install the tablet app (optional)

**First, tell Spotify about the app.** In the [developer dashboard](https://developer.spotify.com/dashboard), open your app, then **Settings → Edit**. Under **Android packages**, add these two lines and save:

| Field | Value |
|---|---|
| Package name | `app.musicdisplay` |
| SHA1 fingerprint | `97:DB:15:CF:65:23:64:F8:B1:C3:32:D0:C6:FD:57:8D:7E:48:F6:69` |

**Then, on the tablet:**

1. Install the **Spotify** app from your tablet's app store and sign in. It is what plays the sound.
2. Open this page in the tablet's browser and [download the APK](https://github.com/Swayam098/tablet-music-display/raw/main/music-display.apk).
3. Open the downloaded file and tap **Install**. If the tablet blocks it, allow your browser to install unknown apps, and turn that off again afterwards.
4. Open **Music Display**, go to **Settings**, enter your Client ID and tap **Connect Spotify**.
5. Open **Devices** and tap **This tablet**. Tap **Agree** if Spotify asks.
6. Pick a song.

**Using a Bluetooth speaker?** Pair it with the tablet in the tablet's own Bluetooth settings. Everything played on **This tablet** then comes out of it.

---

## Everyday use

| To do this | Do that |
|---|---|
| Skip or go back | Swipe the cover left or right |
| Like a song | Double-tap the cover, or tap the heart |
| Save a song to a playlist | Tap **+** |
| See what is next, or jump to a song | Tap **Queue**, then tap a song |
| See an artist's songs | Tap their name |
| Pin a playlist to the main screen | Open it and tap **Pin to main screen** |
| Stop the music later | Tap the **moon** |
| Add weather to the clock | **Settings → Weather on clock** |
| Get the newest version | **Settings → Update** |

**Where are Discover Weekly and Daily Mix?** Spotify leaves its own playlists out of the library it shares with apps. Play one once on any device and it appears under **Made by Spotify** to stay. You can also paste its link there.

**Why is the queue sometimes short?** With shuffle on, and for playlists made by Spotify, Spotify shares only the next few songs. Otherwise the queue shows everything that is left.

---

## Fixing problems

| What you see | What to do |
|---|---|
| **INVALID_CLIENT: Invalid redirect URI** | The address from Step 1 must match exactly, including `https://` and the last slash. |
| **This Spotify account is not allowed to use the app yet** | You are using someone else's Client ID. Enter your own, or ask its owner to add you under **User Management**. |
| **Nothing playing** | Start a song in Spotify, and check that the display uses the same account. |
| **The volume slider is replaced by a note** | iPhones and some other devices do not let apps change their volume. Use the device's own buttons. |
| **Spotify has not allowed this app yet** | Check the package name and fingerprint from Step 3, then tap **This tablet** again. |
| **Lyrics run ahead of or behind the song** | **Settings → Lyrics timing**. Bluetooth speakers often add a delay. |
| **It asks you to sign in again** | Spotify sign-ins last 6 months. Just connect again. |

Still stuck? **Settings → Check for problems** lists what works and what does not. It shows your Spotify display name but no passwords or sign-in keys. If you open an [issue](https://github.com/Swayam098/tablet-music-display/issues), a photo of that page helps a lot.

---

## Privacy and safety

- **There is no Music Display server.** The page talks straight from your device to Spotify.
- **Your sign-in stays on your device.** You sign in on Spotify's own page, so Music Display never sees your password.
- **Nobody is tracked.** There are no ads and no analytics.
- **Other services are asked only for what they need:**

| Service | Used for | What it receives |
|---|---|---|
| [Open-Meteo](https://open-meteo.com/) | Weather, if you choose a town | The town |
| [LRCLIB](https://lrclib.net/) | Lyrics, if switched on | Song title, artist and length |
| [ReccoBeats](https://reccobeats.com/) | Tempo and key, if switched on | The song's public Spotify ID |
| Google Fonts | The lettering | A normal font request |

GitHub, which hosts the page, and the services above can see your internet address, as with any website.

**Lost your tablet?** Remove the app's access on [your Spotify account page](https://www.spotify.com/account/apps/).

---

## For developers

The web app is plain HTML, CSS and JavaScript. There is no build step and nothing to install.

```bash
git clone https://github.com/Swayam098/tablet-music-display.git
cd tablet-music-display
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` and add that same address as a redirect URI in your Spotify app. Use the numbers and not `localhost`, which Spotify does not accept.

**To host your own copy,** fork the repository, turn on GitHub Pages for the `main` branch, put your Client ID in `config.js`, and add your page's address as a redirect URI.

```mermaid
flowchart LR
  page["Web app"] -->|"library, search, control"| api["Spotify Web API"]
  api --> other["Phone, computer or speaker"]
  page -->|"This tablet"| app["Tablet app"]
  app -->|"App Remote kit"| spotify["Spotify app on the tablet"]
  spotify --> bt["Tablet or Bluetooth speaker"]
```

<details>
<summary><b>What each file does</b></summary>

| File | Purpose |
|---|---|
| `app.js` | Screens and controls |
| `spotify.js` | Sign-in (PKCE, so no secret is needed) and Spotify calls |
| `remote.js` | Drives the tablet's Spotify app through the tablet app |
| `here.js` | Plays music in the browser with Spotify's Web Playback SDK |
| `lyrics.js`, `facts.js`, `weather.js` | Lyrics, tempo and key, weather |
| `limit.js` | Caps how often each outside service is called |
| `soundtest.js` | Checks for protected sound, used by the problem page |
| `demo.js` | The made-up songs |
| `config.js` | The Client ID of whoever hosts the page |
| `tablet-app/` | Source of the Android app |

</details>

<details>
<summary><b>Building the tablet app yourself</b></summary>

`tablet-app/build.sh` builds the APK on Ubuntu without Android Studio. The comments at the top of the file list the tools and libraries it needs.

Before you build, change `HOME` in `MainActivity.java` to your page's address and `CLIENT_ID` in `TabletSpotify.java` to yours. Sign it with your own key, then add your key's SHA1 fingerprint in the Spotify dashboard.

It uses [Spotify's Android SDK](https://github.com/spotify/android-sdk) and [Gson](https://github.com/google/gson), both under the Apache 2.0 licence.

</details>

---

## Good to know

- **This is an independent hobby project.** It is not made, endorsed or supported by Spotify. Spotify is a trademark of Spotify AB.
- **Personal use only.** Your developer app is for you and up to five people you add. Spotify's [developer policy](https://developer.spotify.com/policy) applies to you as its owner.
- **About lyrics, tempo and key.** They come from other services, not from Spotify, and Spotify's policy says apps should not combine its music with outside content such as lyrics. That is why they are off for new users. If you turn them on, that is your decision and your risk.
- **Tested on** a Fire HD 8 (8th generation) with tablet app 2.1. Later versions have passed automated tests but have not been tried on a real tablet yet.

---

## Licence

Music Display is free to use, change and share under the [MIT licence](LICENSE). Please keep the copyright notice.

The licence covers the code in this repository. It does not cover Spotify's service, music, names or logos, or the other services the app connects to. Each has its own terms. The tablet app also contains Spotify's Android SDK and Gson, which are under the [Apache 2.0 licence](https://www.apache.org/licenses/LICENSE-2.0).
