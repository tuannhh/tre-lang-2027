"""Ảnh bản in (CMYK, 300-450 dpi) -> sRGB, lấy lại màu gốc theo bản PDF web (RGB, 96 dpi).
1) CMYK -> sRGB bằng hồ sơ SWOP  2) khớp hình với ảnh cùng chỗ ở bản web (ECC)
3) học bảng màu 3D in -> web  4) bù phần lệch màu tần số thấp. Chi tiết nét luôn lấy từ bản in.
python chuyen-mau.py [trang ...]   ->  D:/_tre-lang-tam/rgb/pXX-n.jpg|png + bao-cao.json"""
import sys,io,os,json
import numpy as np,cv2,pymupdf
from PIL import Image,ImageCms
from concurrent.futures import ProcessPoolExecutor
G='D:/MISA-project/tre-lang-2027/nguon/'; O='D:/_tre-lang-tam/rgb/'; os.makedirs(O,exist_ok=True)
C='C:/Program Files (x86)/Common Files/Adobe/Color/Profiles/Recommended/USWebCoatedSWOP.icc'
Image.MAX_IMAGE_PIXELS=None; T=8.504
def lay(d,i):
    pm=pymupdf.Pixmap(d,i[0]); n=pm.n-pm.alpha
    if pm.colorspace is None: return None
    if n==4:
        im=Image.frombytes('CMYK',(pm.w,pm.h),pm.samples)
        t=ImageCms.buildTransform(C,ImageCms.createProfile('sRGB'),'CMYK','RGB',1,flags=0x2000)
        return np.asarray(ImageCms.applyTransform(im,t))
    if n==1: pm=pymupdf.Pixmap(pymupdf.csRGB,pm)
    return np.frombuffer(pm.samples,np.uint8).reshape(pm.h,pm.w,pm.n)[:,:,:3].copy()
def mask(d,i):
    if not i[1]: return None
    pm=pymupdf.Pixmap(d,i[1]); return np.frombuffer(pm.samples,np.uint8).reshape(pm.h,pm.w,-1)[:,:,0].copy()
def gf(V,s):
    r=min(8,max(1,int(3*s))); k=np.exp(-np.arange(-r,r+1)**2/(2*s*s)); k/=k.sum()
    for ax in range(3): V=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),ax,V)
    return V
def lut(src,dst,w,N=17):
    """LUT N^3 bằng gom trọng số tam tuyến + làm trơn dần (điền ô trống)."""
    s=src.reshape(-1,3)/255*(N-1); d=dst.reshape(-1,3).astype(np.float64); w=w.reshape(-1)
    f=np.minimum(s.astype(int),N-2); r=s-f
    A=np.zeros((N,N,N)); B=np.zeros((N,N,N,3)); D=d-src.reshape(-1,3)
    for c in range(8):
        o=[(c>>k)&1 for k in range(3)]
        ww=w*np.prod([r[:,k] if o[k] else 1-r[:,k] for k in range(3)],0)
        ix=(f[:,0]+o[0],f[:,1]+o[1],f[:,2]+o[2]); np.add.at(A,ix,ww)
        for k in range(3): np.add.at(B[...,k],ix,ww*D[:,k])
    num=B.copy(); den=A.copy()
    for sg,g in((.6,.3),(1.2,.05),(2.5,.005),(5,.0005)):
        den+=g*gf(A,sg); 
        for k in range(3): num[...,k]+=g*gf(B[...,k],sg)
    return num/(den[...,None]+1e-9)
def ap(L,im):
    N=L.shape[0]; out=np.empty(im.shape,np.float32); L=L.astype(np.float32).reshape(-1,3)
    for y in range(0,im.shape[0],256):                      # nội suy tam tuyến từng dải cho nhẹ RAM
        t=im[y:y+256].astype(np.float32); c=t.reshape(-1,3)/255*(N-1); f=np.minimum(c.astype(np.int32),N-2); r=c-f; v=0
        for q in range(8):
            o=[(q>>k)&1 for k in range(3)]
            w=np.ones(len(c),np.float32)
            for k in range(3): w=w*(r[:,k] if o[k] else 1-r[:,k])
            v=v+w[:,None]*L[((f[:,0]+o[0])*N+f[:,1]+o[1])*N+f[:,2]+o[2]]
        out[y:y+256]=t+v.reshape(t.shape)
    return out
