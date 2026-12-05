#!/usr/bin/env python3
"""Draws the schematic SVG figures in public/figures/, each in a light and a dark version.

Run: python3 scripts/figures/make_figures.py
Every figure is drawn once with palette tokens; the light file (fig-x.svg) and the dark file
(fig-x.dark.svg) differ only in colours. Text inside each figure must match the cited text in the
topic it belongs to; change both together.
"""
import math
import os
import random

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'figures')
FONT = "Manrope,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

LIGHT = dict(
    bg='#FFFFFF', ink='#102A43', muted='#486581', faint='#829AB1', line='#BCCCDC', grid='#E4EBF2', panel='#F4F7FA',
    teal='#20A69A', teal_ink='#0E7C72', teal_soft='#E6F6F4', amber='#E5A34C', amber_ink='#9A5B0B', amber_soft='#FDF3E4',
    red='#C53030', red_ink='#B42318', red_soft='#FDECEC', tissue='#F2B8B5', tissue_dark='#D9797A', wall='#E89C9A',
    placenta='#9E3A52', fluid='#EAF4FB', decidua='#F7D7C4', bladder='#F6E7A8', bone='#F3E6D3', bone_line='#A08869',
    scan='#121820', scan_line='#E5A34C', cup='#20A69A', on_dark='#FFFFFF',
)
DARK = dict(
    bg='#16212D', ink='#E7EEF6', muted='#A7B6C6', faint='#7D8FA2', line='#3D4D5E', grid='#22303D', panel='#1D2834',
    teal='#2BB8AB', teal_ink='#6FD6CB', teal_soft='#132E2C', amber='#E9AD5C', amber_ink='#F3C98D', amber_soft='#2A2213',
    red='#F07070', red_ink='#F8A0A0', red_soft='#3A1919', tissue='#7A4448', tissue_dark='#B0656A', wall='#8E5257',
    placenta='#C2577A', fluid='#1B2C3B', decidua='#6E5143', bladder='#6B6232', bone='#4A4134', bone_line='#B9A37F',
    scan='#0B1016', scan_line='#E9AD5C', cup='#2BB8AB', on_dark='#FFFFFF',
)


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


class Svg:
    def __init__(self, w, h, c):
        self.w, self.h, self.c, self.parts, self.defs = w, h, c, [], []

    def add(self, s):
        self.parts.append(s)

    def text(self, x, y, s, size=18, weight=500, fill='ink', anchor='start', italic=False):
        col = self.c.get(fill, fill)
        st = " font-style='italic'" if italic else ''
        self.add(f"<text x='{x:.1f}' y='{y:.1f}' font-size='{size}' font-weight='{weight}' fill='{col}' text-anchor='{anchor}'{st}>{esc(s)}</text>")

    def lines(self, x, y, rows, size=18, lh=None, **kw):
        lh = lh or size * 1.32
        for i, r in enumerate(rows):
            self.text(x, y + i * lh, r, size=size, **kw)
        return y + len(rows) * lh

    def rect(self, x, y, w, h, fill='panel', stroke=None, sw=1.5, rx=0, extra=''):
        f = self.c.get(fill, fill)
        s = f" stroke='{self.c.get(stroke, stroke)}' stroke-width='{sw}'" if stroke else ''
        self.add(f"<rect x='{x:.1f}' y='{y:.1f}' width='{w:.1f}' height='{h:.1f}' rx='{rx}' fill='{f}'{s} {extra}/>")

    def line(self, x1, y1, x2, y2, stroke='ink', sw=2, dash=None, cap='round', extra=''):
        d = f" stroke-dasharray='{dash}'" if dash else ''
        self.add(f"<line x1='{x1:.1f}' y1='{y1:.1f}' x2='{x2:.1f}' y2='{y2:.1f}' stroke='{self.c.get(stroke, stroke)}' stroke-width='{sw}' stroke-linecap='{cap}'{d} {extra}/>")

    def path(self, d, fill='none', stroke=None, sw=2, extra=''):
        f = self.c.get(fill, fill)
        s = f" stroke='{self.c.get(stroke, stroke)}' stroke-width='{sw}' stroke-linejoin='round' stroke-linecap='round'" if stroke else ''
        self.add(f"<path d='{d}' fill='{f}'{s} {extra}/>")

    def circle(self, x, y, r, fill='panel', stroke=None, sw=2, extra=''):
        s = f" stroke='{self.c.get(stroke, stroke)}' stroke-width='{sw}'" if stroke else ''
        self.add(f"<circle cx='{x:.1f}' cy='{y:.1f}' r='{r}' fill='{self.c.get(fill, fill)}'{s} {extra}/>")

    def badge(self, x, y, label, tone='teal', size=17):
        w = 14 + len(label) * size * 0.56
        self.rect(x, y - size - 3, w, size + 12, fill=f'{tone}_soft', stroke=tone, sw=1.5, rx=(size + 12) / 2)
        self.text(x + w / 2, y + 2, label, size=size, weight=800, fill=f'{tone}_ink', anchor='middle')
        return w

    def num(self, x, y, n, tone='amber', r=17):
        self.circle(x, y, r, fill=f'{tone}_soft', stroke=tone, sw=3)
        self.text(x, y + 6.5, str(n), size=19, weight=800, fill='ink', anchor='middle')

    def arrow(self, x1, y1, x2, y2, stroke='ink', sw=2, head=10, both=False):
        self.line(x1, y1, x2, y2, stroke=stroke, sw=sw)
        def tip(xa, ya, xb, yb):
            a = math.atan2(yb - ya, xb - xa)
            p1 = (xb - head * math.cos(a - 0.45), yb - head * math.sin(a - 0.45))
            p2 = (xb - head * math.cos(a + 0.45), yb - head * math.sin(a + 0.45))
            self.path(f'M{p1[0]:.1f},{p1[1]:.1f} L{xb:.1f},{yb:.1f} L{p2[0]:.1f},{p2[1]:.1f}', stroke=stroke, sw=sw)
        tip(x1, y1, x2, y2)
        if both:
            tip(x2, y2, x1, y1)

    def title(self, t, sub=None):
        self.text(28, 46, t, size=27, weight=800)
        if sub:
            self.text(28, 74, sub, size=17, weight=600, fill='muted')

    def footer(self, y, rows, tone='amber', size=17):
        h = 22 + len(rows) * size * 1.35
        self.rect(24, y, self.w - 48, h, fill=f'{tone}_soft', stroke=tone, sw=1.5, rx=14)
        self.lines(42, y + 14 + size, rows, size=size, weight=600, fill='ink')
        return y + h

    def render(self):
        defs = f"<defs>{''.join(self.defs)}</defs>" if self.defs else ''
        return (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {self.w} {self.h}' width='{self.w}' height='{self.h}' font-family=\"{FONT}\">"
                f"{defs}<rect width='{self.w}' height='{self.h}' fill='{self.c['bg']}'/>" + '\n'.join(self.parts) + '</svg>\n')


