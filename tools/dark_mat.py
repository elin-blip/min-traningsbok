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
    n,lab,st=comps(white)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(border))
    fg=~bg
    ys=np.where(fg.any(1))[0]; foot=ys.max() if len(ys) else H
    # enclosed white fields (gaps between arms/legs), not shoes near the floor
    flat=(mn>=238)&(mx-mn<=10)
    n2,lab2,st2=comps(flat&~bg)
    for i in range(1,n2):
        x,y,w,h,a=st2[i]
        cy=y+h/2
        if a>=0.00025*W*H and (cy<foot-0.11*H or a>=0.004*W*H):
            reg=lab2==i
            # grow into the light rim around the field
            grow=cv2.dilate(reg.astype(np.uint8),K3,iterations=3).astype(bool)&white
            bg|=reg|grow
    fg=~bg
    # remove tiny specks
    n3,lab3,st3=comps(fg)
    for i in range(1,n3):
        if st3[i][4]<0.00008*W*H: fg[lab3==i]=False
    core=cv2.erode(fg.astype(np.uint8),K3,iterations=2)
    a=cv2.GaussianBlur(core.astype(np.float32),(0,0),1.0)
    a=np.clip((a-0.15)/0.7,0,1)
    # edge pixels take the darkest nearby colour, so no light rim remains
    dark=cv2.erode(im,np.ones((5,5),np.uint8))
    edge=(cv2.dilate(fg.astype(np.uint8),K3,iterations=1).astype(bool))&~cv2.erode(fg.astype(np.uint8),K3,iterations=4).astype(bool)
    col=im.copy()
    light=(im.min(2)>150)
    col[edge&light]=dark[edge&light]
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
    m=cv2.resize((~bg).astype(np.float32),(W0*S,H0*S),interpolation=cv2.INTER_LINEAR)
    m=cv2.GaussianBlur(m,(0,0),1.6)
    a=np.clip((m-0.35)/0.3,0,1)
    gb=cv2.GaussianBlur(cv2.cvtColor(big,cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),0.9)
    # dark body, light lines
    body=np.array([66,62,58],np.float32)   # BGR
    line=np.array([190,186,182],np.float32)
    t=np.clip((242-gb)/110,0,1)[...,None]
    col=body*(1-t)+line*t
    # outline: light rim on the silhouette edge
    edge=np.clip(1-np.abs(m-0.5)*2.6,0,1)[...,None]
    col=col*(1-edge*0.85)+line*edge*0.85
    return np.dstack([col.clip(0,255).astype(np.uint8),(a*255).astype(np.uint8)])
for src,cls in jobs.items():
    im=cv2.imread(root+src,cv2.IMREAD_COLOR)
    out=illus(im) if cls=='exercise-visual' else mmap(im)
    name=os.path.splitext(os.path.basename(src))[0]
    cv2.imwrite(root+'illustrationer/dark/'+name+'.webp',out,[cv2.IMWRITE_WEBP_QUALITY,90])
print(len(jobs))
