#!/usr/bin/env python3
"""Original schematics whose facts come from Williams Obstetrics 24e, Williams Gynecology 2e and Speroff 9e.

Nothing here is traced or copied from the books: only the facts are used, the drawings are our own.
Run: python3 scripts/figures/make_textbook_figures.py [name ...]
Text inside each figure must match the cited text in its topic; change both together.
"""
import math
import os
import sys

from make_figures import DARK, LIGHT, OUT, Svg, uterus_coronal

W = 720


def card(s, x, y, w, h, tone=None):
    s.rect(x, y, w, h, fill='bg', stroke='line', sw=1.2, rx=14)
    if tone:
        s.rect(x, y + 10, 6, h - 20, fill=tone, rx=3)


# ------------------------------------------------ Normal labour: station (Williams Obs Ch 22)
def fig_station(c):
    s = Svg(W, 720, c)
    s.title('Station: how low is the head?', 'Lowest bony part of the head, in cm above (−) or below (+) the ischial spines.')
    cx, y0, cm = 296, 330, 40
    # head at 0 station: lowest point on the spines, widest part at the inlet
    s.add(f"<ellipse cx='{cx}' cy='{y0 - 190}' rx='150' ry='190' fill='{c['decidua']}' stroke='{c['ink']}' stroke-width='2.5' clip-path='url(#hd)'/>")
    s.defs.append(f"<clipPath id='hd'><rect x='0' y='{y0 - 232}' width='{W}' height='300'/></clipPath>")
    for sg in (-1, 1):
        X = lambda d: cx + sg * d
        s.path(f'M{X(262)},{y0-222} C{X(190)},{y0-215} {X(170)},{y0-150} {X(186)},{y0-80} C{X(190)},{y0-40} {X(182)},{y0-14} {X(158)},{y0} C{X(186)},{y0+18} {X(196)},{y0+70} {X(178)},{y0+130} C{X(172)},{y0+176} {X(214)},{y0+190} {X(238)},{y0+140} C{X(256)},{y0+60} {X(262)},{y0-80} {X(262)},{y0-222} Z', fill='bone', stroke='bone_line', sw=2.5)
    for n in range(-5, 6):
        y = y0 + n * cm
        main = n == 0
        s.line(cx - 142, y, cx + 142, y, stroke='red' if main else 'faint', sw=3.5 if main else 1.4, dash=None if main else '5 6')
        s.rect(cx - 25, y - 14, 50, 28, fill='red_soft' if main else 'bg', stroke='red' if main else 'line', sw=1.5, rx=14)
        s.text(cx, y + 6, '0' if main else f'{"+" if n > 0 else "−"}{abs(n)}', size=18, weight=800, fill='red_ink' if main else 'ink', anchor='middle')
    for y, a, b, col in ((y0 - 5 * cm, 'Pelvic inlet', '−5', 'ink'), (y0, 'Ischial spines', '0 station', 'red_ink'), (y0 + 5 * cm, 'Vaginal opening', '+5, head visible', 'ink')):
        s.text(568, y - 3, a, size=16, weight=800, fill=col)
        s.text(568, y + 17, b, size=15, weight=600, fill='muted')
    s.footer(590, ['At 0 or lower the head is usually engaged: its widest part (BPD) has', 'passed the inlet. Marked moulding or caput can mislead, so feel for', 'bone, not scalp.'])
    s.text(28, 706, 'Each step is 1 cm.', size=15, weight=600, fill='muted')
    return s


# ------------------------------------------------ Normal labour: head diameters (Ch 7, 22)
def fig_diameters(c):
    s = Svg(W, 685, c)
    s.title('Fetal head: why flexion matters', 'The better the head flexes, the smaller the diameter that has to pass.')
    s.add("<g transform='translate(0 -50)'>")
    s.path('M250,268 C250,232 288,212 330,205 C378,172 482,160 524,222 C548,258 552,290 540,306 C534,345 522,370 500,385 C500,420 506,440 520,470 L404,470 C404,452 402,440 392,432 C352,452 302,474 270,466 C250,462 250,446 258,434 C246,428 246,418 254,412 C242,404 242,396 252,388 C234,382 222,374 226,364 C232,346 246,330 244,308 C240,294 242,282 250,268 Z', fill='decidua', stroke='ink', sw=2.5)
    s.path('M330,205 C345,222 352,240 350,262', stroke='bone_line', sw=2, extra="stroke-dasharray='3 5'")
    s.circle(292, 322, 6, fill='ink')
    s.path('M420,330 C442,318 452,338 440,352 C436,362 428,364 426,356', stroke='ink', sw=2)
    P = dict(B=(330, 205), G=(250, 268), O=(543, 300), S=(500, 385), M=(262, 462))
    for a, b, col in (('G', 'O', 'amber'), ('M', 'O', 'red'), ('B', 'S', 'teal')):
        s.line(*P[a], *P[b], stroke=col, sw=5)
    for k in P:
        s.circle(*P[k], 6, fill='bg', stroke='ink', sw=2.2)
    for x, y, t, an in ((322, 190, 'Bregma (anterior fontanelle)', 'end'), (232, 262, 'Root of nose', 'end'), (560, 296, 'Occiput', 'start'), (518, 396, 'Under the occiput', 'start'), (238, 484, 'Chin', 'end')):
        s.text(x, y, t, size=15.5, weight=700, fill='muted', anchor=an)
    s.add('</g>')
    rows = [('teal', '9.5 cm', 'Suboccipitobregmatic', 'Head fully flexed: the normal, easiest fit'),
            ('amber', '11.5 cm', 'Occipitofrontal', 'Head not flexed'),
            ('red', '12.5 cm', 'Occipitomental', 'Brow presentation: too large in most women at term')]
    y = 455
    for tone, d, n, t in rows:
        card(s, 24, y, W - 48, 62, tone)
        s.text(48, y + 39, d, size=23, weight=800, fill=f'{tone}_ink')
        s.text(160, y + 27, n, size=17.5, weight=800)
        s.text(160, y + 49, t, size=16, weight=500, fill='muted')
        y += 70
    return s


# ------------------------------------------------ Preeclampsia: spiral arteries (Ch 40)
def fig_spiral(c):
    s = Svg(W, 640, c)
    s.title('Why preeclampsia starts in the placenta', 'Spiral arteries at the placental bed.')
    for i, (name, tone) in enumerate((('Normal pregnancy', 'teal'), ('Preeclampsia', 'red'))):
        x, y, w = 24 + i * 342, 96, 330
        s.rect(x, y, w, 100, fill='fluid')
        s.rect(x, y + 100, w, 110, fill='decidua')
        s.rect(x, y + 210, w, 130, fill='wall')
        s.rect(x, y, w, 340, fill='none', stroke='line', sw=1.5, rx=4)
        m = x + 200
        if i == 0:
            s.path(f'M{m-60},{y+100} C{m-46},{y+170} {m-34},{y+230} {m-12},{y+290} L{m-9},{y+340} L{m+9},{y+340} L{m+12},{y+290} C{m+34},{y+230} {m+46},{y+170} {m+60},{y+100} Z', fill='red', stroke='ink', sw=2)
            for k in range(9):
                yy = y + 112 + k * 19
                hw = 56 - k * 4.6
                for sg in (-1, 1):
                    s.circle(m + sg * hw, yy, 6, fill='teal', stroke='bg', sw=1.5)
            for dx in (-30, 0, 30):
                s.arrow(m + dx, y + 92, m + dx * 1.3, y + 42, stroke='red', sw=5, head=13)
        else:
            d = f'M{m},{y+100} C{m+46},{y+122} {m-46},{y+136} {m},{y+158} C{m+46},{y+180} {m-46},{y+194} {m},{y+216} C{m+42},{y+236} {m-42},{y+250} {m},{y+272} L{m},{y+339}'
            s.path(d, stroke='ink', sw=20)
            s.path(d, stroke='tissue_dark', sw=16)
            s.path(d, stroke='red', sw=7)
            for k in range(3):
                for sg in (-1, 1):
                    s.circle(m + sg * 24, y + 108 + k * 14, 6, fill='teal', stroke='bg', sw=1.5)
            s.arrow(m, y + 92, m, y + 62, stroke='red', sw=2.5, head=9)
        for yy, t in ((y + 28, 'Intervillous'), (y + 128, 'Decidua'), (y + 238, 'Myometrium')):
            s.text(x + 12, yy, t, size=15.5, weight=800, fill='ink')
        s.text(x + 12, y + 47, 'space', size=15.5, weight=800, fill='ink')
        s.badge(x + 6, y + 374, name, tone, size=18)
        txt = ['Trophoblast lines the artery deep into', 'the muscle: wide, low-resistance flow.'] if i == 0 else ['Trophoblast stays shallow: the artery', 'stays narrow, with high resistance.']
        s.lines(x + 6, y + 408, txt, size=16.5, weight=600, fill='muted')
    s.circle(42, 566, 7, fill='teal')
    s.text(58, 572, 'Trophoblast', size=16, weight=700)
    s.rect(170, 558, 24, 14, fill='red', rx=3)
    s.text(202, 572, 'Maternal blood', size=16, weight=700)
    s.text(28, 612, 'Poor flow through the placenta then drives the maternal disease.', size=17, weight=700, fill='ink')
    return s