def pts(points):
    return ' '.join(f'{x:.1f},{y:.1f}' for x, y in points)


# ---------------------------------------------------------------- 1. CTG decelerations (FIGO 2015 §4.1.4)
def fig_ctg(c):
    W, rowh = 720, 262
    s = Svg(W, 110 + 4 * rowh + 92, c)
    s.title('CTG decelerations: tell them apart', 'Fetal heart rate above, contractions below. FIGO 2015 definitions.')
    rnd = random.Random(7)
    noise = []
    v = 0.0
    for i in range(241):
        v = 0.55 * v + rnd.uniform(-1, 1) * 4.2
        noise.append(v)

    def bell(t, m, sd):
        return math.exp(-((t - m) ** 2) / (2 * sd * sd))

    rows = [
        ('Early', 'teal', ['Shallow and short; coincides with the contraction', '(nadir at its peak). Normal variability inside.'],
         lambda t: 16 * bell(t, 120, 20), 1.0, [(120, 20)]),
        ('Variable', 'amber', ['V-shaped: onset to nadir in under 30 s, rapid', 'recovery; size, shape and timing vary.'],
         lambda t: (45 * (t - 104) / 12 if 104 <= t < 116 else 45 * (1 - (t - 116) / 16) if 116 <= t < 132 else 0), 1.0, [(122, 22)]),
        ('Late', 'red', ['U-shaped, gradual (over 30 s to nadir); starts over 20 s', 'after the contraction begins, nadir after its peak.'],
         lambda t: 24 * bell(t, 152, 24), 0.35, [(98, 22)]),
        ('Prolonged', 'red', ['Lasts more than 3 minutes. Over 5 minutes below', '80 bpm with reduced variability: act now.'],
         lambda t: (0 if t < 34 else 48 * min(1, (t - 34) / 14) if t < 226 else 48 * max(0, 1 - (t - 226) / 14)), 0.6, [(30, 18)]),
    ]
    x0, x1 = 78, W - 38
    px = (x1 - x0) / 240
    for i, (name, tone, desc, dec, varf, cons) in enumerate(rows):
        y0 = 100 + i * rowh
        s.rect(24, y0, W - 48, rowh - 14, fill='bg', stroke='line', sw=1.2, rx=14)
        s.rect(24, y0, 7, rowh - 14, fill=tone, rx=3)
        s.text(46, y0 + 30, name, size=23, weight=800)
        s.lines(46, y0 + 56, desc, size=17, lh=22, weight=500, fill='muted')
        ft, fb = y0 + 94, y0 + 196      # FHR panel 170..80 bpm
        tt, tb = y0 + 204, y0 + 238      # toco panel
        fy = lambda b: ft + (170 - b) * (fb - ft) / 90
        s.rect(x0, ft, x1 - x0, fb - ft, fill='panel', rx=4)
        s.rect(x0, fy(160), x1 - x0, fy(110) - fy(160), fill='teal_soft', extra="opacity='0.55'")
        s.rect(x0, tt, x1 - x0, tb - tt, fill='panel', rx=4)
        for k in range(0, 241, 30):
            s.line(x0 + k * px, ft, x0 + k * px, fb, stroke='grid', sw=1, cap='butt')
            s.line(x0 + k * px, tt, x0 + k * px, tb, stroke='grid', sw=1, cap='butt')
        s.text(x0 - 6, fy(160) + 5, '160', size=13, weight=700, fill='faint', anchor='end')
        s.text(x0 - 6, fy(110) + 5, '110', size=13, weight=700, fill='faint', anchor='end')
        s.text(x0 - 6, (tt + tb) / 2 + 5, 'UC', size=13, weight=700, fill='teal_ink', anchor='end')
        fh = []
        for t in range(241):
            d = dec(t)
            inside = d > 2
            nv = noise[t] * (varf if inside else 1.0)
            fh.append((x0 + t * px, fy(140 - d + nv)))
        s.add(f"<polyline points='{pts(fh)}' fill='none' stroke='{c['ink']}' stroke-width='2' stroke-linejoin='round'/>")
        to = []
        for t in range(241):
            a = sum(bell(t, m, sd) for m, sd in cons)
            to.append((x0 + t * px, tb - 3 - a * (tb - tt - 6)))
        s.add(f"<polyline points='{pts(to)}' fill='none' stroke='{c['teal']}' stroke-width='2.4' stroke-linejoin='round'/>")
        X = lambda t: x0 + t * px
        if name == 'Early':
            s.line(X(120), ft - 4, X(120), tb, stroke='amber', sw=2, dash='5 5')
            s.text(X(120) + 8, ft + 12, 'nadir = contraction peak', size=14, weight=700, fill='amber_ink')
        if name == 'Variable':
            s.arrow(X(104), fy(98) + 2, X(116), fy(98) + 2, stroke='amber', sw=2, head=6, both=True)
            s.text(X(122), fy(98) + 8, 'under 30 s to nadir', size=14, weight=700, fill='amber_ink')
        if name == 'Late':
            s.line(X(98), ft - 4, X(98), tb, stroke='amber', sw=2, dash='5 5')
            s.line(X(152), ft - 4, X(152), tb, stroke='red', sw=2, dash='5 5')
            s.arrow(X(98), fy(102), X(152), fy(102), stroke='red', sw=2, head=6, both=True)
            s.text(X(158), fy(102) + 5, 'nadir after the peak', size=14, weight=700, fill='red_ink')
        if name == 'Prolonged':
            s.arrow(X(34), fy(80), X(226), fy(80), stroke='red', sw=2, head=6, both=True)
            s.text(X(130), fy(122), 'more than 3 min', size=14, weight=800, fill='red_ink', anchor='middle')
    s.footer(100 + 4 * rowh + 2, ['NICE: a prolonged deceleration of 3 min or more needs urgent review;', 'expedite birth if it lasts 9 min (sooner with significant risk factors).'], tone='red')
    return s


