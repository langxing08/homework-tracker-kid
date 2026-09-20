#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Render 2 redesign proposals for Add task / Copy week / Auto-copy, desktop + mobile."""
from PIL import Image, ImageDraw, ImageFont

F = "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc"
def font(sz, bold=False):
    return ImageFont.truetype(F, sz)

BG=(250,247,242); CARD=(255,255,255); INK=(58,48,46); SUB=(117,109,101)
BORDER=(233,221,214); TERRA=(184,92,62); TERRA_DARK=(143,64,42); AMBER=(216,160,75)

W,H=2400,1700
im=Image.new('RGB',(W,H),BG)
d=ImageDraw.Draw(im)

def rr(box,r,fill=None,outline=None,width=1):
    d.rounded_rectangle(box,radius=r,fill=fill,outline=outline,width=width)

def text(x,y,s,sz=20,c=INK,bold=False,anchor='la'):
    f=font(sz)
    d.text((x,y),s,font=f,fill=c,anchor=anchor)
def pill(cx,cy,label,sz=18,fg=(255,255,255),bg=TERRA,padx=14,pady=8,bold=True):
    f=font(sz)
    tb=d.textbbox((0,0),label,font=f)
    w=tb[2]-tb[0]+padx*2; h=tb[3]-tb[1]+pady*2
    rr((cx-w/2,cy-h/2,cx+w/2,cy+h/2),h/2,fill=bg)
    d.text((cx,cy-(tb[1]+tb[3])/2),label,font=f,fill=fg,anchor='la')
    return w

# ---------- shared pieces ----------
DAYS=[("Mon",14,"2"),("Tue",15,"2"),("Wed",16,"2"),("Thu",17,"3"),("Fri",18,"2"),("Sat",19,"—"),("Sun",20,"1")]
TASKS=[("Science: Ecosystem summary worksheet","Science","4:00 PM",True),
       ("Math: Problem Set 12 (Pages 84-86)","Math","6:00 PM",False)]

def date_strip(x,y,cw,gap,sel=2,scale=1):
    for i,(d,n,cnt) in enumerate(DAYS):
        cx=x+i*(cw+gap)
        on = i==sel
        rr((cx,y,cx+cw,y+56*scale),10,fill=(TERRA if on else CARD),outline=(None if on else BORDER),width=1)
        text(cx+cw/2,y+6,d,15*scale,(255,255,255) if on else SUB,True,'ma')
        text(cx+cw/2,y+24*scale,str(n),20*scale,(255,255,255) if on else INK,True,'ma')
        text(cx+cw/2,y+44*scale,cnt+" tasks" if cnt!="—" else "empty",11*scale,(255,238,232) if on else SUB,False,'ma')

def task_rows(x,y,w,gap=10):
    for t,sub,tm,hi in TASKS:
        rr((x,y,x+w,y+52),10,fill=CARD,outline=BORDER)
        text(x+16,y+8,t,17,INK)
        text(x+16,y+30,sub+" · "+tm,13,SUB)
        if hi: pill(x+w-70,y+26,"High",12,fg=(255,255,255),bg=AMBER,padx=10,pady=4)
        text(x+w-150,y+26,"Edit  Delete",13,TERRA_DARK,False,'ma')
        y+=52+gap
    return y

def header(x,y,w,label_left,right_items):
    text(x,y,label_left,20,INK,True)
    rx=x+w
    for label in right_items:
        f=font(16); tb=d.textbbox((0,0),label,font=f)
        lw=tb[2]-tb[0]+24
        pill(rx-lw/2,y+12,label,16,fg=(58,48,46),bg=CARD,padx=12,pady=7,bold=False)
        rx-=lw+18

def form_row(x,y,w):
    hh=46
    rr((x,y,x+w,y+hh),10,fill=CARD,outline=BORDER)
    text(x+14,y+13,"Title",14,SUB)
    d.line((x+w*0.30,y+8,x+w*0.30,y+hh-8),fill=BORDER,width=1)
    text(x+w*0.30+14,y+13,"Subject",14,SUB)
    d.line((x+w*0.52,y+8,x+w*0.52,y+hh-8),fill=BORDER,width=1)
    text(x+w*0.52+14,y+13,"Date / Time",14,SUB)
    d.line((x+w*0.74,y+8,x+w*0.74,y+hh-8),fill=BORDER,width=1)
    text(x+w*0.74+14,y+13,"Priority",14,SUB)
    pill(x+w-70,y+hh/2,"Save",15,padx=14,pady=7); text(x+w-130,y+hh/2,"Cancel",14,SUB,False,'ma')

