#!/usr/bin/env python3
from __future__ import annotations
import os
import sys

OUT = os.path.join(os.path.dirname(__file__), 'contrastes.md')
OUT_PUBLIC = os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', 'agent-orchestration-contrastes.md')


def hx(h: str) -> tuple[int, int, int]:
    h = h.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def mix(a: str, b: str, p: float) -> str:
    A, B = hx(a), hx(b)
    return '#%02x%02x%02x' % tuple(round(A[i] * p / 100 + B[i] * (1 - p / 100)) for i in range(3))


def lum(c: str) -> float:
    r = []
    for v in hx(c):
        v /= 255
        r.append(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2]


def cr(a: str, b: str) -> float:
    l1, l2 = sorted([lum(a), lum(b)], reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


def T(stage, panel, card, ink, muted, line, accent, _dark=False):
    base = dict(
        stage=stage, panel=panel, card=card, ink=ink, muted=muted, line=line, accent=accent, _dark=_dark
    )
    base['muted_ink'] = mix(ink, card, 72)
    base['live_bg'] = mix(accent, card, 14)
    base['live_ink'] = mix(accent, ink, 62)
    base['focus'] = mix(accent, ink, 52)
    return base


ROWS = [
    ('texto', 'Title (ink / card)', 'ink', 'card', 4.5),
    ('texto', 'Muted (derived / card)', 'muted_ink', 'card', 4.5),
    ('texto', 'Muted (derived / panel)', 'muted_ink', 'panel', 4.5),
    ('texto', 'Muted (derived / stage)', 'muted_ink', 'stage', 4.5),
    ('texto', 'Adapter muted (token / card)', 'muted', 'card', 4.5),
    ('texto', 'Live status (live_ink / live_bg)', 'live_ink', 'live_bg', 4.5),
    ('no-texto', 'Focus ring (focus / card)', 'focus', 'card', 3),
    ('no-texto', 'Focus ring (focus / stage)', 'focus', 'stage', 3),
]

# Tokens mirror orchestration.css adapters and page-theme shells (margin uses tpl + color-mix).
ADAPTERS = [
    ('Assay', [('light', T('#fcf9f4', '#feeee1', '#fefdf9', '#000000', '#44403c', '#e8e2da', '#c2410c'))]),
    ('Felix', [
        ('light', T('#efebe7', '#ffffff', '#f5f6f6', '#082422', '#234343', '#cfcabf', '#065958')),
        ('dark', T('#082422', '#234343', '#304e4e', '#fefcf9', '#c3e2e1', '#35605f', '#2bf2f1', True)),
    ]),
    ('Meadow', [
        ('light', T('#eef1f7', '#f5f7fb', '#fff', '#26364a', '#536279', '#c6cfdd', '#385cb7')),
        ('local-dark', T('#192230', '#2a384c', '#222e3e', '#e5ebf5', '#a9b7cb', '#4d5f78', '#9bb8ff', True)),
    ]),
    ('Margin', [
        ('light', T('#eceef5', '#f5f5f7', '#f5f5f7', '#22252b', '#5a616f', '#e0e3e9', '#6389ea')),
        ('dark', T('#181b22', '#242833', '#242833', '#f1f3f8', '#aab3c3', '#404757', '#9bb3f3', True)),
    ]),
    ('Evertrue', [('light', T('#f4f3ee', '#e9e8e2', '#fff', '#141412', '#65645d', '#cbc9bf', '#33332b'))]),
    ('Sentinel', [
        ('light', T('#f5f5f7', '#eceef5', '#fff', '#22252b', '#545b68', '#c6cbd7', '#4162a3')),
        ('local-dark', T('#161c24', '#2b3443', '#212731', '#f1f3f8', '#aab3c3', '#4d5970', '#9cbcff', True)),
    ]),
    ('Brief', [
        ('light', T('#f5f5f7', '#eceef5', '#fff', '#22252b', '#545b68', '#c6cbd7', '#23724e')),
        ('local-dark', T('#161c24', '#2b3443', '#212731', '#f1f3f8', '#aab3c3', '#4d5970', '#a7d9c5', True)),
    ]),
    ('Pace', [
        ('light', T('#edf8ef', '#f5f8f4', '#f5f8f4', '#1f2d25', '#405c4b', '#d9e4dc', '#23724e')),
        ('dark', T('#111a15', '#18241d', '#18241d', '#e6f1ea', '#c0d2c6', '#2b3d32', '#83d4a1', True)),
    ]),
    ('Cargo', [
        ('light', T('#eff6ff', '#f5f8fb', '#f5f8fb', '#1d3043', '#3c5670', '#d9e3ed', '#2866a8')),
        ('dark', T('#101922', '#16212c', '#16212c', '#e6eef6', '#bfd0e0', '#2a3b4c', '#6bb7ff', True)),
    ]),
    ('Trial journey', [('dark', T('#07070f', '#10101d', '#171727', '#f0efff', '#b8b5cd', '#44445e', '#a799ff', True))]),
    ('Relay', [
        ('light', T('#e7e9f4', '#f3f4fb', '#f3f4fb', '#16182a', '#3c415c', '#d5d8ea', '#4c3ad4')),
        ('dark', T('#070910', '#10121c', '#10121c', '#f4f6fb', '#d5dced', '#2c3148', '#c4b5fd', True)),
    ]),
    ('Folio', [
        ('light', T('#eef2ef', '#f6f8f6', '#f6f8f6', '#1f2623', '#46514c', '#d8dfdb', '#2f7a63')),
        ('dark', T('#232423', '#2a2c2a', '#2a2c2a', '#edf0eb', '#c8cfc8', '#414641', '#a7d9c5', True)),
    ]),
    ('Spark', [
        ('light', T('#f4efe9', '#fbf8f4', '#fbf8f4', '#252525', '#4a4843', '#e1d9ce', '#c2570a')),
        ('dark', T('#252525', '#2c2c2c', '#2c2c2c', '#f0efeb', '#cfcfca', '#444444', '#ff953f', True)),
    ]),
    ('Bastion', [
        ('light', T('#e7f0e6', '#f4f7f1', '#f4f7f1', '#102216', '#24382c', '#c5d7c8', '#0e6a34')),
        ('dark', T('#061108', '#0a1810', '#0a1810', '#c8f7c2', '#b7e4b0', '#1c5a32', '#62f56a', True)),
    ]),
    ('Lustro', [
        ('light', T('#f2f2fb', '#fff', '#fff', '#17172b', '#4a4a68', '#e0e0fc', '#4f46e5')),
        ('dark', T('#07070f', '#0f0f1f', '#0f0f1f', '#dfdfd6', '#98989f', '#1e1c35', '#818cf8', True)),
    ]),
    ('PulseFit', [
        ('light', T('#f5f5f5', '#fff', '#fff', '#212121', '#5f666d', '#e0e0e0', '#8b6a2c')),
        ('dark', T('#17171a', '#26282d', '#26282d', '#f4f4f5', '#c8c9ce', '#2e3036', '#d9bc86', True)),
    ]),
    ('Scopecraft', [
        ('light', T('#f4f4f5', '#fff', '#fff', '#111113', '#4a4d54', '#e6e6e8', '#1e4eaa')),
        ('dark', T('#17171a', '#26282d', '#26282d', '#f4f4f5', '#c8c9ce', '#2e3036', '#7fa8f0', True)),
    ]),
    ('Lumen', [
        ('light', T('#f3f3f1', '#fff', '#fff', '#17171a', '#45464c', '#e7e7e9', '#6b5be0')),
        ('dark', T('#17171a', '#26282d', '#26282d', '#f4f4f5', '#c8c9ce', '#2e3036', '#a99cf6', True)),
    ]),
    ('Pawprint', [
        ('light', T('#f4ecdf', '#fff', '#fff', '#2a2a35', '#5e6270', '#e6dccb', '#245a9a')),
        ('dark', T('#141c26', '#223044', '#223044', '#f3efe8', '#c3cbd6', '#33445a', '#8db8f0', True)),
    ]),
    ('Umail', [
        ('light', T('#f9f9f9', '#fff', '#fff', '#333333', '#4d4d4d', '#e5e5e5', '#2274ba')),
        ('dark', T('#15191d', '#1d2329', '#1d2329', '#e5e5e5', '#c4cbd1', '#2d353d', '#5aaee6', True)),
    ]),
    ('Fixtrack', [
        ('light', T('#f3f6f2', '#fff', '#fff', '#1f2a25', '#43524a', '#dde5df', '#2a5546')),
        ('dark', T('#131a17', '#1a2420', '#1a2420', '#e8ece7', '#c3cdc6', '#2e3b35', '#8fc4ae', True)),
    ]),
    ('Crestway', [
        ('light', T('#e9e9ea', '#f1f1f1', '#f1f1f1', '#28292c', '#4a4c50', '#dedede', '#2a6fc4')),
        ('dark', T('#1c1d20', '#242529', '#242529', '#f1f1f1', '#cfd1d4', '#38393d', '#7fb2ee', True)),
    ]),
]


def audit() -> int:
    out = [
        '# Agent orchestration · contrast verification (22 adapters)\n',
        'Generated by `.vitepress/theme/agent-orchestration/verificacion/contraste.py`.\n',
        'Derived muted and live chip colors match `orchestration.css` color-mix defaults.\n',
    ]
    fails = 0
    for name, variants in ADAPTERS:
        out.append(f'\n## {name}\n')
        for label, tok in variants:
            out.append(f'### {label}\n')
            out.append('| Kind | Pair | Colors | Ratio | Min | |')
            out.append('|---|---|---|---|---|---|')
            for kind, lab, a, b, mn in ROWS:
                r = cr(tok[a], tok[b])
                ok = r >= mn
                if not ok:
                    fails += 1
                out.append(
                    f'| {kind} | {lab} | `{tok[a]}` / `{tok[b]}` | {r:.2f}:1 | {mn}:1 | {"OK" if ok else "**FAIL**"} |'
                )
    out.append(f'\n## Summary\n\nTotal pairs below minimum: **{fails}**.\n')
    text = '\n'.join(out) + '\n'
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(text)
    pub = '---\naside: false\n---\n\n' + text
    with open(OUT_PUBLIC, 'w', encoding='utf-8') as f:
        f.write(pub)
    print(text)
    return fails


if __name__ == '__main__':
    sys.exit(1 if audit() else 0)