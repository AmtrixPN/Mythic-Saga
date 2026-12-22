"""Original hand-directed pixel VFX for Mythic Saga, phase 6.
Draw directly at art-pixel resolution, never antialias or resize the output.
Deterministic seed, no outside art. Requires Pillow.
"""
from pathlib import Path
from PIL import Image, ImageDraw
from math import sin, cos, pi, sqrt
import random

ROOT=Path(__file__).resolve().parents[1]/"public/assets/abilities"
PALETTES={
 'fire':('#4a120c','#a8301c','#e8572a','#ff8a4a','#ffd27a','#fff4cf'),
 'water':('#0c2444','#1f5a9e','#3b8fd9','#6fb8ff','#7fe3ff','#d4f1ff'),
 'earth':('#142a12','#356b2a','#5fae4a','#8fd46a','#b6ff7a','#e8f5a0'),
 'thunder':('#3a2a5a','#a8841c','#e8c93a','#ffe36a','#fff27a','#fffbe0'),
 'light':('#6a5326','#c9a54a','#ead39a','#f3ecc4','#fff6c8','#ffffff'),
 'dark':('#1c0c30','#4e2a7e','#8a52c9','#b07fff','#c86cff','#e6d4ff'),
 'heal':('#142a12','#356b2a','#5fae4a','#8fd46a','#b6ff7a','#fff6c8'),
 'revive':('#4a120c','#a45b20','#e89b3a','#ffd270','#fff6c8','#ffffff'),
 'buff':('#0c2444','#1f5a9e','#3b8fd9','#6fb8ff','#e8c93a','#fffbe0'),
 'debuff':('#1c0c30','#722942','#b3262e','#ff5a4a','#c86cff','#ffe0dc'),
}
def poly(d,pts,col): d.polygon([(round(x),round(y)) for x,y in pts], fill=col)
def rect(d,x,y,r,c): d.rectangle((round(x-r),round(y-r),round(x+r),round(y+r)),fill=c)
def star(d,x,y,r,p):
    x,y=int(x),int(y);r=max(1,int(r))
    poly(d,[(x,y-r),(x+1,y-1),(x+r,y),(x+1,y+1),(x,y+r),(x-1,y+1),(x-r,y),(x-1,y-1)],p[3])
    rect(d,x,y,1,p[5])