# ---------------------------------------------------------------- 2. Umbilical artery Doppler (SMFM)
def fig_ua(c):
    W, rowh = 720, 168
    s = Svg(W, 112 + 4 * rowh + 82, c)
    s.title('Umbilical artery Doppler in FGR', 'Diastolic flow guides how often to scan and when to deliver (SMFM).')
    rows = [
        ('Normal', 'teal', 0.52, 'Every 1–2 weeks', '38–39 wk (37 wk if EFW below 3rd centile)'),
        ('Raised PI: reduced diastolic flow', 'amber', 0.2, 'Weekly', '37 weeks'),
        ('Absent end-diastolic flow', 'red', 0.0, '2–3 times a week', '33–34 weeks'),
        ('Reversed end-diastolic flow', 'red', -0.32, 'Admit', '30–32 weeks'),
    ]
    for i, (name, tone, ed, scan, birth) in enumerate(rows):
        y0 = 100 + i * rowh
        s.rect(24, y0, W - 48, rowh - 14, fill='bg', stroke='line', sw=1.2, rx=14)
        s.rect(24, y0, 7, rowh - 14, fill=tone, rx=3)
        px0, py0, pw, ph = 44, y0 + 14, 300, rowh - 42
        s.rect(px0, py0, pw, ph, fill='scan', rx=8)
        base = py0 + ph * (0.66 if ed < 0 else 0.80)
        peak = ph * (0.56 if ed < 0 else 0.68)
        pts_ = []
        cyc = pw / 3.2
        for k in range(0, int(pw)):
            ph_ = (k % cyc) / cyc
            if ph_ < 0.10:
                a = ph_ / 0.10
            else:
                q = (ph_ - 0.10) / 0.90
                a = ed + (1 - ed) * math.exp(-4.2 * q) if ed > 0 else (1 + 0.0) * math.exp(-5.5 * q) - (0 if ed == 0 else 0)
                if ed == 0:
                    a = max(0.0, math.exp(-5.5 * q) - 0.02) if q < 0.75 else 0.0
                if ed < 0:
                    a = math.exp(-6 * q) + ed * (1 - math.exp(-6 * q)) * (1.0 if q < 0.8 else (1 - q) / 0.2)
            pts_.append((px0 + k, base - a * peak))
        area = f"M{px0},{base} " + ' '.join(f'L{x:.1f},{y:.1f}' for x, y in pts_) + f" L{px0 + pw - 1},{base} Z"
        s.path(area, fill=c['teal'], extra="fill-opacity='0.30'")
        s.add(f"<polyline points='{pts(pts_)}' fill='none' stroke='#EAF6F5' stroke-width='2.2' stroke-linejoin='round'/>")
        s.line(px0 + 4, base, px0 + pw - 4, base, stroke='scan_line', sw=1.6, dash='6 5')
        s.text(px0 + pw - 8, base + 17 if ed >= 0 else py0 + ph - 6, 'baseline', size=12, weight=700, fill='scan_line', anchor='end')
        tx = 364
        s.text(tx, y0 + 34, name if len(name) < 26 else name.split(':')[0], size=20, weight=800)
        if ':' in name:
            s.text(tx, y0 + 56, name.split(': ')[1], size=16, weight=600, fill='muted')
        s.text(tx, y0 + 90, 'Doppler', size=13, weight=800, fill='faint')
        s.text(tx + 78, y0 + 90, scan, size=17, weight=700, fill='ink')
        s.text(tx, y0 + 120, 'Birth', size=13, weight=800, fill='faint')
        bl = birth.split(' (')
        s.text(tx + 78, y0 + 120, bl[0], size=17, weight=700, fill=f'{tone}_ink')
        if len(bl) > 1:
            s.text(tx + 78, y0 + 141, '(' + bl[1], size=14, weight=600, fill='muted')
    s.footer(100 + 4 * rowh + 2, ['Before 32 weeks, ductus venosus and computerised CTG (STV)', 'also guide timing of birth (ISUOG, FOGSI).'], tone='teal')
    return s


# ---------------------------------------------------------------- 3. Placenta: normal / low-lying / praevia
def uterus_sagittal(s, ox, oy, a0, a1, uid, dist_label=None):
    """Lower uterus and cervix; placenta along the cavity between ellipse angles a0..a1 (deg; 90 = internal os)."""
    c = s.c
    cx, cy, rx, ry = ox + 125, oy - 40, 92, 150
    s.defs.append(f"<clipPath id='{uid}'><rect x='{ox}' y='{oy - 5}' width='250' height='190'/></clipPath>")
    g = []
    g.append(f"<ellipse cx='{cx}' cy='{cy}' rx='{rx + 22}' ry='{ry + 22}' fill='{c['wall']}' stroke='{c['ink']}' stroke-width='2'/>")
    g.append(f"<ellipse cx='{cx}' cy='{cy}' rx='{rx}' ry='{ry}' fill='{c['fluid']}' stroke='{c['ink']}' stroke-width='1.5'/>")
    # placenta band
    def P(a, r):
        return cx + (rx - r) * math.cos(math.radians(a)), cy + (ry - r) * math.sin(math.radians(a))
    outer = [P(a, 0) for a in frange(a0, a1, 2)]
    inner = [P(a, 26) for a in frange(a1, a0, -2)]
    d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in outer + inner) + ' Z'
    g.append(f"<path d='{d}' fill='{c['placenta']}' stroke='{c['ink']}' stroke-width='1.5' stroke-linejoin='round'/>")
    s.add(f"<g clip-path='url(#{uid})'>" + ''.join(g) + '</g>')
    osx, osy = cx, cy + ry
    # cervix
    s.path(f'M{osx - 30},{osy + 14} L{osx - 26},{osy + 62} L{osx + 26},{osy + 62} L{osx + 30},{osy + 14} Z', fill='wall', stroke='ink', sw=2)
    s.line(osx, osy, osx, osy + 62, stroke='ink', sw=2)
    s.circle(osx, osy, 5, fill='amber', stroke='ink', sw=1.5)
    s.text(osx - 40, osy + 44, 'Cervix', size=13, weight=700, fill='muted', anchor='end')
    s.line(osx - 7, osy + 2, osx - 52, osy + 10, stroke='faint', sw=1.2)
    s.text(osx - 56, osy + 14, 'Internal os', size=13, weight=700, fill='amber_ink', anchor='end')
    if dist_label:
        ex, ey = P(a0 if a0 > 90 else a1, 0)
        s.arrow(ex - 2, ey - 2, osx + 7, osy - 3, stroke='red', sw=2, head=6, both=True)
        s.line((ex + osx) / 2 + 4, (ey + osy) / 2, osx + 52, osy + 26, stroke='red', sw=1.2)
        s.text(osx + 56, osy + 32, dist_label, size=15, weight=800, fill='red_ink')
    return osx, osy


