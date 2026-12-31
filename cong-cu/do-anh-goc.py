# Dò ảnh gốc nét cao trùng với ảnh trong PDF (SIFT + homography). python do-anh-goc.py
import cv2,numpy as np,glob,os,json,sys
from concurrent.futures import ThreadPoolExecutor
sys.stdout.reconfigure(encoding='utf-8')
rd=lambda p,g=0:cv2.imdecode(np.fromfile(p,np.uint8),g)
S=[]
for r in ['D:/Dấu ấn 2026','D:/MISA-project/dau-an-misa-2026-emagazine/media-goc','D:/MISA-project/dau-an-misa-2026-emagazine/bo-anh-facebook','D:/MISA-project/dau-an-misa-2026','D:/MISA-project/phim-gioi-thieu-misa-2027/v5/anh','D:/MISA-project/phim-gioi-thieu-misa-2027/assets','D:/MISA-project/brochure-ihos-2026','D:/MISA-project/tham-luan-cuc-thue-2026','D:/MISA-project/hoi-thao-thue-2026','D:/MISA-project/agentic-commerce-2026','D:/MISA-project/ai360-misa-2026','C:/Users/A04-0035/Downloads','C:/Users/A04-0035/Desktop','D:/MISA-project/xuong-marketing','D:/MISA-project/Xuong-slide-output','D:/MISA-project/misa-flipbook-plan','D:/MISA-project/misa-media-agent']:
    for b,ds,fs in os.walk(r):
        ds[:]=[x for x in ds if x not in('node_modules','.git','dist','.venv')]
        for f in fs:
            if f.lower().endswith(('.jpg','.jpeg','.png','.webp')):
                p=b+'/'+f
                if 60e3<os.path.getsize(p)<60e6: S.append(p)
Q=[]
for p in sorted(glob.glob('nguon/anh-goc/a-*.jpg')):
    im=rd(p)
    if im is None or min(im.shape)<130 or im.shape[1]*im.shape[0]<34000: continue
    Q.append((p,im))
print(len(S),'nguồn',len(Q),'ảnh báo',flush=True)
def ft(im,m):
    h=max(im.shape); k=min(1,m/h) if h>m else 1
    im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if k<1 else im
    kp,d=cv2.SIFT_create(1500).detectAndCompute(im,None); 
    if d is None: return None
    d=np.sqrt(d/(d.sum(1,keepdims=True)+1e-7)); return np.float32([x.pt for x in kp])/k,d.astype(np.float32)
QF=[(p,ft(i,1100)) for p,i in Q]
def one(s):
    try:
        im=rd(s); F=ft(im,900); R=[]
        if F is None: return R
        fl=cv2.FlannBasedMatcher(dict(algorithm=1,trees=4),dict(checks=40))
        for p,f in QF:
            m=[a for a,b in fl.knnMatch(f[1],F[1],k=2) if a.distance<.7*b.distance]
            if len(m)<18: continue
            H,k=cv2.findHomography(np.float32([f[0][a.queryIdx] for a in m]),np.float32([F[0][a.trainIdx] for a in m]),cv2.RANSAC,6)
            if H is None or k.sum()<16: continue
            sc=float(np.sqrt(abs(np.linalg.det(H[:2,:2]))))
            R.append(dict(q=os.path.basename(p),s=s,n=int(k.sum()),ti=round(sc,2),size=im.shape[::-1],H=H.tolist()))
        return R
    except Exception as e: return []
cv2.setNumThreads(1)
with ThreadPoolExecutor(12) as ex: A=[r for R in ex.map(one,S) for r in R]
A.sort(key=lambda r:(r['q'],-r['ti'])); json.dump(A,open('nguon/khop.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
for r in A: print(r['q'],r['n'],r['ti'],r['size'],r['s'][-70:])
