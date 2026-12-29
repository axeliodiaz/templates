#!/usr/bin/env python3
"""WCAG contrast audit for Files / Folder tokens."""
from __future__ import annotations


def hx(h: str) -> tuple[int, int, int]:
    h = h.lstrip('#')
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
    'margin-light': dict(card='#ffffff', ink='#22252b', muted='#525965', accent='#3a5ec4', on_accent='#ffffff'),
    'margin-dark': dict(card='#1d2029', ink='#f1f3f8', muted='#9aa4b8', accent='#88a8f5', on_accent='#0f1528'),
    'felix-light': dict(card='#ffffff', ink='#082422', muted='#3d4f4e', accent='#2bf2f1', on_accent='#082422'),
    'felix-dark': dict(card='#152b2a', ink='#f4f7f6', muted='#c5d4d2', accent='#2bf2f1', on_accent='#082422'),
}

PAIRS = [
    ('title on card', 'ink', 'card', 4.5),
    ('muted meta on card', 'muted', 'card', 4.5),
    ('primary button', 'on_accent', 'accent', 4.5),
]


def main() -> int:
    failed = 0
    for mode, pal in PALETTES.items():
        for label, fg_k, bg_k, need in PAIRS:
            ratio = cr(pal[fg_k], pal[bg_k])
            ok = ratio >= need
            print(f'{mode:13} {"OK" if ok else "FAIL"} {ratio:4.2f}:1  {label}')
            if not ok:
                failed += 1
    return 1 if failed else 0


if __name__ == '__main__':
    raise SystemExit(main())
