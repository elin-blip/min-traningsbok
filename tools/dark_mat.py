import cv2, numpy as np, json, os
root='/home/claude/min-traningsbok/'
data=json.load(open('/tmp/darkimgs.json'))
jobs={}
for v in data.values():
    for src,cls in v:
        if src and src.startswith('illustrationer/bilder'): jobs[src]=cls
os.makedirs(root+'illustrationer/dark',exist_ok=True)
K3=np.ones((3,3),np.uint8)
def comps(mask):
    n,lab,st,_=cv2.connectedComponentsWithStats(mask.astype(np.uint8),connectivity=4)
    return n,lab,st
def illus(im):
    im=cv2.resize(im,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
    H,W=im.shape[:2]
    mn=im.min(2).astype(np.int16); mx=im.max(2).astype(np.int16)
    white=(mn>=222)&(mx-mn<=18)
    # background = paper white reached from the edge; it may only grow a few
    # pixels into lighter greys, so it does not leak into white shoes
    paper=(mn>=246)&(mx-mn<=8)
    # cut thin bridges first, so the background cannot slip into a white shoe
    # through a tiny gap in its outline, then grow back a little
    core=cv2.erode(paper.astype(np.uint8),K3,iterations=3)
    n,lab,st=comps(core)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(border))
    bg=cv2.dilate(bg.astype(np.uint8),K3,iterations=3).astype(bool)&paper
    bg|=cv2.dilate(bg.astype(np.uint8),K3,iterations=3).astype(bool)&white
    # pale tinted floor shadows (blue, lilac, pink smudges under feet and
    # machines) that touch the background go too; neutral whites (shoes) and
    # warm skin tones never do
    B,G_,R=[im[...,k].astype(np.int16) for k in range(3)]
    mean=(B+G_+R)/3
    skin=(R>G_+8)&(G_>B)
    pale=(mn>=185)&(mean>=215)&(mx-mn>=10)&(mx-mn<=60)&~skin&~bg
    n5,lab5,st5=comps(pale)
    near=cv2.dilate(bg.astype(np.uint8),K3,iterations=2).astype(bool)
    # only flat smudges low in the picture (floor shadows), never tall things
    # such as a pink wall, and never small things such as a shoe
    flatlow={i for i in range(1,n5) if st5[i][3]<=0.09*H and st5[i][2]>=2.2*st5[i][3]
             and st5[i][1]+st5[i][3]>=0.6*H and st5[i][4]>=0.0012*W*H}
    touch=(set(np.unique(lab5[near&pale]))-{0})&flatlow
    if touch:
        bg|=np.isin(lab5,list(touch))
        bg|=cv2.dilate(bg.astype(np.uint8),K3,iterations=2).astype(bool)&(white|pale)
    fgrows=np.where((~bg).sum(1)>=3)[0]; foot=fgrows.max() if len(fgrows) else H
    # enclosed white fields: only paper-white, flat areas (gaps between arms, legs,
    # cables). Shoes are white too, but shaded, so they stay.
    flat=(mn>=238)&(mx-mn<=10)&~bg
    n2,lab2,st2=comps(flat)
    for i in range(1,n2):
        x,y,w,h,ar=st2[i]
        if ar<0.00025*W*H and not (h>=0.1*H and h>=2.5*w and ar>=150): continue
        reg=lab2==i
        px=im[reg]
        p255=(px.min(1)>=252).mean(); big=ar>=0.004*W*H  # shoes are never this big
        sliver=h>=0.1*H and h>=2.5*w and p255>=0.55 and px.std()<=5  # thin gap between arm and body
        # what surrounds the field: gaps between limbs are framed by skin and
        # clothes (darker), shoes by their own light-grey shading
        ring=cv2.dilate(reg.astype(np.uint8),K3,iterations=4).astype(bool)&~reg&(mn<230)
        ringmed=np.median(im[ring].min(1)) if ring.any() else 255
        framed=ringmed<140 and p255>=0.4 and px.std()<=8
        # a small white field down by the floor is a shoe, not a gap
        if not framed and not big and not sliver and y+h>=foot-0.02*H and h<=0.1*H: continue
        if framed or (p255>=0.75 and px.std()<=3.2) or (big and p255>=0.78 and px.std()<=6) or sliver:
            grow=cv2.dilate(reg.astype(np.uint8),K3,iterations=3).astype(bool)&white
            bg|=reg|grow
    fg=~bg
    # remove tiny specks
    n3,lab3,st3=comps(fg)
    for i in range(1,n3):
        if st3[i][4]<40: fg[lab3==i]=False
    # peel the light rim next to the background, but keep dark details such as
    # outlines, cables and bars, however thin
    for _ in range(2):
        rim=fg&cv2.dilate(bg.astype(np.uint8)|(~fg).astype(np.uint8),K3).astype(bool)
        fg&=~(rim&(im.min(2)>175))
    a=cv2.GaussianBlur(fg.astype(np.float32),(0,0),0.8)
    a=np.clip(a*1.3,0,1)
    # edge pixels take the darkest nearby colour, so no light rim remains
    dark=cv2.erode(im,np.ones((5,5),np.uint8))
    edge=(cv2.dilate(fg.astype(np.uint8),K3,iterations=1).astype(bool))&~cv2.erode(fg.astype(np.uint8),K3,iterations=4).astype(bool)
    col=im.copy()
    light=(im.min(2)>150)
    col[edge&light]=dark[edge&light]
    col[~fg]=dark[~fg]  # soft outer edge gets outline colour, not paper white
    # ground shadow: a soft ellipse under the feet of each figure
    sh=np.zeros((H,W),np.float32)
    n4,lab4,st4=comps(fg)
    for i in range(1,n4):
        x,y,w,h,ar=st4[i]
        if h<0.4*H: continue
        bottom=y+h
        rows=lab4[max(y,bottom-int(0.06*H)):bottom]==i
        xs=np.where(rows.any(0))[0]
        if not len(xs): continue
        cx=(xs.min()+xs.max())/2; half=max((xs.max()-xs.min())*0.56,0.045*W)
        cy=bottom-0.004*H
        cv2.ellipse(sh,(int(cx),int(cy)),(int(half),int(0.014*H)),0,0,360,1.0,-1)
    sh=cv2.GaussianBlur(sh,(0,0),0.009*H)*0.0  # shadow removed (Elin 2026-12-22)
    A=a+sh*(1-a)
    safe=np.maximum(A,1e-4)[...,None]
    shc=np.array([14,18,24],np.float32)  # warm near-black (BGR)
    col=(col.astype(np.float32)*a[...,None]+shc*(sh*(1-a))[...,None])/safe
    # thin grey details standing alone (cables, bars, ropes) are lifted to a
    # light grey so they show on the dark page (Elin 2026-12-23)
    fgu=(a>0.3).astype(np.uint8)
    body=cv2.morphologyEx(fgu,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    thin=(fgu>0)&(cv2.dilate(body,K3,iterations=2)==0)
    cf=col.astype(np.float32)
    grey=(cf.max(2)-cf.min(2))<40
    lift=thin&grey
    cf[lift]=np.maximum(cf[lift],np.array([196,196,200],np.float32))
    a[lift]=np.maximum(a[lift],0.9)
    A=a+sh*(1-a)
    col=cf
    # muted colours baked in (was a CSS filter, which also tinted the room behind)
    c8=col.clip(0,255).astype(np.uint8)
    hsv=cv2.cvtColor(c8,cv2.COLOR_BGR2HSV).astype(np.float32); hsv[...,1]*=0.8
    c=cv2.cvtColor(hsv.clip(0,255).astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
    c=((c/255-0.5)*0.94+0.5)*0.9*255
    return np.dstack([c.clip(0,255).astype(np.uint8),(A*255).astype(np.uint8)])
def mmap(im):
    H0,W0=im.shape[:2]
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    bg0=(g>=250)
    n,lab,st=comps(bg0)
    bg=np.zeros_like(bg0)
    for i in range(1,n):
        if st[i][4]>=25: bg|=lab==i
    S=4
    big=cv2.resize(im,(W0*S,H0*S),interpolation=cv2.INTER_CUBIC)
    gb=cv2.GaussianBlur(cv2.cvtColor(big,cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),0.8)
    # Soft edges: near the background the alpha follows the smoothly
    # upscaled grey (paper 252 -> 0, the dark outline -> 1), so the
    # silhouette is antialiased instead of stair-stepped (Elin 2026-12-23).
    bgb=cv2.resize(bg.astype(np.uint8),(W0*S,H0*S),interpolation=cv2.INTER_NEAREST)
    zone=cv2.dilate(bgb,np.ones((3,3),np.uint8),iterations=3).astype(bool)
    a=np.ones_like(gb)
    a[zone]=np.clip((252-gb[zone])/45,0,1)
    a[bgb.astype(bool)&(gb>=246)]=0
    a=cv2.GaussianBlur(a,(0,0),0.7)
    # dark body, light lines
    body=np.array([66,62,58],np.float32)   # BGR
    line=np.array([190,186,182],np.float32)
    t=np.clip((242-gb)/110,0,1)[...,None]
    col=body*(1-t)+line*t
    # outer edge: the outline colour, so the rim is a clean light line
    rim=(zone&(a<0.98))[...,None]
    col=np.where(rim,line,col)
    return np.dstack([col.clip(0,255).astype(np.uint8),(a.clip(0,1)*255).astype(np.uint8)])
for src,cls in jobs.items():
    im=cv2.imread(root+src,cv2.IMREAD_COLOR)
    out=illus(im) if cls=='exercise-visual' else mmap(im)
    name=os.path.splitext(os.path.basename(src))[0]
    cv2.imwrite(root+'illustrationer/dark/'+name+'.webp',out,[cv2.IMWRITE_WEBP_QUALITY,90])
print(len(jobs))
