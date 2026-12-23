"""Mix: voice + CC0 music beds + CC0 SFX -> mix.wav (48k). Real files only; nothing is synthesised."""
import subprocess, numpy as np, json, sys
import os
S=os.path.dirname(os.path.abspath(__file__))+'/'; R=S+'raw/'; VO=sys.argv[1]  # usage: python3 audio/mix.py voiceover.mp3  (raw/ holds the files listed in CREDITS.md)
SR=48000; END=3409/30; N=int(round(END*SR))
def dec(p,ch=2,af=None):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p]+(['-af',af] if af else [])+['-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,ch).copy()
db=lambda x:10**(x/20)
# voice: gentle high-pass + ~3:1 compression, untouched timing, nothing trimmed
v=dec(VO,1,'highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2,equalizer=f=3200:t=q:w=1:g=1.5')[:,0]
voice=np.zeros(N); n=min(N,len(v)); voice[:n]=v[:n]
def env(x,w=2400): return np.sqrt(np.maximum(np.convolve(x*x,np.ones(w)/w,'same'),0))
ev=env(voice); act=ev>ev.max()*.08; vr=np.sqrt(np.mean(voice[act]**2)); voice*=.12/vr; ev*=.12/vr; VR=.12
VP=np.percentile(ev[act],90)
mix=np.stack([voice,voice],1); music=np.zeros((N,2)); fxb=np.zeros((N,2))
def bed(name,t0,t1,src,fin=.4,fout=.6,g=0):
    a=dec(R+name+'.mp3'); a=a[int(src*SR):]; k=int((t1-t0)*SR); 
    if len(a)<k: raise SystemExit(name+' too short')
    a=a[:k]; r=np.sqrt(np.mean(a**2)); a=a/r*VR*db(-19+g); t=np.arange(k)/SR; e=np.clip(t/max(fin,1e-3),0,1)*np.clip((t1-t0-t)/max(fout,1e-3),0,1); i=int(t0*SR); m=min(k,N-i); music[i:i+m]+=(a*np.sin(e*np.pi/2)[:,None])[:m]
for b in json.load(open(S+'beds.json')): bed(**b)
C={}
def sfx(name,t,g=0,al='pk',dur=None,src=None,pan=0,fo=.08):
    if name not in C:
        a=dec(R+name+'.mp3'); m=a.mean(1); e=env(m,2400); C[name]=(a,e,int(np.argmax(e)),int(np.argmax(e>e.max()*.12)),e.max())
    a,e,pk,on,mx=C[name]; s=on if src is None else int(src*SR); anchor=pk if al=='pk' else (s if al=='on' else 0)
    s=max(0,s-240); i=int(t*SR)-(anchor-s); b=a[s:]; 
    if dur: b=b[:int(dur*SR)]
    b=b.copy(); f=min(len(b),int(fo*SR)); b[-f:]*=np.linspace(1,0,f)[:,None]
    if i<0: b=b[-i:]; i=0
    k=min(len(b),N-i); 
    if k<=0: return
    b=b[:k]/mx*VP*db(-11+g); b[:,0]*=min(1,1-pan); b[:,1]*=min(1,1+pan); fxb[i:i+k]+=b
cues=json.load(open(S+'cues.json'))
for c in cues: sfx(c[0],c[1],*(c[2:3] or [0]),**(c[3] if len(c)>3 else {}))
# duck music slightly under speech, never below the bed level
music*= (1-.18*np.clip(env(voice,9600)/VR,0,1))[:,None]
pk=np.abs(fxb).max(); lim=.5; fxb=np.tanh(fxb/lim)*lim
mix=mix+music+fxb
import wave
w=wave.open(S+'premix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix*.6,-1,1)*32767).astype('<i2').tobytes()); w.close()
r=lambda x,m=None:20*np.log10(np.sqrt(np.mean((x if m is None else x[m])**2))+1e-9)
print('voice',round(r(voice,act),1),'music',round(r(music.mean(1),act),1),'cues',len(cues),'per10s',round(len(cues)/END*10,1))
j=subprocess.run(['ffmpeg','-hide_banner','-i',S+'premix.wav','-af','loudnorm=I=-14:TP=-2:LRA=9:print_format=json','-f','null','-'],capture_output=True,text=True).stderr; j=json.loads(j[j.rindex('{'):])
subprocess.run(['ffmpeg','-v','error','-y','-i',S+'premix.wav','-af',f"loudnorm=I=-14:TP=-2:LRA=9:linear=true:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']},alimiter=limit=0.77:level=false,aresample=48000",'-ac','2',S+'mix.wav'],check=True)
print(subprocess.run(['ffmpeg','-hide_banner','-i',S+'mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr[-420:])
