# Tìm hồ sơ CMYK cho kết quả gần nhất với bản PDF web (RGB). So trên ảnh cả trang.
import numpy as np,io,glob
from PIL import Image,ImageCms
import pymupdf
Image.MAX_IMAGE_PIXELS=None
W=pymupdf.open('D:/MISA-project/tre-lang-2027/nguon/pdf/tre-lang-2027.pdf'); P=pymupdf.open('D:/MISA-project/tre-lang-2027/nguon/ban-in/ban-goc.pdf')
def lon(d,p):
    L=[i for i in d[p-1].get_images(full=True)]
    i=max(L,key=lambda i:i[2]*i[3]); r=d[p-1].get_image_rects(i[0])[0]
    x=d.extract_image(i[0]); return i,r,x
C='C:/Program Files (x86)/Common Files/Adobe/Color/Profiles/'
import os
ps=[p for r in(C,C+'Recommended/') for p in glob.glob(r+'*.icc') if any(k in p for k in('SWOP','FOGRA39','FOGRA27','GRACoL','JapanColor2001Coated','USSheetfedCoated'))]
sr=ImageCms.createProfile('sRGB')
for p in(1,4,10,29,51,56):
    i,r,x=lon(P,p); wi,wr,wx=lon(W,p)
    print(p,'in',i[2:6],r,'web',wi[2:6],wr)
    im=Image.open(io.BytesIO(x['image'])) if x['ext']!='png' else None
    if im is None or im.mode!='CMYK':
        pm=pymupdf.Pixmap(P,i[0]); 
        if pm.n!=4: print('  bo qua',x['ext'],pm.n); continue
        im=Image.frombytes('CMYK',(pm.w,pm.h),pm.samples)
    w=Image.open(io.BytesIO(wx['image'])).convert('RGB').resize((350,480),3)
    # cung vung trang
    im=im.resize((350,480),Image.BOX)
    w=np.asarray(w).astype(float)
    if p==1: Image.fromarray(w.astype('uint8')).save('w1.png')
    best=[]
    for q in ps:
        for inv in(0,1):
            a=im if not inv else Image.fromarray(255-np.asarray(im),'CMYK')
            for it,nm in((1,'rel'),(0,'per')):
                for bpc in(0,0x2000):
                    t=ImageCms.buildTransform(q,sr,'CMYK','RGB',it,flags=bpc)
                    g=np.asarray(ImageCms.applyTransform(a,t)).astype(float)
                    best.append((abs(g-w).mean(),os.path.basename(q),inv,nm,bpc>0))
    best.sort(); print('  ',best[:4])
