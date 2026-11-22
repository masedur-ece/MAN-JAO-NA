# MAN JAO NA! — Multi-page website

## Open the website
1. Extract the ZIP file.
2. Open `man-ja-na/index.html` in Chrome, or upload the whole `man-ja-na` folder to your web host.
3. Keep all HTML files, `style.css`, and `script.js` together in the same folder.

## Page structure
- `index.html` — Home page
- `mood.html` — Mood Fix
- `sorry.html` — Sorry Zone
- `shayari.html` — Shayari Studio
- `music.html` — Music Therapy
- `reels.html` — Reel Therapy
- `smile.html` — Smile Factory
- `letter.html` — Love Letter

## Where to customise things
- **Words and page content:** Open the relevant HTML file and edit the text inside the marked `PAGE CONTENT` section.
- **Colours, spacing, fonts and responsive layout:** Edit `style.css`. Comments mark the main design sections.
- **Apology messages:** In `script.js`, edit `sorryBank`.
- **Poetry:** In `script.js`, edit `poems` (language keys: `en`, `hi`, `bn`; categories: `romantic`, `sorry`, `funny`, `sad`). Use `<br>` for line breaks.
- **Mood advice:** Edit `moodTips`. Each mood entry is `[emoji, heading, advice]`.
- **Jokes and compliments:** Edit the `jokes` and `compliments` arrays.
- **Love-letter wording:** Edit `letterTemplates`.
- **Surprise popup messages:** Edit `surprises`.
- **Sound effects:** Find `SoundFX` near the top of `script.js`. Mood sounds are named `mood-angry`, `mood-sad`, `mood-ignored`, `mood-missing`, `mood-dramatic`, and `mood-smile`.
- **Navigation links:** The shared navigation is repeated in each HTML page. If you rename a page, update the links in every page.

## Important notes
- The site uses plain HTML, CSS and JavaScript — no build tools or frameworks required.
- Sound effects are synthesised in the browser using the Web Audio API; there are no separate audio files to manage. Browsers may require one click before audio can play.
- Language and theme preferences are stored in the browser.
- `single-page-backup.html` is the original one-page version, kept as a reference.
- The language selector currently translates the home-page hero copy; the page-specific content remains editable in its HTML file.


## Latest upgrade
- Added the **Open When** page (`open-when.html`) with six ready-made notes and a custom note preview.
- Added active-page navigation highlighting and a more usable mobile menu (including outside-click close).
- Added a persistent global sound-volume slider and corrected the master-volume calculation in `SoundFX`.
- Added a print / Save as PDF action to the Love Letter output.
- Added subtle page entrance motion and print styling.
- Added the Open When destination to the shared navigation and translated navigation labels for English, Bengali and Hindi.

Note: The existing language selector originally translated the homepage hero. This upgrade extends shared navigation labels across pages, but does not yet translate every page's full body content.


## Our Private World — Firebase chat
- `chat.html` / `chat.js` — two-person real-time private text chat
- `firebase-config.js` — add your Firebase Web App configuration here
- `firestore.rules` — publish these security rules in Firebase Console
- `FIREBASE_SETUP.md` — step-by-step Firebase setup and deployment instructions

**Firebase setup is required before chat works.** The site remains static-hostable; Firebase provides authentication and real-time data. This starter is not end-to-end encrypted and currently supports text messages, typing status and basic last-seen only.
