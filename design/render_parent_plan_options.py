from PIL import Image, ImageDraw, ImageFont
import glob
from pathlib import Path

# ---------- fonts ----------
CJK = None
for pat in ['/usr/share/fonts/**/*CJK*.ttc', '/usr/share/fonts/**/*CJK*.ttf',
            '/usr/share/fonts/**/*wqy*.ttc', '/usr/share/fonts/**/*SourceHan*',
            '/usr/share/fonts/**/*NotoSansSC*', '/usr/share/fonts/**/*NotoSerifCJK*']:
    hits = sorted(glob.glob(pat, recursive=True))
    if hits:
        CJK = hits[0]
        break
LAT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
LATB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def FL(s, b=False):
    return ImageFont.truetype(LATB if b else LAT, s)

def FA(s, b=False):
    return ImageFont.truetype(CJK if CJK else (LATB if b else LAT), s)

def T(zh, en):
    return zh if CJK else en

# ---------- hearth tokens ----------
BG = '#FAF7F2'; SURF = '#FFFFFF'; PRIM = '#B85C3E'; PRIMD = '#8F402A'
TX = '#3A302E'; MUT = '#756D65'; BOR = '#E9DDD6'; GOLD = '#D8A04B'
SOFT = '#FFF8F3'; GREEN = '#387A5A'; CHIP = '#F4EFEA'; LINE = '#EFE6DF'

# ---------- primitives ----------
def rr(d, box, r, fill=None, outline=None, w=1):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=w)

def tx(d, xy, s, font, fill, anchor='la'):
    d.text(xy, s, font=font, fill=fill, anchor=anchor)

def fit(d, s, font, maxw):
    if d.textlength(s, font=font) <= maxw:
        return s
    while s and d.textlength(s + '…', font=font) > maxw:
        s = s[:-1]
    return s + '…'

def pill(d, box, label, font, bg, fg, outline=None):
    rr(d, box, 7, bg, outline)
    tx(d, ((box[0] + box[2]) / 2, (box[1] + box[3]) / 2), label, font, fg, 'mm')

def dot(d, cx, cy, r, color):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=color)

# ---------- shared chrome ----------
def desktop_chrome(d, x0, y0, W):
    tx(d, (x0 + 24, y0 + 14), 'Hearth', FL(19, True), TX)
    tx(d, (x0 + 24, y0 + 39), 'HOMEWORK TRACKER', FL(9), MUT)
    right = x0 + W - 24
    tx(d, (right, y0 + 20), 'Settings', FL(11), MUT, 'ra')
    rr(d, (right - 86 - 156, y0 + 10, right - 86, y0 + 42), 8, '#FBF6F1', BOR)
    tx(d, (right - 86 - 148, y0 + 20), 'Maya (Grade 5)  v', FL(11), TX)
    # tabs
    tx(d, (x0 + 24, y0 + 58), 'Plan tasks', FL(13, True), TX)
    rr(d, (x0 + 24, y0 + 80, x0 + 96, y0 + 82), 1, PRIM)
    tx(d, (x0 + 118, y0 + 58), 'Progress', FL(13), MUT)
    # week bar
    rr(d, (x0 + 20, y0 + 92, x0 + W - 20, y0 + 142), 10, '#FBF6F1', BOR)
    tx(d, (x0 + 38, y0 + 104), '‹', FL(17), MUT)
    tx(d, (x0 + 62, y0 + 106), 'Week of Oct 14 – Oct 20, 2024', FL(13, True), TX)
    tx(d, (x0 + 300, y0 + 108), 'Current week', FL(10), MUT)
    tx(d, (x0 + 420, y0 + 104), '›', FL(17), MUT)
    pill(d, (x0 + W - 138, y0 + 100, x0 + W - 32, y0 + 134), '+  Add task', FL(12, True), PRIM, '#FFFFFF')
    # copy strip
    tx(d, (x0 + 24, y0 + 158), 'Copy this week to next week', FL(11, True), TX)
    pill(d, (x0 + 236, y0 + 154, x0 + 320, y0 + 181), 'Copy now', FL(10, True), None, PRIM, BOR)
    tx(d, (x0 + W - 300, y0 + 158), 'Auto-copy weekly', FL(11, True), TX)
    rr(d, (x0 + W - 84, y0 + 154, x0 + W - 24, y0 + 181), 13, '#E9DDD6')
    dot(d, x0 + W - 72, y0 + 167, 9, '#FFFFFF')
    return y0 + 198

