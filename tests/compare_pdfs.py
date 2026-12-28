"""Compare two local school PDFs without relying on their names or metadata."""
from hashlib import sha256
import sys
import fitz


def compare(old, new):
    if len(old) != len(new):
        raise ValueError(f'Page counts differ: {len(old)} vs {len(new)}')
    changes = []
    for i, (a, b) in enumerate(zip(old, new), 1):
        if a.get_text() != b.get_text():
            changes.append((i, 'text'))
        if a.rect != b.rect or pixels(a) != pixels(b):
            changes.append((i, 'render'))
    if changes:
        raise ValueError(changes)
    print(f'{len(old)} matching pages (text and rendered pixels at 144 dpi)')


def pixels(page):
    return sha256(page.get_pixmap(dpi=144, annots=True).samples).digest()


if __name__ == '__main__':
    with fitz.open(sys.argv[1]) as a, fitz.open(sys.argv[2]) as b:
        compare(a, b)
