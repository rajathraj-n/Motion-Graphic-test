"""Voice-over: one clip per sentence, Kokoro TTS voice af_heart. Usage: python3 voice.py <dir with kokoro.onnx + voices.bin>
Writes work/voice/*.wav and work/voice.json with the time of every {n} marker inside its sentence."""
import sys,json,re,os,hashlib,subprocess
from concurrent.futures import ProcessPoolExecutor
D=os.path.dirname(os.path.abspath(__file__));MD=sys.argv[1] if len(sys.argv)>1 else '.'
VOICE,SPEED='af_heart',0.94
SAY=[(r'\bP I M\b','P.I.M.'),(r'\bN C E\b','N.C.E.'),(r'\bC M S\b','C.M.S.'),(r'\bVeeam\b','Veem'),(r'\bT D Synnex\b','T.D. Sinnex'),(r'\bSKUs\b','skews'),(r'\bSKU\b','skew'),(r'\bID\b','I.D.')]
k=None
def init():
    global k
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    o=ort.SessionOptions();o.intra_op_num_threads=1
    k=Kokoro.from_session(ort.InferenceSession(MD+'/kokoro.onnx',o,providers=['CPUExecutionProvider']),MD+'/voices.bin')
def make(raw):
    import soundfile as sf,numpy as np
    clean=re.sub(r'\s+',' ',re.sub(r'\{\d\}','',raw)).strip()
    f=D+'/work/voice/'+hashlib.md5((clean+VOICE+str(SPEED)).encode()).hexdigest()[:12]+'.wav'
    t=clean
    for a,b in SAY:t=re.sub(a,b,t)
    if not os.path.exists(f):
        a,sr=k.create(t,voice=VOICE,speed=SPEED,lang='en-us');a=np.asarray(a).squeeze()
        nz=np.where(np.abs(a)>.006)[0];a=a[max(0,nz[0]-int(.03*sr)):nz[-1]+int(.09*sr)]
        sf.write(f,a,sr)
    i=sf.info(f);dur=i.frames/i.samplerate;ph=lambda s:len(re.sub(r'\s','',k.tokenizer.phonemize(s,'en-us'))) if re.search(r'\w',s) else 0
    tot=max(1,ph(clean));marks={}
    for m in re.finditer(r'\{(\d)\}',raw):
        before=re.sub(r'\{\d\}','',raw[:m.start()]);pauses=len(re.findall(r'[,:]',before));allp=len(re.findall(r'[,:]',clean))
        marks[m.group(1)]=round(dur*(ph(before)+3*pauses)/(tot+3*allp),3)   # commas and colons add a short pause
    return {'text':clean,'file':os.path.basename(f),'dur':round(dur,3),'marks':marks}
if __name__=='__main__':
    os.makedirs(D+'/work/voice',exist_ok=True)
    s=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("%s/script.js").map(c=>c.beats.map(b=>b.say))))'%D]))
    split=lambda t:[x for x in re.split(r'(?<=[.?!])\s+(?=(?:\{\d\}\s*)?[A-Z])',t) if x.strip()]
    flat=[(c,b,x) for c,bs in enumerate(s) for b,t in enumerate(bs) for x in split(t)]
    with ProcessPoolExecutor(4,initializer=init) as ex:res=list(ex.map(make,[x[2] for x in flat]))
    out=[[[] for _ in bs] for bs in s]
    for (c,b,_),r in zip(flat,res):out[c][b].append(r)
    json.dump(out,open(D+'/work/voice.json','w'),indent=1)
    print(len(flat),'sentences',round(sum(r['dur'] for r in res)/60,2),'min of speech')