def mobile_chrome(d, x0, y0, W):
    tx(d, (x0 + 16, y0 + 12), 'Hearth', FL(15, True), TX)
    tx(d, (x0 + W - 16, y0 + 16), 'Maya  v', FL(11), TX, 'ra')
    tx(d, (x0 + 16, y0 + 40), 'Plan tasks', FL(12, True), TX)
    rr(d, (x0 + 16, y0 + 58, x0 + 78, y0 + 60), 1, PRIM)
    tx(d, (x0 + 96, y0 + 40), 'Progress', FL(12), MUT)
    rr(d, (x0 + 12, y0 + 70, x0 + W - 12, y0 + 112), 9, '#FBF6F1', BOR)
    tx(d, (x0 + 26, y0 + 82), 'Week of Oct 14 – 20', FL(11, True), TX)
    tx(d, (x0 + 30, y0 + 98), '‹  prev        next  ›', FL(9), MUT)
    pill(d, (x0 + W - 78, y0 + 78, x0 + W - 22, y0 + 106), '+ Add', FL(10, True), PRIM, '#FFFFFF')
    rx = x0 + 16
    rr(d, (x0 + 12, y0 + 120, x0 + W - 12, y0 + 150), 9, '#FBF6F1', BOR)
    tx(d, (x0 + 24, y0 + 129), 'Copy this week → next', FL(9, True), TX)
    rr(d, (x0 + W - 34, y0 + 126, x0 + W - 20, y0 + 144), 7, '#E9DDD6')
    return y0 + 162

def frame(d, x0, y0, W, H):
    rr(d, (x0, y0, x0 + W, y0 + H), 16, SURF, BOR, 2)

# ---------- option A: 7-column week grid ----------
A_DAYS = [('Mon', '14', [('Math worksheet', 'Math · Homework', 'High', 0), ('English reading', 'English · Homework', 'Normal', 0)]),
          ('Tue', '15', [('Science worksheet', 'Science · Homework', 'Normal', 0)]),
          ('Wed', '16', [('Social studies', 'History · Homework', 'High', 0), ('Spelling practice', 'English · Homework', 'Low', 0)]),
          ('Thu', '17', [('Reading response', 'English · Homework', 'Normal', 0)]),
          ('Fri', '18', [('History notes', 'History · Homework', 'Normal', 0), ('Swim class', 'Class · 4:30 PM', 'Normal', 1)]),
          ('Sat', '19', []),
          ('Sun', '20', [])]

def body_A(d, x0, y0, W):
    by = y0 + 198; bx = x0 + 20; bw = W - 40; gap = 8
    cw = (bw - 6 * gap) / 7
    for i, (day, num, tasks) in enumerate(A_DAYS):
        cx = bx + i * (cw + gap)
        rr(d, (cx, by, cx + cw, by + 28), 6, CHIP, LINE)
        tx(d, (cx + cw / 2, by + 8), f'{day} {num}', FL(11, True), TX, 'ma')
        y = by + 36
        if not tasks:
            tx(d, (cx + 8, y + 6), 'No tasks', FL(9), MUT)
        for title, meta, pri, done in tasks:
            rr(d, (cx, y, cx + cw, y + 86), 8, SURF if not done else '#F7FBFA', BOR)
            tx(d, (cx + 9, y + 9), fit(d, title, FL(10, True), cw - 18), FL(10, True), TX if not done else GREEN)
            tx(d, (cx + 9, y + 27), fit(d, meta, FL(8), cw - 18), FL(8), MUT)
            dot(d, cx + 12, y + 48, 3, GOLD if pri == 'High' else (PRIM if pri == 'Normal' else MUT))
            tx(d, (cx + 20, y + 43), pri, FL(8), MUT)
            tx(d, (cx + 9, y + 62), 'Completed by Maya' if done else 'Pending', FL(8), GREEN if done else MUT)
            tx(d, (cx + 9, y + 73), 'Edit   Delete' if not done else 'Read only', FL(8), MUT)
            y += 94

