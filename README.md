# Grade 1 Revision · first term

Installable, offline web app for **Mathematics, English, Arabic (لغتي), Science and Citizenship**, built from the school revision sheets.
[What each subject covers and what still needs the teacher](COVERAGE.md).

**Live:** https://devmosman.github.io/Grad1/ (GitHub Pages follows `main`)

| Subject | Graded questions | Source |
|---|---:|---|
| Mathematics | 150 | `math.json` – final revision, chapters 2–5 |
| English | 104 (+6 writing tasks) | `english.json` – final revision |
| Arabic | 46 (+6 to review with an adult) | `arabic.json` – final revision |
| Science | 55 | `data-science.js` – Quiz 2 sheet, parts I–XI |
| Citizenship | 46 | `data-citizenship.js` – Quiz 2 sheet, parts A–D |

## One app, one engine
Every subject opens in the same child-friendly shell: **Home · Learn · Games · Exam**.

- **Home** – daily challenge (5 questions, +3 ⭐ once a day, streak), lessons, sheet parts, "Practice my mistakes", resume.
- **Learn** – cards with the sheet picture, voice, Arabic meaning; the **Math lab** (number line, ten-frame, fact-family house…) in Mathematics.
- **Question types** – choose, true/false, word bank, pick the picture, missing letter, tap all, put in order, tap on the picture.
- **Games** – Quick 10, Memory, matching, sorting, Life Cycle Puzzle, **New questions** (made fresh by `practice.mjs`), **Builder** (equation / word / sentence), **Writing corner** with a drawing pad.
- **Exam** – sheet order, answers at the end; a short exam (21–25 questions) or the whole sheet.
- **Parents page** – mastery per part, accuracy, activity, most-missed questions, notes to check with the teacher, printable **worksheets** (A4, optional answer key), export, reset.
- Arabic runs right-to-left with Arabic labels and an Arabic voice.
- Games and new questions give stars but never change mastery; only sheet questions do.

## Files
- `app.js` – the engine for all five subjects · `style.css`, `tools.css`
- `loader.js` – turns `math.json` / `english.json` / `arabic.json` into the engine's data (lessons, cards, games)
- `data-science.js`, `data-citizenship.js` – the two Quiz 2 subjects in the engine's own format
- `practice.mjs` – seeded generator of new questions · `workspace.mjs` – math lab and drawing pad · `progress.js` – saved progress
- `math.html`, `english.html`, `arabic.html`, `science.html`, `citizenship.html` – the same page; only the data differs
- `index.html` – subjects page · `study.html` – redirect for old links · `sw.js` – offline cache
- `sheets/` – pictures cut from the final-revision sheets · `img/` – Quiz 2 pictures

## Add a subject
1. Write `<subject>.json` (same record shape as `english.json`) and add its settings to `loader.js`.
2. Copy `math.html` with `data-subject="<subject>"`, add a card to `index.html`, and the files to `sw.js`.

## Check before publishing
Needs Node 22+, Python 3 and Playwright (`python -m pip install playwright`, `python -m playwright install chromium`).

```sh
node tests/content.mjs        # sources: ids, pictures, arithmetic, 100 seeds per lesson for new questions
python -B tests/browser.py    # every question right and wrong, every game, parents page, worksheets, offline
```

`tests/browser.py math` runs one subject; `--shots DIR` saves screenshots.
Bump `VERSION` in `sw.js` on every release so installed copies update. Keep paths relative and ids stable (saved progress uses them).

## Not covered by the tests
Real device voices, installing on a phone, a real printer and stylus hardware.
