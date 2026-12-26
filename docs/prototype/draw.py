import math,sys
from collections import Counter
from PIL import Image,ImageDraw
SS=8
P={'o':'#1a1228','r':'#e2453c','R':'#ff7a5c','d':'#a92a3c','b':'#ffe3a8','B':'#f2bd6e','m':'#ffb03a','M':'#f08327','h':'#fff3d0','H':'#d9b36a','w':'#ffffff','k':'#1a1228','n':'#7d1c34','g':'#ffd84a','p':'#ff9d9d'}
K=list(P); IDX={c:i+1 for i,c in enumerate(K)}
class L:
    def __init__(s,W,H): s.W,s.H=W,H; s.im=Image.new('L',(W*SS,H*SS),0); s.d=ImageDraw.Draw(s.im)
    def poly(s,pts,c,mir=False):
        s.d.polygon([(x*SS,y*SS) for x,y in pts],fill=IDX[c])
        if mir: s.d.polygon([((s.W-x)*SS,y*SS) for x,y in pts],fill=IDX[c])
    def ell(s,x,y,rx,ry,c,mir=False):
        for X in ([x,s.W-x] if mir else [x]): s.d.ellipse([(X-rx)*SS,(y-ry)*SS,(X+rx)*SS,(y+ry)*SS],fill=IDX[c])
    def line(s,a,b,w,c,mir=False):
        for m in ([0,1] if mir else [0]):
            f=(lambda p:((s.W-p[0])*SS,p[1]*SS)) if m else (lambda p:(p[0]*SS,p[1]*SS))
            A,B=f(a),f(b); s.d.line([A,B],fill=IDX[c],width=max(1,int(w*SS)))
            for q in(A,B): r=w*SS/2; s.d.ellipse([q[0]-r,q[1]-r,q[0]+r,q[1]+r],fill=IDX[c])
    def low(s,outline=True):
        g=[[None]*s.W for _ in range(s.H)]; px=s.im.load()
        for y in range(s.H):
            for x in range(s.W):
                c=Counter(px[x*SS+i,y*SS+j] for i in range(0,SS) for j in range(0,SS))
                if c[0]<=SS*SS*.5:
                    c.pop(0,None); g[y][x]=K[c.most_common(1)[0][0]-1]
        if outline:
            q=[r[:] for r in g]
            for y in range(s.H):
                for x in range(s.W):
                    if g[y][x] is None and any(0<=x+a<s.W and 0<=y+b<s.H and g[y+b][x+a] for a,b in((1,0),(-1,0),(0,1),(0,-1))): q[y][x]='o'
            g=q
        return g
def over(a,b):
    for y,r in enumerate(b):
        for x,c in enumerate(r):
            if c: a[y][x]=c
    return a
# (size, body rx, ry, head r, wing span, horn len, tail len, spikes)
ST={1:dict(W=40,H=40,cy=24,rx=5,ry=5.5,hr=7.6,span=12,wh=8,horn=3,tail=8,sp=2),
    2:dict(W=56,H=52,cy=28,rx=6,ry=8.5,hr=7.6,span=19,wh=13,horn=5,tail=12,sp=3),
    3:dict(W=76,H=68,cy=35,rx=7.5,ry=11.5,hr=9,span=28,wh=19,horn=8,tail=17,sp=4)}
def px2(g,x,y,c):
    W=len(g[0]); g[y][x]=c; g[y][W-1-x]=c
def eye(g,x,y,st):
    w,h={1:(2,2),1.5:(2,3),2:(2,3),2.5:(3,4),3:(3,3),3.5:(3,5)}[st]
    W=len(g[0])
    for j in range(h):
        for i in range(w): px2(g,x+i,y+j,'k')
    g[y][x]='w'; g[y][W-x-w]='w'
    if h>3: g[y+1][x]='w'; g[y+1][W-x-w]='w'