def leaf(d,x,y,r,p,flip=1):
    poly(d,[(x-r*flip,y+r),(x-r*flip,y-r//2),(x,y-r),(x+r*flip,y-r),(x+r*flip,y),(x,y+r)],p[2])
    poly(d,[(x-r*flip,y+r),(x+r*flip,y-r),(x,y-r),(x-r*flip,y)],p[4])
def droplet(d,x,y,r,p):
    poly(d,[(x,y-r*2),(x+r,y),(x+r-1,y+r),(x-r+1,y+r),(x-r,y)],p[2]);rect(d,x-1,y-1,1,p[5])
def particle(d,kind,x,y,r,p,seed):
    if kind in ('water',):droplet(d,x,y,r,p)
    elif kind in ('earth','heal'):leaf(d,x,y,r,p,1 if seed%2 else -1)
    elif kind=='dark':
        poly(d,[(x-r,y),(x-r//2,y-r),(x+r,y-r//2),(x+r,y+r//2),(x,y+r)],p[1]);rect(d,x,y,max(1,r//2),p[3])
    elif kind in ('fire','revive'):
        poly(d,[(x-r,y+r),(x-r,y),(x,y-r*2),(x+r,y),(x+r,y+r)],p[2]);rect(d,x,y,1,p[4])
    elif kind in ('thunder','buff','debuff'):
        poly(d,[(x-r,y+r),(x,y-r),(x+r,y-r),(x,y+1),(x+r,y+1)],p[3]);rect(d,x,y,1,p[5])
    else:star(d,x,y,r+1,p)
def ring(d,cx,cy,rx,ry,p,frac=1,cracked=False):
    n=48
    for i in range(n):
        if (cracked and i in (6,7,8,21,22,35,36)) or i/n>frac:continue
        a=i*2*pi/n;b=(i+1)*2*pi/n
        q=[(cx+rx*cos(a),cy+ry*sin(a)),(cx+rx*cos(b),cy+ry*sin(b))]
        d.line(q,fill=p[1],width=5)
        d.line(q,fill=p[3],width=2)
        if i%7 in (0,1):d.line(q,fill=p[5],width=1)
def curve(t,f):
    # Quadratic, rising sharply then falling toward the target. Camera sees diagonal cut.
    a=(15+4*f,28-3*f);b=(98+6*f,-5+5*f);c=(109+2*f,108+2*f)
    return ((1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1])
def slash(kind,f):
    im=Image.new("RGBA",(128,128));d=ImageDraw.Draw(im);p=PALETTES[kind]; rng=random.Random(57+sum(map(ord,kind)))
    if f<4:
        start=[0,.03,.10,.27][f];end=[.72,.90,1,1][f]
        scale=[.67,1,.90,.44][f]
        if kind=='thunder':
            pts=[(15+3*f,21-2*f),(49+4*f,34),(43+3*f,43),(77+4*f,53),(67+2*f,66),(103+3*f,91+3*f),(115,108)]
            pts=pts[:[5,6,7,7][f]]
            d.line(pts,fill=p[1],width=round(19*scale),joint="curve")
            d.line(pts,fill=p[2],width=round(12*scale),joint="curve")
            d.line(pts,fill=p[4],width=max(2,round(7*scale)),joint="curve")
            d.line(pts,fill=p[5],width=2,joint="curve")
            for j,(x,y) in enumerate(pts[1:-1]):
                if j%2==0:d.line([(x,y),(x-8,y+12),(x-15,y+9)],fill=p[3],width=2)
        else:
            ts=[start+(end-start)*j/42 for j in range(43)]
            # Layer tapered crescent ribbons. Angled pixels stay sharp; each band varies material intensity.
            def band(mult,offset,color):
                plus=[];minus=[]
                for j,t in enumerate(ts):
                    x,y=curve(t,f);u=j/(len(ts)-1)
                    xx,yy=curve(min(1,t+.001),f);dx,dy=xx-x,yy-y
                    if abs(dx)+abs(dy)<.00001:xx,yy=curve(max(0,t-.001),f);dx,dy=x-xx,y-yy
                    ll=sqrt(dx*dx+dy*dy) or 1;nx,ny=-dy/ll,dx/ll
                    width=max(0.8,22*(sin(pi*u)**.75)*scale*mult)
                    wobble=0
                    if kind=='fire':wobble=sin(u*27)*5*(sin(pi*u)**2)*scale
                    if kind=='water':wobble=sin(u*19)*3*scale
                    if kind=='earth':wobble=sin(u*30)*3*scale
                    if kind=='dark':wobble=sin(u*36)*4*scale
                    plus.append((x+nx*(width*.72+offset+wobble),y+ny*(width*.72+offset+wobble)))
                    minus.append((x+nx*(-width*.28+offset),y+ny*(-width*.28+offset)))
                poly(d,plus+minus[::-1],color)
            band(1.65,0,p[1]);band(1.18,0,p[2]);band(.75,-2,p[3]);band(.35,-4,p[4]);band(.13,-4,p[5])
            for j in range(6):
                t=start+(end-start)*(j+1)/7;x,y=curve(t,f)
                if kind=='fire':particle(d,kind,x-5,y+8,3,p,j)
                elif kind=='earth':particle(d,kind,x-5,y+9,4,p,j)
                elif kind=='water':particle(d,kind,x+8,y-8,3,p,j)
                elif kind=='light':star(d,x-4,y+7,3,p)
                elif kind=='dark':particle(d,kind,x-7,y+9,4,p,j)
    # Emit trailing motes along the entire arc; final two frames only sparks/debris.
    for j in range(23):
        t=rng.random();x,y=curve(t,1);vx=rng.uniform(-15,15);vy=rng.uniform(-14,14)
        if (f>=4 and j>=max(3,17-(f-4)*9)) or (f==0 and j>13):continue
        x+=vx*(.45+f*.42);y+=vy*(.45+f*.42)+f*2
        r=max(1,round(rng.uniform(1,4)*(1-f*.11)))
        if 4<x<124 and 4<y<124:particle(d,kind,x,y,r,p,j)
    return im
def common(kind,f,n,w,h):
    im=Image.new("RGBA",(w,h));d=ImageDraw.Draw(im);p=PALETTES[kind];cx=w//2;cy=h-9
    # Only delicate particles remain for the closing two frames.
    active=f<n-2; intensity=[.8,1,1][f] if f<3 else max(.2,1-(f-2)/(n-3))
    if active:
        if kind=='heal':
            ring(d,cx,cy,round(30+f*.8),round(6+f*.4),p)
            for k in range(45):
                t=k/44;ang=t*4*pi+f*.55; yy=cy-14-t*(83+min(f,3)*5)
                x=cx+cos(ang)*(23-7*t)
                if k%5==0:leaf(d,x,yy,4,p,1 if k%2 else -1)
                else:rect(d,x,yy,max(1,round(2*intensity)),p[3 if k%3 else 4])
            for j in range(4):
                x=cx+cos(j*1.6+f*.5)*31;y=cy-30-17*j-f*2
                d.rectangle((x-2,y-7,x+2,y+7),fill=p[4]);d.rectangle((x-7,y-2,x+7,y+2),fill=p[4]);rect(d,x,y,1,p[5])
        elif kind=='revive':
            if f<4:
                # Descending feather, luminous rachis / gold barbs
                x=cx-15+f*5;y=22+f*15
                poly(d,[(x-26,y-12),(x-12,y-23),(x+8,y-24),(x+29,y-18),(x+24,y+10),(x+5,y+25),(x-14,y+25)],p[2])
                poly(d,[(x-18,y-10),(x+10,y-20),(x+23,y-15),(x+12,y+1),(x-8,y+15)],p[4])
                d.line([(x-22,y+32),(x+23,y-18)],fill=p[5],width=3)
                for j in range(4):d.line([(x-11+j*8,y+12-j*8),(x-21+j*9,y-2-j*5)],fill=p[1],width=2)
            if f>=1:
                ring(d,cx,cy,round(43+min(f,3)*2),12,p)
                for j in range(9):
                    x=cx+(j-4)*8; top=cy-(85+min(f,3)*21)+abs(j-4)*7
                    color=p[1 if j in (0,8) else 2 if j in (1,7) else 3 if j in (2,6) else 4]
                    poly(d,[(x-4,cy-1),(x-1,top+18),(x+2,top),(x+5,cy-1)],color)
                poly(d,[(cx-4,cy-3),(cx-1,cy-144),(cx+3,cy-112),(cx+5,cy-3)],p[5])
        else:
            upward=kind=='buff';center=cy-9-f*6 if upward else 12+f*6
            ring(d,cx,center,25,7,p,cracked=not upward)
            for j in range(3):
                y=cy-26-j*19-f*5 if upward else 18+j*17+f*4
                x=cx;flip=-1 if upward else 1
                pts=[(x-19,y-5*flip),(x,y+9*flip),(x+19,y-5*flip),(x+19,y-12*flip),(x,y+1*flip),(x-19,y-12*flip)]
                poly(d,pts,p[1]);poly(d,[(x-15,y-6*flip),(x,y+5*flip),(x+15,y-6*flip),(x,y-1*flip)],p[3])
                d.line([(x-12,y-6*flip),(x,y+4*flip),(x+12,y-6*flip)],fill=p[4],width=2)
    rng=random.Random(104+sum(map(ord,kind)))
    for j in range(29):
        if (not active and j>=max(4,17-(f-(n-2))*9)) or (f==0 and j>16):continue
        a=rng.random()*2*pi;y=rng.uniform(10,h-14);rad=rng.uniform(.25,1)*w*.43;x=cx+cos(a+f*.22)*rad
        y+=f*(3 if kind=='debuff' else -3.5)
        if 4<x<w-4 and 5<y<h-5:
            r=max(1,int(rng.uniform(1,4)*(1-f/n*.45)));particle(d,kind,x,y,r,p,j)
            if j%7==0:star(d,x+3,y-3,3,p)
    return im
def sheet(name,frames,path,fps):
    w,h=frames[0].size;out=Image.new("RGBA",(w*len(frames),h))
    for i,frame in enumerate(frames):out.paste(frame,(w*i,0))
    path.parent.mkdir(parents=True,exist_ok=True);out.save(path,optimize=True)
    # Single-row preview sheets are exact source data; separate looping GIF preview for visual QC.
    assert all(set(frame.getchannel("A").getdata())<= {0,255} for frame in frames)
    print(name,out.size,len(frames),fps)
if __name__=="__main__":
    for kind in ('fire','water','earth','thunder','light','dark'):
        sheet(kind,[slash(kind,i) for i in range(6)],ROOT/'slash'/f'{kind}.png',18)
    for kind,n,w,h in [('heal',10,96,128),('revive',12,128,192),('buff',8,64,96),('debuff',8,64,96)]:
        sheet(kind,[common(kind,f,n,w,h) for f in range(n)],ROOT/'common'/f'{kind}.png',14)
