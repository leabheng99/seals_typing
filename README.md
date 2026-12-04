# SEALS Khmer Typing Tutor · កម្មវិធីបង្រៀនវាយអក្សរខ្មែរ

A browser-based Khmer typing tutor for computer classes. No installation or build step is needed.

## Run

Double-click `index.html`, or serve the folder with any static web server.
An internet connection is needed for the CDN libraries (Bootstrap 5, Font Awesome, Chart.js) and the Noto Sans Khmer font.

## Login

The app opens with a sign-in screen. Username: `seals` · Password: `seals@123`.
Tick *Remember me* to stay signed in on that computer; otherwise the session ends when the browser closes. The sign-out button is in the top-right corner. After 5 wrong attempts the form locks for 30 seconds.

> This is a simple gate for a static app with no server: it keeps students and casual users out, but it is not real security (the code runs in the browser). Only a SHA-256 hash of the password is stored in `js/auth.js`; to change the password, replace `PASSWORD_SHA256` with the SHA-256 of the new one.

## Features

- **Two typing languages**: switch between **Khmer** (NiDA layout, 36 lessons) and **English** (US QWERTY, 26 lessons) with the ក/A switch in the header.
- **Khmer lessons** in 3 levels: home row, top and bottom rows, Shift consonants, all 33 consonants, vowels, numbers, signs, subscripts, vocabulary, sentences, proverbs and paragraphs.
- **Live highlighting**: the current syllable is yellow, correct syllables are green, mistakes are red. The cursor advances only when the right key is pressed.
- **Virtual hands and keyboard**: the NiDA Khmer layout is colour-coded by finger. The target key, the finger to use, and Shift/AltGr (with the opposite-hand pinky) light up.
- **Live stats**: WPM (CPM ÷ 5), CPM, accuracy, correct and incorrect counts, total keystrokes and remaining time.
- **Timer**: 1, 3, 5, 10, 15 minutes or a custom duration, with Start, Pause, Resume and Restart. `Esc` pauses or resumes, and switching browser tabs pauses automatically.
- **Results**: stars, speed, accuracy, mistakes, time used, a speed-over-time chart, and the most-missed characters.
- **Progress**: history for each student (saved in the browser's localStorage), progress charts, progress by level, and CSV export for teachers.
- **Built-in Khmer keyboard** (Settings ⚙): students can type Khmer on PCs without the Khmer keyboard installed.
- **Backspace correction**: wrong characters stay red until deleted with Backspace and retyped (or turn on *Stop on error* in settings).
- **Easy to read**: the current character is yellow and the current word is highlighted in blue; **A− / A+** buttons change the lesson text size (85%–150%).
- **Fit-to-screen layout** and a **Full screen** button: lesson text, typing area, keyboard and hands are all visible without scrolling.
- Khmer/English interface, with Khmer numerals in Khmer mode.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/style.css` | Styles |
| `js/layout.js` | Khmer NiDA and US QWERTY key maps, finger assignments, syllable segmentation |
| `js/lessons.js` | Lesson content: `LESSONS` (Khmer) and `EN_LESSONS` (English) |
| `js/i18n.js` | Khmer and English UI text |
| `js/hands.js` | SVG hand illustrations |
| `js/auth.js` | Login screen (username + SHA-256 password check, remember me, lockout) |
| `js/app.js` | Typing engine, timer, stats, results and progress |

## Adding a lesson

Add an entry to `LESSONS` in `js/lessons.js`:

```js
{ id: 'a8', level: 'advanced',
  title: { km: '...', en: '...' },
  desc:  { km: '...', en: '...' },
  text: '...' }
```

Every character must exist on the Khmer NiDA layout. Characters that need AltGr (ឯ ឱ ឦ ឫ ឰ ឩ ឳ) are supported.
