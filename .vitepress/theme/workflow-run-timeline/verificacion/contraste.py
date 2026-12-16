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
        surface='#ffffff',
        bg='#f5f5f7',
        soft='#eceef5',
        ctrl_active='#e8edfc',  # color-mix(in srgb, #6389ea 15%, #ffffff)
        ink='#22252b',
        muted='#525965',
        now_ink='#ffffff',
        now_bg='#9e2a54',
        st_completed_ink='#115e33',
        st_completed_bg='#e2f4ec',
        st_running_ink='#8f254b',
        st_running_bg='#f9e3ec',
        st_needs_ink='#7c3e00',
        st_needs_bg='#fdf0dd',
        st_failed_ink='#8f1f3d',
        st_failed_bg='#fce4ea',
        st_scheduled_ink='#474f5e',
        st_scheduled_bg='#eceef5',
        live_ink='#1e429f',
        live_bg='#e4ebfb',
    ),
    'dark (.lab-dark)': dict(
        surface='#242833',
        bg='#181b22',
        soft='#303747',
        ctrl_active='#2e374e',  # color-mix(in srgb, #6389ea 15%, #242833)
        ink='#f1f3f8',
        muted='#b8c1d1',
        now_ink='#1a1d24',
        now_bg='#f29cb7',
        st_completed_ink='#8de4b5',
        st_completed_bg='#1d3328',
        st_running_ink='#f8bed3',
        st_running_bg='#442333',
        st_needs_ink='#fbd38d',
        st_needs_bg='#3f3018',
        st_failed_ink='#ffc2d1',
        st_failed_bg='#4a202d',
        st_scheduled_ink='#c8d0de',
        st_scheduled_bg='#303747',
        live_ink='#c5d6ff',
        live_bg='#263455',
    ),
}

PAIRS = [
    ('primary ink on surface', 'ink', 'surface', 4.5),
    ('primary ink on bg (demo header & detail slot)', 'ink', 'bg', 4.5),
    ('primary ink on soft (hover)', 'ink', 'soft', 4.5),
    ('primary ink on pressed control button', 'ink', 'ctrl_active', 4.5),
    ('muted ink on surface (11-12px ticks/labels/status)', 'muted', 'surface', 4.5),
    ('muted ink on bg (eyebrow/subtitle/detail slot)', 'muted', 'bg', 4.5),
    ('muted ink on soft', 'muted', 'soft', 4.5),
    ('now pill', 'now_ink', 'now_bg', 4.5),
    ('status pill: Completed', 'st_completed_ink', 'st_completed_bg', 4.5),
    ('status pill: Running', 'st_running_ink', 'st_running_bg', 4.5),
    ('status pill: Needs you', 'st_needs_ink', 'st_needs_bg', 4.5),
    ('status pill: Failed', 'st_failed_ink', 'st_failed_bg', 4.5),
    ('status pill: Scheduled', 'st_scheduled_ink', 'st_scheduled_bg', 4.5),
    ('live view badge', 'live_ink', 'live_bg', 4.5),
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
