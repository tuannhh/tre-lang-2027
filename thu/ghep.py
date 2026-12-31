import sys,glob
from PIL import Image
ra,cot,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); f=[x for n in sys.argv[4:] for x in sorted(glob.glob(f'D:/_tre-lang-tam/anh/{n}-*.jpg'),key=lambda s:int(s.rsplit('-',1)[1][:-4]))]
a=[Image.open(x) for x in f]; a=[x.resize((w,round(w*x.height/x.width)),Image.LANCZOS) for x in a]; h=max(x.height for x in a)+4; S=Image.new('RGB',(cot*(w+4),h*-(-len(a)//cot)),'#f0f')
for i,x in enumerate(a): S.paste(x,(i%cot*(w+4),i//cot*h))
S.save(f'D:/_tre-lang-tam/anh/{ra}.jpg',quality=86)
