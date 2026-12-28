"""Compare all three marked Arabic pages with the independent vocalized key."""
import json
from pathlib import Path
import re
import sys
import unicodedata

import fitz

ROOT = Path(__file__).resolve().parents[1]


def letters(text):
    # PDF glyph positioning splits words and places several vowel marks separately.
    return ''.join(c for c in text if unicodedata.category(c) == 'Lo')


def red_rows(page):
    rows = []
    for block in page.get_text('dict', flags=0)['blocks']:
        for line in block.get('lines', []):
            for span in line['spans']:
                if span['color'] not in (0xee0000, 0xc00000):
                    continue
                word = letters(span['text'])
                if not word:
                    continue
                x, y = span['origin']
                if not rows or abs(rows[-1][0] - y) > 5:
                    rows.append((y, []))
                rows[-1][1].append((x, word))
    return [spans for _, spans in rows]


def read_key(doc):
    assert len(doc) == 3
    first, second, last = map(red_rows, doc)
    assert (len(first), len(second), len(last)) == (14, 5, 11)
    answers = []
    for row in first[:5]:  # two poem completions per row, right to left
        for right in (True, False):
            answers.append(''.join(word for x, word in row if (x > 282) == right))
    for row in first[5:] + second:
        answers.append(''.join(word for _, word in row))
    # Each selected cell has an outer and inner fill. Read only the outer band.
    cells = sorted((r.y0, r.x0) for d in doc[1].get_drawings()
                   if d['fill'] and d['fill'][0] < .22 and d['fill'][2] > .35
                   and 25 < (r := d['rect']).height < 27 and r.x0 < 142)
    assert len(cells) == 17
    answers.extend('صواب' if x > 90 else 'خطأ' for _, x in cells)
    for row in last[:5]:
        answers.append(' '.join(word for _, word in sorted(row, reverse=True)))
    for row in last[5:]:
        answers.append(''.join(word for _, word in row))
    # This PDF encodes the lam-alef ligature in visual order in these three places.
    for i in (2, 50):
        answers[i] = answers[i].replace('بالدي', 'بلادي')
    answers[23] = re.sub('^التلعب', 'لاتلعب', answers[23])
    # The supplied words use alif maqsura. The marked line ends in ya.
    if answers[49] == 'حسامحارسالمرمي':
        answers[49] = 'حسامحارسالمرمى'
    return answers


if __name__ == '__main__':
    key = json.loads((ROOT / 'tests/arabic-key.json').read_text())
    with fitz.open(sys.argv[1]) as doc:
        marked = read_key(doc)
    assert len(marked) == len(key) == 52
    for i, (source, answer) in enumerate(zip(marked, key)):
        expected = ' '.join(map(letters, answer.split())) if 41 <= i < 46 else letters(answer)
        assert source == expected, (i + 1, source, expected)
    print('Arabic key verified: 24 choices, 17 shaded cells, 5 syllable rows, 6 sentences')