def frange(a, b, st):
    out, x = [], a
    if st > 0:
        while x <= b:
            out.append(x); x += st
    else:
        while x >= b:
            out.append(x); x += st
    return out


def fig_praevia(c):
    W, rowh = 720, 214
    s = Svg(W, 108 + 3 * rowh + 110, c)
    s.title('Where is the placental edge?', 'Measure from the internal os on transvaginal scan (RCOG, FOGSI).')
    rows = [
        ('Normal', 'teal', 10, 52, None, ['Placental edge 20 mm or more', 'from the internal os.']),
        ('Low-lying placenta', 'amber', 14, 72, 'under 20 mm', ['Edge less than 20 mm from', 'the internal os, after 16 weeks.']),
        ('Placenta praevia', 'red', 40, 150, None, ['Placenta lies directly over the', 'internal os. Do not use "partial"', 'or "marginal".']),
    ]
    for i, (name, tone, a0, a1, dl, txt) in enumerate(rows):
        y0 = 98 + i * rowh
        s.rect(24, y0, W - 48, rowh - 14, fill='bg', stroke='line', sw=1.2, rx=14)
        s.rect(24, y0, 7, rowh - 14, fill=tone, rx=3)
        uterus_sagittal(s, 50, y0 + 12, a0, a1, f'cp{i}', dl)
        s.text(346, y0 + 50, name, size=22, weight=800)
        s.lines(346, y0 + 82, txt, size=17, lh=23, weight=500, fill='muted')
    y = 98 + 3 * rowh + 2
    s.footer(y, ['Anomaly scan 18–22 wk: low? → TVS at 32 wk → still low and no', 'bleeding: TVS at about 36 wk to plan birth.', 'Previous caesarean + low placenta: look for placenta accreta.'], tone='teal')
    return s


# ---------------------------------------------------------------- 4. PAS depth (FIGO 2019 grades)
def fig_pas(c):
    W = 720
    s = Svg(W, 560, c)
    s.title('Placenta accreta spectrum: how deep?', 'Villi beyond the decidua. FIGO clinical grade under each.')
    lx, cw = 128, 142
    top = 112
    Y = dict(pl=top + 14, de=top + 92, my=top + 104, se=top + 232, bl=top + 246, end=top + 300)
    cols = [
        ('Normal', 'teal', 'Decidua intact', None, 0),
        ('Accreta', 'amber', 'Grade 1: adherent', 'no decidua', 1),
        ('Increta', 'red', 'Grade 2: into', 'myometrium', 2),
        ('Percreta', 'red', 'Grade 3: through', 'serosa (3b bladder)', 3),
    ]
    labels = [('Placenta', (Y['pl'] + Y['de']) / 2), ('Decidua', (Y['de'] + Y['my']) / 2 + 2), ('Myometrium', (Y['my'] + Y['se']) / 2),
              ('Serosa', Y['se'] + 2), ('Bladder', (Y['bl'] + Y['end']) / 2)]
    for t, yy in labels:
        s.text(lx - 12, yy + 5, t, size=15, weight=700, fill='muted', anchor='end')
    for j, (name, tone, l1, l2, depth) in enumerate(cols):
        x = lx + j * (cw + 4)
        s.text(x + cw / 2, top - 8, name, size=19, weight=800, anchor='middle')
        s.rect(x, Y['pl'], cw, Y['de'] - Y['pl'], fill='placenta')
        s.rect(x, Y['de'], cw, Y['my'] - Y['de'], fill='decidua' if depth == 0 else 'wall')
        s.rect(x, Y['se'], cw, Y['bl'] - Y['se'], fill='panel')
        s.rect(x, Y['my'], cw, Y['se'] - Y['my'], fill='wall')
        # muscle fibres
        for k in range(5):
            yy = Y['my'] + 18 + k * 22
            s.path(f'M{x + 6},{yy} q{cw / 4},-6 {cw / 2},0 t{cw / 2 - 12},0', stroke='tissue_dark', sw=1.4)
        s.line(x, Y['se'], x + cw, Y['se'], stroke='ink', sw=2.5, cap='butt')
        s.rect(x, Y['bl'], cw, Y['end'] - Y['bl'], fill='bladder')
        # villi
        tipy = {0: Y['de'] - 2, 1: Y['my'] + 4, 2: Y['my'] + 78, 3: Y['bl'] + 26}[depth]
        for k in range(3):
            vx = x + 26 + k * 44
            s.path(f'M{vx - 9},{Y["de"] - 6} L{vx - 6},{tipy - 6} Q{vx},{tipy + 6} {vx + 6},{tipy - 6} L{vx + 9},{Y["de"] - 6} Z', fill='placenta', stroke='ink', sw=1.2)
        s.rect(x, Y['pl'], cw, Y['end'] - Y['pl'], fill='none', stroke='ink', sw=1.5, rx=2)
        s.text(x + cw / 2, Y['end'] + 26, l1, size=15, weight=800, fill=f'{tone}_ink', anchor='middle')
        if l2:
            s.text(x + cw / 2, Y['end'] + 46, l2, size=15, weight=700, fill=f'{tone}_ink', anchor='middle')
    s.footer(Y['end'] + 64, ['Previous caesarean + low-lying placenta or praevia: expert scan for', 'PAS; plan birth with a specialist team.'], tone='amber')
    return s