def form_col(x,y,w):
    rows=[("Title","e.g. Science: Ecosystem notes"),("Subject","Science"),("Date / Time","Oct 16 · 4:30 PM"),("Priority","Normal / Medium / High")]
    for lab,ph in rows:
        rr((x,y,x+w,y+40),8,fill=CARD,outline=BORDER)
        text(x+12,y+11,lab,13,SUB)
        text(x+110,y+11,ph,13,INK)
        y+=48
    pill(x+60,y+22,"Save",15,padx=18,pady=8); text(x+160,y+22,"Cancel",14,SUB,False,'ma')
    y+=44
    return y

# ================= PROPOSAL 1 =================
def proposal1_desk(x0,y0):
    w=920
    d.rectangle((x0,y0,x0+w,y0+760),fill=BG)
    header(x0,y0,w,"<  Week of Oct 14 – 20, 2024  >",["Maya · Grade 5","Progress","Plan tasks"])
    y=y0+52
    date_strip(x0,y,116,10)
    y+=80
    # add task ghost row
    rr((x0,y,x0+w,y+50),10,fill=(255,252,250),outline=TERRA,width=2)
    text(x0+24,y+25,"＋  Add task",18,TERRA_DARK,False,'ma')
    y+=62
    form_row(x0,y,w)
    y+=56+46
    text(x0,y,"Today · 2 tasks",15,SUB); y+=10
    y=task_rows(x0,y,w)
    y+=26
    # week actions at bottom, subtle
    rr((x0,y,x0+w,y+56),10,fill=CARD,outline=BORDER)
    text(x0+18,y+28,"Copy Oct 14–20 → next week",15,INK,False,'ma')
    pill(x0+w-330,y+28,"Copy now",14,padx=14,pady=7)
    text(x0+w-210,y+28,"Auto-copy weekly",14,SUB,False,'ma')
    d.ellipse((x0+w-84,y+21,x0+w-68,y+37),fill=BORDER)
    d.ellipse((x0+w-82,y+23,x0+w-76,y+29),fill=CARD)

def proposal1_mob(x0,y0):
    w=300
    header(x0,y0,w,"< Oct 14–20 >",["Maya"])
    y=y0+44
    # two-row strip
    for r in range(2):
        for i in range(4 if r==0 else 3):
            idx=r*4+i
            if idx>6: break
            dd,nn,cnt=DAYS[idx]
            cw=68; cx=x0+i*(cw+9)
            on=idx==2
            rr((cx,y,cx+cw,y+50),10,fill=(TERRA if on else CARD),outline=(None if on else BORDER))
            text(cx+cw/2,y+5,dd,12,(255,255,255) if on else SUB,True,'ma')
            text(cx+cw/2,y+21,str(nn),16,(255,255,255) if on else INK,True,'ma')
            text(cx+cw/2,y+39,(cnt+" tasks" if cnt!="—" else "empty"),9,(255,238,232) if on else SUB,False,'ma')
        y+=56
    rr((x0,y,x0+w,y+46),10,fill=(255,252,250),outline=TERRA,width=2)
    text(x0+w/2,y+23,"＋  Add task",16,TERRA_DARK,False,'ma')
    y+=58
    y=form_col(x0,y,w)
    y=task_rows(x0,y,w)
    y+=22
    rr((x0,y,x0+w,y+76),10,fill=CARD,outline=BORDER)
    text(x0+w/2,y+20,"Copy this week → next week",13,INK,False,'ma')
    pill(x0+w/2-70,y+48,"Copy now",13,padx=16,pady=6)
    text(x0+w/2+40,y+48,"Auto-copy weekly",12,SUB,False,'ma')
    d.ellipse((x0+w/2+108,y+42,x0+w/2+124,y+58),fill=BORDER)
    d.ellipse((x0+w/2+110,y+44,x0+w/2+116,y+50),fill=CARD)

