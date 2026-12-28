# Grade 1 Revision · first term

Installable, offline web app for **Mathematics, English, Arabic (لغتي), Science and Citizenship**, built from the school revision sheets.
[Subject coverage and school answer checks](COVERAGE.md).

**Live:** https://devmosman.github.io/Grad1/ (GitHub Pages follows `main`)

| Subject | Graded questions | Source |
|---|---:|---|
| Mathematics | 150 | `math.json` – final revision, chapters 2–5 |
| English | 104 (+6 writing tasks) | `english.json` – final revision |
| Arabic | 52 | `arabic.json` – final revision |
| Science | 55 | `data-science.js` – Quiz 2 sheet, parts I–XI |
| Citizenship | 46 | `data-citizenship.js` – Quiz 2 sheet, parts A–D |

## V15 · Four new games with sound, motion and explanations

- **Arabic → الألعاب → قطار المقاطع**: hear the word and couple its syllable cars in order. The first five words and their parts are the school's own.
- **Math → Games → Tens market**: fill a crate with ten units, then add what is left outside.
- **Math → Games → Story theater**: 16 word problems from the sheet. Choose add or subtract, choose the result, then watch the solution.
- **Science → Games → Who lives here?**: match an animal to its environment, with a synthesized sound and a reason.
- Pieces can be tapped, dragged or chosen with the keyboard. Every game has five rounds, uses the subject's sound setting, respects reduced motion and works offline. First-try answers earn stars. Mastery does not change.
- **Show me how** now opens after a wrong practice answer, plays by itself with counting sounds, and stays hidden in exams.
- Tests: `node tests/games.mjs` and `python3 tests/games.py [screenshot-folder]`.

## V14 · Guided math and Frog hops

[Arabic audit, changes and test evidence](V14-REVIEW-AR.md)

- In Math practice, open **Show me how**. Step through the counters, listen to the English explanation or read the Arabic instructions. Exams hide the walkthrough.
- Under **Math → Games → Frog hops**, choose 0–10 or 0–20. Solve five jumps at your own pace. Each first-try success earns one star on completing the game. The sound button uses the subject setting. The game respects reduced motion.
- Check the original diagrams for math 60, 78, 101 and 114 in the parent notes. Student screens and print use corrected content.
- Version 14 keeps the same question IDs and totals. The five latest PDFs duplicate 63 pages already covered. No originals were uploaded.

## V13.4 · School keys

All 52 Arabic activities now count toward mastery. The writing pad is available during Arabic practice. The marked math paper agrees with 149 answers. For question 78, use 9 + 5 = 14. The marked 15 belongs to a different sum shown on the sheet. See [the source audit](COVERAGE.md).

## V13 · English

[Arabic change report and verification](V13-IMPLEMENTATION-AR.md)

- Open **Exam → School exam** for the original school sequence. Resume on the same device. Submit after 104 scored and six adult-reviewed tasks. Drawings and typed sentences are temporary.
- The **Answer key** opens from the Parents page only. Use **Reading Lab** for narrated passages, and **Phonics Lab** for picking, dragging, or typing. Device voices determine playback.
- Use **Writing corner** for dotted tracing and parent review. See **Parents page** for skill accuracy and writing criteria.
- The two additional games are **Listen & find** and **Sentence builder**.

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
- `english.js` – school exam, answer review, literacy labs, games and skills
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
node tests/math_steps.mjs     # walkthrough math and game bounds
python -B tests/interactive.py # new features offline, optional screenshot directory as argument
node tests/content.mjs        # sources: ids, pictures, arithmetic, 100 seeds per lesson for new questions
python -B tests/reports.py    # saved progress, malformed storage and parent reports
python -B tests/v13.py        # independent English key, labs, offline direct entry under /Grad1/
python -B tests/browser.py    # every question right and wrong, every game, parents page, worksheets, offline
```

`tests/browser.py math` runs one subject; `--shots DIR` saves screenshots.
Use `python -B tests/browser.py --batch` for a faster run. It uses DOM button clicks for repeated answers, retaining pointer clicks on initial questions and image targets.
Use `python -B tests/browser.py --hub-only` to check the hub, redirects and offline routes separately.
To repeat the source comparison, install PyMuPDF and Pillow and supply the corresponding local PDFs.

```sh
python -B tests/compare_pdfs.py "previous.pdf" "new.pdf"
python -B tests/arabic_source.py "G1 arabic answers.pdf"
python -B tests/math_source.py "G1 math answers.pdf"
python -B tests/english_source.py "G 1 Final English .pdf" "1g eng exam question .pdf" "1g eng exam.pdf"
```

Bump `VERSION` in `sw.js` on every release so installed copies update. Keep paths relative and ids stable (saved progress uses them).

## Not covered by the tests
Real device voices, installing on a phone, a real printer and stylus hardware.
