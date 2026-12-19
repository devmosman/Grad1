# Grade 1 · First term revision

Static, installable web app for Mathematics, English, Arabic, Science and Citizenship. [Source coverage and review notes](COVERAGE.md).

## Run and update

Serve this directory with `python -m http.server 8000` and visit `http://localhost:8000/`. No build or runtime dependencies. Start online, wait for service worker activation, then reopen offline. Install from a supporting browser or use the manual steps on the home screen. Speech depends on installed voices.

- Open a subject to choose lessons, cards, original practice, exams or games. On Science and Citizenship follow **Daily challenge · Worksheets · Progress** for added activities. The home screen also links directly to reports and worksheets for all subjects.
- The drawing pad supports pen, eraser, undo and clear. Use typed notes or the keyboard instead. Drawings and typed work are temporary. Review them before advancing. No handwriting recognition.
- Each subject awards three stars for completing its five-question daily challenge once per local calendar day. A gap restarts the current streak without taking away stars or the best streak.
- Parents can select a subject, inspect progress, export JSON or confirm a reset. Progress belongs to this browser profile and origin. Clearing site data deletes it. Version 1 reads prior keys and infers earlier completion from mastery and outstanding mistakes. Accuracy and daily activity start with newly recorded attempts. Generated attempts count toward accuracy and do not inflate source completion.

## Maintenance

`index.html` is the hub. `science.html` and `citizenship.html` keep the original `app.js` engine and data files. `study.html?subject=math` (also english, arabic, science, citizenship) uses `study.mjs` with `practice.mjs`, `workspace.mjs` and shared `progress.js`. Preserve IDs, lesson order and generated seed semantics when updating content. Version or migrate saved IDs before reordering.

Keep paths relative. Add shell files to `sw.js` and bump VERSION on every deployment, including data-only edits. The worker reads image paths from the three JSON manifests during install. Keep the Pages branch root, `.nojekyll`, manifest scope and icons intact. Updates require an online visit and reload. The public Pages build follows main.

## Verification

Use Node 22+, Python 3, Playwright, Chromium and Poppler pdfinfo. Install Python Playwright with `python -m pip install playwright`. If Chromium is absent, use `python -m playwright install chromium`.

```sh
node tests/content.mjs
python -B tests/regression.py
python -B tests/regression.py --offline
python -B tests/browser.py
git diff --exit-code origin/main -- data-science.js data-citizenship.js img/
```

The browser suite serves the app under /Grad1/, exercises a worker update, runs offline with emulated touch, and requires no real school or family data. Browser answer replay validates the interface and recorded scores. It cannot certify a school's intended answer for ambiguous text.