def mobile_A(d, x0, y0, W):
    by = y0 + 172; bx = x0 + 14; bw = W - 28
    for i, (day, num) in enumerate([('Mon 14', 2), ('Tue 15', 1), ('Wed 16', 2), ('Thu 17', 1)]):
        cw = 66; cx = bx + i * (cw + 6)
        sel = (i == 0)
        rr(d, (cx, by, cx + cw, by + 40), 8, PRIM if sel else SURF, None if sel else BOR)
        tx(d, (cx + cw / 2, by + 8), day, FL(10, True), '#FFFFFF' if sel else TX, 'ma')
        tx(d, (cx + cw / 2, by + 24), f'{num} tasks', FL(8), '#FFFFFF' if sel else MUT, 'ma')
    tx(d, (bx, by + 50), 'Swipe for other days  →', FL(9), MUT)
    y = by + 70
    for title, meta, pri, done in A_DAYS[0][2]:
        rr(d, (bx, y, bx + bw, y + 84), 9, SURF, BOR)
        tx(d, (bx + 12, y + 11), title, FL(11, True), TX)
        tx(d, (bx + 12, y + 30), meta, FL(9), MUT)
        tx(d, (bx + 12, y + 50), pri + ' priority', FL(9), MUT)
        tx(d, (bx + 12, y + 66), 'Edit   Delete', FL(9), PRIM)
        y += 92

# ---------- option B: vertical list grouped by day ----------
B_SECTIONS = [('Monday, Oct 14', [('Math worksheet', 'Math · Homework · 4:00 PM', 'Medium'),
                                  ('English reading', 'English · Homework', 'Normal')]),
              ('Tuesday, Oct 15', [('Science worksheet', 'Science · Homework', 'Normal')]),
              ('Wednesday, Oct 16', [('Social studies', 'History · Homework', 'High'),
                                     ('Spelling practice', 'English · Homework', 'Low')]),
              ('Thursday, Oct 17', [('Reading response', 'English · Homework · 6:00 PM', 'Medium')]),
              ('Friday, Oct 18', [('History notes', 'History · Homework', 'Normal')]),
              ('Weekend, Oct 19–20', [('Science fair outline', 'Science · Homework', 'High')])]

def body_B(d, x0, y0, W):
    by = y0 + 198; bx = x0 + 24; bw = W - 48
    y = by
    for day, tasks in B_SECTIONS:
        tx(d, (bx, y + 6), day, FL(12, True), TX)
        tx(d, (bx + bw, y + 8), f'{len(tasks)} task' + ('s' if len(tasks) > 1 else ''), FL(10), MUT, 'ra')
        y += 28
        for title, meta, pri in tasks:
            rr(d, (bx, y, bx + bw, y + 46), 8, SURF, BOR)
            tx(d, (bx + 14, y + 8), fit(d, title, FL(13, True), bw - 260), FL(13, True), TX)
            tx(d, (bx + 14, y + 27), meta, FL(10), MUT)
            dot(d, bx + bw - 196, y + 22, 3, GOLD if pri == 'High' else PRIM)
            tx(d, (bx + bw - 188, y + 17), pri, FL(10), MUT)
            tx(d, (bx + bw - 74, y + 16), 'Edit', FL(11, True), PRIM)
            tx(d, (bx + bw - 30, y + 16), 'Del', FL(11, True), MUT)
            y += 52
    tx(d, (bx, y + 6), 'Completed tasks and overdue tasks are read-only.', FL(10), MUT)

