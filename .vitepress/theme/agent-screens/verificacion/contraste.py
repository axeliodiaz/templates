#!/usr/bin/env python3
"""WCAG contrast audit for Agents / Tasks / Skills screen tokens."""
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
    'margin-light': dict(ink='#22252b', muted='#525965', surface='#ffffff', bg='#f5f5f7', warn='#8a4b08', warn_bg='#fff3e0'),
    'margin-dark': dict(ink='#f1f3f8', muted='#b3bccd', surface='#1d2029', bg='#181b22', warn='#f0c27a', warn_bg='#3a2e1c'),
    'felix-light': dict(ink='#082422', muted='#525965', surface='#ffffff', bg='#fefcf9', warn='#8a4b08', warn_bg='#fff3e0'),
    'felix-dark': dict(ink='#f1f3f8', muted='#c3e2e1', surface='#152b2a', bg='#082422', warn='#f0c27a', warn_bg='#3a2e1c'),
}

failed = 0
for name, p in PALETTES.items():
    checks = [
        ('ink/surface', p['ink'], p['surface']),
        ('muted/surface', p['muted'], p['surface']),
        ('ink/bg', p['ink'], p['bg']),
        ('warn/warn_bg', p['warn'], p['warn_bg']),
    ]
    for label, fg, bg in checks:
        ratio = cr(fg, bg)
        ok = ratio >= 4.5
        print(f'{name} {label}: {ratio:.2f} {"OK" if ok else "FAIL"}')
        if not ok:
            failed = 1
raise SystemExit(failed)
