#!/usr/bin/env python3
"""WCAG AA contrast check for Agent Activity Log tokens (Margin light/dark)."""
from __future__ import annotations


def rel_lum(rgb: tuple[float, float, float]) -> float:
    def lin(c: float) -> float:
        c = c / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    r, g, b = rgb
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def contrast(fg: tuple[int, int, int], bg: tuple[int, int, int]) -> float:
    l1 = rel_lum(fg)
    l2 = rel_lum(bg)
    lighter = max(l1, l2)
    darker = min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)


PAIRS = [
    ("ink on surface light", (34, 37, 43), (255, 255, 255)),
    ("muted on surface light", (103, 110, 123), (255, 255, 255)),
    ("chip on soft light", (58, 102, 196), (236, 238, 245)),
    ("badge error light", (138, 31, 44), (255, 255, 255)),
    ("ink on surface dark", (234, 237, 245), (26, 29, 36)),
    ("muted on surface dark", (179, 188, 205), (26, 29, 36)),
]


def main() -> None:
    failures = []
    for name, fg, bg in PAIRS:
        ratio = contrast(fg, bg)
        if ratio < 4.5:
            failures.append(f"{name}: {ratio:.2f}")
        else:
            print(f"OK {name}: {ratio:.2f}")
    if failures:
        raise SystemExit("FAIL\n" + "\n".join(failures))
    print("agent-activity-log contrast: PASS")


if __name__ == "__main__":
    main()