# SEALS Khmer Typing Tutor · កម្មវិធីបង្រៀនវាយអក្សរខ្មែរ

A browser-based Khmer typing tutor for computer classes. No installation or build step is needed.

## Run

Double-click `index.html`, or serve the folder with any static web server.
An internet connection is needed for the CDN libraries (Bootstrap 5, Font Awesome, Chart.js) and the Noto Sans Khmer font.

## Features

- **Two typing languages**: switch between **Khmer** (NiDA layout, 28 lessons) and **English** (US QWERTY, 18 lessons) with the ក/A switch in the header.
- **Khmer lessons** in 3 levels: home row, top and bottom rows, Shift consonants, all 33 consonants, vowels, numbers, signs, subscripts, vocabulary, sentences, proverbs and paragraphs.
- **Live highlighting**: the current syllable is yellow, correct syllables are green, mistakes are red. The cursor advances only when the right key is pressed.
- **Virtual hands and keyboard**: the NiDA Khmer layout is colour-coded by finger. The target key, the finger to use, and Shift/AltGr (with the opposite-hand pinky) light up.
- **Live stats**: WPM (CPM ÷ 5), CPM, accuracy, correct and incorrect counts, total keystrokes and remaining time.
- **Timer**: 1, 3, 5, 10, 15 minutes or a custom duration, with Start, Pause, Resume and Restart. `Esc` pauses or resumes, and switching browser tabs pauses automatically.
- **Results**: stars, speed, accuracy, mistakes, time used, a speed-over-time chart, and the most-missed characters.
- **Progress**: history for each student (saved in the browser's localStorage), progress charts, progress by level, and CSV export for teachers.
- **Built-in Khmer keyboard** (Settings ⚙): students can type Khmer on PCs without the Khmer keyboard installed.
- **Backspace correction**: wrong characters stay red until deleted with Backspace and retyped (or turn on *Stop on error* in settings).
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