# ---------------------------------------------------------------- shared coronal uterus
def uterus_coronal(s, ox, oy, k=1.0, tubes=True):
    """Front view of the uterus, tubes and ovaries. ox, oy = top-left of a 520 x 470 box at scale k."""
    def T(x, y):
        return f'{ox + x * k:.1f},{oy + y * k:.1f}'
    if tubes:
        for sgn in (-1, 1):
            bx = 260 + sgn * 150
            s.path(f'M{T(bx, 95)} C{T(bx + sgn * 70, 60)} {T(bx + sgn * 150, 60)} {T(bx + sgn * 205, 130)}', stroke='tissue_dark', sw=13 * k)
            s.path(f'M{T(bx, 95)} C{T(bx + sgn * 70, 60)} {T(bx + sgn * 150, 60)} {T(bx + sgn * 205, 130)}', stroke='tissue', sw=8 * k)
            fx, fy = bx + sgn * 205, 130
            for a in (-40, -10, 20, 50):
                ex = fx + sgn * 26 * math.cos(math.radians(a))
                ey = fy + 26 * math.sin(math.radians(a))
                s.line(ox + fx * k, oy + fy * k, ox + ex * k, oy + ey * k, stroke='tissue_dark', sw=5 * k)
            s.add(f"<ellipse cx='{ox + (bx + sgn * 160) * k:.1f}' cy='{oy + 185 * k:.1f}' rx='{40 * k:.1f}' ry='{26 * k:.1f}' fill='{s.c['decidua']}' stroke='{s.c['ink']}' stroke-width='2'/>")
    s.path(f'M{T(110, 100)} Q{T(110, 20)} {T(260, 20)} Q{T(410, 20)} {T(410, 100)} L{T(398, 300)} Q{T(385, 360)} {T(320, 372)} L{T(312, 460)} L{T(208, 460)} L{T(200, 372)} Q{T(135, 360)} {T(122, 300)} Z',
           fill='wall', stroke='ink', sw=2.5)
    s.path(f'M{T(175, 90)} L{T(345, 90)} L{T(268, 320)} L{T(252, 320)} Z', fill='decidua', stroke='placenta', sw=2.5)
    s.path(f'M{T(260, 320)} L{T(260, 460)}', stroke='placenta', sw=4)


# ---------------------------------------------------------------- 5. Ectopic sites
def fig_ectopic(c):
    W = 720
    s = Svg(W, 830, c)
    s.title('Ectopic pregnancy: sites', 'About 97% are tubal. Non-tubal sites need a tertiary centre (FOGSI).')
    ox, oy, k = 147, 100, 0.82
    uterus_coronal(s, ox, oy, k)
    def X(x): return ox + x * k
    def Y(y): return oy + y * k
    # scar line in lower segment
    s.path(f'M{X(170)},{Y(300)} Q{X(260)},{Y(318)} {X(350)},{Y(300)}', stroke='ink', sw=2, extra="stroke-dasharray='6 5'")
    sacs = [
        (1, X(260 + 150 + 120), Y(76), 'Tubal (ampulla)'),
        (2, X(260 + 150 - 6), Y(97), 'Interstitial'),
        (3, X(232), Y(306), 'Scar'),
        (4, X(260), Y(410), 'Cervical'),
        (5, X(260 - 150 - 160), Y(185), 'Ovarian'),
        (6, X(60), Y(400), 'Abdominal'),
    ]
    for n, x, y, _ in sacs:
        s.circle(x, y, 12, fill='bg', stroke='placenta', sw=4)
        s.circle(x, y, 4, fill='placenta')
    lab = {1: (X(560), Y(40)), 2: (X(470), Y(10)), 3: (X(150), Y(250)), 4: (X(330), Y(430)), 5: (X(-40), Y(110)), 6: (X(10), Y(455))}
    for n, x, y, _ in sacs:
        lx, ly = lab[n]
        s.line(x, y, lx, ly, stroke='faint', sw=1.5)
        s.num(lx, ly, n)
    s.text(X(110), Y(345), 'Previous caesarean scar', size=13, weight=700, fill='muted', anchor='end')
    legend = [
        (1, 'Tubal: about 97%', 'Methotrexate or surgery by NICE/RCOG criteria'),
        (2, 'Interstitial', 'Under 5 mm myometrium round the sac; medical first'),
        (3, 'Caesarean scar', 'Sac at the anterior lower-segment scar; MDT, surgery preferred'),
        (4, 'Cervical', 'Sac in the cervix below the internal os; medical first'),
        (5, 'Ovarian', 'Sac within the ovary; surgery'),
        (6, 'Abdominal', 'Early laparoscopy; if advanced, placenta may be left'),
    ]
    y = 520
    for n, a, b in legend:
        s.num(46, y + 12, n)
        s.text(74, y + 8, a, size=18, weight=800)
        s.text(74, y + 31, b, size=16, weight=500, fill='muted')
        y += 50
    return s


# ---------------------------------------------------------------- 6. Uterine scars and VBAC
def small_uterus(s, ox, oy):
    s.path(f'M{ox + 40},{oy + 60} Q{ox + 40},{oy + 10} {ox + 130},{oy + 10} Q{ox + 220},{oy + 10} {ox + 220},{oy + 60} L{ox + 212},{oy + 150} Q{ox + 205},{oy + 185} {ox + 168},{oy + 192} L{ox + 162},{oy + 232} L{ox + 98},{oy + 232} L{ox + 92},{oy + 192} Q{ox + 55},{oy + 185} {ox + 48},{oy + 150} Z',
           fill='wall', stroke='ink', sw=2.2)
    s.path(f'M{ox + 50},{oy + 140} Q{ox + 130},{oy + 152} {ox + 210},{oy + 140}', stroke='faint', sw=1.6, extra="stroke-dasharray='5 5'")


def fig_scars(c):
    W = 720
    s = Svg(W, 818, c)
    s.title('Uterine scar and VBAC', 'Check the operation note: the type of uterine incision decides.')
    cells = [
        ('Lower-segment transverse', 'teal', 'VBAC can be offered', 'lt'),
        ('Classical (vertical, upper segment)', 'red', 'Planned repeat caesarean', 'cl'),
        ('J-shaped', 'red', 'Planned repeat caesarean', 'j'),
        ('Inverted T', 'red', 'Planned repeat caesarean', 't'),
    ]
    for i, (name, tone, verdict, kind) in enumerate(cells):
        col, row = i % 2, i // 2
        x0, y0 = 24 + col * 340, 96 + row * 318
        s.rect(x0, y0, 332, 306, fill='bg', stroke='line', sw=1.2, rx=14)
        small_uterus(s, x0 + 36, y0 + 6)
        ux, uy = x0 + 36, y0 + 6
        col_ = 'red' if tone == 'red' else 'teal'
        lt = f'M{ux + 80},{uy + 166} Q{ux + 130},{uy + 178} {ux + 180},{uy + 166}'
        if kind == 'lt':
            s.path(lt, stroke=col_, sw=7)
        if kind == 'cl':
            s.line(ux + 130, uy + 40, ux + 130, uy + 135, stroke=col_, sw=7)
        if kind == 'j':
            s.path(f'M{ux + 80},{uy + 166} Q{ux + 130},{uy + 178} {ux + 180},{uy + 166} L{ux + 186},{uy + 95}', stroke=col_, sw=7)
        if kind == 't':
            s.path(lt, stroke=col_, sw=7)
            s.line(ux + 130, uy + 173, ux + 130, uy + 80, stroke=col_, sw=7)
        s.text(x0 + 166, y0 + 260, name if len(name) < 30 else 'Classical (upper segment)', size=17, weight=800, anchor='middle')
        s.text(x0 + 166, y0 + 286, verdict, size=16, weight=800, fill=f'{tone}_ink', anchor='middle')
    s.footer(96 + 2 * 318 + 2, ['Also not for VBAC: previous uterine rupture, myomectomy entering the', 'cavity. Dashed line = lower segment (bladder reflection).'], tone='amber', size=16)
    return s


