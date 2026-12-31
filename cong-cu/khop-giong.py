"""Ghép các phần giọng đọc thành 1 tệp mỗi bài (mono 64 kbps, cân âm lượng), nghe lại bằng Whisper để kiểm tra và lấy mốc giây từng đoạn."""
import json,os,re,subprocess,sys,difflib,glob
os.environ['PATH']='D:/MISA-project/_venvs/ai-style-booth/Lib/site-packages/torch/lib;'+os.environ['PATH']; os.add_dll_directory('D:/MISA-project/_venvs/ai-style-booth/Lib/site-packages/torch/lib')
from faster_whisper import WhisperModel
G='D:/MISA-project/tre-lang-2027/'; T=G+'giong/tho/'; O=G+'cong/giong/'; os.makedirs(O,exist_ok=True); os.makedirs(G+'giong/nghe',exist_ok=True)
L=json.loads(subprocess.run(['node','--input-type=module','-e',"import('file:///D:/MISA-project/tre-lang-2027/cong-cu/loi-doc.mjs').then(m=>console.log(JSON.stringify(m.tatCa().map(b=>({id:b.id,k:m.chia(b.d)})))))"],capture_output=True,text=True,encoding='utf-8').stdout)
chon=sys.argv[1:]; M=None
w=lambda s: re.findall(r'\w+',re.sub(r'mi sa','misa',s.lower()).replace('ây dừn tích ây ai','agentic ai').replace('ây ai','ai'))
def dai(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
for b in L:
    if chon and b['id'] not in chon: continue
    fs=[f"{T}{b['id']}.{j}.mp3" for j in range(len(b['k']))]; out=O+b['id']+'.mp3'; kq=G+'giong/nghe/'+b['id']+'.json'
    if not os.path.exists(out):
        n=len(fs); fl=''.join(f'[{i}:a]aresample=44100,aformat=channel_layouts=mono,apad=pad_dur=0.45[a{i}];' for i in range(n))+''.join(f'[a{i}]' for i in range(n))+f'concat=n={n}:v=0:a=1,loudnorm=I=-17:TP=-1.5:LRA=11[o]'
        subprocess.run(['ffmpeg','-y','-v','error',*sum((['-i',f] for f in fs),[]),'-filter_complex',fl,'-map','[o]','-ar','44100','-ac','1','-b:a','64k',out],check=True)
    if os.path.exists(kq): continue
    M=M or WhisperModel('D:/hf-cache/hub/'+[d for d in os.listdir('D:/hf-cache/hub') if 'faster-whisper-large-v3' in d][0]+'/snapshots/'+os.listdir('D:/hf-cache/hub/'+[d for d in os.listdir('D:/hf-cache/hub') if 'faster-whisper-large-v3' in d][0]+'/snapshots')[0],device='cpu',compute_type='int8',cpu_threads=5)
    seg,_=M.transcribe(out,language='vi',word_timestamps=True,vad_filter=False,beam_size=1,temperature=0,condition_on_previous_text=False,initial_prompt='Tập đoàn MISA, Agentic AI, AI Agent, AMIS OneAI, AVA, chuyển đổi số.')
    H=[(x,wd.start,wd.end) for s in seg for wd in s.words for x in w(wd.word)]
    K=[(i,x) for k in b['k'] for n,(i,t) in enumerate(k) for x in w(t)]; doan=[(i,len(w(t))) for k in b['k'] for i,t in k]
    sm=difflib.SequenceMatcher(None,[x for _,x in K],[h[0] for h in H],autojunk=False); vt={}
    for a,c,n in sm.get_matching_blocks():
        for z in range(n): vt[a+z]=H[c+z][1]
    moc=[];p=0;D=dai(out)
    for i,n in doan:
        t=next(((vt[q]-(q-p)*.28) for q in range(p,p+n) if q in vt),None); moc.append([i,t]); p+=n
    cu=0
    for m in moc: m[1]=round(max(cu,m[1] if m[1] is not None else cu),2); cu=m[1]
    moc[0][1]=0; sai=[(' '.join(x for _,x in K[a:b2]),' '.join(h[0] for h in H[c:d])) for op,a,b2,c,d in sm.get_opcodes() if op!='equal']
    json.dump(dict(s=round(D,1),d=moc,ty=round(sm.ratio(),3),sai=sai),open(kq,'w',encoding='utf-8'),ensure_ascii=False); print(b['id'][:40],round(D),'giây, khớp',round(sm.ratio(),3),flush=True)
R={os.path.basename(f)[:-5]:json.load(open(f,encoding='utf-8')) for f in glob.glob(G+'giong/nghe/*.json')}
json.dump({k:dict(s=v['s'],d=v['d']) for k,v in R.items()},open(G+'src/noi-dung/giong.json','w'),separators=(',',':')); print(len(R),'bài')
