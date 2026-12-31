"""Tách nhân vật khỏi nền bằng BiRefNet (không vẽ lại, giữ nguyên điểm ảnh khuôn mặt). Chạy bằng venv nexus-armor-video."""
import numpy as np,cv2,sys,onnxruntime as ort
from PIL import Image
M='D:/MISA-project/nexus-armor-video/models/models/birefnet-portrait/birefnet-portrait.onnx'
S=ort.InferenceSession(M,providers=['CUDAExecutionProvider','CPUExecutionProvider']); N=S.get_inputs()[0].name
def mask(im):
    a=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    a=((a-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    o=S.run(None,{N:a})[-1][0,0]; o=1/(1+np.exp(-o)) if o.min()<0 or o.max()>1 else o
    return cv2.resize(o,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)
R='D:/_tre-lang-tam/rgb/'; O='D:/_tre-lang-tam/tach/'
def cat(f,box,ten):
    im=np.asarray(Image.open(R+f).convert('RGB').crop(box)); m=mask(im)
    Image.fromarray(np.dstack([im,(m*255).astype(np.uint8)]),'RGBA').save(O+ten+'.png',compress_level=2)
    bg=np.zeros_like(im); bg[:]=(40,110,40); s=(im*m[...,None]+bg*(1-m[...,None])).astype(np.uint8); k=700/max(s.shape); return cv2.resize(s,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
L=[('p01-0.jpg',(700,2380,3472,3420),'bia-nguoi'),('p01-0.jpg',(1330,2330,1900,2780),'bia-ava'),('p01-0.jpg',(400,3080,3400,4130),'bia-dia'),
('p04-0.jpg',(150,200,3100,2800),'chu-tich'),('p10-0.jpg',(300,200,3300,3150),'tgd'),('p14-0.jpg',(150,200,3300,3250),'nguyen'),('p18-0.jpg',(100,200,3300,3400),'minh'),('p02-0.jpg',(150,1950,1300,3184),'de')]
if __name__=='__main__':
    B=[cat(*x) for x in L]; W=np.full((1450,2850,3),60,np.uint8)
    for i,b in enumerate(B): y,x=i//4*720,i%4*710; W[y:y+b.shape[0],x:x+b.shape[1]]=b
    Image.fromarray(W).save(O+'bang.jpg',quality=85); print(S.get_providers())