# ================= PROPOSAL 2 =================
def proposal2_desk(x0,y0):
    w=920
    header(x0,y0,w,"<  Week of Oct 14 – 20, 2024  >",["Maya · Grade 5","Progress","Plan tasks"])
    y=y0+52
    # left: week column
    lw=280
    text(x0,y+4,"THIS WEEK",13,SUB)
    for i,(dd,nn,cnt) in enumerate(DAYS):
        on=i==2
        rr((x0,y+24+i*58,x0+lw,y+24+(i+1)*58-8),10,fill=(TERRA if on else CARD),outline=(None if on else BORDER))
        text(x0+18,y+24+i*58+8,f"{dd} {nn}",17,(255,255,255) if on else INK,True)
        text(x0+lw-16,y+24+i*58+12,(cnt+" tasks" if cnt!="—" else "—"),12,(255,238,232) if on else SUB,False,'ra')
    yy=y+24+7*58+14
    rr((x0,yy,x0+lw,yy+118),10,fill=CARD,outline=BORDER)
    text(x0+16,yy+12,"Copy week",15,INK,True)
    text(x0+16,yy+32,"Oct 14–20 → Oct 21–27",12,SUB)
    pill(x0+lw-64,yy+58,"Copy now",13,padx=12,pady=6)
    text(x0+16,yy+84,"Auto-copy weekly",13,INK)
    d.ellipse((x0+150,yy+78,x0+178,yy+106),fill=TERRA)
    d.ellipse((x0+168,yy+86,x0+174,yy+92),fill=CARD)
    # right: day list
    rx=x0+lw+28; rw=w-lw-28
    rr((rx,y,rx+rw,y+50),10,fill=(255,252,250),outline=TERRA,width=2)
    text(rx+20,y+25,"＋  Add task to Wed, Oct 16",17,TERRA_DARK,False,'ma')
    y2=y+62
    form_row(rx,y2,rw)
    y2+=54+46
    y2=task_rows(rx,y2,rw)

def proposal2_mob(x0,y0):
    w=300
    header(x0,y0,w,"< Oct 14–20 >",["Maya"])
    y=y0+44
    for r in range(2):
        for i in range(4 if r==0 else 3):
            idx=r*4+i
            if idx>6: break
            dd,nn,cnt=DAYS[idx]
            cw=68; cx=x0+i*(cw+9)
            on=idx==2
            rr((cx,y,cx+cw,y+50),10,fill=(TERRA if on else CARD),outline=(None if on else BORDER))
            text(cx+cw/2,y+5,dd,12,(255,255,255) if on else SUB,True,'ma')
            text(cx+cw/2,y+21,str(nn),16,(255,255,255) if on else INK,True,'ma')
            text(cx+cw/2,y+39,(cnt+" tasks" if cnt!="—" else "empty"),9,(255,238,232) if on else SUB,False,'ma')
        y+=56
    # copy card directly under strip (per-week home)
    rr((x0,y,x0+w,y+92),10,fill=CARD,outline=BORDER)
    text(x0+w/2,y+16,"Copy Oct 14–20 → next week",13,INK,False,'ma')
    pill(x0+w/2-70,y+46,"Copy now",13,padx=16,pady=6)
    text(x0+w/2+40,y+46,"Auto-copy weekly",12,SUB,False,'ma')
    d.ellipse((x0+w/2+108,y+40,x0+w/2+124,y+56),fill=BORDER)
    d.ellipse((x0+w/2+110,y+42,x0+w/2+116,y+48),fill=CARD)
    y+=104
    rr((x0,y,x0+w,y+46),10,fill=(255,252,250),outline=TERRA,width=2)
    text(x0+w/2,y+23,"＋  Add task",16,TERRA_DARK,False,'ma')
    y+=58
    y=form_col(x0,y,w)
    y=task_rows(x0,y,w)