# ---------------------------------------------------------------- 7. Ventouse flexion point
def fig_flexion(c):
    W = 720
    s = Svg(W, 820, c)
    s.title('Ventouse: find the flexion point', 'Fetal skull from above. Cup centre on the flexion point.')
    cx, cy = 300, 420
    # skull outline (egg: narrower at the front)
    s.path(f'M{cx},{cy - 300} C{cx + 150},{cy - 300} {cx + 205},{cy - 120} {cx + 205},{cy + 40} C{cx + 205},{cy + 210} {cx + 120},{cy + 300} {cx},{cy + 300} C{cx - 120},{cy + 300} {cx - 205},{cy + 210} {cx - 205},{cy + 40} C{cx - 205},{cy - 120} {cx - 150},{cy - 300} {cx},{cy - 300} Z',
           fill='bone', stroke='bone_line', sw=3)
    af_y, pf_y = cy - 150, cy + 150      # 9 cm apart -> 33.3 px/cm
    cm = (pf_y - af_y) / 9
    fp_y = pf_y - 3 * cm
    # sutures
    s.path(f'M{cx},{cy - 300} L{cx},{af_y - 45}', stroke='bone_line', sw=3)          # frontal
    s.line(cx, af_y + 45, cx, pf_y - 10, stroke='bone_line', sw=3.5)                 # sagittal
    s.path(f'M{cx - 34},{af_y} C{cx - 110},{af_y + 10} {cx - 170},{af_y + 30} {cx - 200},{af_y + 70}', stroke='bone_line', sw=3)
    s.path(f'M{cx + 34},{af_y} C{cx + 110},{af_y + 10} {cx + 170},{af_y + 30} {cx + 200},{af_y + 70}', stroke='bone_line', sw=3)
    s.path(f'M{cx - 8},{pf_y + 6} C{cx - 60},{pf_y + 40} {cx - 105},{pf_y + 70} {cx - 128},{pf_y + 100}', stroke='bone_line', sw=3)
    s.path(f'M{cx + 8},{pf_y + 6} C{cx + 60},{pf_y + 40} {cx + 105},{pf_y + 70} {cx + 128},{pf_y + 100}', stroke='bone_line', sw=3)
    # fontanelles
    s.path(f'M{cx},{af_y - 45} L{cx + 34},{af_y} L{cx},{af_y + 45} L{cx - 34},{af_y} Z', fill='panel', stroke='bone_line', sw=3)
    s.path(f'M{cx - 12},{pf_y + 10} L{cx},{pf_y - 10} L{cx + 12},{pf_y + 10} Z', fill='panel', stroke='bone_line', sw=3)
    # cup (6 cm) centred on the flexion point
    s.circle(cx, fp_y, 3 * cm, fill=c['teal'], stroke='cup', sw=3.5, extra="fill-opacity='0.16' stroke-dasharray='10 7'")
    s.circle(cx, fp_y, 9, fill='amber', stroke='ink', sw=2)
    # 3 cm dimension
    dx = cx + 34
    s.line(cx + 10, fp_y, dx + 10, fp_y, stroke='red', sw=1.5)
    s.line(cx + 16, pf_y, dx + 10, pf_y, stroke='red', sw=1.5)
    s.arrow(dx, fp_y + 3, dx, pf_y - 3, stroke='red', sw=2.5, head=8, both=True)
    s.rect(dx + 8, (fp_y + pf_y) / 2 - 14, 52, 28, fill='bg', rx=6, extra="fill-opacity='0.85'")
    s.text(dx + 12, (fp_y + pf_y) / 2 + 7, '3 cm', size=20, weight=800, fill='red_ink')
    # labels
    R = 540
    def call(y_from, x_from, ylab, t1, t2=None, col='ink'):
        s.line(x_from, y_from, R - 12, ylab - 6, stroke='faint', sw=1.5)
        s.text(R, ylab, t1, size=18, weight=800, fill=col)
        if t2:
            s.text(R, ylab + 22, t2, size=15, weight=600, fill='muted')
    call(af_y, cx + 36, af_y - 20, 'Anterior', 'fontanelle (diamond)')
    call(cy - 20, cx + 3, cy - 75, 'Sagittal suture')
    call(fp_y, cx + 10, fp_y - 40, 'Flexion point', 'cup centre here', col='amber_ink')
    call(pf_y + 2, cx + 14, pf_y + 70, 'Posterior', 'fontanelle (Y-shaped)')
    s.text(60, 140, 'Front', size=17, weight=800, fill='muted')
    s.text(60, 160, '(face)', size=14, weight=600, fill='muted')
    s.text(60, 690, 'Back', size=17, weight=800, fill='muted')
    s.text(60, 710, '(occiput)', size=14, weight=600, fill='muted')
    s.footer(742, ['On the sagittal suture, 3 cm in front of the posterior fontanelle.', 'Know the position first (scan if unsure).'], tone='teal')
    return s


