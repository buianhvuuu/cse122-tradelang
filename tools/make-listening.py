# Chạy trong thư mục có model.onnx (Kokoro-82M, bản fp32) và dl/kokoro-js/package/voices (gói npm kokoro-js)
# Tao file mp3 va moc thoi gian tung cau tu tools/listening.json
import json, sys, subprocess, re, numpy as np, onnxruntime as ort, soundfile as sf, os
from kokoro_onnx.tokenizer import Tokenizer
src, outdir = sys.argv[1], sys.argv[2]; only=sys.argv[3:]
s = ort.InferenceSession('model.onnx'); names=[i.name for i in s.get_inputs()]
tok = Tokenizer()
COMMON=[('aɪ','I'),('aʊ','W'),('dʒ','ʤ'),('eɪ','A'),('tʃ','ʧ'),('ɔɪ','Y'),('əl','ᵊl'),('ɚ','əɹ'),('r','ɹ'),('x','k'),('ɐ','ə'),('ʲ','')]
US=[('oʊ','O'),('ɜːɹ','ɜɹ'),('ɜː','ɜɹ'),('ɪə','iə'),('ᵻ','ɪ'),('ː','')]
UK=[('eə','ɛː'),('iə','ɪə'),('əʊ','Q'),('ᵻ','ɪ')]
V='aɑæʌəɛɜɪiɔʊuAIOWYQᵊɒ'
def ipa(text, gb):
    p = tok.phonemize(text, 'en-gb' if gb else 'en-us')
    for a,b in COMMON+(UK if gb else US): p=p.replace(a,b)
    p=re.sub('ɹ+','ɹ',p)
    # noi am: could you, did you, let me, going to, want to
    p=re.sub(r'(k|w|ʃ)([ˌˈ]?)ʊd ju[ː]?', r'\1\2ʊʤə', p)
    p=re.sub(r'\bɡˌ?O?ɪŋ tə', 'ɡˌʌnə', p)
    if not gb:
        p=re.sub(rf'(?<=[{V}ɹ])t (?=[ˌ]?[{V}])', 'ɾ', p)   # what about, but is: t thanh vo nhe
        p=p.replace('ɾ','T')
    # phu am cuoi noi vao nguyen am dau cua tu yeu ke sau: an offer of -> anofferof
    p=re.sub(rf'(?<=[bdfɡklmnpstvzθðŋʃʒɹ]) (?=ˌ?[{V}])', '', p)
    return p
def say(text, voice, speed):
    ph = ipa(text, voice[0]=='b'); ids = tok.tokenize(ph)
    vs=[np.fromfile(f'dl/kokoro-js/package/voices/{v}.bin', dtype=np.float32).reshape(-1,1,256)[len(ids)] for v in voice.split('+')]
    a = s.run(None, {names[0]: np.array([[0,*ids,0]],dtype=np.int64), names[1]: sum(vs)/len(vs), names[2]: np.array([speed],dtype=np.float32)})[0].reshape(-1).astype(np.float32)
    nz = np.where(np.abs(a)>0.01)[0]; a = a[max(0,nz[0]-480):nz[-1]+1200]
    f=240; a[:f]*=np.linspace(0,1,f); a[-f*3:]*=np.linspace(1,0,f*3)
    return ph, a/np.sqrt(np.mean(a**2))*0.07
for clip in json.load(open(src)):
    if only and clip['id'] not in only: continue
    pos, items = 0, []
    for l in clip['lines']:
        ph, a = say(l.get('say',l['text']), clip['voices'][l['who']], l.get('speed',clip.get('speed',1)))
        pos += int(24000*l.get('wait',0.3)) if items else 0   # wait am: noi chen vao cuoi cau truoc
        pos=max(0,pos); items.append((pos,a)); pos+=len(a); print(l['who'], ph)
    x=np.zeros(max(p+len(a) for p,a in items)+4800,dtype=np.float32)
    for p,a in items: x[p:p+len(a)]+=a
    wav='/tmp/'+clip['id']+'.wav'; sf.write(wav, x, 24000); f=os.path.join(outdir, clip['id']+'.mp3')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',wav,'-af','loudnorm=I=-17:TP=-1.5','-ar','24000','-ac','1','-b:a','64k',f],check=True)
    print(clip['id'], round(len(x)/24000,1),'s', os.path.getsize(f)//1024,'KB', [round(p/24000,2) for p,_ in items])