# ================= PROPOSAL 3 (desktop: week column right, copy card top) =================
def proposal3_desk(x0,y0):
    w=920
    lw=280
    # left: day list
    header(x0,y0,w-lw-28,"<  Week of Oct 14 – 20, 2024  >",["Maya · Grade 5"])
    y=y0+52
    rx=x0; rw=w-lw-28
    rr((rx,y,rx+rw,y+50),10,fill=(255,252,250),outline=TERRA,width=2)
    text(rx+20,y+25,"＋  Add task to Wed, Oct 16",17,TERRA_DARK,False,'ma')
    y2=y+62
    form_row(rx,y2,rw)
    y2+=54+46
    y2=task_rows(rx,y2,rw)
    # right: week column
    wx=x0+rw+28
    # copy card FIRST (top of week column = highly visible)
    rr((wx,y,wx+lw,y+150),12,fill=CARD,outline=TERRA,width=2)
    text(wx+16,y+12,"Copy week  ✦",15,TERRA_DARK,True)
    text(wx+16,y+34,"Oct 14–20 → Oct 21–27",12,SUB)
    pill(wx+lw-64,y+62,"Copy now",13,padx=12,pady=6)
    d.line((wx+14,y+86,wx+lw-14,y+86),fill=BORDER,width=1)
    text(wx+16,y+98,"Auto-copy weekly",14,INK)
    text(wx+16,y+118,"every Sunday",11,SUB)
    d.ellipse((wx+lw-64,y+96,wx+lw-36,y+124),fill=TERRA)
    d.ellipse((wx+lw-46,y+104,wx+lw-40,y+110),fill=CARD)
    # days under copy card
    yy=y+164
    text(wx,yy,"THIS WEEK",13,SUB); yy+=18
    for i,(dd,nn,cnt) in enumerate(DAYS):
        on=i==2
        rr((wx,yy+i*54,wx+lw,yy+(i+1)*54-8),10,fill=(TERRA if on else CARD),outline=(None if on else BORDER))
        text(wx+16,yy+i*54+8,f"{dd} {nn}",16,(255,255,255) if on else INK,True)
        text(wx+lw-14,yy+i*54+12,(cnt+" tasks" if cnt!="—" else "—"),12,(255,238,232) if on else SUB,False,'ra')

def proposal3_mob(x0,y0):
    w=300
    header(x0,y0,w,"< Oct 14–20 >",["Maya"])
    y=y0+44
    # copy banner directly under header (top = most visible)
    rr((x0,y,x0+w,y+112),12,fill=CARD,outline=TERRA,width=2)
    text(x0+14,y+12,"Copy week  ✦",14,TERRA_DARK,True)
    text(x0+14,y+32,"Oct 14–20 → Oct 21–27",11,SUB)
    pill(x0+w/2-70,y+58,"Copy now",13,padx=16,pady=6)
    text(x0+w/2+44,y+58,"Auto-copy weekly",12,INK,False,'ma')
    d.ellipse((x0+w/2+128,y+50,x0+w/2+156,y+78),fill=TERRA)
    d.ellipse((x0+w/2+146,y+58,x0+w/2+152,y+64),fill=CARD)
    y+=124
    for r in range(2):
        for i in range(4 if r==0 else 3):
            idx=r*4+i
            if idx>6: break
            dd,nn,cnt=DAYS[idx]
            cw=68; cx=x0+i*(cw+9)
            on=idx==2
            rr((cx,y,cx+cw,y+50),10,fill=(TERRA if on else CARD),outline=(None if on else BORDER))
            text(cx+cw/2,y+5,dd,12,(255,255,255) if on else SUB,True,'ma')
            text(cx+cw/2,y+21,str(nn),16,(255,255,255) if on else INK,True,'ma')
            text(cx+cw/2,y+39,(cnt+" tasks" if cnt!="—" else "empty"),9,(255,238,232) if on else SUB,False,'ma')
        y+=56
    rr((x0,y,x0+w,y+46),10,fill=(255,252,250),outline=TERRA,width=2)
    text(x0+w/2,y+23,"＋  Add task",16,TERRA_DARK,False,'ma')
    y+=58
    y=form_col(x0,y,w)
    y=task_rows(x0,y,w)

# ---------- layout canvas ----------
text(120,50,"PROPOSAL 3 (NEW) — Week column on the RIGHT, Copy card at its TOP (always visible, no scrolling)",26,INK,True)
text(120,86,"Desktop: day list left · week column right, led by the highlighted Copy week card (manual + auto in one place, first thing seen).  Mobile: copy banner sits directly under the header, above the date strip.",15,SUB)
proposal3_desk(120,130)
proposal3_mob(1240,130)

text(120,950,"PROPOSAL 1 — Add on top · Copy at bottom (week actions live with the week)",26,INK,True)
text(120,986,"Add task = day-level action → stays at top of the day list.  Copy/Auto-copy = week-level action → bottom of the week's content, out of the daily path.",15,SUB)
proposal1_desk(120,1030)
text(1240,1030,"Mobile",15,SUB,True)
proposal1_mob(1240,1070)

im.save('/root/projects/homework-tracker-for-kids/design/parent-plan-options/copy-add-redesign-options.png')
print('saved')
