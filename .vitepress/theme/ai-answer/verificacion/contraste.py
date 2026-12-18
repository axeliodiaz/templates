#!/usr/bin/env python3
"""WCAG 2.2 contrast audit for Margin AI Answer."""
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
        popover='#ffffff',
        soft='#eceef5',
        accent_soft='#e8edfc',
        strong='#1b1f28',
        ink='#22252b',
        muted='#525965',
        cite_ink='#2e3b61',
        cite_active_ink='#233c8a',
        btn_primary_bg='#3a5ec4',
        btn_primary_fg='#ffffff',
        ok_ink='#136c3e',
        ok_bg='#e2f5eb',
        neg_ink='#9c2038',
        neg_bg='#fde7ec',
    ),
    'dark (.lab-dark)': dict(
        card='#1d2029',
        bg='#181b22',
        popover='#262b38',
        soft='#2a3040',
        accent_soft='#28334e',
        strong='#f4f6fb',
        ink='#eaedf5',
        muted='#b3bccd',
        cite_ink='#dce4f8',
        cite_active_ink='#edf2ff',
        btn_primary_bg='#88a8f5',
        btn_primary_fg='#0f1528',
        ok_ink='#7de0a8',
        ok_bg='#1d352a',
        neg_ink='#ff9aa8',
        neg_bg='#432229',
    ),
}

PAIRS = [
    ('question heading on card', 'strong', 'card', 4.5),
    ('body ink on card', 'ink', 'card', 4.5),
    ('muted status / source subtitle on card', 'muted', 'card', 4.5),
    ('demo controls ink on bg', 'ink', 'bg', 4.5),
    ('demo status muted on bg', 'muted', 'bg', 4.5),
    ('active preset ink on accent_soft', 'ink', 'accent_soft', 4.5),
    ('source card hover ink on soft', 'ink', 'soft', 4.5),
    ('citation chip ink on soft', 'cite_ink', 'soft', 4.5),
    ('active citation chip ink on accent_soft', 'cite_active_ink', 'accent_soft', 4.5),
    ('popover title on popover bg', 'strong', 'popover', 4.5),
    ('popover snippet on popover bg', 'muted', 'popover', 4.5),
    ('submit feedback primary button', 'btn_primary_fg', 'btn_primary_bg', 4.5),
    ('copied / positive feedback badge', 'ok_ink', 'ok_bg', 4.5),
    ('negative feedback active badge', 'neg_ink', 'neg_bg', 4.5),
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