def mobile_B(d, x0, y0, W):
    by = y0 + 172; bx = x0 + 14; bw = W - 28
    y = by
    for day, tasks in [B_SECTIONS[0], B_SECTIONS[1], B_SECTIONS[2]]:
        tx(d, (bx, y + 2), day, FL(11, True), TX)
        tx(d, (bx + bw, y + 4), f'{len(tasks)}', FL(9), MUT, 'ra')
        y += 24
        for title, meta, pri in tasks[:1] if day != 'Monday, Oct 14' else tasks:
            rr(d, (bx, y, bx + bw, y + 56), 9, SURF, BOR)
            tx(d, (bx + 12, y + 9), fit(d, title, FL(11, True), bw - 24), FL(11, True), TX)
            tx(d, (bx + 12, y + 29), fit(d, meta, FL(9), bw - 90), FL(9), MUT)
            tx(d, (bx + 12, y + 42), 'Edit     Delete', FL(9), PRIM)
            y += 62
    tx(d, (bx, y + 4), 'Scroll for the rest of the week', FL(9), MUT)

# ---------- option C: day chips + focus list + inline form ----------
C_DAYS = [('Mon', '14', 2), ('Tue', '15', 1), ('Wed', '16', 2), ('Thu', '17', 1), ('Fri', '18', 1), ('Sat', '19', 0), ('Sun', '20', 0)]

def body_C(d, x0, y0, W):
    by = y0 + 198; bx = x0 + 20; bw = W - 40; gap = 8
    cw = (bw - 6 * gap) / 7
    for i, (day, num, n) in enumerate(C_DAYS):
        cx = bx + i * (cw + gap)
        sel = (day == 'Wed')
        rr(d, (cx, by, cx + cw, by + 54), 9, PRIM if sel else SURF, None if sel else BOR)
        tx(d, (cx + cw / 2, by + 10), f'{day} {num}', FL(12, True), '#FFFFFF' if sel else TX, 'ma')
        tx(d, (cx + cw / 2, by + 32), f'{n} tasks' if n else 'Empty', FL(9), '#FFF3EE' if sel else MUT, 'ma')
    y = by + 74
    tx(d, (bx, y), 'Wednesday, Oct 16', FL(14, True), TX)
    tx(d, (bx + bw, y + 2), '2 tasks · 1 high priority', FL(10), MUT, 'ra')
    y += 28
    for title, meta in [('Social studies', 'History · Homework · 5:00 PM'), ('Spelling practice', 'English · Homework')]:
        rr(d, (bx, y, bx + bw, y + 50), 8, SURF, BOR)
        tx(d, (bx + 14, y + 9), title, FL(13, True), TX)
        tx(d, (bx + 14, y + 29), meta, FL(10), MUT)
        tx(d, (bx + bw - 74, y + 18), 'Edit', FL(11, True), PRIM)
        tx(d, (bx + bw - 30, y + 18), 'Del', FL(11, True), MUT)
        y += 58
    y += 6
    rr(d, (bx, y, bx + bw, y + 152), 10, '#FDFAF7', BOR)
    tx(d, (bx + 16, y + 12), 'New task for Wednesday, Oct 16', FL(12, True), TX)
    fx = bx + 16; fw = bw - 32
    w1 = fw * 0.40; w2 = fw * 0.18; w3 = fw * 0.20; w4 = fw * 0.18
    fields = [('Title', w1, 'Social studies review'), ('Subject', w2, 'History'), ('Date', w3, 'Oct 16'), ('Priority', w4, 'Medium')]
    fx0 = fx
    for label, fwid, val in fields:
        tx(d, (fx0, y + 42), label, FL(10, True), MUT)
        box = (fx0, y + 60, fx0 + fwid - 12, y + 92)
        rr(d, box, 7, SURF, BOR)
        tx(d, (fx0 + 10, y + 70), fit(d, val, FL(11), fwid - 32), FL(11), TX)
        fx0 += fwid
    pill(d, (fx + 0 + fw - 236, y + 108, fx + fw - 118, y + 140), 'Save task', FL(11, True), PRIM, '#FFFFFF')
    pill(d, (fx + fw - 106, y + 108, fx + fw, y + 140), 'Cancel', FL(11, True), None, PRIM, BOR)
    tx(d, (fx, y + 112), 'Task appears on the child side right away.', FL(10), MUT)

