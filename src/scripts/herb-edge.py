"""Scatter pixel herbs and leaves around a pixel-art image.

Usage: python3 scripts/herb-edge.py <out.svg>

Writes an SVG for TiltedArt's `extension` prop, in a grid matching inwd-sunset's pixel size
(112x84 cells for 1448x1086), drawn in front of the image. Grass tufts grow up over the bottom
edge, leafy sprigs lean out over the sides and a few leaves hang over the top corners, in
the moss greens and flower pinks of the artwork.
"""
import random
import sys

random.seed(11)
out = sys.argv[1]
GW, GH = 112, 84  # the art's own pixel grid
MX, MY = 10, 10   # room around the image, in art pixels

PALETTE = {
    'd': '#3e5a2a',  # deep moss
    'm': '#6b7a2e',  # moss
    'l': '#a7b04a',  # lit leaf
    'p': '#e0608f',  # flower
    'q': '#ff9cc0',  # flower highlight
}

# Sprites read top to bottom; '.' is empty. Their last row sits on the anchor point.
TUFTS = [
    """
    ..l....l..
    .m.l..m...
    .m..l.m.l.
    ..d.mmd.m.
    ...dddd...
    """,
    """
    ...q...
    ..qpl..
    ...m.l.
    .l.m.m.
    ..dmd..
    """,
    """
    .l...l.
    ..m.m..
    l.mlm.l
    .ddmdd.
    """,
    """
    ....l....
    .l..m..l.
    ..m.m.m..
    ...ddd...
    """,
]
SPRIGS = [
    """
    ...ll
    ..lm.
    .m.m.
    ll.m.
    lm.d.
    ..d..
    .d...
    """,
    """
    ..q.
    .qpq
    ..m.
    l.m.
    lmd.
    .d..
    d...
    """,
    """
    ..l.
    .lm.
    l.d.
    .d..
    """,
]
HANGING = """
    d.d..
    .m.d.
    lm.m.
    .l.ml
    ...l.
    """


def parse(sprite):
    return [row.strip() for row in sprite.strip().splitlines()]


def mirror(rows):
    return [row[::-1] for row in rows]


cells = {}


def stamp(rows, ax, ay):
    """Place a sprite with its bottom-left corner at (ax, ay) in output cells."""
    h = len(rows)
    for dy, row in enumerate(rows):
        for dx, ch in enumerate(row):
            if ch != '.':
                cells[(ax + dx, ay - (h - 1) + dy)] = ch


# Bottom: tufts at irregular spacing, rooted just below the image so they grow up over its
# lower edge.
x = MX - 4
while x < MX + GW:
    rows = parse(random.choice(TUFTS))
    if random.random() < 0.5:
        rows = mirror(rows)
    stamp(rows, x, MY + GH + 1)
    x += len(rows[0]) + random.randint(2, 9)

# Sides: a few sprigs leaning out at irregular heights in the lower half.
for side in ('left', 'right'):
    for y in random.sample(range(MY + GH // 2, MY + GH), 3):
        rows = parse(random.choice(SPRIGS))
        if side == 'left':
            stamp(mirror(rows), MX - len(rows[0]) + 2, y)
        else:
            stamp(rows, MX + GW - 2, y)

# Top corners: a few hanging leaves.
for ax in (MX - 2, MX + 6, MX + GW - 11, MX + GW - 4):
    rows = parse(HANGING)
    if ax > MX + GW // 2:
        rows = mirror(rows)
    stamp(rows, ax, MY + random.randint(2, 4))

W, H = GW + 2 * MX, GH + 2 * MY
paths = []
for key, fill in PALETTE.items():
    d = []
    for y in range(H):
        x = 0
        while x < W:
            if cells.get((x, y)) == key:
                s = x
                while x < W and cells.get((x, y)) == key:
                    x += 1
                d.append(f'M{s} {y}h{x - s}v1h-{x - s}z')
            else:
                x += 1
    if d:
        paths.append(f"<path fill='{fill}' d='{''.join(d)}'/>")
with open(out, 'w') as f:
    f.write(
        f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {W} {H}' "
        f"preserveAspectRatio='none' shape-rendering='crispEdges'>{''.join(paths)}</svg>"
    )
print(f'{len(cells)} cells, margins {MX / GW * 100:.4f}% x, {MY / GH * 100:.4f}% y')
