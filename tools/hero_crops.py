from PIL import Image
import glob
H='/home/claude/'
src={'valk':'/home/claude/min-traningsbok/bilder/valkommen.webp','bench':H+'Hero kandidat dd4d5491.png','lunge':H+'Hero kandidat 19cf75e4.png','three':H+'Hero kandidat tre personer v2.png',
 'g1':H+'Hero kandidat 44b474df.png','g3':H+'Hero kandidat 3e5c6b2f.png','squat':H+'Hero Sculpt knaboj.jpg'}
A=0.58; HX=0.62
# name: (src, face center x, face center y, crop width, face position from top as share of height)
crops={
 'performance':('valk',940,100,346,0.17,0.45),
 'male-2':('bench',505,185,430,0.2,0.42),'male-3':('g1',350,160,340,0.22),'male-4':('g3',535,195,340,0.22),
 'performance-2':('bench',900,180,360,0.2,0.52),'performance-3':('three',1020,300,520,0.25),'performance-4':('g1',1340,165,340,0.22),'performance-5':('g3',1110,170,340,0.22),
 'female-2':('lunge',650,160,560,0.16),'female-3':('three',705,320,500,0.25),'female-4':('g1',610,215,340,0.22),'female-5':('g3',330,230,340,0.22),
 'sculpt-2':('squat',330,300,600,0.3),'sculpt-3':('g1',870,215,340,0.22),'sculpt-4':('g3',1520,215,340,0.22),
 'active-life-2':('three',395,385,520,0.3),'active-life-3':('g1',1110,230,340,0.22),'active-life-4':('g3',860,230,340,0.22),
}
for name,(s,fx,fy,w,fp,*hx) in crops.items():
    hx=hx[0] if hx else HX
    im=Image.open(src[s]).convert('RGB'); h=round(w/A)
    if h>im.height: h=im.height; w=round(h*A)
    x0=max(0,min(im.width-w,round(fx-hx*w))); y0=max(0,min(im.height-h,round(fy-fp*h)))
    c=im.crop((x0,y0,x0+w,y0+h))
    c=c.resize((500,round(c.height*500/c.width)),Image.LANCZOS)
    c.save(f'/tmp/hero/hero-{name}.webp',quality=84 if '-' in name.replace('active-life','al') else 88)
fs=sorted(glob.glob('/tmp/hero/*-[2-5].webp'))
th=[Image.open(f).convert('RGB') for f in fs]
for t in th: t.thumbnail((170,293))
cols=6; rows=(len(th)+cols-1)//cols
sheet=Image.new('RGB',(cols*175,rows*300),'white')
for i,t in enumerate(th): sheet.paste(t,((i%cols)*175,(i//cols)*300))
sheet.save('/tmp/hero_sheet.jpg',quality=85)
