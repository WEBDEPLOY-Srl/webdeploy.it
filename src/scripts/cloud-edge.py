"""Grow pixel clouds out of the clouds that touch a pixel-art image's edges.

Usage: python3 scripts/cloud-edge.py <source.png> <out.svg>

Writes an SVG, in the art's own pixel grid, for TiltedArt's `extension` prop. Each cloud
run along an edge becomes a row of rounded puffs coloured from the cells just inside it,
fading outwards. Tuned for borg-cube-over-a-pixel-sunset (128x72 grid, navy sky).
"""
import subprocess, sys, math, random
random.seed(5)
src, out = sys.argv[1], sys.argv[2]
GW, GH = 128, 72          # the art's own pixel grid
MX, MY = 22, 16           # room around the image, in art pixels
raw = subprocess.run(['magick', src, '-filter', 'box', '-resize', f'{GW}x{GH}!', '-depth', '8', 'rgb:-'], capture_output=True, check=True).stdout
img = [[tuple(raw[(y*GW+x)*3:(y*GW+x)*3+3]) for x in range(GW)] for y in range(GH)]
def lum(c): return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2]
# The sky is one flat navy; anything clearly away from it (lit tops, lavender bodies,
# dark undersides) is cloud.
SKY = (52, 63, 130)
def is_cloud(c): return math.dist(c, SKY) > 24

cells = {}  # (x, y) in output grid -> (rgb, alpha)
def put(x, y, c, a):
    if (x, y) not in cells or cells[(x, y)][1] < a: cells[(x, y)] = (c, a)

# Each edge: positions along it, the edge cell, the inward neighbour at depth k, and outward cell at depth k.
edges = {
    'top':    (GW, lambda i: (i, 0),      lambda i, k: (i, k),          lambda i, k: (i + MX, MY - 1 - k), 11),
    'bottom': (GW, lambda i: (i, GH - 1), lambda i, k: (i, GH - 1 - k), lambda i, k: (i + MX, MY + GH + k), 11),
    'left':   (GH, lambda i: (0, i),      lambda i, k: (k, i),          lambda i, k: (MX - 1 - k, i + MY), 13),
    'right':  (GH, lambda i: (GW - 1, i), lambda i, k: (GW - 1 - k, i), lambda i, k: (MX + GW + k, i + MY), 13),
}
for name, (n, edge, inward, outward, cap) in edges.items():
    i = 0
    while i < n:
        if not is_cloud(img[edge(i)[1]][edge(i)[0]]):
            i += 1; continue
        s = i
        while i < n and is_cloud(img[edge(i)[1]][edge(i)[0]]): i += 1
        if i - s < 3: continue
        # Long cloud banks become a row of puffs rather than one flat dome.
        spans = []
        p = s
        while p < i:
            w = min(i - p, random.randint(7, 15))
            if i - (p + w) < 3: w = i - p
            spans.append((p, p + w)); p += w
        for s2, e2 in spans:
          L = e2 - s2
          s_, i_ = s2, e2
          h = min(cap, max(3, L * 0.8)) * random.uniform(0.7, 1.0)
          for j in range(s_, i_):
            t = (j - s_ + 0.5) / L * 2 - 1
            # Bumpy semicircle: a few lobes so the outline reads as cumulus, then quantised to cells.
            d = int(h * math.sqrt(max(0, 1 - t * t)) + 0.5)
            if (name == 'bottom' and (j < 16 or j > GW - 17)) or (name in ('left', 'right') and j > GH - 22):
                continue
            for k in range(d):
                ix, iy = inward(j, min(k, 6))
                c = img[iy][ix]
                if not is_cloud(c):
                    c = img[edge(j)[1]][edge(j)[0]]
                a = 1 - 0.5 * (k / max(1, d))
                put(*outward(j, k), c, a)