def mobile_C(d, x0, y0, W):
    by = y0 + 172; bx = x0 + 14; bw = W - 28
    # Show all seven days in a two-row week selector; the selected day remains Wednesday.
    cw = (bw - 3 * 6) / 4
    for i, (day, num, n) in enumerate(C_DAYS):
        row, col = divmod(i, 4)
        cx = bx + col * (cw + 6)
        cy = by + row * 50
        sel = (i == 2)
        rr(d, (cx, cy, cx + cw, cy + 42), 8, PRIM if sel else SURF, None if sel else BOR)
        tx(d, (cx + cw / 2, cy + 7), f'{day} {num}', FL(9, True), '#FFFFFF' if sel else TX, 'ma')
        tx(d, (cx + cw / 2, cy + 25), f'{n} task' if n else 'Empty', FL(8), '#FFF3EE' if sel else MUT, 'ma')
    y = by + 114
    tx(d, (bx, y), 'Wednesday, Oct 16', FL(11, True), TX)
    y += 22
    rr(d, (bx, y, bx + bw, y + 54), 9, SURF, BOR)
    tx(d, (bx + 12, y + 9), 'Social studies', FL(11, True), TX)
    tx(d, (bx + 12, y + 29), 'History · 5:00 PM', FL(9), MUT)
    tx(d, (bx + 12, y + 42), 'Edit     Delete', FL(9), PRIM)
    y += 62
    rr(d, (bx, y, bx + bw, y + 44), 9, SURF, BOR)
    tx(d, (bx + 12, y + 9), 'Spelling practice', FL(11, True), TX)
    tx(d, (bx + 12, y + 29), 'English · Homework', FL(9), MUT)
    y += 54
    pill(d, (bx, y, bx + bw, y + 42), '+  Add task', FL(11, True), PRIM, '#FFFFFF')

# ---------- option D: collapsed week rows with one expanded ----------
D_ROWS = [('Monday, Oct 14', 2, None),
          ('Tuesday, Oct 15', 1, None),
          ('Wednesday, Oct 16', 2, [('Social studies', 'History · Homework · 5:00 PM'), ('Spelling practice', 'English · Homework')]),
          ('Thursday, Oct 17', 1, None),
          ('Friday, Oct 18', 1, None),
          ('Weekend, Oct 19–20', 1, None)]

def body_D(d, x0, y0, W):
    by = y0 + 198; bx = x0 + 24; bw = W - 48
    y = by
    for day, n, tasks in D_ROWS:
        expanded = tasks is not None
        rr(d, (bx, y, bx + bw, y + (48 if not expanded else 48 + 52 * len(tasks))), 9,
           SOFT if expanded else SURF, BOR)
        tx(d, (bx + 14, y + 16), day, FL(13, True), TX)
        tx(d, (bx + bw - 30, y + 18), f'{n} task' + ('s' if n > 1 else ''), FL(11), MUT, 'ra')
        tx(d, (bx + bw - 12, y + 16), '⌄' if expanded else '›', FL(13), PRIM if expanded else MUT, 'ra')
        yy = y + 48
        if expanded:
            for title, meta in tasks:
                rr(d, (bx + 12, yy, bx + bw - 12, yy + 44), 8, SURF, LINE)
                tx(d, (bx + 24, yy + 8), title, FL(12, True), TX)
                tx(d, (bx + 24, yy + 26), meta, FL(10), MUT)
                tx(d, (bx + bw - 24, yy + 14), 'Edit', FL(11, True), PRIM, 'ra')
                yy += 52
        y += (48 if not expanded else 48 + 52 * len(tasks)) + 8
    tx(d, (bx, y + 4), 'Collapsed days show only the count. Click a day to plan it.', FL(10), MUT)