def dragon(st,fr,view):
    s=ST[st]; W,H=s['W'],s['H']; cx=W/2; cy=s['cy']; rx,ry=s['rx'],s['ry']; out=[[None]*W for _ in range(H)]
    sway=[-1,0,1,0][fr]*(.6+.3*st)
    # tail
    l=L(W,H); n=14; base=cy+ry-2; pts=[]
    for i in range(n+1):
        t=i/n; pts.append((cx+math.sin(t*3.6)*sway*2*t+math.sin(t*4)*1.2*st*t, base+t*s['tail'], rx*.55*(1-t)+.9))
    for x,y,r in pts: l.ell(x,y,r,r,'r')
    for x,y,r in pts[:-3]: l.ell(x-r*.3,y,r*.35,r*.6,'R')
    x,y,_=pts[-1]; a=1.7+.75*st
    l.poly([(x,y-a*.5),(x+a*1.35,y-a*.35),(x+a*.9,y+a*.6),(x,y+a*1.7),(x-a*.9,y+a*.6),(x-a*1.35,y-a*.35)],'m')
    over(out,l.low())
    # wings
    l=L(W,H); f=[0,.5,1,.5][fr]; sp=s['span']*(1-.3*f); wh=s['wh']
    S=(cx+rx*.5,cy-ry*.35); w=(S[0]+sp*.52,S[1]-wh*(.62-.45*f))
    T=[(S[0]+sp,S[1]-wh*(.28-.62*f)),(S[0]+sp*.86,S[1]+wh*(.36+.42*f)),(S[0]+sp*.48,S[1]+wh*(.62+.3*f))]
    R=(cx+rx*.5,cy+ry*.45)
    def mid(a,b,k): return ((a[0]+b[0])/2*(1-k)+w[0]*k,(a[1]+b[1])/2*(1-k)+w[1]*k)
    l.poly([S,w,T[0],mid(T[0],T[1],.28),T[1],mid(T[1],T[2],.28),T[2],mid(T[2],R,.2),R],'m',True)
    l.poly([S,w,mid(T[1],T[2],.35),T[2],mid(T[2],R,.2),R],'M',True)
    bw=.9+.28*st
    for t in T: l.line(w,t,bw*.8,'d',True)
    l.line(S,w,bw*1.9,'r',True); 
    l.line((w[0],w[1]),(w[0]+.3,w[1]-1.2-.5*st),bw,'h',True)
    over(out,l.low())
    # feet
    l=L(W,H); l.ell(cx+rx*.85,cy+ry*.72,1.5+.45*st,1.8+.5*st,'r',True); over(out,l.low())
    # body
    l=L(W,H); l.ell(cx,cy,rx,ry,'d'); l.ell(cx-.5,cy-.6,rx-.7,ry-.6,'r')
    if view=='front':
        l.ell(cx,cy+1,rx*.62,ry*.82,'b')
        for i in range(-2,3): l.line((cx-rx*.45,cy+1+i*ry*.3),(cx+rx*.45,cy+1+i*ry*.3),.55,'B')
    else: l.ell(cx-rx*.45,cy-ry*.2,rx*.25,ry*.5,'R')
    over(out,l.low())
    hr=s['hr']; hy=cy-ry-hr*.35
    if view=='back':
        l=L(W,H); k=s['sp']+1
        for i in range(k):
            y=cy-ry*.45+i*(ry*1.5/k); a=1.3+.35*st; l.poly([(cx-a*.75,y+a),(cx,y-a*.7),(cx+a*.75,y+a)],'g')
        over(out,l.low(False))
        # horns
        l=L(W,H); l.poly([(cx+hr*.22,hy+hr*.25),(cx+hr*.8,hy+hr*.2),(cx+hr*.7+s['horn']*.5,hy+hr*.75+s['horn']*.75)],'h',True); hl=l
        l=L(W,H)
        l.ell(cx,hy,hr*.92,hr*.85,'r'); l.ell(cx,hy-hr*.75,hr*.58,hr*.62,'r')
        l.ell(cx-hr*.3,hy+hr*.05,hr*.28,hr*.4,'R'); l.ell(cx,hy-hr*.95,hr*.36,hr*.3,'R')
        over(out,l.low()); over(out,hl.low())
        ex=int(cx+hr*.55); ey=int(hy-hr*.35); eye(out,ex,ey,st)
        l=L(W,H); l.ell(cx+hr*.26,hy-hr*1.18,.55,.55,'n',True)
        a=1.2+.3*st; l.poly([(cx-a,hy+hr*.55),(cx,hy-hr*.1),(cx+a,hy+hr*.55)],'g')
        over(out,l.low(False))
    else:
        l=L(W,H); h=s['horn']*1.15+.6
        l.poly([(cx+hr*.25,hy-hr*.6),(cx+hr*.75,hy-hr*.4),(cx+hr*.75+h*.4,hy-hr*.75-h)],'h',True); over(out,l.low())
        l=L(W,H); l.poly([(cx+hr*.7,hy-hr*.1),(cx+hr*1.45,hy-hr*.35),(cx+hr*1.25,hy+hr*.1),(cx+hr*1.4,hy+hr*.5),(cx+hr*.7,hy+hr*.6)],'m',True); over(out,l.low())
        l=L(W,H); c=1.5+.45*st; l.poly([(cx-c,hy-hr*.7),(cx,hy-hr*.85-c*1.3),(cx+c,hy-hr*.7)],'g'); over(out,l.low())
        l=L(W,H); l.ell(cx,hy,hr,hr*.9,'r'); l.ell(cx-hr*.4,hy-hr*.55,hr*.35,hr*.2,'R')
        l.ell(cx,hy+hr*.5,hr*.66,hr*.42,'R'); over(out,l.low())
        eye(out,int(cx+hr*.3),int(hy-hr*.42),st+.5)
        y=int(hy+hr*.38); x=int(cx+hr*.2); px2(out,x,y,'n')
        m=[2,3,4][st-1]; y=int(hy+hr*.62)
        for i in range(m): px2(out,int(cx)+i,y,'n')
        px2(out,int(cx)+m,y-1,'n')
        px2(out,int(cx+hr*.68),int(hy+hr*.2),'p')
        if st>1: px2(out,int(cx)+m-1,y+1,'w')
    return out
def img(g):
    im=Image.new('RGBA',(len(g[0]),len(g)))
    for y,r in enumerate(g):
        for x,c in enumerate(r):
            if c: im.putpixel((x,y),tuple(int(P[c][i:i+2],16) for i in(1,3,5))+(255,))
    return im
if __name__=='__main__':
    for v in('back','front'):
        for st in ST:
            s=ST[st]; sh=Image.new('RGBA',(s['W']*4,s['H']))
            for f in range(4): sh.paste(img(dragon(st,f,v)),(f*s['W'],0))
            sh.save(f'{v}{st}.png')
    pv=Image.new('RGB',(76*6*3+20,(40+52+68)*6+10),'#8fd0f0'); y=0
    for st in ST:
        for j,v in enumerate(('back','front')):
            im=Image.open(f'{v}{st}.png').crop((0,0,ST[st]['W']*3,ST[st]['H'])); im=im.resize((im.width*3,im.height*3),0)
            pv.paste(im,(j*690,y),im)
        y+=ST[st]['H']*3
    pv.crop((0,0,1380,y)).save('preview.png')
