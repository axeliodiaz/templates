#!/usr/bin/env python3
"""WCAG 2.2 contrast audit for Margin and Felix KPI Board."""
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
        pop='#ffffff',
        hover='#f2f4fa',
        accent_soft='#e8edfc',
        strong='#1b1f28',
        ink='#22252b',
        text='#4a515d',
        muted='#525965',
        accent='#2b59d4',
        good_ink='#136c3e',
        good_bg='#e2f5eb',
        bad_ink='#9c2038',
        bad_bg='#fde7ec',
        chip_bg='#1b1f28',
        chip_ink='#ffffff',
        chip_muted='#c8d0df',
    ),
    'dark (.lab-dark)': dict(
        card='#1d2029',
        bg='#181b22',
        pop='#262b38',
        hover='#2a3040',
        accent_soft='#28334e',
        strong='#f4f6fb',
        ink='#eaedf5',
        text='#c2cad8',
        muted='#b3bccd',
        accent='#7da0f5',
        good_ink='#7de0a8',
        good_bg='#1d352a',
        bad_ink='#ff9aa8',
        bad_bg='#432229',
        chip_bg='#f4f6fb',
        chip_ink='#14171f',
        chip_muted='#464e5e',
    ),
    'felix light': dict(
        card='#ffffff',
        bg='#fefcf9',
        pop='#ffffff',
        hover='#efebe7',
        accent_soft='#d4fffe',
        strong='#082422',
        ink='#082422',
        text='#3f5553',
        muted='#4d5c5a',
        accent='#065958',
        good_ink='#136c3e',
        good_bg='#e2f5eb',
        bad_ink='#9c2038',
        bad_bg='#fde7ec',
        chip_bg='#082422',
        chip_ink='#ffffff',
        chip_muted='#cfcabf',
    ),
    'felix dark (html.felix.felix-dark)': dict(
        card='#234343',
        bg='#082422',
        pop='#152b2a',
        hover='#152b2a',
        accent_soft='#152b2a',
        strong='#fefcf9',
        ink='#fefcf9',
        text='#c3e2e1',
        muted='#97cbc9',
        accent='#2bf2f1',
        good_ink='#7de0a8',
        good_bg='#1d352a',
        bad_ink='#ff9aa8',
        bad_bg='#432229',
        chip_bg='#fefcf9',
        chip_ink='#082422',
        chip_muted='#35605f',
    ),
}

PAIRS = [
    ('board heading / figures on card', 'strong', 'card', 4.5),
    ('card label text on card', 'text', 'card', 4.5),
    ('muted axis / comparison text on card', 'muted', 'card', 4.5),
    ('demo controls ink on bg', 'ink', 'bg', 4.5),
    ('demo status muted on bg', 'muted', 'bg', 4.5),
    ('active demo preset ink on accent_soft', 'ink', 'accent_soft', 4.5),
    ('picker button strong ink on card', 'strong', 'card', 4.5),
    ('listbox option ink on popover', 'ink', 'pop', 4.5),
    ('listbox active option ink on hover', 'ink', 'hover', 4.5),
    ('tooltip date heading on popover', 'strong', 'pop', 4.5),
    ('tooltip muted label on popover', 'muted', 'pop', 4.5),
    ('sparkline / chart accent stroke on card', 'accent', 'card', 4.5),
    ('good change badge ink on good_bg', 'good_ink', 'good_bg', 4.5),
    ('bad change badge ink on bad_bg', 'bad_ink', 'bad_bg', 4.5),
    ('hover tag value ink on chip_bg', 'chip_ink', 'chip_bg', 4.5),
    ('hover tag date ink on chip_bg', 'chip_muted', 'chip_bg', 4.5),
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
