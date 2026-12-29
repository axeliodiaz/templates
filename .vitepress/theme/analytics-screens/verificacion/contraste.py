#!/usr/bin/env python3
"""WCAG contrast audit for Margin and Felix analytics screen tokens."""
from __future__ import annotations


def hx(h: str) -> tuple[int, int, int]:
    h = h.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def lum(c: str) -> float:
    r = []
    for v in hx(c):
        v /= 255
        r.append(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2]


def cr(a: str, b: str) -> float:
    l1, l2 = sorted([lum(a), lum(b)], reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


PALETTES = {
    'margin-light': dict(ink='#22252b', muted='#525965', surface='#ffffff', bg='#f5f5f7', good='#136c3e', bad='#9c2038', accent='#233c8a', accent_soft='#e8edfc', primary='#ffffff', primary_bg='#1d2433'),
    'margin-dark': dict(ink='#f4f6fb', muted='#c5d0e0', surface='#252a33', bg='#1a1d24', good='#7dcea0', bad='#f0a0ae', accent='#c5d4ff', accent_soft='#2a3348', primary='#1a1d24', primary_bg='#e8edfc'),
    'felix-light': dict(ink='#082422', muted='#3f4f4e', surface='#fefcf9', bg='#f7f4ef', good='#136c3e', bad='#9c2038', accent='#065958', accent_soft='#d4fffe', primary='#fefcf9', primary_bg='#082422'),
    'felix-dark': dict(ink='#f4fffe', muted='#d5efee', surface='#234343', bg='#152b2a', good='#7dcea0', bad='#f0a0ae', accent='#a9f7f5', accent_soft='#1a4b47', primary='#152b2a', primary_bg='#d4fffe'),
}

PAIRS = [
    ('ink on surface', 'ink', 'surface', 4.5),
    ('muted on surface', 'muted', 'surface', 4.5),
    ('ink on bg', 'ink', 'bg', 4.5),
    ('favorable delta', 'good', 'surface', 4.5),
    ('unfavorable delta', 'bad', 'surface', 4.5),
    ('accent on soft', 'accent', 'accent_soft', 4.5),
    ('primary button', 'primary', 'primary_bg', 4.5),
]


def main() -> int:
    failed = 0
    for mode, pal in PALETTES.items():
        for label, fg, bg, need in PAIRS:
            ratio = cr(pal[fg], pal[bg])
            ok = ratio >= need
            print(f'{mode:13} {"OK" if ok else "FAIL"} {ratio:4.2f}:1  {label}')
            if not ok:
                failed += 1
    return 1 if failed else 0


if __name__ == '__main__':
    raise SystemExit(main())
