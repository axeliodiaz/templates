#!/usr/bin/env python3
"""WCAG contrast audit for Margin Live session tokens."""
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
    'light': dict(
        card='#ffffff',
        soft='#eceef5',
        ink='#22252b',
        muted='#525965',
        accent_soft='#e8edfc',
        tab_active='#233c8a',
        send_bg='#3a5ec4',
        send_fg='#ffffff',
        handoff='#7a4e12',
        handoff_bg='#fff3e0',
        question='#9c2038',
        question_bg='#fde7ec',
        ok='#136c3e',
    ),
    'dark': dict(
        card='#1d2029',
        soft='#262a36',
        ink='#f1f3f8',
        muted='#9aa4b8',
        accent_soft='#28334e',
        tab_active='#dce4f8',
        send_bg='#88a8f5',
        send_fg='#0f1528',
        handoff='#ffb866',
        handoff_bg='#3a2a14',
        question='#ff9aa8',
        question_bg='#432229',
        ok='#7de0a8',
    ),
}

PAIRS = [
    ('title on card', 'ink', 'card', 4.5),
    ('muted meta on card', 'muted', 'card', 4.5),
    ('message body on soft', 'ink', 'soft', 4.5),
    ('active tab on accent', 'tab_active', 'accent_soft', 4.5),
    ('send button', 'send_fg', 'send_bg', 4.5),
    ('handoff tag', 'handoff', 'handoff_bg', 4.5),
    ('question tag', 'question', 'question_bg', 4.5),
    ('running status', 'ok', 'card', 4.5),
]


def main() -> int:
    failed = 0
    for mode, pal in PALETTES.items():
        for label, fg_k, bg_k, need in PAIRS:
            ratio = cr(pal[fg_k], pal[bg_k])
            ok = ratio >= need
            status = 'OK' if ok else 'FAIL'
            print(f'{mode:5} {status} {ratio:4.2f}:1  {label}')
            if not ok:
                failed += 1
    return 1 if failed else 0


if __name__ == '__main__':
    raise SystemExit(main())