# ------------------------------------------------ APH: abruption (Ch 41)
def fig_abruption(c):
    s = Svg(W, 590, c)
    s.title('Abruption: the blood you see can mislead', 'Bleeding starts behind the placenta, which then separates.')
    blood = '#B3122A' if c is LIGHT else '#E0405A'
    for i, (name, tone) in enumerate((('Revealed', 'amber'), ('Concealed', 'red'))):
        x = 24 + i * 342
        card(s, x, 92, 330, 392)
        m, t = x + 165, 112
        s.path(f'M{m-112},{t+120} C{m-116},{t+20} {m-60},{t} {m},{t} C{m+60},{t} {m+116},{t+20} {m+112},{t+120} C{m+108},{t+196} {m+62},{t+224} {m+30},{t+236} L{m+30},{t+282} L{m-30},{t+282} L{m-30},{t+236} C{m-62},{t+224} {m-108},{t+196} {m-112},{t+120} Z', fill='wall', stroke='ink', sw=2.5)
        s.path(f'M{m-92},{t+120} C{m-96},{t+36} {m-50},{t+20} {m},{t+20} C{m+50},{t+20} {m+96},{t+36} {m+92},{t+120} C{m+86},{t+186} {m+40},{t+212} {m},{t+226} C{m-40},{t+212} {m-86},{t+186} {m-92},{t+120} Z', fill='fluid', stroke='ink', sw=1.5)
        s.line(m, t + 226, m, t + 282, stroke='ink', sw=5)
        # placenta on the right wall, blood between it and the wall
        if i == 0:
            s.path(f'M{m+34},{t+24} C{m+82},{t+38} {m+96},{t+78} {m+92},{t+122} C{m+86},{t+186} {m+42},{t+212} {m+1},{t+226} L{m-1},{t+300} L{m+9},{t+300} L{m+7},{t+230} C{m+20},{t+214} {m+66},{t+190} {m+74},{t+130} C{m+80},{t+90} {m+66},{t+54} {m+34},{t+24} Z', fill=blood, stroke=blood, sw=2)
            s.path(f'M{m+34},{t+26} C{m+62},{t+50} {m+80},{t+80} {m+72},{t+132} C{m+66},{t+142} {m+52},{t+140} {m+48},{t+128} C{m+54},{t+92} {m+46},{t+66} {m+22},{t+46} C{m+20},{t+34} {m+26},{t+24} {m+34},{t+26} Z', fill='placenta', stroke='ink', sw=1.8)
            for k in range(3):
                yy = t + 304 + k * 13
                s.path(f'M{m+4},{yy-6} C{m+9},{yy} {m+9},{yy+6} {m+4},{yy+6} C{m-1},{yy+6} {m-1},{yy} {m+4},{yy-6} Z', fill=blood)
        else:
            s.path(f'M{m+30},{t+23} C{m+84},{t+34} {m+97},{t+80} {m+92},{t+122} C{m+90},{t+144} {m+82},{t+160} {m+74},{t+170} C{m+44},{t+136} {m+22},{t+66} {m+30},{t+23} Z', fill=blood, stroke=blood, sw=2)
            s.path(f'M{m+30},{t+23} C{m+24},{t+72} {m+44},{t+132} {m+74},{t+170} C{m+64},{t+184} {m+52},{t+178} {m+46},{t+168} C{m+20},{t+132} {m+2},{t+76} {m+10},{t+32} C{m+14},{t+22} {m+24},{t+20} {m+30},{t+23} Z', fill='placenta', stroke='ink', sw=1.8)
        s.text(m - 38, t + 116, 'Fetal sac', size=15, weight=700, fill='muted', anchor='middle')
        s.badge(x + 14, 446 - 6, name, tone, size=17)
        s.lines(x + 14, 446 + 24, ['Blood tracks to the cervix and out'] if i == 0 else ['Blood is trapped behind the placenta'], size=16, weight=600, fill='muted')
    s.footer(500, ['Concealed bleeding delays the diagnosis and is more dangerous for both.', 'Judge by the mother\'s condition, not by the visible loss.'], tone='red')
    return s


# ------------------------------------------------ PPH: vessel ligation (Ch 41, Ch 2)
def fig_vessels(c):
    s = Svg(W, 800, c)
    s.title('Tying the vessels: where the sutures go', 'Front view after birth. Two different levels.')
    ox, oy, k = 152, 112, 0.8
    uterus_coronal(s, ox, oy, k, tubes=False)
    def X(x): return ox + x * k
    def Y(y): return oy + y * k
    for sg in (-1, 1):
        def D(d): return 360 + sg * d
        s.path(f'M{D(278)},{140} C{D(280)},{250} {D(268)},{330} {D(262)},{372} C{D(256)},{420} {D(262)},{470} {D(256)},{510}', stroke='red', sw=13)      # common/external side trunk
        s.path(f'M{D(270)},{322} C{D(230)},{360} {D(222)},{400} {D(214)},{440}', stroke='red', sw=9)          # internal iliac
        s.path(f'M{D(218)},{424} C{D(180)},{452} {D(120)},{446} {D(82)},{402} C{D(112)},{372} {D(104)},{350} {D(120)},{330} C{D(108)},{310} {D(128)},{290} {D(120)},{268} C{D(114)},{250} {D(134)},{230} {D(126)},{212}', stroke='red', sw=6)
        s.path(f'M{D(226)},{180} C{D(238)},{300} {D(168)},{400} {D(140)},{520}', stroke='amber', sw=6)          # ureter, drawn first under artery
        s.path(f'M{D(200)},{437} C{D(180)},{448} {D(150)},{450} {D(120)},{438}', stroke='red', sw=6)
        # sutures
        s.path(f'M{D(60)},{376} C{D(76)},{360} {D(128)},{362} {D(128)},{380} C{D(126)},{396} {D(76)},{398} {D(60)},{376} Z', stroke='teal', sw=5)
        s.path(f'M{D(208)},{374} L{D(246)},{394}', stroke='teal', sw=7)
    s.line(X(170), Y(318), X(350), Y(318), stroke='ink', sw=2, dash='6 5')
    for n, x, y, lx, ly in ((1, 488, 380, 560, 470), (2, 586, 384, 664, 300)):
        s.line(x, y, lx, ly, stroke='faint', sw=1.5)
        s.num(lx, ly, n, tone='teal')
    s.text(56, 548, 'Ureter', size=15.5, weight=800, fill='amber_ink')
    s.line(108, 542, 214, 500, stroke='faint', sw=1.4)
    s.text(360, Y(318) - 8, 'Lower segment', size=14.5, weight=700, fill='ink', anchor='middle')
    y = 578
    for n, a, b in ((1, 'Uterine artery', ['Through the side of the uterus, front to back and out again, so the', 'stitch takes some muscle. Best for a torn angle, less so for atony.']),
                    (2, 'Internal iliac artery', ['5 cm beyond the common iliac fork, to spare the posterior branches.', 'Works in about half. Check the leg pulses before and after.'])):
        s.num(46, y + 12, n, tone='teal')
        s.text(74, y + 8, a, size=18, weight=800)
        s.lines(74, y + 31, b, size=16, weight=500, fill='muted')
        y += 78
    s.footer(738, ['The ureter passes under the uterine artery about 2 cm from the cervix.'])
    return s


