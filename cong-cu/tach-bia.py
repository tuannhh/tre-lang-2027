"""Tách lớp trang bìa: nhân vật + đĩa thành phố (nguyên điểm ảnh bản in), chữ tạp chí, chữ chủ đề."""
import sys; sys.path.insert(0,'D:/MISA-project/tre-lang-2027/cong-cu')
import numpy as np,cv2
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
im=np.asarray(Image.open('D:/_tre-lang-tam/rgb/p01-0.jpg').convert('RGB')); H,W=im.shape[:2]; O='D:/_tre-lang-tam/tach/'
s=W/700; X=lambda *v:[int(round(a*s)) for a in v]
import os
if not os.path.exists(O+'bia-mask.npy') or '-m' in sys.argv:
    import importlib; tl=importlib.import_module('tach-lop'); M=np.zeros((H,W),np.float32)
    B=[X(130,470,262,700),X(150,480,300,690),X(410,470,570,690),X(425,480,560,620),X(530,525,668,690),X(180,540,420,700),X(340,530,600,690)]
    def f(b): return b,tl.mask(im[b[1]:b[3],b[0]:b[2]])
    for b in B:
        b,m=f(b); h,w=m.shape
        e=np.minimum.reduce([np.minimum(np.arange(w),np.arange(w)[::-1])[None].repeat(h,0),np.arange(h)[:,None].repeat(w,1),np.arange(h)[::-1][:,None].repeat(w,1)])/25.
        M[b[1]:b[3],b[0]:b[2]]=np.maximum(M[b[1]:b[3],b[0]:b[2]],m*e.clip(0,1))
    np.save(O+'bia-mask.npy',M.astype(np.float16))
M=np.load(O+'bia-mask.npy').astype(np.float32)
D=np.zeros((H,W),np.uint8)
for cy,ry in ((706,101),(735,98)): cv2.ellipse(D,tuple(X(381,cy)),tuple(X(284,ry)),0,0,360,255,-1)
cv2.rectangle(D,tuple(X(97,706)),tuple(X(665,735)),255,-1)
for a,b,c,d in ((121,654,227,693),(554,655,646,701)): cv2.rectangle(D,tuple(X(a,b)),tuple(X(c,d)),255,-1)
D=cv2.GaussianBlur(D,(0,0),9).astype(np.float32)/255
A=np.maximum(M,D); y0,y1,x0,x1=X(470,850,80,690)
A[:, :X(84)[0]]=0; o=np.dstack([im,(A*255).astype(np.uint8)])[y0:y1,x0:x1]; Image.fromarray(o,'RGBA').save(O+'bia-canh.png',compress_level=3); print('canh',o.shape,(x0,y0,x1,y1))
def chu(box,lo,hi,ten,kenh):
    a,b,c,d=X(*box); z=im[b:d,a:c].astype(np.float32); g=z[...,kenh]; al=((g-lo)/(hi-lo)).clip(0,1); al=al*al*(3-2*al)
    bg=np.array([20,70,225],np.float32); rgb=((z-bg*(1-al[...,None]))/np.maximum(al[...,None],.15)).clip(0,255)
    Image.fromarray(np.dstack([rgb,al*255]).astype(np.uint8),'RGBA').save(O+ten+'.png',compress_level=3); print(ten,z.shape)
chu((95,60,620,292),90,215,'chu-trelang',0); chu((64,318,386,500),140,215,'chu-buttoc',1)
def xem(f,k):
    a=Image.open(O+f+'.png'); b=Image.new('RGB',a.size,(40,110,40)); b.paste(a,(0,0),a.split()[3]); b.thumbnail((k,k)); return b
S=Image.new('RGB',(1500,1500),'black'); S.paste(xem('bia-canh',1500),(0,0)); S.paste(xem('chu-trelang',740),(0,960)); S.paste(xem('chu-buttoc',740),(750,960)); S.save(O+'bia.jpg',quality=88)
