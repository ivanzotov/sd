"""Draws the cover and the chapter pictures of the example: python3 draw.py <folder>
The drawing kit is the one of the example of kt."""
import math
import sys
from pathlib import Path

C, S = math.cos(math.pi / 6), .5
out, move = [], [0, 0, 0]


def p(q):
    x, y, z = (v + m for v, m in zip(q, move))
    return 401 + (x - y) * C, 262 + (x + y) * S - z


def path(pts, more, end=''):
    out.append('<path d="M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in map(p, pts)) + f'{end}" {more} stroke-linejoin="round"/>')


def poly(pts, fill, line='g5', w=1.5):
    path(pts, f'fill="var(--{fill})" stroke="var(--{line})" stroke-width="{w}"', 'z')


def line(pts, col='g5', w=1.5):
    path(pts, f'fill="none" stroke="var(--{col})" stroke-width="{w}" stroke-linecap="round"')


def box(x, y, z, a, b, h, c=None):
    top, left, right, col = (c + '1', c + '2', c + '3', c) if c else ('panel', 'g2', 'g3', 'g5')
    poly([(x, y, z+h), (x+a, y, z+h), (x+a, y+b, z+h), (x, y+b, z+h)], top, col)
    poly([(x, y+b, z), (x+a, y+b, z), (x+a, y+b, z+h), (x, y+b, z+h)], left, col)
    poly([(x+a, y, z), (x+a, y+b, z), (x+a, y+b, z+h), (x+a, y, z+h)], right, col)


def flat(x, y, z, a, b, fill, col='g5'):
    poly([(x, y, z), (x+a, y, z), (x+a, y+b, z), (x, y+b, z)], fill, col)


def front(x, y, z, a, h, fill, col='g5'):
    poly([(x, y, z), (x+a, y, z), (x+a, y, z+h), (x, y, z+h)], fill, col)


def plate():
    for pts, fill in (([(-10, -10, 0), (410, -10, 0), (410, 410, 0), (-10, 410, 0)], 'g1'), ([(-10, 410, -12), (410, 410, -12), (410, 410, 0), (-10, 410, 0)], 'g2'), ([(410, -10, -12), (410, 410, -12), (410, 410, 0), (410, -10, 0)], 'g3')):
        poly(pts, fill, 'g4')


def shelf(x=20, y=20):
    box(x, y, 0, 240, 70, 230)
    for level in (18, 122):
        front(x + 12, y + 70, level, 216, 90, 'g1')
        at = x + 18
        for i, (w, h) in enumerate([(18, 70), (24, 62), (16, 76), (26, 66), (20, 72), (24, 58), (18, 76), (22, 64)]):
            fill, col = ('b2', 'b') if (level, i) in ((122, 5), (18, 2), (122, 1), (18, 6)) else ('g2', 'g5')
            front(at, y + 70, level, w, h, fill, col)
            line([(at + 5, y + 70, level + h - 12), (at + w - 5, y + 70, level + h - 12)], col)
            at += w + 3


def belt(x=130, y=200, a=250):
    box(x + 20, y + 10, 0, 20, 90, 26); box(x + a - 50, y + 10, 0, 20, 90, 26)
    box(x, y, 26, a, 110, 16, 'c')
    for at in range(x + 20, x + a, 22): line([(at, y + 6, 42), (at, y + 104, 42)], 'c')


def parcel(x=262, y=218, z=42):
    box(x, y, z, 84, 72, 60, 'b')
    flat(x + 34, y, z + 60, 16, 72, 'panel', 'b')
    front(x + 34, y + 72, z, 16, 60, 'panel', 'b')
    line([(x + 60, y + 72, z + 20), (x + 76, y + 72, z + 20)], 'b'); line([(x + 60, y + 72, z + 12), (x + 72, y + 72, z + 12)], 'b')


def till(x=20, y=190):
    box(x, y, 0, 120, 180, 44, 'a')
    flat(x + 14, y + 14, 44, 92, 52, 'panel', 'a')
    line([(x + 28, y + 32, 44), (x + 72, y + 32, 44)], 'a'); line([(x + 28, y + 48, 44), (x + 92, y + 48, 44)], 'a')
    for r in range(3):
        for k in range(3): box(x + 16 + k * 31, y + 78 + r * 25, 44, 24, 17, 5, 'a')
    front(x + 20, y + 180, 12, 80, 6, 'a', 'a')
    flat(x + 28, y + 180, 15, 64, 50, 'panel', 'a'); flat(x + 28, y + 208, 15, 64, 10, 'a2', 'a')


def lock(x=232, y=340, k=1.0):
    bow = [(x + (32 + 20 * math.cos(math.pi * i / 16)) * k, y + 14 * k, (62 + 30 * math.sin(math.pi * i / 16)) * k) for i in range(17)]
    bow = [(x + 52 * k, y + 14 * k, 40 * k)] + bow + [(x + 12 * k, y + 14 * k, 40 * k)]
    line(bow, 'd', 9 * k); line(bow, 'd1', 6 * k)
    box(x, y, 0, 64 * k, 30 * k, 50 * k, 'd')
    poly([(x + (32 + 7 * math.cos(math.pi * i / 8)) * k, y + 30 * k, (29 + 7 * math.sin(math.pi * i / 8)) * k) for i in range(16)], 'd', 'd')
    line([(x + 32 * k, y + 30 * k, 26 * k), (x + 32 * k, y + 30 * k, 13 * k)], 'd', 4 * k)


def server(x, y, lamp='a'):
    box(x, y, 0, 110, 90, 190)
    for i in range(4):
        z = 16 + i * 43
        front(x + 10, y + 90, z, 90, 32, 'g1')
        for n in range(4): line([(x + 40 + n * 13, y + 90, z + 9), (x + 40 + n * 13, y + 90, z + 23)])
        front(x + 18, y + 90, z + 11, 10, 10, lamp + '2', lamp)


def sheet(x, y, z, a, b, rows, col='c'):
    flat(x, y, z, a, b, 'panel', col)
    for i, (start, end) in enumerate(rows): line([(x + start, y + 16 + i * 17, z), (x + end, y + 16 + i * 17, z)], col if i % 3 == 0 else 'g5', 3)


def giftcard(x, y, z, k=1.0, c='d'):
    # A card with a ribbon across it.
    box(x, y, z, 150 * k, 96 * k, 6, c)
    flat(x + 58 * k, y, z + 6, 22 * k, 96 * k, 'panel', c)
    line([(x + 14 * k, y + 70 * k, z + 6), (x + 44 * k, y + 70 * k, z + 6)], c, 4)
    line([(x + 96 * k, y + 22 * k, z + 6), (x + 134 * k, y + 22 * k, z + 6)], c, 4)


def cover(): shelf(); till(20, 200); giftcard(190, 250, 0, 1.15); parcel(300, 110, 0)


def why(): belt(120, 90, 260); parcel(250, 108); giftcard(90, 250, 0, 1.3)


def today():
    # A laptop with the code of the payment.
    box(60, 170, 0, 280, 180, 16)
    for r in range(4):
        for k in range(11): box(78 + k * 22, 186 + r * 21, 16, 17, 15, 3)
    flat(150, 286, 16, 100, 50, 'g2')
    box(60, 152, 16, 280, 16, 190); front(74, 168, 30, 252, 162, 'panel', 'a')
    front(74, 168, 90, 252, 20, 'a1', 'a1')
    for i, (start, end, c) in enumerate([(16, 110, 'g5'), (16, 70, 'a'), (34, 150, 'g5'), (34, 190, 'c'), (34, 130, 'a'), (52, 170, 'g5'), (34, 96, 'b'), (16, 40, 'a')]):
        line([(74 + start, 168, 172 - i * 18), (74 + end, 168, 172 - i * 18)], c, 5)


def after():
    # A phone as large as a table: the order card with one more line, and the gift card beside it.
    box(60, 40, 0, 210, 330, 20); flat(72, 62, 20, 186, 286, 'panel', 'c')
    flat(88, 82, 20, 154, 210, 'c1', 'c'); line([(104, 104, 20), (176, 104, 20)], 'c', 5)
    box(196, 96, 20, 32, 16, 3, 'b')
    line([(104, 140, 20), (140, 140, 20)], 'g5', 3); line([(104, 158, 20), (206, 158, 20)], 'c', 4)
    line([(104, 196, 20), (150, 196, 20)], 'g5', 3); line([(104, 214, 20), (170, 214, 20)], 'd', 5)
    box(88, 306, 20, 154, 30, 8, 'c')
    giftcard(300, 200, 0, 1.0)


def decisions():
    # A signpost with two ways.
    box(190, 190, 0, 20, 20, 250)
    box(210, 184, 190, 150, 32, 40, 'a'); line([(226, 216, 210), (330, 216, 210)], 'a', 4)
    box(40, 184, 120, 150, 32, 40, 'd'); line([(56, 216, 140), (150, 216, 140)], 'd', 4)
    box(150, 150, 0, 100, 100, 10)
    lock(300, 300, .9)


def risks():
    server(40, 30); server(230, 30, 'd')
    line([(95, 120, 4), (95, 190, 4), (150, 190, 4), (150, 224, 4)], 'a', 4); line([(285, 120, 4), (285, 190, 4), (230, 190, 4), (230, 224, 4)], 'd', 4)
    till(130, 220)


def work():
    # A list of three groups of tasks: none is done yet.
    box(80, 50, 0, 210, 300, 12); flat(94, 72, 12, 182, 264, 'panel', 'c'); box(150, 44, 12, 70, 26, 12)
    for i, c in enumerate('dac'):
        y = 104 + i * 76
        box(112, y, 12, 40, 40, 8, c)
        line([(170, y + 10, 12), (254, y + 10, 12)], 'c', 4); line([(170, y + 28, 12), (230 - i * 14, y + 28, 12)], 'g5', 3)
    giftcard(310, 250, 0, .7)


for name in ('cover', 'why', 'today', 'after', 'decisions', 'risks', 'work'):
    out.clear(); plate(); globals()[name]()
    (Path(sys.argv[1]) / f'{name}.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 802 696" role="img">' + ''.join(out) + '</svg>\n')
