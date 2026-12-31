# Tách chữ từ PDF thành đoạn văn theo hình học (cột, khoảng cách dòng, cỡ chữ). Ra nguon/chu/pXX.txt
import pymupdf, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
d=pymupdf.open('nguon/pdf/tre-lang-2027.pdf'); os.makedirs('nguon/chu',exist_ok=True)
for i,pg in enumerate(d,1):
    L=[]
    for b in pg.get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            t=''.join(s['text'] for s in l['spans'])
            if not t.strip(): continue
            s=max(l['spans'],key=lambda s:len(s['text'])); x0,y0,x1,y1=l['bbox']
            L.append(dict(x0=x0,x1=x1,y0=y0,y1=y1,b=l['spans'][0]['origin'][1],t=t,f=s['font'].split('+')[-1],z=round(s['size'],1),c='%06x'%s['color'],col=0 if x0<258 else 1, w=x1-x0))
    out=[]; cur=None
    for l in L:
        same=cur and l['f']==cur['f'] and abs(l['z']-cur['z'])<.4 and 0<=l['b']-cur['b']<cur['z']*1.75 and abs(l['x0']-cur['X'])<60 or (cur and abs(l['b']-cur['b'])<1.5 and l['x0']>=cur['x1']-3)
        if same:
            sep='' if abs(l['b']-cur['b'])<1.5 or cur['t'].endswith(' ') else ' '
            cur['t']+=sep+l['t']; cur['b']=l['b']; cur['x1']=l['x1']; cur['y1']=l['y1']
        else:
            cur=dict(l,X=l['x0']); out.append(cur)
    with open(f'nguon/chu/p{i:02d}.txt','w',encoding='utf-8') as f:
        for o in out: f.write(f"[{o['f'][:22]} {o['z']} #{o['c']} x{o['X']:.0f} y{o['y0']:.0f}] {re.sub(r' +',' ',o['t']).strip()}\n")
