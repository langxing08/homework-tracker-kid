#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Proposal 4: desktop = date/week column LEFT (reading order), copy card at its top;
mobile = copy banner after date strip. Rethink from product principles."""
from PIL import Image, ImageDraw, ImageFont

F = "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc"
def font(sz): return ImageFont.truetype(F, sz)

BG=(250,247,242); CARD=(255,255,255); INK=(58,48,46); SUB=(117,109,101)
BORDER=(233,221,214); TERRA=(184,92,62); TERRA_DARK=(143,64,42); AMBER=(216,160,75)

W,H=2400,1750
im=Image.new('RGB',(W,H),BG)
d=ImageDraw.Draw(im)

def rr(box,r,fill=None,outline=None,width=1):
    d.rounded_rectangle(box,radius=r,fill=fill,outline=outline,width=width)

def text(x,y,s,sz=20,c=INK,bold=False,anchor='la'):
    d.text((x,y),s,font=font(sz),fill=c,anchor=anchor)

def pill(cx,cy,label,sz=18,fg=(255,255,255),bg=TERRA,padx=14,pady=8):
    f=font(sz); tb=d.textbbox((0,0),label,font=f)
    w=tb[2]-tb[0]+padx*2; h=tb[3]-tb[1]+pady*2
    rr((cx-w/2,cy-h/2,cx+w/2,cy+h/2),h/2,fill=bg)
    d.text((cx,cy-(tb[1]+tb[3])/2),label,font=f,fill=fg,anchor='la')

def toggle(on,cx,cy):
    d.ellipse((cx,cy,cx+30,cy+18),fill=(TERRA if on else BORDER))
    if on: d.ellipse((cx+14,cy+2,cx+22,cy+10),fill=CARD)
    else:  d.ellipse((cx+2,cy+2,cx+10,cy+10),fill=CARD)

DAYS=[("Mon",14,"2"),("Tue",15,"2"),("Wed",16,"2"),("Thu",17,"3"),("Fri",18,"2"),("Sat",19,"—"),("Sun",20,"1")]
TASKS=[("Science: Ecosystem summary worksheet","Science","4:00 PM",True),
       ("Math: Problem Set 12 (Pages 84-86)","Math","6:00 PM",False)]

def task_rows(x,y,w,gap=10):
    for t,sub,tm,hi in TASKS:
        rr((x,y,x+w,y+52),10,fill=CARD,outline=BORDER)
        text(x+16,y+8,t,17,INK)
        text(x+16,y+30,sub+" · "+tm,13,SUB)
        if hi: pill(x+w-70,y+26,"High",12,fg=(255,255,255),bg=AMBER,padx=10,pady=4)
        text(x+w-150,y+26,"Edit  Delete",13,TERRA_DARK,False,'ma')
        y+=52+gap
    return y

def header(x,y,w,left,right_items):
    text(x,y,left,20,INK,True)
    rx=x+w
    for label in right_items:
        f=font(16); tb=d.textbbox((0,0),label,font=f)
        lw=tb[2]-tb[0]+24
        pill(rx-lw/2,y+12,label,16,fg=INK,bg=CARD,padx=12,pady=7)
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
    for lab,ph in [("Title","e.g. Science: Ecosystem notes"),("Subject","Science"),("Date / Time","Oct 16 · 4:30 PM"),("Priority","Normal / Medium / High")]:
        rr((x,y,x+w,y+40),8,fill=CARD,outline=BORDER)
        text(x+12,y+11,lab,13,SUB)
        text(x+110,y+11,ph,13,INK)
        y+=48
    pill(x+60,y+22,"Save",15,padx=18,pady=8); text(x+160,y+22,"Cancel",14,SUB,False,'ma')
    return y+44

# ============ DESKTOP ============
def desktop(x0,y0):
    w=1000
    header(x0,y0,w,"<  Week of Oct 14 – 20, 2024  >",["Maya · Grade 5","Progress","Plan tasks"])
    y=y0+56
    # LEFT column = time navigation: copy card ON TOP of week list
    lw=300; lx=x0
    rr((lx,y,lx+lw,y+168),12,fill=CARD,outline=TERRA,width=3)
    text(lx+18,y+14,"Copy week",17,TERRA_DARK,True)
    text(lx+18,y+38,"Oct 14–20 → Oct 21–27",12,SUB)
    rr((lx+18,y+58,lx+lw-18,y+92),22,fill=TERRA)
    text(lx+(lw)/2,y+75,"Copy now",15,(255,255,255),False,'ma')
    d.line((lx+16,y+104,lx+lw-16,y+104),fill=BORDER,width=1)
    text(lx+18,y+116,"Auto-copy weekly",14,INK)
    text(lx+18,y+136,"every Sunday",11,SUB)
    toggle(True,lx+lw-52,y+118)
    yy=y+182
    for i,(dd,nn,cnt) in enumerate(DAYS):
        on=i==2
        rr((lx,yy+i*54,lx+lw,yy+(i+1)*54-8),10,fill=(TERRA if on else CARD),outline=(None if on else BORDER))
        text(lx+16,yy+i*54+8,f"{dd} {nn}",16,(255,255,255) if on else INK,True)
        text(lx+lw-14,yy+i*54+12,(cnt+" tasks" if cnt!="—" else "—"),12,(255,238,232) if on else SUB,False,'ra')
    # RIGHT column = today's work
    rx=x0+lw+32; rw=w-lw-32
    rr((rx,y,rx+rw,y+50),10,fill=(255,252,250),outline=TERRA,width=2)
    text(rx+20,y+25,"＋  Add task",17,TERRA_DARK,False,'ma')
    y2=y+62
    form_row(rx,y2,rw)
    y2+=62+46
    task_rows(rx,y2,rw)

# ============ MOBILE ============
def mobile(x0,y0):
    w=310
    header(x0,y0,w,"< Oct 14–20 >",["Maya"])
    y=y0+44
    # date strip FIRST (primary navigation), two rows
    for r in range(2):
        for i in range(4 if r==0 else 3):
            idx=r*4+i
            if idx>6: break
            dd,nn,cnt=DAYS[idx]
            cw=70; cx=x0+i*(cw+10)
            on=idx==2
            rr((cx,y,cx+cw,y+50),10,fill=(TERRA if on else CARD),outline=(None if on else BORDER))
            text(cx+cw/2,y+5,dd,12,(255,255,255) if on else SUB,True,'ma')
            text(cx+cw/2,y+21,str(nn),16,(255,255,255) if on else INK,True,'ma')
            text(cx+cw/2,y+39,(cnt+" tasks" if cnt!="—" else "empty"),9,(255,238,232) if on else SUB,False,'ma')
        y+=56
    # copy banner directly under date strip — visible without scroll on 1st screen
    rr((x0,y,x0+w,y+108),12,fill=CARD,outline=TERRA,width=3)
    text(x0+16,y+12,"Copy week",15,TERRA_DARK,True)
    text(x0+16,y+34,"Oct 14–20 → Oct 21–27",11,SUB)
    rr((x0+16,y+52,x0+150,y+86),17,fill=TERRA)
    text(x0+83,y+69,"Copy now",14,(255,255,255),False,'ma')
    text(x0+170,y+69,"Auto-copy weekly",13,INK,False,'ma')
    toggle(True,x0+w-44,y+58)
    y+=120
    rr((x0,y,x0+w,y+46),10,fill=(255,252,250),outline=TERRA,width=2)
    text(x0+w/2,y+23,"＋  Add task",16,TERRA_DARK,False,'ma')
    y+=58
    y=form_col(x0,y,w)
    task_rows(x0,y,w)

text(120,50,"PROPOSAL 4 — Desktop: dates LEFT + Copy card on top of week list · Mobile: date strip first, copy banner right under it",25,INK,True)
text(120,86,"Reading order = operation order: pick a day (left) → add/view tasks (right). Copy week card leads the week column — the product highlight is the first card seen, zero scrolling.",15,SUB)
desktop(120,130)
text(1560,130,"MOBILE",15,SUB,True)
mobile(1560,170)

im.save('/root/projects/homework-tracker-for-kids/design/parent-plan-options/proposal4-dates-left.png')
print('saved')
