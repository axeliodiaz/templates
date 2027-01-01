#!/usr/bin/env python3
"""WCAG 2.2 contrast audit for Margin Cited Answer."""
from __future__ import annotations

import sys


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
    'light': dict(
        card='#ffffff',
        bg='#f5f5f7',
        tray='#f5f5f7',
        soft='#eceef5',
        accent_soft='#e8edfc',
        strong='#1b1f28',
        ink='#22252b',
        muted='#525965',
        cite='#2e3b61',
        mark='#233c8a',
        green_bg='#e2f5eb',
        green_ink='#136c3e',
    ),
    'dark (.lab-dark)': dict(
        card='#1d2029',
        bg='#181b22',
        tray='#181b22',
        soft='#2a3040',
        accent_soft='#28334e',
        strong='#f4f6fb',
        ink='#eaedf5',
        muted='#b3bccd',
        cite='#dce4f8',
        mark='#edf2ff',
        green_bg='#1d352a',
        green_ink='#7de0a8',
    ),
    'felix light': dict(
        card='#ffffff',
        bg='#fefcf9',
        tray='#fefcf9',
        soft='#efebe7',
        accent_soft='#d4fffe',
        strong='#082422',
        ink='#082422',
        muted='#525965',
        cite='#065958',
        mark='#065958',
        green_bg='#e2f5eb',
        green_ink='#136c3e',
    ),
    'felix dark': dict(
        card='#152b2a',
        bg='#082422',
        tray='#082422',
        soft='#1a4b47',
        accent_soft='#152b2a',
        strong='#fefcf9',
        ink='#fefcf9',
        muted='#97cbc9',
        cite='#d4fffe',
        mark='#fefcf9',
        green_bg='#1d352a',
        green_ink='#7de0a8',
    ),
}

PAIRS = [
    ('answer ink on card', 'strong', 'card', 4.5),
    ('muted meta on card', 'muted', 'card', 4.5),
    ('citation marker on soft', 'cite', 'soft', 4.5),
    ('lit citation marker on accent_soft', 'mark', 'accent_soft', 4.5),
    ('chip name on card', 'ink', 'card', 4.5),
    ('lit chip on accent_soft', 'strong', 'accent_soft', 4.5),
    ('dimmed sentence on card', 'muted', 'card', 4.5),
    ('highlighted sentence on accent_soft', 'strong', 'accent_soft', 4.5),
    ('quote mark on accent_soft', 'mark', 'accent_soft', 4.5),
    ('tray caption muted on tray', 'muted', 'tray', 4.5),
    ('tray strong on tray', 'strong', 'tray', 4.5),
    ('preview quote on bg', 'ink', 'bg', 4.5),
    ('green glyph', 'green_ink', 'green_bg', 4.5),
    ('demo status muted on bg', 'muted', 'bg', 4.5),
]


def main() -> int:
    fails = 0
    for mode, tok in PALETTES.items():
        print(f'[{mode}]')
        for name, fg_k, bg_k, mn in PAIRS:
            fg, bg = tok[fg_k], tok[bg_k]
            ratio = cr(fg, bg)
            ok = ratio >= mn
            if not ok:
                fails += 1
            print(f'  {"PASS" if ok else "FAIL"} {ratio:5.2f}:1 (min {mn}:1)  {name} ({fg} / {bg})')
    print(f'Total pairs below minimum: {fails}')
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