def mobile_D(d, x0, y0, W):
    by = y0 + 172; bx = x0 + 14; bw = W - 28
    y = by
    for day, n, tasks in D_ROWS[:5]:
        expanded = tasks is not None
        rr(d, (bx, y, bx + bw, y + (44 if not expanded else 44 + 48 * len(tasks))), 9,
           SOFT if expanded else SURF, BOR)
        tx(d, (bx + 12, y + 14), fit(d, day, FL(11, True), bw - 80), FL(11, True), TX)
        tx(d, (bx + bw - 10, y + 15), ('⌄' if expanded else '›'), FL(11), PRIM if expanded else MUT, 'ra')
        yy = y + 44
        if expanded:
            for title, meta in tasks:
                rr(d, (bx + 10, yy, bx + bw - 10, yy + 40), 8, SURF, LINE)
                tx(d, (bx + 20, yy + 7), title, FL(10, True), TX)
                tx(d, (bx + 20, yy + 23), fit(d, meta, FL(8), bw - 40), FL(8), MUT)
                yy += 48
        y += (44 if not expanded else 44 + 48 * len(tasks)) + 6

# ---------- compose ----------
OUT = Path('/root/projects/homework-tracker-for-kids/design/parent-plan-options')
OUT.mkdir(parents=True, exist_ok=True)

OPTIONS = [
    ('A', T('方案 A · 7 列周网格', 'Option A · 7-day week grid'),
     T('一屏看全周，信息密度最高；手机上需要横向滑动', 'All seven days at once; highest density; mobile needs horizontal swipe'),
     body_A, mobile_A),
    ('B', T('方案 B · 按天纵向列表', 'Option B · Vertical list by day'),
     T('一天一段，从上往下读；手机上最自然，桌面端偏长', 'Day by day in one column; most natural on mobile'),
     body_B, mobile_B),
    ('C', T('方案 C · 日期条 + 单日焦点 + 内嵌表单', 'Option C · Day strip + focused day + inline form'),
     T('一次只处理一天，新建任务不跳页；改到别的天要先切日期', 'One day at a time with an inline create form'),
     body_C, mobile_C),
    ('D', T('方案 D · 折叠周列表，按需展开', 'Option D · Collapsed week rows, expand on demand'),
     T('默认只显示每天几项任务，点开某天才看到详细列表', 'Default shows only counts; open a day to see its tasks'),
     body_D, mobile_D),
]

for letter, title, note, body_fn, mob_fn in OPTIONS:
    W, H = 1440, 960
    im = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(im)
    # heading
    rr(d, (30, 26, 74, 70), 12, PRIM)
    tx(d, (52, 36), letter, FA(22, True), '#FFFFFF', 'ma')
    tx(d, (88, 30), title, FA(26, True), TX)
    tx(d, (88, 68), note, FA(15), MUT)
    # desktop mockup
    frame(d, 30, 112, 1040, 800)
    by = desktop_chrome(d, 30, 112, 1040)
    body_fn(d, 30, 112, 1040)
    tx(d, (1040, 922), T('桌面端', 'Desktop'), FA(14, True), TX, 'ra')
    # mobile mockup
    frame(d, 1104, 112, 320, 680)
    mobile_chrome(d, 1104, 112, 320)
    mob_fn(d, 1104, 112, 320)
    tx(d, (1424, 806), T('手机端', 'Mobile'), FA(14, True), TX, 'ra')
    tx(d, (30, 928), T('交互选型预览 · 仅用于确认任务安排方式，未应用到正式页面', 'Interaction option preview - not applied to production pages'), FA(13), MUT)
    p = OUT / f'plan-option-{letter.lower()}.png'
    im.save(p)
    print(p)

print('CJK font:', CJK)