# ---------------------------------------------------------------- 8. B-Lynch suture
def fig_blynch(c):
    W = 720
    s = Svg(W, 900, c)
    s.title('B-Lynch compression suture', 'At caesarean, uterus exteriorised. Front and back views.')
    panels = [(24, 'Front'), (372, 'Back')]
    for px, lab in panels:
        s.rect(px, 92, 324, 420, fill='bg', stroke='line', sw=1.2, rx=14)
        s.text(px + 162, 124, lab, size=19, weight=800, anchor='middle')
        ox, oy = px + 32, 140
        s.path(f'M{ox + 20},{oy + 90} Q{ox + 20},{oy + 10} {ox + 130},{oy + 10} Q{ox + 240},{oy + 10} {ox + 240},{oy + 90} L{ox + 230},{oy + 250} Q{ox + 220},{oy + 300} {ox + 175},{oy + 315} L{ox + 168},{oy + 350} L{ox + 92},{oy + 350} L{ox + 85},{oy + 315} Q{ox + 40},{oy + 300} {ox + 30},{oy + 250} Z',
               fill='wall', stroke='ink', sw=2.4)
        inc_y = oy + 262
        if lab == 'Front':
            s.path(f'M{ox + 62},{inc_y} Q{ox + 130},{inc_y + 12} {ox + 198},{inc_y}', stroke='ink', sw=4)
            for sgn in (-1, 1):
                xx = ox + 130 + sgn * 68
                s.path(f'M{xx},{inc_y + 22} L{xx},{inc_y - 22}', stroke='placenta', sw=4, extra="stroke-dasharray='7 6'")
                s.path(f'M{xx},{inc_y - 22} C{xx},{oy + 120} {xx + sgn * 4},{oy + 30} {xx + sgn * 6},{oy + 12}', stroke='teal', sw=5)
                s.circle(xx, inc_y + 22, 5, fill='amber', stroke='ink', sw=1.5)
                s.circle(xx, inc_y - 22, 5, fill='amber', stroke='ink', sw=1.5)
            s.num(ox + 130 - 68 - 30, inc_y + 22, 1)
            s.num(ox + 130 - 68 - 30, oy + 120, 2)
            s.num(ox + 130 + 68 + 30, inc_y - 22, 4)
            s.num(ox + 130, inc_y + 40, 5)
        else:
            for sgn in (-1, 1):
                xx = ox + 130 + sgn * 68
                s.path(f'M{xx + sgn * 6},{oy + 12} C{xx + sgn * 4},{oy + 60} {xx},{oy + 150} {xx},{inc_y - 4}', stroke='teal', sw=5)
            s.path(f'M{ox + 62},{inc_y - 4} L{ox + 198},{inc_y - 4}', stroke='placenta', sw=4, extra="stroke-dasharray='7 6'")
            s.circle(ox + 62, inc_y - 4, 5, fill='amber', stroke='ink', sw=1.5)
            s.circle(ox + 198, inc_y - 4, 5, fill='amber', stroke='ink', sw=1.5)
            s.num(ox + 130, inc_y - 34, 3)
        s.text(px + 162, 500, 'teal: surface · dashed: through wall · dark: incision', size=12, weight=600, fill='faint', anchor='middle')
    steps = [
        'Test first: bimanual compression. If bleeding stops, the suture should work.',
        'Left: enter 3 cm below the incision, exit 3 cm above it, 4 cm from the edge.',
        'Over the fundus, about 4 cm from the cornu, down the back.',
        'Back wall: one horizontal bite at the level of the incision.',
        'Back over the fundus; right side mirrors step 1 (in above, out below).',
        'Assistant compresses; pull both ends tight, double-throw knot; close the incision.',
    ]
    y = 548
    for i, t in enumerate(steps):
        s.num(46, y, i if i else '✓', tone='teal' if i == 0 else 'amber')
        words, line_, out = t.split(), '', []
        for w in words:
            if len(line_ + ' ' + w) > 64:
                out.append(line_); line_ = w
            else:
                line_ = (line_ + ' ' + w).strip()
        out.append(line_)
        s.lines(74, y + 6, out, size=16, lh=21, weight=600, fill='ink')
        y += 14 + 21 * len(out) + 6
    s.h = int(y + 6)
    return s


# ---------------------------------------------------------------- 9. IOTA simple rules
def us_panel(s, x, y, w, h, uid):
    s.defs.append(f"<filter id='{uid}' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='3'/><feColorMatrix values='0 0 0 0 0.55  0 0 0 0 0.58  0 0 0 0 0.6  0 0 0 0.55 0'/><feComposite in2='SourceGraphic' operator='in'/></filter>")
    s.rect(x, y, w, h, fill='#20262D', rx=8)
    s.rect(x, y, w, h, fill='#20262D', rx=8, extra=f"filter='url(#{uid})'")


