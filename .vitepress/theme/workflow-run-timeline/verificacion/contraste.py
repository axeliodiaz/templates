#!/usr/bin/env python3
"""WCAG 2.2 contrast audit for Margin Workflow Run Timeline."""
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
        popover='#ffffff',
        layer='#eceef5',
        strong='#1b1f28',
        ink='#22252b',
        name='#2c313c',
        text='#4b5260',
        muted='#525965',
        now_fg='#ffffff',
        now_mark='#242a4a',
        run_ink='#a61e56',
        run_bg='#fce7f0',
        wait_ink='#9a4a00',
        wait_bg='#fdf0dd',
        ok_ink='#136c3e',
        ok_bg='#e2f5eb',
        fail_ink='#b0203a',
        fail_bg='#fde7ec',
    ),
    'dark (.lab-dark)': dict(
        card='#1d2029',
        popover='#262b38',
        layer='#2b303e',
        strong='#f4f6fb',
        ink='#eaedf5',
        name='#dce1ee',
        text='#b5bece',
        muted='#9aa4b8',
        now_fg='#1b1d30',
        now_mark='#e8e6ff',
        run_ink='#ff90c4',
        run_bg='#3f2233',
        wait_ink='#ffba70',
        wait_bg='#402e1a',
        ok_ink='#7de0a8',
        ok_bg='#1d352a',
        fail_ink='#ff9a93',
        fail_bg='#432227',
    ),
}

PAIRS = [
    ('strong ink on card', 'strong', 'card', 4.5),
    ('primary ink on card (dates / active chips)', 'ink', 'card', 4.5),
    ('run id ink on card', 'name', 'card', 4.5),
    ('body / day / legend text on card', 'text', 'card', 4.5),
    ('muted / hour ticks / subject on card', 'muted', 'card', 4.5),
    ('popover strong title on popover bg', 'strong', 'popover', 4.5),
    ('popover phase text on popover bg', 'ink', 'popover', 4.5),
    ('popover muted note/duration on popover bg', 'muted', 'popover', 4.5),
    ('scheduled pill text on layer', 'text', 'layer', 4.5),
    ('now pill fg / mark', 'now_fg', 'now_mark', 4.5),
    ('below-bar Running label on card', 'run_ink', 'card', 4.5),
    ('Running status pill', 'run_ink', 'run_bg', 4.5),
    ('below-bar Approval label on card', 'wait_ink', 'card', 4.5),
    ('Needs you chip & status pill', 'wait_ink', 'wait_bg', 4.5),
    ('Completed status pill', 'ok_ink', 'ok_bg', 4.5),
    ('below-bar Failed label on card', 'fail_ink', 'card', 4.5),
    ('Failed chip & status pill', 'fail_ink', 'fail_bg', 4.5),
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
