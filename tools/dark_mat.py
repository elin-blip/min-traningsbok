import cv2, numpy as np, json, os, sys
root='/home/claude/min-traningsbok/'
data=json.load(open('/tmp/darkimgs.json'))
jobs={}
for prof,v in data.items():
    for src,cls in v:
        if src and src.startswith("illustrationer/bilder"): jobs[src]=cls
os.makedirs(root+'illustrationer/dark',exist_ok=True)
def mat(path,illus):
    im=cv2.imread(path,cv2.IMREAD_COLOR); H,W=im.shape[:2]
    mn=im.min(2).astype(np.int16); mx=im.max(2).astype(np.int16)
    whiteish=((mn>=232)&(mx-mn<=14)).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(whiteish,connectivity=4)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(border))
    if illus:
        pure=((mn>=246)&(mx-mn<=8)).astype(np.uint8)
        n2,lab2,st2,_=cv2.connectedComponentsWithStats(pure,connectivity=4)
        for i in range(1,n2):
            x,y,w,h,a=st2[i]
            if a>=0.0010*W*H and h>=0.06*H and not bg[lab2==i].all():
                bg|=(lab2==i)
    bgu=bg.astype(np.uint8)
    band=(cv2.dilate(bgu,np.ones((5,5),np.uint8))>0)&~bg
    f=im.astype(np.float32)
    a=np.ones((H,W),np.float32)
    a[bg]=0
    # unmix white from the edge band so no light halo remains
    ab=((255-f.min(2))/255.0*1.8).clip(0,1)
    a[band]=ab[band]
    safe=np.maximum(a,1e-3)[...,None]
    col=(255-(255-f)/safe).clip(0,255)
    col=np.where(band[...,None],col,f)
    out=np.dstack([col,a[...,None]*255]).astype(np.uint8)
    return out
for src,cls in jobs.items():
    out=mat(root+src, cls=='exercise-visual')
    name=os.path.splitext(os.path.basename(src))[0]
    cv2.imwrite(root+'illustrationer/dark/'+name+'.webp',out,[cv2.IMWRITE_WEBP_QUALITY,90])
print(len(jobs))
# preview sheet on graphite
G=(40,37,35)
tiles=[]
for src,cls in list(jobs.items()):
    name=os.path.splitext(os.path.basename(src))[0]
    o=cv2.imread(root+'illustrationer/dark/'+name+'.webp',cv2.IMREAD_UNCHANGED)
    h=230; o=cv2.resize(o,(int(o.shape[1]*h/o.shape[0]),h))
    bgc=np.zeros((h,o.shape[1],3),np.uint8); bgc[:]=G
    al=o[...,3:4]/255.0; t=(o[...,:3]*al+bgc*(1-al)).astype(np.uint8)
    tiles.append(cv2.copyMakeBorder(t,4,4,4,4,cv2.BORDER_CONSTANT,value=G))
rows=[];row=[];w=0
for t in tiles:
    if w+t.shape[1]>1900: rows.append(row);row=[];w=0
    row.append(t);w+=t.shape[1]
rows.append(row)
R=[cv2.copyMakeBorder(np.hstack(r),0,0,0,1900-sum(x.shape[1] for x in r),cv2.BORDER_CONSTANT,value=G) for r in rows]
cv2.imwrite('/tmp/dk/sheet.jpg',np.vstack(R))
