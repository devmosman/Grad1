# Grade 1 Revision – Citizenship 🌍 + Science 🔬

Revision PWA for **Grade 1 · 1st Term · Quiz 2**, built from the school revision sheets.

**Live:** https://devmosman.github.io/Grad1/

| Subject | Questions | Sheet parts |
|---|---|---|
| Citizenship | 46 | A choose · B fill in · C pictures · D true/false |
| Science | 55 | I – XI, with the pictures of the sheet |

## What is inside
- **Subjects page** (`index.html`) with the progress of each subject.
- **Learn** – word cards with picture, Arabic meaning and English voice.
- **Practice** – by lesson or by sheet part, instant feedback, "Practice my mistakes".
- **Question types** – choose, true/false, word bank, pick the picture, tap all, put in order, tap the offspring on the picture.
- **Games** – Quick 10, Memory Match, matching (Word → Picture, Find My Baby), Life Cycle Puzzle, sorting games.
- **Exam** – sheet order, answers at the end. Science: 24 questions from every part (or the whole sheet). Citizenship: 46 (or a mini exam).
- **Parents page** – mastery per sheet part, most-missed questions, latest results.
- Stars and progress are saved on the device. Works offline after the first visit.

## Files
- `app.js` – the one engine for every subject
- `data-citizenship.js`, `data-science.js` – all content of a subject (questions, words, games)
- `citizenship.html`, `science.html` – the same page; only the data file differs
- `index.html` – subjects page · `style.css` · `sw.js` (offline cache) · `img/`, `img/sci/` (pictures)

## Add a subject
1. Copy `science.html` and point it to a new `data-<subject>.js` (same structure as `data-science.js`).
2. Add a card in `index.html` and the new files to `ASSETS` in `sw.js`.

## Publish
GitHub → Settings → Pages → Deploy from branch → `main` / root.
After any change, bump `VERSION` in `sw.js` so installed copies update.

## Run locally
```
python -m http.server 8000
```
