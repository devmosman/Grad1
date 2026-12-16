# Grade 1 Revision – Citizenship 🌍 + Science 🔬

Revision PWA for **Grade 1 Citizenship – 1st Term Quiz 2** (Weeks 9–12: Earth's Landforms, Deserts, My Neighbors, Caring by Sharing).
All 46 questions come from the school revision sheet, in the same four parts (A choose, B fill in, C pictures, D true/false).

**Live:** https://devmosman.github.io/Grad1/

**Science:** `science.html` – 71 questions from the Science Quiz 2 revision sheet, Visual Lab (picture activities), Life Cycle Puzzle, Find My Baby and two sorting games.
Files: `science-data.js` (content) · `science-app.js` (logic) · `science-visual.js` (drawings + Visual Lab). Top-level names are shared between these scripts, so never declare the same `const` in two of them.

## What is inside (Citizenship)
- **Learn** – 26 word cards with picture, Arabic meaning and English voice.
- **Practice** – by lesson or by sheet part, instant feedback, "Practice my mistakes".
- **Games** – Quick 10, Memory Match, Word → Picture, Hot/Cold desert, Kind/Not kind.
- **Exam** – the 46 questions in sheet order, answers shown at the end (plus a 12-question mini exam).
- Stars, best scores and progress saved on the device. Works offline after the first visit.
- Settings: sounds, auto-read, Arabic help for parents.

## Files
`index.html` · `style.css` · `app.js` (logic) · `data.js` (all content) · `sw.js` (offline cache) · `img/` (pictures)

## Publish
GitHub → Settings → Pages → Deploy from branch → `main` / root.
After any change, bump `VERSION` in `sw.js` so installed copies update.

## Run locally
```
python -m http.server 8000
```