# ------------------------------------------------ Twins: timing of the split (Ch 45)
def fig_zygosity(c):
    s = Svg(W, 640, c)
    s.title('One egg, two babies: when did it split?', 'Identical twins only. The later the split, the more the twins share.')
    cols = [('Day 0–4', 'DCDA', ['2 placentas,', '2 sacs'], 'teal', ''), ('Day 4–8', 'MCDA', ['1 placenta,', '2 sacs'], 'amber', 'Risk: TTTS'),
            ('Day 8–12', 'MCMA', ['1 placenta,', '1 sac'], 'red', 'Risk: cord tangling'), ('After day 13', 'Conjoined', ['1 placenta,', '1 sac, joined'], 'red', '')]
    s.arrow(40, 121, 690, 121, stroke='faint', sw=3, head=12)
    for i, (day, nm, sub, tone, _) in enumerate(cols):
        x = 24 + i * 170
        m = x + 81
        s.circle(m, 121, 9, fill=tone, stroke='bg', sw=3)
        s.text(m, 105, day, size=17, weight=800, anchor='middle')
        card(s, x, 138, 162, 300)
        y = 270
        def baby(bx, by, sg=1):
            s.circle(bx, by - 17, 10, fill='decidua', stroke='ink', sw=1.8)
            s.add(f"<ellipse cx='{bx}' cy='{by + 8}' rx='9' ry='16' fill='{c['decidua']}' stroke='{c['ink']}' stroke-width='1.8'/>")
        if i == 0:
            for sg in (-1, 1):
                s.add(f"<ellipse cx='{m + sg*38}' cy='{y}' rx='35' ry='62' fill='{c['fluid']}' stroke='{c['placenta']}' stroke-width='5'/>")
                s.add(f"<ellipse cx='{m + sg*38}' cy='{y}' rx='28' ry='54' fill='none' stroke='{c['teal']}' stroke-width='2.5'/>")
                s.add(f"<ellipse cx='{m + sg*38}' cy='{y - 62}' rx='26' ry='11' fill='{c['placenta']}'/>")
                baby(m + sg * 38, y + 4)
        else:
            s.add(f"<ellipse cx='{m}' cy='{y}' rx='71' ry='62' fill='{c['fluid']}' stroke='{c['placenta']}' stroke-width='5'/>")
            s.add(f"<ellipse cx='{m}' cy='{y - 62}' rx='46' ry='11' fill='{c['placenta']}'/>")
            if i == 1:
                for sg in (-1, 1):
                    s.add(f"<ellipse cx='{m + sg*32}' cy='{y+2}' rx='30' ry='50' fill='none' stroke='{c['teal']}' stroke-width='2.5'/>")
                    baby(m + sg * 32, y + 4)
            else:
                s.add(f"<ellipse cx='{m}' cy='{y+1}' rx='62' ry='52' fill='none' stroke='{c['teal']}' stroke-width='2.5'/>")
                gap = 26 if i == 2 else 9
                for sg in (-1, 1):
                    baby(m + sg * gap, y + 4)
        s.text(m, 370, nm, size=20, weight=800, anchor='middle', fill=f'{tone}_ink')
        s.lines(m, 394, sub, size=16, lh=20, weight=600, fill='muted', anchor='middle')
    s.line(40, 466, 70, 466, stroke='placenta', sw=6)
    s.text(80, 472, 'Chorion (outer) and placenta', size=16, weight=700)
    s.line(350, 466, 380, 466, stroke='teal', sw=4)
    s.text(390, 472, 'Amnion (inner sac)', size=16, weight=700)
    s.footer(496, ['Twins from two eggs are always DCDA. So DCDA twins may be identical', 'or not, but one shared placenta (monochorionic) means identical.'], tone='teal')
    s.text(28, 602, 'DC = dichorionic, MC = monochorionic, DA = diamniotic, MA = monoamniotic.', size=15.5, weight=600, fill='muted')
    return s


