#!/usr/bin/env python3
"""WCAG 2.2 contrast audit for Margin Chat Composer."""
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
        tray='#f6f7fb',
        popover='#ffffff',
        soft='#eceef5',
        accent_soft='#e8edfc',
        strong='#1b1f28',
        ink='#22252b',
        muted='#525965',
        dictation_pending='#5e6675',
        active_ink='#233c8a',
        send_bg='#3a5ec4',
        send_fg='#ffffff',
        send_idle_bg='#eceef5',
        send_idle_fg='#525965',
        danger_ink='#a61d34',
        danger_bg='#fdecee',
        ok_ink='#136c3e',
        ok_bg='#e2f5eb',
    ),
    'dark (.lab-dark)': dict(
        card='#1d2029',
        bg='#181b22',
        tray='#161921',
        popover='#242936',
        soft='#2a3040',
        accent_soft='#28334e',
        strong='#f4f6fb',
        ink='#eaedf5',
        muted='#b3bccd',
        dictation_pending='#9ba5ba',
        active_ink='#edf2ff',
        send_bg='#88a8f5',
        send_fg='#0f1528',
        send_idle_bg='#2a3040',
        send_idle_fg='#b3bccd',
        danger_ink='#ff9aa8',
        danger_bg='#432229',
        ok_ink='#7de0a8',
        ok_bg='#1d352a',
    ),
}

PAIRS = [
    ('prompt input / strong ink on card', 'strong', 'card', 4.5),
    ('toolbar button ink on card', 'ink', 'card', 4.5),
    ('placeholder / muted text on card', 'muted', 'card', 4.5),
    ('pending dictation words on card', 'dictation_pending', 'card', 4.5),
    ('confirmed dictation words on card', 'strong', 'card', 4.5),
    ('tray folder muted ink on tray', 'muted', 'tray', 4.5),
    ('tray connect apps ink on tray', 'ink', 'tray', 4.5),
    ('demo preset button ink on bg', 'ink', 'bg', 4.5),
    ('demo status muted on bg', 'muted', 'bg', 4.5),
    ('active preset ink on accent_soft', 'ink', 'accent_soft', 4.5),
    ('connected app mark / plan chip ink on accent_soft', 'active_ink', 'accent_soft', 4.5),
    ('menu row label on popover', 'strong', 'popover', 4.5),
    ('menu row description on popover', 'muted', 'popover', 4.5),
    ('menu row label on gliding soft highlight', 'strong', 'soft', 4.5),
    ('menu row description on gliding soft highlight', 'muted', 'soft', 4.5),
    ('send button ready', 'send_fg', 'send_bg', 4.5),
    ('send button idle', 'send_idle_fg', 'send_idle_bg', 4.5),
    ('Full access red alert button', 'danger_ink', 'danger_bg', 4.5),
    ('Full access red menu row on popover', 'danger_ink', 'popover', 4.5),
    ('Full access red menu row on soft highlight', 'danger_ink', 'soft', 4.5),
    ('Connected / Sent status badge', 'ok_ink', 'ok_bg', 4.5),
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