def fig_iota(c):
    W = 720
    s = Svg(W, 898, c)
    s.title('IOTA simple rules', 'Transvaginal ultrasound features of an adnexal mass.')
    B = [('B1', 'Unilocular cyst'), ('B2', 'Solid parts under 7 mm'), ('B3', 'Acoustic shadows'), ('B4', 'Smooth multilocular, under 100 mm'), ('B5', 'No blood flow (colour score 1)')]
    M = [('M1', 'Irregular solid tumour'), ('M2', 'Ascites'), ('M3', '4 or more papillary structures'), ('M4', 'Irregular multilocular solid, 100 mm or more'), ('M5', 'Very strong flow (colour score 4)')]
    s.text(24 + 162, 112, 'Benign features', size=19, weight=800, fill='teal_ink', anchor='middle')
    s.text(372 + 162, 112, 'Malignant features', size=19, weight=800, fill='red_ink', anchor='middle')
    rowh = 138
    an = '#05080B'
    for col, items, tone in ((0, B, 'teal'), (1, M, 'red')):
        x0 = 24 + col * 348
        for i, (code, lab) in enumerate(items):
            y0 = 126 + i * rowh
            s.rect(x0, y0, 324, rowh - 10, fill='bg', stroke='line', sw=1.2, rx=12)
            px, py, pw, ph = x0 + 10, y0 + 10, 128, rowh - 30
            us_panel(s, px, py, pw, ph, f'n{col}{i}')
            mx, my = px + pw / 2, py + ph / 2
            if code == 'B1':
                s.add(f"<ellipse cx='{mx}' cy='{my}' rx='44' ry='34' fill='{an}' stroke='#C9D2DA' stroke-width='2'/>")
            if code == 'B2':
                s.add(f"<ellipse cx='{mx}' cy='{my}' rx='44' ry='34' fill='{an}' stroke='#C9D2DA' stroke-width='2'/>")
                s.add(f"<circle cx='{mx + 10}' cy='{my + 30}' r='5' fill='#B8C2CB'/>")
            if code == 'B3':
                s.add(f"<path d='M{mx - 26},{my - 4} L{mx - 34},{py + ph} L{mx + 34},{py + ph} L{mx + 26},{my - 4} Z' fill='{an}' opacity='0.85'/>")
                s.add(f"<ellipse cx='{mx}' cy='{my - 12}' rx='34' ry='22' fill='#E4E9EE'/>")
            if code == 'B4':
                s.add(f"<ellipse cx='{mx}' cy='{my}' rx='48' ry='36' fill='{an}' stroke='#C9D2DA' stroke-width='2'/>")
                s.add(f"<path d='M{mx - 12},{my - 35} Q{mx - 6},{my} {mx - 16},{my + 35} M{mx + 14},{my - 33} Q{mx + 22},{my - 2} {mx + 46},{my + 6}' stroke='#C9D2DA' stroke-width='2' fill='none'/>")
            if code == 'B5':
                s.add(f"<ellipse cx='{mx}' cy='{my}' rx='44' ry='34' fill='{an}' stroke='#C9D2DA' stroke-width='2'/>")
                s.add(f"<rect x='{px + 14}' y='{py + 12}' width='{pw - 28}' height='{ph - 24}' fill='none' stroke='#E4E9EE' stroke-width='1.4' stroke-dasharray='4 4'/>")
            if code == 'M1':
                s.add(f"<path d='M{mx - 40},{my - 6} Q{mx - 34},{my - 34} {mx - 8},{my - 28} Q{mx + 6},{my - 40} {mx + 26},{my - 24} Q{mx + 48},{my - 10} {mx + 36},{my + 12} Q{mx + 40},{my + 36} {mx + 8},{my + 30} Q{mx - 14},{my + 42} {mx - 30},{my + 24} Q{mx - 50},{my + 14} {mx - 40},{my - 6} Z' fill='#7D8891' stroke='#B8C2CB' stroke-width='1.5'/>")
            if code == 'M2':
                s.add(f"<path d='M{px},{py + ph * 0.55} Q{mx - 20},{py + ph * 0.3} {mx + 10},{py + ph * 0.62} T{px + pw},{py + ph * 0.5} L{px + pw},{py + ph} L{px},{py + ph} Z' fill='{an}'/>")
                s.add(f"<path d='M{px + 18},{py + ph} Q{mx - 18},{py + ph * 0.62} {mx + 6},{py + ph * 0.78} Q{mx + 26},{py + ph * 0.92} {px + pw - 20},{py + ph} Z' fill='#6F7A83'/>")
            if code == 'M3':
                s.add(f"<ellipse cx='{mx}' cy='{my}' rx='46' ry='36' fill='{an}' stroke='#C9D2DA' stroke-width='2'/>")
                for ax, ay, a in ((-24, 30, -90), (2, 35, -90), (26, 28, -100), (40, 4, 180)):
                    rr = 7
                    s.add(f"<circle cx='{mx + ax + rr * math.cos(math.radians(a))}' cy='{my + ay + rr * math.sin(math.radians(a))}' r='{rr}' fill='#A8B3BC'/>")
            if code == 'M4':
                s.add(f"<path d='M{mx - 56},{my} Q{mx - 52},{my - 44} {mx},{my - 42} Q{mx + 58},{my - 44} {mx + 56},{my + 2} Q{mx + 54},{my + 44} {mx},{my + 42} Q{mx - 60},{my + 42} {mx - 56},{my} Z' fill='{an}' stroke='#C9D2DA' stroke-width='2'/>")
                s.add(f"<path d='M{mx - 20},{my - 42} Q{mx - 8},{my} {mx - 24},{my + 42} M{mx + 18},{my - 42} Q{mx + 30},{my} {mx + 10},{my + 42}' stroke='#C9D2DA' stroke-width='3' fill='none'/>")
                s.add(f"<path d='M{mx - 2},{my - 14} Q{mx + 14},{my - 20} {mx + 16},{my} Q{mx + 18},{my + 18} {mx},{my + 14} Q{mx - 12},{my} {mx - 2},{my - 14} Z' fill='#7D8891'/>")
            if code == 'M5':
                s.add(f"<path d='M{mx - 40},{my - 6} Q{mx - 34},{my - 34} {mx - 8},{my - 28} Q{mx + 6},{my - 40} {mx + 26},{my - 24} Q{mx + 48},{my - 10} {mx + 36},{my + 12} Q{mx + 40},{my + 36} {mx + 8},{my + 30} Q{mx - 14},{my + 42} {mx - 30},{my + 24} Q{mx - 50},{my + 14} {mx - 40},{my - 6} Z' fill='#7D8891'/>")
                rnd = random.Random(5)
                for _ in range(26):
                    ax, ay = rnd.uniform(-34, 34), rnd.uniform(-26, 26)
                    colr = '#E53E3E' if rnd.random() < 0.6 else '#3B82F6'
                    s.add(f"<ellipse cx='{mx + ax:.1f}' cy='{my + ay:.1f}' rx='{rnd.uniform(3, 7):.1f}' ry='{rnd.uniform(2, 4):.1f}' fill='{colr}' transform='rotate({rnd.uniform(0, 180):.0f} {mx + ax:.1f} {my + ay:.1f})'/>")
            tx = px + pw + 14
            s.text(tx, y0 + 34, code, size=20, weight=800, fill=f'{tone}_ink')
            words, line_, out = lab.split(), '', []
            for w in words:
                if len(line_ + ' ' + w) > 20:
                    out.append(line_); line_ = w
                else:
                    line_ = (line_ + ' ' + w).strip()
            out.append(line_)
            s.lines(tx, y0 + 60, out, size=15.5, lh=20, weight=600, fill='ink')
    y = 126 + 5 * rowh + 6
    s.footer(y, ['Only B features: benign. Only M features: malignant, refer to gynae-oncology.', 'Both or neither: cannot classify; specialist ultrasound (or RMI).'], tone='amber', size=16)
    return s


FIGS = {
    'fig-ctg-decelerations': fig_ctg,
    'fig-ua-doppler': fig_ua,
    'fig-placenta-edge': fig_praevia,
    'fig-pas-depth': fig_pas,
    'fig-ectopic-sites': fig_ectopic,
    'fig-uterine-scars': fig_scars,
    'fig-ventouse-flexion-point': fig_flexion,
    'fig-b-lynch': fig_blynch,
    'fig-iota-simple-rules': fig_iota,
}

if __name__ == '__main__':
    import sys
    only = sys.argv[1:]
    for name, fn in FIGS.items():
        if only and name not in only:
            continue
        for suffix, pal in (('', LIGHT), ('.dark', DARK)):
            svg = fn(pal).render()
            with open(os.path.join(OUT, f'{name}{suffix}.svg'), 'w', encoding='utf-8') as f:
                f.write(svg)
        print('wrote', name)
