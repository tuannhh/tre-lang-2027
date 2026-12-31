"""Cắt ảnh từ bản in đã chuyển sRGB (D:/_tre-lang-tam/rgb) thành ảnh gốc cho web ở media-goc/anh. Chỉ cắt, không vẽ lại ảnh người thật."""
import numpy as np,cv2,json,os,re,sys
from PIL import Image
G='D:/MISA-project/tre-lang-2027/'; R='D:/_tre-lang-tam/rgb/'; O=G+'media-goc/anh/'; T=G+'nguon/trang/'
def luu(im,ten,mx=2600):
    im=im.copy(); im.thumbnail((mx,mx),Image.LANCZOS)
    if im.mode=='RGBA' and im.getextrema()[3][0]==255: im=im.convert('RGB')
    if im.mode=='RGBA': im.save(O+ten+'.png',compress_level=6)
    else: im.convert('RGB').save(O+ten+'.jpg',quality=93,subsampling=0)
def mo(f): return Image.open(R+f)
def cat(p,box,ten,luoi=(660,904)):
    a=mo(p); W,H=a.size; x0,y0,x1,y1=box; luu(a.crop((round(x0/luoi[0]*W),round(y0/luoi[1]*H),round(x1/luoi[0]*W),round(y1/luoi[1]*H))),ten)
P1=[(1,1)]
# --- 15 tin
A=[(337,123,603,297),(70,378,348,550),(331,646,609,820)]; B=[(50,111,324,285),(310,378,584,553),(51,634,325,808)]; C_=[(337,111,611,285),(79,382,353,556),(337,646,611,820)]
for k,(p,bs) in enumerate((('29',A),('30',B),('31',C_),('32',B),('33',C_))):
    for j,b in enumerate(bs): cat(f'p{p}-0.jpg',b,f'tin-{k*3+j+1:02d}')
# --- 10 người (cắt cả nền kem của trang, thẻ trên web dùng đúng màu nền này)
N=[('51',(362,400,612,636)),('51',(38,608,310,857)),('52',(372,46,614,264)),('52',(46,252,284,472)),('52',(372,458,614,674)),('52',(46,628,284,856)),('53',(383,54,620,284)),('53',(46,250,298,470)),('53',(384,440,620,672)),('53',(30,642,296,868))]
for i,(p,b) in enumerate(N): cat(f'p{p}-0.jpg',b,f'nguoi-{i+1:02d}')
cat('p51-0.jpg',(397,0,660,300),'ngon-lua-dau')
cat('p54-0.jpg',(70,121,586,440),'ho-tuong-dau'); cat('p54-0.jpg',(235,612,600,835),'ho-tuong-rung')
for i,b in enumerate([(74,584,251,702),(262,591,409,699),(419,590,598,704),(75,743,251,827),(262,712,409,834),(420,743,598,827)]): cat('p55-0.jpg',b,f'ho-tuong-{i+1}')
cat('p56-0.jpg',(58,590,594,822),'team-dau')
for i,b in enumerate([(79,151,207,219),(222,145,451,267),(466,151,595,219),(73,231,229,309),(442,231,597,309),(254,287,422,372),(74,339,228,419),(442,339,597,419),(222,394,451,513),(79,430,193,489),(479,431,595,489),(102,501,311,625),(316,536,438,610),(442,501,585,584)]): cat('p57-0.jpg',b,f'the-thao-{i+1:02d}')
cat('p58-0.jpg',(0,40,660,850),'shine-up')
for i,b in enumerate([(31,292,161,403),(173,291,326,388),(337,293,464,385),(477,291,629,388),(31,414,161,498),(173,417,326,500),(337,396,464,505),(477,417,628,500)]): cat('p59-0.jpg',b,f'shine-{i+1}')
cat('p59-0.jpg',(31,570,627,824),'shine-san-khau')
# --- đầu bài
def xoa(p,boxes,cut,ten,lech=None):
    """Xoá dòng tên in dọc trên mảng nền trang trí (tên hiện bằng chữ thật trên web)."""
    a=np.asarray(mo(p).convert('RGB')).copy(); H,W=a.shape[:2]
    for b in boxes:
        x0,y0,x1,y1=int(b[0]*W),int(b[1]*H),int(b[2]*W),int(b[3]*H); z=a[y0:y1,x0:x1].astype(np.int16)
        nen=cv2.medianBlur(z.astype(np.uint8),151).astype(np.int16); m=((z-nen).min(2)>14).astype(np.uint8); m=cv2.dilate(m,np.ones((17,17),np.uint8))
        k=4; s=cv2.resize(z.astype(np.uint8),None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA); ms=cv2.resize(m,(s.shape[1],s.shape[0]),interpolation=cv2.INTER_NEAREST)
        f=cv2.resize(cv2.inpaint(s,ms,6,cv2.INPAINT_TELEA),(z.shape[1],z.shape[0]),interpolation=cv2.INTER_CUBIC); w=cv2.GaussianBlur(m.astype(np.float32),(0,0),5)[...,None]
        a[y0:y1,x0:x1]=(z*(1-w)+f*w).clip(0,255).astype(np.uint8)
    x0,y0,x1,y1=cut; luu(Image.fromarray(a[int(y0*H):int(y1*H),int(x0*W):int(x1*W)]),ten)