# ------------------------------------------------ GDM: insulin action (Ch 57)
def fig_insulin(c):
    s = Svg(W, 660, c)
    s.title('Insulins: when they work', 'After one injection under the skin. Curves show shape, not dose.')
    x0, x1, yb, yt = 60, 690, 380, 120
    px = (x1 - x0) / 24
    for h in range(0, 25, 4):
        s.line(x0 + h * px, yt, x0 + h * px, yb, stroke='grid', sw=1.5)
        s.text(x0 + h * px, yb + 24, str(h), size=16, weight=700, fill='muted', anchor='middle')
    s.line(x0, yb, x1, yb, stroke='ink', sw=2)
    s.text((x0 + x1) / 2, yb + 48, 'Hours after the injection', size=16, weight=700, fill='muted', anchor='middle')
    s.text(x0 - 14, (yt + yb) / 2, 'Effect', size=16, weight=700, fill='muted', anchor='middle')
    s.parts[-1] = s.parts[-1].replace('<text ', f"<text transform='rotate(-90 {x0-14} {(yt+yb)/2})' ")
    blue = '#2563EB' if c is LIGHT else '#7FB0FF'
    def curve(t0, pk, end, h, col):
        pts = []
        for i in range(0, 241):
            t = i / 10
            if t < t0 or t > end:
                continue
            elif t < pk:
                v = math.sin((t - t0) / (pk - t0) * math.pi / 2) ** 2
            else:
                v = math.cos((t - pk) / (end - pk) * math.pi / 2) ** 2
            pts.append((x0 + t * px, yb - v * h))
        s.path('M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in pts), stroke=col, sw=5)
    curve(0.2, 1.0, 4.0, 240, 'red')
    curve(0.7, 2.5, 6.0, 180, 'amber')
    curve(1.5, 8, 16, 120, 'teal')
    pts = [(x0 + t * px, yb - 46 * min(1, max(0, (t - 1.5) / 2.5)) * min(1, max(0, (24 - t) / 2.5))) for t in [i / 4 for i in range(6, 97)]]
    s.path('M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in pts), stroke=blue, sw=5)
    y = 456
    for col, n, t in (('red', 'Rapid: lispro, aspart, glulisine', 'Starts under 15 min · peak 0.5–1.5 h · lasts 3–4 h'), ('amber', 'Regular', 'Starts 30–60 min · peak 2–3 h · lasts 4–6 h'),
                      ('teal', 'NPH', 'Starts 1–4 h · peak 6–10 h · lasts 10–16 h'), (blue, 'Long-acting: glargine, detemir', 'Starts 1–4 h · almost no peak · lasts up to 24 h')):
        s.line(30, y + 8, 62, y + 8, stroke=col, sw=7)
        s.text(78, y + 6, n, size=17.5, weight=800)
        s.text(78, y + 28, t, size=16, weight=500, fill='muted')
        y += 50
    return s


# ------------------------------------------------ Preterm: cerclage (Ch 18)
def fig_cerclage(c):
    s = Svg(W, 610, c)
    s.title('Cervical cerclage: two vaginal methods', 'Side view of the cervix. Both aim for the internal os.')
    for i, nm in enumerate(('McDonald', 'Shirodkar')):
        x = 24 + i * 342
        card(s, x, 92, 330, 420)
        m = x + 175
        # lower segment + cervix, bladder on the left
        s.path(f'M{m-120},{112} C{m-92},{150} {m-62},{176} {m-52},{206} L{m-52},{330} Q{m-50},{352} {m-26},{352} L{m+30},{352} Q{m+52},{352} {m+54},{330} L{m+54},{206} C{m+64},{176} {m+92},{150} {m+118},{112} Z', fill='wall', stroke='ink', sw=2.5)
        s.path(f'M{m-78},{112} C{m-50},{150} {m-20},{170} {m-6},{194} L{m-6},{352} L{m+8},{352} L{m+8},{194} C{m+20},{170} {m+50},{150} {m+78},{112} Z', fill='fluid', stroke='ink', sw=1.5)
        by = 214 if i == 0 else 174
        s.add(f"<ellipse cx='{m-102}' cy='{by}' rx='34' ry='52' fill='{c['bladder']}' stroke='{c['ink']}' stroke-width='2'/>")
        s.text(m - 102, by + 5, 'Bladder', size=14.5, weight=800, anchor='middle')
        # vaginal walls
        s.path(f'M{m-52},{270} C{m-84},{272} {m-92},{330} {m-90},{392}', stroke='tissue_dark', sw=7)
        s.path(f'M{m+54},{270} C{m+86},{272} {m+94},{330} {m+92},{392}', stroke='tissue_dark', sw=7)
        s.text(m + 1, 386, 'Vagina', size=15, weight=700, fill='muted', anchor='middle')
        s.line(m + 9, 196, m + 98, 226, stroke='faint', sw=1.4)
        s.text(m + 62, 246, 'Internal os', size=15, weight=800, fill='amber_ink')
        s.circle(m + 1, 196, 5, fill='amber', stroke='ink', sw=1.5)
        y = 292 if i == 0 else 222
        for sg, xx in ((-1, m - 32), (1, m + 34)):
            s.circle(xx, y, 9, fill='teal', stroke='bg', sw=2.5)
        s.line(m - 32, y, m + 34, y, stroke='teal', sw=2.5, dash='5 5')
        if i == 0:
            s.path(f'M{m-32},{y} L{m-58},{y+6} M{m-58},{y+6} l-12,-9 M{m-58},{y+6} l-10,12', stroke='teal', sw=4)
        else:
            s.line(m - 60, 268, m - 60, 220, stroke='red', sw=3, dash='5 4')
            s.arrow(m - 142, 268, m - 142, 224, stroke='ink', sw=2.5, head=9)
        s.badge(x + 14, 428, '\u00a0' + nm + '\u00a0', 'teal', size=17)
        t = ['Purse-string stitch in the cervix, no', 'dissection. Simpler, so used most.'] if i == 0 else ['Cut the front lining, push the bladder', 'up, tape at the os, bury the knot.']
        s.lines(x + 14, 460, t, size=16, weight=600, fill='muted')
    s.circle(42, 540, 8, fill='teal')
    s.text(58, 546, 'Stitch or tape, cut across', size=16, weight=700)
    s.line(330, 540, 366, 540, stroke='red', sw=3, dash='5 4')
    s.text(376, 546, 'Lining opened (Shirodkar)', size=16, weight=700)
    s.text(28, 588, 'Place it as high as possible, into the firm tissue of the cervix.', size=17, weight=700)
    return s


# ------------------------------------------------ Perineal muscles (Ch 2, 27)
def fig_perineum(c):
    s = Svg(W, 820, c)
    s.title('What an episiotomy cuts', 'Perineum from below, front at the top. Skin removed.')
    m = 360
    # bony frame
    for sg in (-1, 1):
        s.path(f'M{m+sg*20},{112} L{m+sg*232},{420}', stroke='bone_line', sw=20)
        s.path(f'M{m+sg*20},{112} L{m+sg*232},{420}', stroke='bone', sw=15)
        s.circle(m + sg * 236, 426, 24, fill='bone', stroke='bone_line', sw=2.5)
        # levator ani
        s.path(f'M{m+sg*205},{448} C{m+sg*150},{590} {m+sg*70},{625} {m},{628} L{m},{590} C{m+sg*60},{570} {m+sg*70},{500} {m+sg*56},{436} Z', fill='wall', stroke='ink', sw=1.8)
        # ischiocavernosus
        s.path(f'M{m+sg*36},{160} C{m+sg*92},{235} {m+sg*160},{330} {m+sg*204},{398} C{m+sg*150},{352} {m+sg*70},{262} {m+sg*36},{160} Z', fill='tissue_dark', stroke='ink', sw=1.6)
        # bulbospongiosus
        s.path(f'M{m+sg*12},{178} C{m+sg*88},{220} {m+sg*92},{350} {m+sg*8},{420} L{m+sg*4},{398} C{m+sg*62},{342} {m+sg*56},{246} {m+sg*8},{200} Z', fill='tissue_dark', stroke='ink', sw=1.8)
        # superficial transverse perineal
        s.path(f'M{m+sg*12},{400} C{m+sg*90},{404} {m+sg*160},{412} {m+sg*216},{416} L{m+sg*214},{438} C{m+sg*150},{438} {m+sg*80},{436} {m+sg*12},{430} Z', fill='tissue_dark', stroke='ink', sw=1.8)
    s.path(f'M{m},{604} L{m-20},{664} L{m+20},{664} Z', fill='bone', stroke='bone_line', sw=2)
    s.add(f"<ellipse cx='{m}' cy='318' rx='38' ry='66' fill='{c['decidua']}' stroke='{c['ink']}' stroke-width='2'/>")
    s.circle(m, 226, 8, fill='bg', stroke='ink', sw=2)
    s.add(f"<ellipse cx='{m}' cy='510' rx='50' ry='62' fill='{c['placenta']}' stroke='{c['ink']}' stroke-width='2'/>")
    s.add(f"<ellipse cx='{m}' cy='512' rx='22' ry='30' fill='{c['decidua']}' stroke='{c['ink']}' stroke-width='1.8'/>")
    s.circle(m, 416, 15, fill='amber', stroke='ink', sw=2)
    # cuts
    s.line(m, 384, m, 444, stroke='red', sw=6, dash='9 7')
    ang = math.radians(60)
    s.line(m - 6, 382, m - 6 - 128 * math.sin(ang), 382 + 128 * math.cos(ang), stroke='teal', sw=6, dash='9 7')
    labs = [(1, 74, 250, 268, 250, 'Bulbospongiosus'), (2, 74, 330, 238, 312, ''), (3, 648, 380, 520, 424, ''), (4, 648, 300, 376, 412, ''), (5, 648, 520, 410, 512, ''), (6, 74, 560, 250, 566, '')]
    for n, lx, ly, tx, ty, _ in labs:
        s.line(tx, ty, lx, ly, stroke='faint', sw=1.6)
        s.num(lx, ly, n)
    s.text(m, 324, 'Vagina', size=15, weight=800, anchor='middle')
    s.text(m, 518, 'Anus', size=14, weight=800, anchor='middle')
    leg = ['Bulbospongiosus', 'Ischiocavernosus', 'Superficial transverse perineal', 'Perineal body', 'External anal sphincter', 'Levator ani']
    for i, t in enumerate(leg):
        x, y = 40 + (i % 2) * 340, 694 + (i // 2) * 26
        s.text(x, y, f'{i+1}', size=17, weight=800, fill='amber_ink')
        s.text(x + 20, y, t, size=16.5, weight=700)
    s.line(40, 782, 80, 782, stroke='red', sw=6, dash='9 7')
    s.text(90, 788, 'Midline: heads for the sphincter', size=16.5, weight=700, fill='red_ink')
    s.line(380, 782, 420, 782, stroke='teal', sw=6, dash='9 7')
    s.text(430, 788, 'Mediolateral: angles away', size=16.5, weight=700, fill='teal_ink')
    return s


# ------------------------------------------------ GTD: genetics of moles (Williams Gyn Ch 37)
def fig_mole(c):
    s = Svg(W, 634, c)
    s.title('How a mole forms', 'Complete mole: father\'s genes only. Partial mole: one maternal set, two paternal.')
    blue = '#2563EB' if c is LIGHT else '#7FB0FF'
    rows = [('Complete', 'one sperm, copied', 'red', False, 1, '46,XX', 'All paternal'),
            ('Complete', 'two sperm', 'red', False, 2, '46,XX or 46,XY', 'All paternal'),
            ('Partial', 'two sperm, normal egg', 'amber', True, 2, '69,XXX or 69,XXY', '1 maternal + 2 paternal')]
    def sperm(x, y):
        s.path(f'M{x-8},{y} c-14,-10 -20,10 -34,0 c-10,-7 -16,6 -24,2', stroke=blue, sw=3)
        s.add(f"<ellipse cx='{x}' cy='{y}' rx='12' ry='8' fill='{blue}'/>")
    for i, (nm, sub, tone, egg, n, kt, src) in enumerate(rows):
        y = 98 + i * 150
        card(s, 24, y, W - 48, 138, tone)
        s.text(48, y + 32, nm, size=19, weight=800, fill=f'{tone}_ink')
        s.text(48 + (98 if nm == 'Complete' else 74), y + 32, sub, size=16.5, weight=600, fill='muted')
        cy = y + 86
        for k in range(n):
            sperm(118, cy + (0 if n == 1 else (-17 if k == 0 else 17)))
        s.arrow(142, cy, 178, cy, stroke='faint', sw=2.5)
        s.circle(222, cy, 34, fill='decidua', stroke='ink', sw=2, extra='' if egg else "stroke-dasharray='6 5'")
        if egg:
            s.circle(222, cy, 11, fill='placenta')
        else:
            s.text(222, cy + 5, 'empty', size=14.5, weight=700, fill='muted', anchor='middle')
        s.arrow(268, cy, 306, cy, stroke='faint', sw=2.5)
        s.circle(356, cy, 38, fill='fluid', stroke='ink', sw=2)
        dots = [(blue, -13, -8), (blue, 13, -8)] + ([('placenta', 0, 15)] if egg else [])
        for col, dx, dy in dots:
            s.circle(356 + dx, cy + dy, 11, fill=col)
        s.text(412, cy - 4, kt, size=20, weight=800)
        s.text(412, cy + 21, src, size=16, weight=600, fill='muted')
    s.circle(42, 576, 9, fill=blue)
    s.text(58, 582, 'Paternal set (23 chromosomes)', size=16, weight=700)
    s.circle(350, 576, 9, fill='placenta')
    s.text(366, 582, 'Maternal set (23 chromosomes)', size=16, weight=700)
    s.text(28, 610, 'p57 staining is negative in a complete mole and positive in a partial mole.', size=15.5, weight=600, fill='muted')
    return s


# ------------------------------------------------ Infertility: cycle and tests (Speroff Ch 5, 25)
def fig_cycle(c):
    s = Svg(W, 690, c)
    s.title('One cycle: which test, which day', 'Shown for a 28-day cycle. In longer cycles count back from the next period.')
    x0, x1 = 40, 690
    px = (x1 - x0) / 28
    X = lambda d: x0 + (d - 0.5) * px
    blue = '#2563EB' if c is LIGHT else '#7FB0FF'
    # test windows
    tests = [('Tube test (HSG)', 6, 10, 'teal', 108), ('Urine LH test', 11, 15, 'red', 142), ('Mid-luteal progesterone', 20, 22, 'amber', 176)]
    for t, a, b, tone, y in tests:
        s.rect(X(a) - px / 2, y - 14, (b - a + 1) * px, 24, fill=f'{tone}_soft', stroke=tone, sw=2, rx=8)
        if tone == 'amber':
            s.text(X(a) - px / 2 - 10, y + 4, t, size=16, weight=800, fill=f'{tone}_ink', anchor='end')
        else:
            s.text(X(b) + px / 2 + 10, y + 4, t, size=16, weight=800, fill=f'{tone}_ink')
    yb, yt = 400, 214
    s.line(X(14), yt - 10, X(14), 556, stroke='red', sw=2, dash='4 5')
    s.text(X(14) + 8, yt + 2, 'Ovulation', size=16, weight=800, fill='red_ink')
    g = lambda d, m, sd: math.exp(-((d - m) ** 2) / (2 * sd * sd))
    def curve(f, col, sw=4.5):
        s.path('M' + ' L'.join(f'{X(d/4):.1f},{yb - 150 * f(d/4):.1f}' for d in range(2, 115)), stroke=col, sw=sw)
    curve(lambda d: 0.1 + 0.9 * g(d, 13, 0.75), 'red')
    curve(lambda d: 0.08 + 0.72 * g(d, 12, 2.2) + 0.38 * g(d, 21, 3), blue)
    curve(lambda d: 0.04 + (0.82 * g(d, 21, 3.1) if d > 13 else 0.82 * g(13, 21, 3.1) * max(0, (d - 11) / 2)), 'amber')
    s.line(x0, yb, x1, yb, stroke='ink', sw=2)
    y = 428
    for col, t, xx in (('red', 'LH', 44), (blue, 'Oestradiol', 150), ('amber', 'Progesterone', 326)):
        s.line(xx, y - 5, xx + 30, y - 5, stroke=col, sw=6)
        s.text(xx + 38, y, t, size=16, weight=800)
    # endometrium
    top, base = 0, 540
    P = []
    for d10 in range(2, 114):
        d = d10 / 4
        h = 62 - 48 * min(1, d / 4) if d < 5 else 14 + (50 * min(1, (d - 5) / 9)) + (14 * min(1, max(0, d - 14) / 8))
        P.append((X(d), base - h))
    s.path('M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in P) + f' L{x1},{base} L{x0},{base} Z', fill='wall', stroke='ink', sw=1.6)
    for a, b, t in ((1, 5, 'Menses'), (6, 14, 'Proliferative'), (15, 28, 'Secretory')):
        s.text((X(a) + X(b)) / 2, base + 22, t, size=15.5, weight=800, fill='muted', anchor='middle')
    s.text(x0, 464, 'Womb lining', size=15.5, weight=800, fill='muted')
    for d in (1, 7, 14, 21, 28):
        s.text(X(d), base + 48, str(d), size=17, weight=800, anchor='middle')
    s.text(X(1) + 16, base + 48, 'Day', size=14.5, weight=700, fill='muted')
    s.footer(608, ['HSG: in the 2–5 days after bleeding stops, so she cannot be pregnant.', 'The luteal phase stays near 13–14 days; the first half is what varies.'], tone='teal')
    return s


# ------------------------------------------------ PCOS cycle (Speroff Ch 11)
def fig_pcos(c):
    s = Svg(W, 650, c)
    s.title('PCOS: the loop that keeps going', 'Insulin and androgens push each other up.')
    cx, cy, r = 360, 330, 175
    nodes = [(-90, 'High insulin', ['Insulin resistance,', 'worse with weight'], 'amber'), (0, 'Ovary makes', ['more androgen'], 'red'), (90, 'High free androgen', ['Hair, acne; follicles stall,', 'no ovulation'], 'red'), (180, 'Liver makes', ['less SHBG'], 'amber')]
    for a0 in (-90, 0, 90, 180):
        if a0 in (0,):
            continue
    def arc(a0, a1, col='ink'):
        p = [(cx + 215 * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in range(a0, a1 + (1 if a1 > a0 else -1), 2 if a1 > a0 else -2)]
        s.path('M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in p), stroke=col, sw=4)
        s.arrow(*p[-3], *p[-1], stroke=col, sw=4, head=14)
    arc(-58, -20); arc(22, 46); arc(-122, -160); arc(158, 134)
    s.arrow(cx, cy + 118, cx, cy - 108, stroke='red', sw=4, head=14)
    s.lines(cx + 14, cy - 14, ['worsens', 'insulin', 'resistance'], size=15.5, lh=20, weight=700, fill='muted')
    for a, t, sub, tone in nodes:
        x, y = cx + 235 * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))
        w, h = (250, 92) if a in (-90, 90) else (190, 72)
        x = min(max(x, 24 + w / 2), W - 24 - w / 2)
        s.rect(x - w / 2, y - h / 2, w, h, fill=f'{tone}_soft', stroke=tone, sw=2, rx=16)
        yy = y - (h / 2) + 30
        s.text(x, yy, t, size=19, weight=800, anchor='middle')
        s.lines(x, yy + 23, sub, size=16 if len(sub) > 1 else 19, lh=20, weight=600 if len(sub) > 1 else 800, fill='muted' if len(sub) > 1 else 'ink', anchor='middle')
    s.text(28, 588, 'SHBG binds androgen, so less SHBG means more free, active hormone.', size=16.5, weight=700)
    s.text(28, 616, 'Weight loss and metformin act on insulin; combined pills raise SHBG.', size=16.5, weight=700, fill='teal_ink')
    return s


# ------------------------------------------------ POP: levels of support (Williams Gyn Ch 24)
def fig_support(c):
    s = Svg(W, 700, c)
    s.title('What holds the vagina up', 'DeLancey levels, front view. Each level fails in its own way.')
    m = 215
    s.path(f'M{m-46},{112} Q{m},{92} {m+46},{112} L{m+40},{186} L{m-40},{186} Z', fill='wall', stroke='ink', sw=2.2)
    s.text(m, 150, 'Cervix', size=15.5, weight=800, anchor='middle')
    s.path(f'M{m-62},{186} L{m+62},{186} C{m+58},{300} {m+44},{420} {m+36},{520} L{m-36},{520} C{m-44},{420} {m-58},{300} {m-62},{186} Z', fill='tissue', stroke='ink', sw=2.2)
    s.text(m, 350, 'Vagina', size=16, weight=800, anchor='middle')
    for sg in (-1, 1):
        for k in range(5):
            s.path(f'M{m+sg*(46+k*3)},{176+k*8} L{m+sg*(150+k*5)},{100+k*16}', stroke='teal', sw=4)
        for k in range(8):
            yy = 262 + k * 22
            s.line(m + sg * (57 - k * 1.7), yy, m + sg * 158, yy - 5, stroke='amber', sw=3.5)
        s.line(m + sg * 160, 244, m + sg * 160, 424, stroke='ink', sw=6)
        s.path(f'M{m+sg*38},{462} C{m+sg*80},{462} {m+sg*110},{484} {m+sg*120},{512} L{m+sg*36},{520} Z', fill='red_soft', stroke='red', sw=3)
    s.rect(m - 62, 520, 124, 30, fill='red_soft', stroke='red', sw=3, rx=8)
    s.text(m, 541, 'Perineal body', size=15, weight=800, anchor='middle', fill='red_ink')
    data = [(100, 'teal', 'Level I: top', ['Cardinal and uterosacral', 'ligaments'], ['Fails: uterus or vault', 'comes down; enterocele']),
            (252, 'amber', 'Level II: middle', ['Side walls tied to the', 'arcus tendineus'], ['Fails: front wall drops', '(cystocele)']),
            (404, 'red', 'Level III: bottom', ['Perineal body, perineal', 'muscles and tissue'], ['Fails: gaping opening, low', 'front or back wall bulge'])]
    for y, tone, t, a, b in data:
        card(s, 412, y, 284, 140, tone)
        s.text(432, y + 30, t, size=18.5, weight=800, fill=f'{tone}_ink')
        s.lines(432, y + 54, a, size=16, lh=20, weight=600)
        s.lines(432, y + 100, b, size=16, lh=20, weight=700, fill='muted')
    s.footer(596, ['Repair the level that failed. Level I needs apical support, not just a', 'front or back wall repair.'], tone='teal')
    return s


# ------------------------------------------------ Endometriosis sites (Williams Gyn Ch 10)
def fig_endo(c):
    s = Svg(W, 846, c)
    s.title('Endometriosis: where to look', 'It settles in the lowest parts of the pelvis first.')
    ox, oy, k = 147, 130, 0.82
    X = lambda x: ox + x * k
    Y = lambda y: oy + y * k
    for sg in (-1, 1):  # uterosacral ligaments behind
        s.path(f'M{X(260+sg*50)},{Y(385)} C{X(260+sg*110)},{Y(420)} {X(260+sg*170)},{Y(440)} {X(260+sg*215)},{Y(470)}', stroke='bone_line', sw=12)
    uterus_coronal(s, ox, oy, k)
    spots = [(1, 570, 185, 640, 250), (1, -50, 185, -120, 250), (2, 330, 420, 440, 385), (3, 390, 436, 500, 455), (4, 215, 334, 60, 330), (5, 240, 470, 110, 455), (6, 505, 72, 560, 10), (7, 300, 26, 340, -22)]
    for n, x, y, lx, ly in spots:
        for dx, dy, rr in ((0, 0, 9), (13, 6, 5), (-9, 11, 4)):
            s.circle(X(x) + dx, Y(y) + dy, rr, fill='placenta')
        s.line(X(x), Y(y), X(lx), Y(ly), stroke='faint', sw=1.5)
        s.num(X(lx), Y(ly), n, tone='amber' if n <= 4 else 'teal')
    y = 556
    s.text(28, y, 'Often', size=17, weight=800, fill='amber_ink')
    s.text(390, y, 'Less often', size=17, weight=800, fill='teal_ink')
    L = [(1, 'Ovary (endometrioma)'), (2, 'Pouch of Douglas'), (3, 'Uterosacral ligaments'), (4, 'Front pouch, by the bladder')]
    R = [(5, 'Rectovaginal septum'), (6, 'Fallopian tube'), (7, 'Outer surface of the uterus')]
    for i, (n, t) in enumerate(L):
        s.num(46, y + 32 + i * 42, n)
        s.text(74, y + 38 + i * 42, t, size=17, weight=700)
    for i, (n, t) in enumerate(R):
        s.num(408, y + 32 + i * 42, n, tone='teal')
        s.text(436, y + 38 + i * 42, t, size=17, weight=700)
    s.footer(756, ['Also: ureter, bladder, sigmoid colon, appendix, small bowel, umbilicus.', 'The amount of disease does not predict the amount of pain.'])
    return s


# ------------------------------------------------ Cervical cancer stages (FIGO 2018, as in the topic table)
def fig_cx(c):
    s = Svg(W, 878, c)
    s.title('Cervical cancer: how far has it spread?', 'FIGO 2018. Red = tumour. Front view of cervix, vagina and side walls.')
    items = [('IB', 'In the cervix only', 'IB1 ≤2, IB2 >2–4, IB3 >4 cm', 'teal'), ('IIA', 'Upper two-thirds of vagina', 'IIA1 ≤4 cm, IIA2 >4 cm', 'teal'),
             ('IIB', 'Parametrium', 'Not to the side wall', 'amber'), ('IIIA', 'Lower third of vagina', 'Not to the side wall', 'amber'),
             ('IIIB', 'Pelvic side wall', 'or a blocked kidney', 'red'), ('IVA', 'Bladder or rectum lining', 'IVB = distant spread', 'red')]
    for i, (st, a, b, tone) in enumerate(items):
        x, y = 24 + (i % 2) * 342, 94 + (i // 2) * 232
        card(s, x, y, 330, 222)
        m = x + 226
        for sg in (-1, 1):
            s.line(m + sg * 92, y + 16, m + sg * 84, y + 152, stroke='bone_line', sw=9)
            s.path(f'M{m+sg*30},{y+50} C{m+sg*50},{y+44} {m+sg*70},{y+44} {m+sg*88},{y+38} L{m+sg*86},{y+86} C{m+sg*68},{y+82} {m+sg*46},{y+82} {m+sg*28},{y+78} Z', fill='panel', stroke='line', sw=1.5)
        s.path(f'M{m-44},{y+14} C{m-40},{y+34} {m-30},{y+40} {m-28},{y+52} L{m-28},{y+84} L{m+28},{y+84} L{m+28},{y+52} C{m+30},{y+40} {m+40},{y+34} {m+44},{y+14} Z', fill='wall', stroke='ink', sw=2)
        for sg in (-1, 1):
            s.path(f'M{m+sg*28},{y+66} C{m+sg*44},{y+66} {m+sg*42},{y+100} {m+sg*34},{y+152}', stroke='tissue_dark', sw=9)
        s.line(m, y + 24, m, y + 84, stroke='placenta', sw=2.5)
        T = {'IB': f'M{m-20},{y+70} Q{m-22},{y+94} {m},{y+96} Q{m+18},{y+94} {m+16},{y+74} Q{m},{y+60} {m-20},{y+70} Z',
             'IIA': f'M{m-22},{y+64} L{m-46},{y+70} L{m-44},{y+116} L{m-34},{y+116} L{m-30},{y+94} Q{m},{y+104} {m+16},{y+82} Q{m},{y+58} {m-22},{y+64} Z',
             'IIB': f'M{m-66},{y+54} Q{m-72},{y+72} {m-58},{y+82} L{m-20},{y+92} Q{m+16},{y+100} {m+18},{y+74} Q{m-6},{y+52} {m-66},{y+54} Z',
             'IIIA': f'M{m-20},{y+64} L{m-46},{y+70} L{m-40},{y+152} L{m-28},{y+152} L{m-32},{y+96} Q{m},{y+104} {m+16},{y+82} Q{m},{y+58} {m-20},{y+64} Z',
             'IIIB': f'M{m-90},{y+42} L{m-86},{y+88} L{m-20},{y+94} Q{m+18},{y+100} {m+20},{y+72} Q{m-10},{y+48} {m-90},{y+42} Z'}
        if st in T:
            s.path(T[st], fill='red', stroke='red_ink', sw=1.5, extra="fill-opacity='.88'")
        else:
            s.rect(m - 96, y + 10, 194, 148, fill='bg')
            s.path(f'M{m-20},{y+14} L{m-22},{y+92} L{m+22},{y+92} L{m+20},{y+14} Z', fill='wall', stroke='ink', sw=2)
            s.add(f"<ellipse cx='{m-62}' cy='{y+62}' rx='32' ry='42' fill='{c['bladder']}' stroke='{c['ink']}' stroke-width='2'/>")
            s.path(f'M{m+44},{y+14} C{m+40},{y+60} {m+66},{y+100} {m+56},{y+152} L{m+86},{y+152} C{m+96},{y+100} {m+72},{y+60} {m+76},{y+14} Z', fill='decidua', stroke='ink', sw=2)
            s.path(f'M{m-54},{y+48} Q{m-44},{y+88} {m-10},{y+92} L{m+10},{y+88} L{m+8},{y+62} Q{m-20},{y+46} {m-54},{y+48} Z', fill='red', stroke='red_ink', sw=1.5, extra="fill-opacity='.88'")
            s.text(m - 62, y + 122, 'Bladder', size=14.5, weight=700, fill='muted', anchor='middle')
            s.text(m + 14, y + 152, 'Side view', size=14, weight=600, fill='muted', anchor='middle')
        s.text(x + 18, y + 62, st, size=32, weight=800, fill=f'{tone}_ink')
        s.text(x + 18, y + 182, a, size=17, weight=800)
        s.text(x + 18, y + 204, b, size=15.5, weight=600, fill='muted')
    s.footer(794, ['Any positive node: IIIC1 pelvic, IIIC2 para-aortic. IA is seen only under', 'the microscope (IA1 up to 3 mm deep, IA2 over 3 to 5 mm).'], tone='amber', size=16.5)
    return s


# ------------------------------------------------ Heart: haemodynamic changes (Ch 49)
def fig_haemo(c):
    s = Svg(W, 500, c)
    s.title('What pregnancy asks of the heart', 'Change near term compared with 12 weeks after birth.')
    rows = [('Cardiac output', 43), ('Heart rate', 17), ('Mean arterial pressure', 4), ('Colloid osmotic pressure', -14), ('Systemic vascular resistance', -21), ('Pulmonary vascular resistance', -34)]
    zero, sc = 462, 3.9
    s.line(zero, 100, zero, 396, stroke='ink', sw=2)
    for i, (n, v) in enumerate(rows):
        y = 104 + i * 49
        up = v > 0
        s.rect(zero if up else zero + v * sc, y, abs(v) * sc, 32, fill='red' if up else 'teal', rx=5)
        s.text(28, y + 22, n, size=17, weight=700)
        if up:
            s.text(zero + v * sc + 10, y + 23, f'+{v}%', size=18, weight=800, fill='red_ink')
        else:
            s.text(zero + 10, y + 23, f'−{abs(v)}%', size=18, weight=800, fill='teal_ink')
    s.footer(414, ['More flow through a fixed valve, and lung water leaks more easily.', 'Danger times: around 28 weeks, labour, and just after birth.'])
    return s


# ------------------------------------------------ Second set
def poly(f, a, b, n=60, rev=False):
    P = [(a + (b - a) * i / n, f(a + (b - a) * i / n)) for i in range(n + 1)]
    return P[::-1] if rev else P


def d_of(P, close=False):
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in P) + (' Z' if close else '')


def ellipse(s, x, y, rx, ry, fill='panel', stroke=None, sw=2, extra=''):
    st = f" stroke='{s.c.get(stroke, stroke)}' stroke-width='{sw}'" if stroke else ''
    s.add(f"<ellipse cx='{x:.1f}' cy='{y:.1f}' rx='{rx}' ry='{ry}' fill='{s.c.get(fill, fill)}'{st} {extra}/>")


# ------------------------------------------------ Assisted birth: scalp swellings (Obs Ch 33)
def fig_scalp(c):
    s = Svg(W, 850, c)
    s.title('Newborn scalp swellings: which layer?', 'Cut through the scalp, with a skull suture in the middle.')
    A, B, M = 40, 400, 220
    items = [('Caput succedaneum', 'teal', ['Oedema under the skin.', 'Crosses suture lines.', 'Largest at birth, gone in', 'hours to a few days.']),
             ('Cephalohaematoma', 'amber', ['Blood under the periosteum.', 'Stops at the suture line.', 'Appears hours later, lasts', 'weeks or months.']),
             ('Subgaleal haemorrhage', 'red', ['Blood under the galea.', 'Crosses sutures, can reach', 'the neck, eyes and ears.', 'Shock: treat as emergency.'])]
    for i, (n, tone, t) in enumerate(items):
        y = 104 + i * 226
        card(s, 20, y, W - 40, 212, tone)
        base = y + 128
        curve = lambda x: ((x - M) / 180) ** 2 * 18
        bump = lambda x, a, b, h: h * math.sin(math.pi * (x - a) / (b - a)) ** 0.6 if a < x < b else 0
        zero = lambda x: 0
        cap = (lambda x: bump(x, 100, 340, 34)) if i == 0 else zero
        cep = (lambda x: bump(x, 66, M - 8, 40)) if i == 1 else zero
        gal = (lambda x: bump(x, A + 2, B - 2, 36)) if i == 2 else zero
        bone = lambda x: base + curve(x)
        peri = lambda x: bone(x) - 5 - cep(x)
        galea = lambda x: peri(x) - 15 - gal(x)
        skin = lambda x: galea(x) - 18 - cap(x)
        s.path(d_of(poly(skin, A, B) + poly(galea, A, B, rev=True), True), fill='tissue' if i else 'teal')
        s.path(d_of(poly(galea, A, B) + poly(peri, A, B, rev=True), True), fill='red' if i == 2 else 'decidua')
        if i == 0:
            s.path(d_of(poly(lambda x: skin(x) + 9, A, B) + poly(skin, A, B, rev=True), True), fill='tissue')
            for a, b in ((A, 100), (340, B)):
                s.path(d_of(poly(skin, a, b) + poly(galea, a, b, rev=True), True), fill='tissue')
        if i == 1:
            s.path(d_of(poly(peri, 66, M - 8) + poly(bone, 66, M - 8, rev=True), True), fill='red')
        for a, b in ((A, M - 7), (M + 7, B)):
            s.path(d_of(poly(bone, a, b) + poly(lambda x: bone(x) + 30, a, b, rev=True), True), fill='bone', stroke='bone_line', sw=2)
        s.path(d_of(poly(peri, A, B)), stroke='placenta', sw=2.5)
        s.path(d_of(poly(galea, A, B)), stroke='ink', sw=3)
        s.path(d_of(poly(skin, A, B)), stroke='tissue_dark', sw=3)
        s.text(M, base + 56, 'suture', size=14.5, weight=700, fill='muted', anchor='middle')
        s.text(120, base + 32, 'bone', size=14.5, weight=700, fill='muted', anchor='middle')
        s.text(428, y + 44, n, size=18.5, weight=800, fill=f'{tone}_ink')
        s.lines(428, y + 76, t, size=16.5, lh=26, weight=500)
    y = 802
    x = 28
    for col, t, w in (('tissue_dark', 'Skin', 92), ('ink', 'Galea (tough sheet)', 212), ('placenta', 'Periosteum (stuck to each bone)', 0)):
        s.line(x, y, x + 26, y, stroke=col, sw=4)
        s.text(x + 34, y + 6, t, size=16, weight=700)
        x += w + 10
    return s


# ------------------------------------------------ Assisted birth: forceps (Obs Ch 29)
def fig_forceps(c):
    s = Svg(W, 800, c)
    s.title('Forceps: parts and a correct application', 'Occiput anterior. Check all three before you pull.')
    s.path('M60,172 C130,132 190,196 262,206 L500,214 C560,218 600,214 640,206', stroke='ink', sw=16)
    s.path('M60,172 C130,132 190,196 262,206 L500,214 C560,218 600,214 640,206', stroke='line', sw=10)
    s.rect(404, 200, 30, 30, fill='amber', stroke='ink', sw=2, rx=5)
    s.path('M62,150 C120,112 176,168 236,180', stroke='teal', sw=3, extra="stroke-dasharray='6 5'")
    for x, t in ((130, 'Blade'), (324, 'Shank'), (419, 'Lock'), (570, 'Handle')):
        s.text(x, 256, t, size=17, weight=800, anchor='middle')
    s.text(250, 136, 'Pelvic curve: follows the birth canal', size=16, weight=700, fill='teal_ink')
    s.text(28, 286, 'Seen from above, each blade also has a cephalic curve that hugs the head.', size=16, weight=600, fill='muted')
    # head from below
    X, Y = 224, 478
    ellipse(s, X, Y, 128, 156, fill='decidua', stroke='ink', sw=2.5)
    pf = Y - 62
    s.line(X, pf, X, Y + 152, stroke='bone_line', sw=4)
    s.path(f'M{X},{pf} L{X-96},{pf-40} M{X},{pf} L{X+96},{pf-40}', stroke='bone_line', sw=4)
    s.path(f'M{X},{pf-11} L{X-11},{pf+9} L{X+11},{pf+9} Z', fill='amber', stroke='ink', sw=2)
    for sg in (-1, 1):
        s.path(f'M{X+sg*150},{Y+182} C{X+sg*152},{Y+90} {X+sg*146},{Y-20} {X+sg*112},{Y-104}', stroke='ink', sw=20)
        s.path(f'M{X+sg*150},{Y+182} C{X+sg*152},{Y+90} {X+sg*146},{Y-20} {X+sg*112},{Y-104}', stroke='line', sw=13)
    s.arrow(X + 6, Y + 50, X + 126, Y + 50, stroke='teal', sw=2.5, both=True)
    s.arrow(X - 6, Y + 50, X - 126, Y + 50, stroke='teal', sw=2.5, both=True)
    s.text(X, 316, 'Symphysis side', size=15, weight=700, fill='muted', anchor='middle')
    s.num(X + 60, Y + 82, 1, tone='teal', r=15)
    s.num(X - 66, pf - 58, 2, tone='teal', r=15)
    s.num(X + 24, pf - 28, 3, tone='teal', r=15)
    y = 346
    for n, a, b in ((1, 'Sagittal suture', ['in the midline, the same', 'distance from both blades']), (2, 'Lambdoid sutures', ['the same distance from the', 'blade on each side']), (3, 'Posterior fontanelle', ['midway between the blades,', 'towards the symphysis'])):
        s.num(424, y + 8, n, tone='teal')
        s.text(452, y + 6, a, size=18, weight=800)
        s.lines(452, y + 30, b, size=16, weight=500, fill='muted')
        y += 92
    s.footer(690, ['Not symmetrical, or will not lock? Take the blades off and re-examine', 'the head. Never force them. A blade over the brow and one over the', 'occiput will slip.'])
    return s

# ------------------------------------------------ Brachial plexus (Obs Ch 33)
def fig_plexus(c):
    s = Svg(W, 700, c)
    s.title('Brachial plexus injury: read the arm', 'Which nerve roots are stretched decides what the baby cannot do.')
    data = [('Erb palsy', 'C5–C6', 'amber', ['About 90% of cases.', 'Arm hangs straight, turned in;', 'elbow extended; wrist and', 'fingers flexed. Grip usually kept.']),
            ('Klumpke palsy', 'C8–T1', 'red', ['Hand is limp: no grip.', 'Upper arm still moves.', 'All roots hit: whole arm limp,', 'sometimes with Horner.'])]
    for i, (n, roots, tone, t) in enumerate(data):
        x = 20 + i * 344
        card(s, x, 100, 336, 506)
        s.text(x + 20, 136, n, size=20, weight=800, fill=f'{tone}_ink')
        for j, r in enumerate(('C5', 'C6', 'C7', 'C8', 'T1')):
            hit = j < 2 if i == 0 else j > 2
            yy = 172 + j * 29
            s.rect(x + 22, yy - 17, 38, 24, fill=f'{tone}_soft' if hit else 'panel', stroke=tone if hit else 'line', sw=2 if hit else 1.2, rx=6)
            s.text(x + 41, yy + 1, r, size=15, weight=800, fill=f'{tone}_ink' if hit else 'muted', anchor='middle')
            s.path(f'M{x+62},{yy-5} C{x+84},{yy-5} {x+88},{230} {x+112},{236}', stroke=tone if hit else 'line', sw=5 if hit else 3)
        X = x + 206
        # baby: normal arm on the left, affected arm on the right
        s.path(f'M{X-46},{252} C{X-30},{240} {X+30},{240} {X+46},{252} C{X+58},{320} {X+54},{390} {X+36},{416} L{X-36},{416} C{X-54},{390} {X-58},{320} {X-46},{252} Z', fill='decidua', stroke='ink', sw=2.5)

        def limb(d, w, col):
            s.path(d, stroke='ink', sw=w)
            s.path(d, stroke=col, sw=w - 5)

        limb(f'M{X-50},{268} C{X-70},{300} {X-72},{326} {X-62},{342} L{X-24},{304}', 25, 'decidua')
        s.circle(X - 20, 299, 13, fill='decidua', stroke='ink', sw=2.5)
        if i == 0:
            limb(f'M{X+50},{268} C{X+66},{300} {X+72},{345} {X+74},{392}', 25, tone)
            limb(f'M{X+74},{398} C{X+76},{416} {X+92},{418} {X+98},{402}', 19, tone)
        else:
            limb(f'M{X+50},{268} C{X+66},{300} {X+74},{326} {X+66},{342} L{X+28},{310}', 25, tone)
            for q in (-9, 0, 9):
                s.path(f'M{X+24+q*.6},{312} L{X+20+q},{352}', stroke=tone, sw=7)
        s.circle(X, 200, 46, fill='decidua', stroke='ink', sw=2.5)
        for q in (-16, 16):
            s.path(f'M{X+q-6},{200} q6,5 12,0', stroke='ink', sw=2)
        s.path(f'M{X-8},{220} q8,5 16,0', stroke='ink', sw=2)
        s.text(x + 20, 456, f'Roots {roots}', size=18, weight=800)
        s.lines(x + 20, 486, t, size=16.5, lh=27, weight=500)
    s.footer(622, ['Most recover, because the nerve is stretched. A torn-out (avulsed)', 'root does not.'])
    return s

# ------------------------------------------------ Rh alloimmunisation (Obs Ch 15)
def fig_rh(c):
    s = Svg(W, 740, c)
    s.title('How Rh disease develops', 'And the one step that anti-D blocks.')

    def cell(x, y, pos, r=15):
        s.circle(x, y, r, fill='red_soft' if pos else 'panel', stroke='red' if pos else 'faint', sw=2.5)
        s.text(x, y + 6, 'D+' if pos else 'D−', size=13.5, weight=800, fill='red_ink' if pos else 'muted', anchor='middle')

    def ab(x, y, a=0):
        s.add(f"<g transform='rotate({a} {x} {y})'>")
        s.path(f'M{x},{y+14} L{x},{y} L{x-10},{y-12} M{x},{y} L{x+10},{y-12}', stroke='teal', sw=4.5)
        s.add('</g>')

    rows = [('1. Sensitising event', ['D-positive fetal cells enter a', 'D-negative mother: birth, bleed,', 'miscarriage, procedure, trauma.']),
            ('2. She makes antibody', ['First pregnancy is usually safe.', 'Memory stays for life. Only IgG', 'crosses the placenta, not IgM.']),
            ('3. Next D-positive baby', ['IgG crosses and destroys fetal', 'red cells: anaemia, then heart', 'failure, hydrops and death.'])]
    for i, (n, t) in enumerate(rows):
        y = 96 + i * 184
        card(s, 20, y, W - 40, 168)
        s.rect(40, y + 18, 146, 132, fill='tissue', rx=12)
        s.rect(186, y + 18, 16, 132, fill='placenta')
        s.rect(202, y + 18, 142, 132, fill='fluid', rx=12)
        s.text(52, y + 40, 'Mother', size=14.5, weight=800)
        s.text(332, y + 40, 'Baby', size=14.5, weight=800, anchor='end')
        if i == 0:
            for p in ((74, 70), (64, 118), (112, 128)):
                cell(p[0], y + p[1], False)
            for p in ((240, 72), (300, 96), (244, 122)):
                cell(p[0], y + p[1], True)
            s.arrow(222, y + 96, 158, y + 96, stroke='red', sw=3)
            cell(136, y + 92, True)
        elif i == 1:
            for p in ((74, 70), (70, 122)):
                cell(p[0], y + p[1], False)
            for p in ((120, 72, 0), (154, 96, 30), (112, 118, -20), (152, 134, 10)):
                ab(p[0], y + p[1], p[2])
            for p in ((244, 80), (298, 112)):
                cell(p[0], y + p[1], True)
        else:
            for p in ((70, 82, 0), (112, 66, 20), (92, 124, -20)):
                ab(p[0], y + p[1], p[2])
            s.arrow(136, y + 96, 226, y + 96, stroke='teal', sw=3.5)
            for p in ((262, 74), (298, 118), (250, 126)):
                s.circle(p[0], y + p[1], 15, fill='red_soft', stroke='red', sw=2.5, extra="stroke-dasharray='5 5'")
                ab(p[0] + 20, y + p[1] - 8, 60)
        s.text(366, y + 44, n, size=18.5, weight=800)
        s.lines(366, y + 74, t, size=16.5, lh=26, weight=500)
    s.footer(654, ['Anti-D works between steps 1 and 2, before she makes her own', 'antibody. Once she is sensitised it does not help.'], tone='teal')
    return s

# ------------------------------------------------ Pelvic types (Obs Ch 2)
def fig_pelvis(c):
    s = Svg(W, 790, c)
    s.title('Four pelvic inlet shapes', 'Seen from above. Sacrum at the top, pubis at the bottom.')
    data = [('Gynecoid', 'Almost round. About half of women.', 'teal', lambda a: (112 * math.cos(a), 92 * math.sin(a)), 4),
            ('Android', 'Heart-shaped, narrow in front.', 'red', None, -26),
            ('Anthropoid', 'Long front to back.', 'amber', lambda a: (78 * math.cos(a), 104 * math.sin(a)), 0),
            ('Platypelloid', 'Flat and wide.', 'amber', lambda a: (126 * math.cos(a), 62 * math.sin(a)), 0)]
    for i, (n, t, tone, f, wy) in enumerate(data):
        x, y = 20 + (i % 2) * 344, 100 + (i // 2) * 310
        card(s, x, y, 336, 298, None)
        X, Y = x + 168, y + 168
        if f:
            P = [f(k * math.pi / 40) for k in range(80)]
            P = [(X + a, Y + b + (24 * math.exp(-(a / 26) ** 2) if b < 0 else 0)) for a, b in P]
            half = f(0)[0]
            s.path(d_of(P, True), fill='fluid', stroke='bone_line', sw=13)
        else:
            half = 106
            s.path(f'M{X},{Y-52} C{X+30},{Y-92} {X+112},{Y-82} {X+108},{Y-26} C{X+102},{Y+30} {X+34},{Y+66} {X},{Y+92} C{X-34},{Y+66} {X-102},{Y+30} {X-108},{Y-26} C{X-112},{Y-82} {X-30},{Y-92} {X},{Y-52} Z', fill='fluid', stroke='bone_line', sw=13)
        s.line(X - half, Y + wy, X + half, Y + wy, stroke=tone, sw=3.5, dash='8 6')
        s.text(X, Y + wy - 10, 'back', size=15, weight=700, fill='muted', anchor='middle')
        s.text(X, Y + wy + 24, 'front', size=15, weight=700, fill='muted', anchor='middle')
        s.text(x + 20, y + 32, n, size=19, weight=800, fill=f'{tone}_ink')
        s.text(x + 20, y + 54, t, size=16, weight=600, fill='muted')
    s.footer(726, ['Dashed line: the widest side-to-side diameter. Many pelves are mixed.'])
    return s

# ------------------------------------------------ Fetal positions (Obs Ch 22)
def fig_positions(c):
    s = Svg(W, 830, c)
    s.title('Which way is the head facing?', 'What your finger feels. Symphysis at the top, her left on your right.')
    G = [('ROA', 0, 0, -45), ('OA', 1, 0, 0), ('LOA', 2, 0, 45), ('ROT', 0, 1, -90), (None, 1, 1, 0), ('LOT', 2, 1, 90), ('ROP', 0, 2, -135), ('OP', 1, 2, 180), ('LOP', 2, 2, 135)]
    for n, cx, cy, a in G:
        X, Y = 130 + cx * 230, 194 + cy * 218
        if not n:
            s.path(f'M{X-70},{Y-34} l-10,18 l20,0 Z', fill='amber', stroke='ink', sw=2)
            s.lines(X - 50, Y - 24, ['Posterior', 'fontanelle: 3 sutures'], size=14.5, lh=18, weight=700)
            s.path(f'M{X-70},{Y+16} l12,14 l-12,14 l-12,-14 Z', fill='teal', stroke='ink', sw=2)
            s.lines(X - 50, Y + 26, ['Anterior', 'fontanelle: 4 sutures'], size=14.5, lh=18, weight=700)
            continue
        s.circle(X, Y, 88, fill='panel', stroke='bone_line', sw=5)
        s.rect(X - 16, Y - 97, 32, 13, fill='bone', stroke='bone_line', sw=2, rx=5)
        s.add(f"<g transform='rotate({a} {X} {Y})'>")
        ellipse(s, X, Y, 52, 70, fill='decidua', stroke='ink', sw=2)
        s.line(X, Y - 36, X, Y + 34, stroke='bone_line', sw=3.5)
        s.path(f'M{X},{Y-36} L{X-36},{Y-50} M{X},{Y-36} L{X+36},{Y-50} M{X-46},{Y+34} L{X+46},{Y+34} M{X},{Y+34} L{X},{Y+66}', stroke='bone_line', sw=3)
        s.path(f'M{X},{Y-46} l-10,17 l20,0 Z', fill='amber', stroke='ink', sw=1.8)
        s.path(f'M{X},{Y+20} l12,14 l-12,14 l-12,-14 Z', fill='teal', stroke='ink', sw=1.8)
        s.add('</g>')
        s.text(X, Y + 112, n, size=18, weight=800, anchor='middle')
    s.footer(752, ['Find the small triangle: that is where the occiput points.', 'O = occiput, L/R = her side, A/T/P = front, side, back.'])
    return s


FIGS = {
    'fig-labour-station': fig_station, 'fig-head-diameters': fig_diameters, 'fig-spiral-arteries': fig_spiral,
    'fig-abruption-types': fig_abruption, 'fig-pph-vessel-ligation': fig_vessels, 'fig-twin-split': fig_zygosity,
    'fig-insulin-action': fig_insulin, 'fig-cerclage': fig_cerclage, 'fig-perineal-muscles': fig_perineum,
    'fig-mole-genetics': fig_mole, 'fig-cycle-tests': fig_cycle, 'fig-pcos-loop': fig_pcos,
    'fig-vaginal-support': fig_support, 'fig-endometriosis-sites': fig_endo, 'fig-cervical-cancer-stages': fig_cx,
    'fig-heart-pregnancy': fig_haemo,
    'fig-newborn-scalp': fig_scalp, 'fig-forceps-check': fig_forceps,
    'fig-brachial-plexus': fig_plexus,
    'fig-rh-disease': fig_rh,
    'fig-pelvic-types': fig_pelvis,
    'fig-fetal-positions': fig_positions,
}

if __name__ == '__main__':
    only = sys.argv[1:]
    for name, fn in FIGS.items():
        if only and name not in only:
            continue
        for suffix, pal in (('', LIGHT), ('.dark', DARK)):
            with open(os.path.join(OUT, f'{name}{suffix}.svg'), 'w', encoding='utf-8') as f:
                f.write(fn(pal).render())
        print('wrote', name)
