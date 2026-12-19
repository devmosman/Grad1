# Source coverage · first term 2026/2027

Science (55) and Citizenship (46) retain their original data and 69 files under img/. The three additional sources have 312 records. Across all subjects there are 413 source activities and 47 lesson groups.

| PDF | Pages inspected | Manifest | Activities | Unique WebP |
|---|---:|---|---:|---:|
| G 1 final math .pdf | 20 | math.json | 150 | 150 |
| G 1 Final English .pdf | 16 | english.json | 110 | 37 |
| G1 final arabic.pdf | 3 | arabic.json | 52 | 0 |

Each v1 manifest records subject, stable ID, physical PDF page, lesson, source number within the printed sequence or exercise group, text, options, answer, explanation, asset and ambiguity. Unnumbered writing items use appearance order. Punctuation, spacing, dotted blanks and equations are normalized for display. Each original math image is retained alongside its transcription. PDF text was extracted with PyMuPDF and all pages inspected visually. Embedded images were sorted by page position, using the visible overlay for covered answers in math. Logos, page counters, decorations and covers were excluded. Assets were deduplicated by pixel hash and saved as lossless WebP. No complete PDFs or student fields are included.

## Mathematics

Each group through 4.1 has eight questions in order from 1 to 88 (2.1–2.7, 3.1, 3.4, 3.5, 4.1). Then 4.4 covers 89–94, 4.5 covers 95–102, 4.6 **Continue to Use Addition to Subtract** covers 103–110. Chapter 5 covers 111–118, 119–126, 127–132, 133–140, 141–146 and 147–150. Houses 89–92 require all four facts in any row order.

- 60. The printed line stops at 15. The lab continues to 20. 8 + 8 = 16.
- 78. The picture shows 15 and the choices are 2 and 15. The first expression is 9 + 5, so the corrected question uses 10 + 4 and accepts 14. The source image, transcription and printed choices are retained.
- 101. The upper drawing uses a dash where equality is intended. The lower addition points to the upright rectangle.
- 114. The equals sign before 12 is missing. 7 + 5 = 12.

## English

Vocabulary A/B 8 each, Phonics A/B 15 each, Colors in Nature, Animals on the Farm and Sounds Around Us 5 each, regular plurals 12, common/proper nouns 10, irregular plurals 10, verbs 11, three picture prompts and three copy sentences. The 37 images cover 16 vocabulary items, 15 missing-letter items, three passages and three scenes.

The first vocabulary prompt expects hare among the choices, although rabbits and hares are different animals. B4 omits the article before burger. Phonics B12 and B15 admit alternate letters. Several verb sets allow other action readings, especially read/book/run. The manifest records accepted alternatives and flags. The six writing tasks use examples and adult review with no exact scoring.

## العربية

أكمل النشيد ١٠، اختر الإجابة الصحيحة ١٤، صواب أم خطأ ١٧، التحليل الصوتي ٥، ترتيب الكلمات ٦. لا توجد صور تعليمية في هذه الورقة.

The vocalized syllable analysis follows short vowels, long vowels and a preceding sound joined with a silent consonant. The proposed splits are أَفْ / نَا / نُ، فُ / صُو / لُ، لَيْ / مُو / نُ، مَدْ / رَ / سَ / ةُ، عُصْ / فُو / رُ. The school worksheet has only three boxes for مَدْرَسَةُ. Its four-part example is review-only. The school key and accompanying textbook were not provided. Confirm the school's convention, poem completions 5–6 and true/false 2, 10 and 11 with the teacher. Those five responses are also review-only. The remaining 46 use the displayed diacritics and selectable chunks.

## Generated practice

Generated tasks use separate IDs with version, lesson index and seed in each subject's storage. Sessions draw up to ten distinct prompts or choice sets from lesson templates, vocabulary and reading passages. Finite lessons can yield fewer. A generated worksheet keeps the same set when the answer key is toggled. Validation exercises 100 seeds per lesson across 47 groups. This is a test sample, not a claim of 4,700 distinct questions.

## How the app uses these records

- 300 of the 312 new records are graded questions. The other 12 never count for mastery and sit in the **Writing corner**: six English writing tasks, and six Arabic items whose answer the school has to confirm (poem lines 5–6, true/false 2, 10, 11, and the four-part split of مَدْرَسَةُ).
- Fact-family houses (math 89–92) became "tap the four true facts"; missing letters (English Phonics B) became four letter buttons; Arabic syllables and word order are tapped in order.
- English verbs: only the sheet's answer is marked right. If the child picks another word that can also be an action, the app says so kindly.
- Math notes 60, 78, 101 and 114 are shown under the question; all notes are listed on the parents page.
- The three reading illustrations are kept in `sheets/` but not shown, so the question stays next to the text.

## Checked at this revision

`node tests/content.mjs` and `python -B tests/browser.py` pass: every sheet question of the five subjects is answered correctly (whole-sheet exam) and wrongly, with the expected answers taken from the JSON sources (math re-computed) and, for Science and Citizenship, from a key typed from the sheets. The run also plays every game, the daily challenge twice, the writing corner, worksheets with answer key, export, and reopens all pages offline.

The Mathematics, English and Arabic PDFs were not available for this review; their records were checked for arithmetic and internal consistency and read through, not compared with the printed pages.

[Subjects](docs/subjects.png) · [Math lab](docs/house.png) · [Reading](docs/reading.png) · [Arabic syllables](docs/syllables.png)