# One big cumulus wrapping each bottom corner, coloured from the art at its nearest point,
# with sunset-lit tops where the cloud rises clear of the image.
def cumulus(cx, cy, scale):
    lobes = [(0, 0.12, 0.95, 0.3), (-0.55, -0.05, 0.36, 0.38), (-0.15, -0.28, 0.45, 0.5),
             (0.3, -0.18, 0.4, 0.44), (0.66, 0.0, 0.3, 0.32)]
    pts = set()
    for dx, dy, rx, ry in lobes:
        ex, ey, a, b = cx + dx * scale, cy + dy * scale, rx * scale, ry * scale
        for y in range(int(ey - b) - 1, int(ey + b) + 2):
            for x in range(int(ex - a) - 1, int(ex + a) + 2):
                if ((x - ex) / a) ** 2 + ((y - ey) / b) ** 2 <= 1 and y <= cy + 0.3 * scale:
                    pts.add((x, y))
    return pts

def inside(x, y): return MX <= x < MX + GW and MY <= y < MY + GH
for cx in (MX - 1, MX + GW):
    pts = cumulus(cx, MY + GH + 3, 22)
    # Flat cel shading from the clouds in this corner of the art: lit rim, lavender body, dark base.
    region = sorted((img[GH - 1 - k][min(GW - 1, max(0, j))]
                     for k in range(14) for j in range(cx - MX - 16, cx - MX + 16)
                     if is_cloud(img[GH - 1 - k][min(GW - 1, max(0, j))])), key=lum)
    lit = region[-1]
    body, base = region[int(len(region) * 0.72)], region[int(len(region) * 0.45)]
    for x, y in pts:
        if inside(x, y) or not (0 <= x < GW + 2 * MX and 0 <= y < GH + 2 * MY):
            continue
        if (x, y - 1) not in pts:
            c = lit
        else:
            # Fill with the art's own cloud pixels: mirrored across the side edge, and lifted
            # back into the image for cells below it, so the light still comes from above.
            ix = x - MX
            if ix < 0:
                ix = -ix - 1
            elif ix >= GW:
                ix = 2 * GW - ix - 1
            iy = y - MY
            if iy >= GH and cx > MX:
                # Right corner: the rows 18 up are lit cloud tops there, so reflect the image's
                # bottom rows (cloud bodies) instead.
                iy = GH - 1 - (iy - GH) % 8
            while iy >= GH:
                iy -= 18
            c = img[iy][min(GW - 1, ix)]
            if not is_cloud(c):
                c = base if (x, y + 2) not in pts else body
        put(x, y, c, 1)

# Underlay the border row behind the image itself, so no seam shows where its anti-aliased
# edge meets the continuation.
for x in range(GW):
    put(x + MX, MY, img[0][x], 1)
    put(x + MX, MY + GH - 1, img[GH - 1][x], 1)
for y in range(GH):
    put(MX, y + MY, img[y][0], 1)
    put(MX + GW - 1, y + MY, img[y][GW - 1], 1)

def q(v, step=12): return min(255, int(round(v / step) * step))
groups = {}
for (x, y), (c, a) in cells.items():
    key = ('#%02x%02x%02x' % (q(c[0]), q(c[1]), q(c[2])), round(a * 4) / 4)
    groups.setdefault(key, set()).add((x, y))
W, H = GW + 2 * MX, GH + 2 * MY
paths = []
for (fill, a), pts in sorted(groups.items()):
    d = []
    for y in range(H):
        x = 0
        while x < W:
            if (x, y) in pts:
                s = x
                while x < W and (x, y) in pts: x += 1
                d.append(f'M{s} {y}h{x-s}v1h-{x-s}z')
            else:
                x += 1
    paths.append(f"<path fill='{fill}'" + ('' if a >= 1 else f" fill-opacity='{a}'") + f" d='{''.join(d)}'/>")
open(out, 'w').write(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {W} {H}' preserveAspectRatio='none' shape-rendering='crispEdges'>{''.join(paths)}</svg>")
print(f'{len(cells)} cells, {len(paths)} paths, margins {MX/GW*100:.4f}% x, {MY/GH*100:.4f}% y')