xoa('p04-0.jpg',[(.805,.385,.905,.70)],(0,0,1,1),'chu-tich')
xoa('p10-0.jpg',[(.10,.36,.195,.60)],(0.03,.04,.97,.625),'tong-giam-doc')
def xoa_do(p,da_giac,cut,ten,nguong=88):
    """Chữ trắng trên nền xanh: tách theo kênh đỏ trong đa giác (toạ độ 0..1) rồi vá nền. Không chạm vào người."""
    a=np.asarray(mo(p).convert('RGB')).copy(); H,W=a.shape[:2]; v=np.zeros((H,W),np.uint8); cv2.fillPoly(v,[np.array([(x*W,y*H) for x,y in da_giac],np.int32)],1)
    m=cv2.dilate(((a[...,0]>nguong)&(v>0)).astype(np.uint8),np.ones((25,25),np.uint8))*cv2.dilate(v,np.ones((9,9),np.uint8)); ys,xs=np.where(m); y0,y1,x0,x1=ys.min()-60,ys.max()+60,xs.min()-60,xs.max()+60
    z=a[y0:y1,x0:x1]; k=3; s=cv2.resize(z,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA); ms=cv2.resize(m[y0:y1,x0:x1],(s.shape[1],s.shape[0]),interpolation=cv2.INTER_NEAREST)
    f=cv2.resize(cv2.inpaint(s,ms,9,cv2.INPAINT_TELEA),(z.shape[1],z.shape[0]),interpolation=cv2.INTER_CUBIC); w=cv2.GaussianBlur(m[y0:y1,x0:x1].astype(np.float32),(0,0),4)[...,None]; w=np.maximum(w,cv2.erode(m[y0:y1,x0:x1],np.ones((7,7),np.uint8))[...,None])
    a[y0:y1,x0:x1]=(z*(1-w)+f*w).clip(0,255).astype(np.uint8); x0,y0,x1,y1=cut; luu(Image.fromarray(a[int(y0*H):int(y1*H),int(x0*W):int(x1*W)]),ten)
xoa_do('p14-0.jpg',[(.105,.166),(.205,.166),(.205,.413),(.158,.413),(.112,.378)],(0.03,.04,1,.655),'pho-tgd-nguyen')
xoa('p18-0.jpg',[(.795,.23,.885,.585)],(0.05,.04,.95,.665),'pho-tgd-minh')
def pc(p,b,ten): cat(p,tuple(v*100 for v in b),ten,(100,100))
pc('p35-0.jpg',(.505,.02,.985,.655),'oneai-dau'); pc('p42-0.jpg',(.2,.44,.8,.95),'mot-cua-dau'); pc('p44-0.jpg',(.595,.3,1,.99),'kiem-toan-dau')
pc('p60-0.jpg',(.03,.35,.97,.835),'qc-hst'); pc('p12-0.jpg',(.405,.325,.6,.695),'con-nguoi-ai')
def tr(p,b,ten):
    a=Image.open(T+f't-{p}.jpg'); W,H=a.size; luu(a.crop((int(b[0]*W),int(b[1]*H),int(b[2]*W),int(b[3]*H))),ten)
for p in (28,34,38,39,49,60): tr(str(p),(0,0,1,1),f'qc-p{p}')
tr('49',(.597,.09,.985,.462),'qc-igov'); tr('39',(.505-.292,.723-.212,.505+.292,.723+.212),'qc-ihos'); tr('38',(.04,.345,.96,.708),'qc-amis')
for t,f in (('qc-ava','BAN HÀNG'),('qc-oneai','OneAI'),('ava-ban-hang','BAN HÀNG'),('nv-ava','AVA'),('nv-cskh','CSKH'),('nv-ketoan','Ke toan'),('nv-nhansu','Nhan Su'),('nv-avachat','AVA CHAT'),('nv-ceo','CEO'),('nv-dieuhanh','Dieu hanh'),('nv-sanxuat','San xuat'),('nv-it','IT')):
    a=Image.open(f'D:/Mascot/{f}.png').convert('RGBA'); a=a.crop(a.getchannel('A').point(lambda v:255*(v>12)).getbbox()); luu(a,t,1500)
# --- ảnh dùng nguyên khung
d=json.load(open(G+'src/noi-dung/tap-chi.json',encoding='utf-8')); S=json.dumps(d)
for f in sorted(set(re.findall(r'"(p\d\d-\d)"',S))):
    for e in ('jpg','png'):
        if os.path.exists(R+f+'.'+e): a=mo(f+'.'+e); luu(a,f); break
    else: print('THIEU',f)
co={x.rsplit('.',1)[0] for x in os.listdir(O)}
print(len(co),'anh; thieu:',[f for f in set(re.findall(r'"f": "([\w-]+)"',S))|set(re.findall(r'"anh": "([\w-]+)"',S)) if f not in co and not f.startswith('cm-')])