def trang(p):
    cv2.setNumThreads(1); P=pymupdf.open(G+'ban-in/ban-goc.pdf'); W=pymupdf.open(G+'pdf/tre-lang-2027.pdf'); R=[]
    wi=[(i,W[p-1].get_image_rects(i[0])) for i in W[p-1].get_images(full=True) if min(i[2:4])>40]
    wi=[(i,r[0]+(T,T,T,T)) for i,r in wi if r]
    for k,i in enumerate(P[p-1].get_images(full=True)):
        if min(i[2:4])<150: continue
        rr=P[p-1].get_image_rects(i[0]); 
        if not rr: continue
        r=rr[0]; b=None;bs=0
        for j,q in wi:
            t=r&q; s=(t.get_area()/(r|q).get_area()) if not t.is_empty else 0
            if s>bs: bs=s;b=(j,q)
        a=lay(P,i)
        if a is None: continue
        rec=dict(p=p,k=k,rect=[round(x,1) for x in r],size=[i[2],i[3]],iou=round(bs,2)); m=mask(P,i); out=a.astype(np.float32)
        if bs>.6:
            w=lay(W,b[0]).astype(np.float32); q=b[1]; h0,w0=w.shape[:2]; H,Wd=a.shape[:2]
            # ma trận: điểm ảnh web -> điểm ảnh in
            sx,sy=q.width/w0*Wd/r.width,q.height/h0*H/r.height; M=np.float32([[sx,0,(q.x0-r.x0)/r.width*Wd],[0,sy,(q.y0-r.y0)/r.height*H]])
            f=1/max(sx,1); sm=cv2.resize(a,None,fx=f,fy=f,interpolation=cv2.INTER_AREA).astype(np.float32); f=sm.shape[1]/Wd; fy=sm.shape[0]/H
            M2=M.copy(); M2[0]*=f; M2[1]*=fy; inv=cv2.invertAffineTransform(M2).astype(np.float32)
            g=lambda x:cv2.GaussianBlur(cv2.cvtColor(x.clip(0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY),(0,0),1).astype(np.float32)
            hs,ws=sm.shape[:2]; mw=mask(W,b[0]); mw=np.ones((h0,w0),np.float32) if mw is None else (cv2.resize(mw,(w0,h0))>200).astype(np.float32)
            mp=1 if m is None else (cv2.resize(m,(ws,hs),interpolation=cv2.INTER_AREA)>200)
            def dat(v):                                     # đặt ảnh web lên ảnh in, trả độ giống trong vùng nhìn thấy
                z=cv2.warpAffine(w,v,(ws,hs),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
                o=(cv2.warpAffine(mw,v,(ws,hs),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)*mp>.99).astype(np.uint8); o=cv2.erode(o,np.ones((3,3)))>0
                if o.sum()<200: return 0,z,o
                return float(np.corrcoef(g(sm)[o],g(z)[o])[0,1]),z,o
            cc,wm,ma=dat(inv)
            try:
                _,v=cv2.findTransformECC(g(sm),g(w),inv.copy(),cv2.MOTION_AFFINE,(3,120,1e-6),(mw*255).astype(np.uint8),5)
                if abs(v-inv)[:,2].max()<=14:
                    c2=dat(v)
                    if c2[0]>cc: cc,wm,ma=c2
            except cv2.error: pass
            ma=ma.astype(np.float32)
            rec['cc']=round(float(cc),3); d0=float((abs(sm-wm).mean(2)*ma).sum()/(ma.sum()+1)); rec['lech0']=round(d0,1)
            if cc>.75 and ma.sum()>300:
                bl=lambda x:cv2.GaussianBlur(x,(0,0),1.2); s1,w1=bl(sm),bl(wm); ww=ma*np.exp(-abs(cv2.Laplacian(g(sm),cv2.CV_32F))/12)
                L=lut(s1,w1,ww); fit=ap(L,s1); res=(w1-fit)*ma[...,None]
                S=5; nb=cv2.GaussianBlur(ma,(0,0),S)[...,None]; rl=cv2.GaussianBlur(res,(0,0),S)/(nb+.05)
                rec['lech1']=round(float((abs(fit+rl-w1).mean(2)*ma).sum()/ma.sum()),1)
                out=ap(L,a)+cv2.resize(rl,(Wd,H),interpolation=cv2.INTER_CUBIC)
        o=out.clip(0,255).astype(np.uint8); nm=f'p{p:02d}-{k}'
        if m is not None:
            if m.shape!=o.shape[:2]: m=cv2.resize(m,(o.shape[1],o.shape[0]),interpolation=cv2.INTER_AREA)
            Image.fromarray(np.dstack([o,m]),'RGBA').save(O+nm+'.png',compress_level=1); rec['f']=nm+'.png'
        else: Image.fromarray(o).save(O+nm+'.jpg',quality=95,subsampling=0); rec['f']=nm+'.jpg'
        R.append(rec)
    return R
if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf-8'); ps=[int(x) for x in sys.argv[1:]] or range(1,61)
    with ProcessPoolExecutor(5) as ex: A=[r for R in ex.map(trang,ps) for r in R]
    import os
    cu=json.load(open(O+'bao-cao.json')) if os.path.exists(O+'bao-cao.json') else []
    A=sorted([r for r in cu if r['p'] not in set(ps)]+A,key=lambda r:(r['p'],r['k'])); json.dump(A,open(O+'bao-cao.json','w'),indent=0)
    for r in A: r['p'] in set(ps) and print(r)
