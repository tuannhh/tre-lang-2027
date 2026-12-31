"""Ghép giọng đọc và lấy mốc giây từng đoạn theo độ dài chữ + chỗ lặng (không cần nhận dạng tiếng nói).
Bài nào đã có mốc từ Whisper (giong/nghe/<id>.json, kiểu 'w') thì giữ nguyên; đồng thời đo sai số của cách này trên các bài đó."""
import json,os,re,subprocess,glob
from concurrent.futures import ThreadPoolExecutor
G='D:/MISA-project/tre-lang-2027/'; T=G+'giong/tho/'; O=G+'cong/giong/'
L=json.loads(subprocess.run(['node','--input-type=module','-e',"import('file:///D:/MISA-project/tre-lang-2027/cong-cu/loi-doc.mjs').then(m=>console.log(JSON.stringify(m.tatCa().map(b=>({id:b.id,k:m.chia(b.d)})))))"],capture_output=True,text=True,encoding='utf-8').stdout)
def lang(f):
    e=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','silencedetect=noise=-36dB:d=0.28','-f','null','-'],capture_output=True,text=True).stderr
    h,m,s=re.search(r'Duration: (\d+):(\d+):([\d.]+)',e).groups(); D=int(h)*3600+int(m)*60+float(s)
    a=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',e)]; b=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',e)]; return D,list(zip(a,b))
nang=lambda t: len(re.sub(r'\s','',t))+7*len(re.findall(r'[.!?:]',t))+3*len(re.findall(r'[,;–]',t))+6
def lam(b):
    goc=0; moc=[]; td=[]; fs=[f"{T}{b['id']}.{j}.mp3" for j in range(len(b['k']))]
    for f,k in zip(fs,b['k']):
        D,S=lang(f); w=[nang(t) for _,t in k]; tong=sum(w); c=0; truoc=0; td.append(sum(len(t) for _,t in k)/D)
        for n,(i,t) in enumerate(k):
            u=c/tong*D
            if n:
                q=[(abs(e-u)-(e-s)*2.2,e) for s,e in S if e>truoc+.4 and abs(e-u)<max(2.5,.05*D*min(1,(w[n]+w[n-1])/tong*4))]; u=min(q)[1]-.08 if q else max(u,truoc+.3)
            moc.append([i,round(goc+u,2)]); truoc=u; c+=w[n]
        goc+=D+.45
    out=O+b['id']+'.mp3'
    if not os.path.exists(out) or os.path.getmtime(out)<max(map(os.path.getmtime,fs)):
        n=len(fs); fl=''.join(f'[{i}:a]aresample=44100,aformat=channel_layouts=mono,apad=pad_dur=0.45[a{i}];' for i in range(n))+''.join(f'[a{i}]' for i in range(n))+f'concat=n={n}:v=0:a=1,loudnorm=I=-17:TP=-1.5:LRA=11[o]'
        subprocess.run(['ffmpeg','-y','-v','error',*sum((['-i',f] for f in fs),[]),'-filter_complex',fl,'-map','[o]','-ar','44100','-ac','1','-b:a','64k',out],check=True)
    return b['id'],round(lang(out)[0],1),moc,td
with ThreadPoolExecutor(5) as P: R=list(P.map(lam,L))
K={}
for id,s,m,td in R:
    p=G+'giong/nghe/'+id+'.json'; w=json.load(open(p,encoding='utf-8')) if os.path.exists(p) else None; sai=''
    if w and len(w['d'])==len(m): e=sorted(abs(a[1]-b[1]) for a,b in zip(w['d'],m)); sai=f'lệch so với Whisper: giữa {e[len(e)//2]:.1f}s, 90% {e[int(len(e)*.9)]:.1f}s'
    # Whisper đôi khi bỏ sót tiêu đề ngắn: chỉ dùng mốc Whisper khi khớp trên 0,96
    K[id]=dict(s=s,d=w['d'] if w and w['ty']>.96 and len(w['d'])==len(m) else m); print(id[:44],s,'giây; tốc độ',' '.join(f'{x:.1f}' for x in td),'chữ/giây;',sai)
json.dump(K,open(G+'src/noi-dung/giong.json','w'),separators=(',',':')); print(len(K),'bài', round(sum(x['s'] for x in K.values())/60),'phút')
