# Đám đông học sinh hô « Cố lên! » : 65 giọng (mẫu VIVOS, ĐHQG-HCM, CC BY-NC-SA 4.0, qua piper), nâng giọng cho trẻ, ép kiểu hét, xếp chỗ gần xa, tiếng dội của sân.
import numpy as np
from scipy.signal import butter, lfilter, resample
from scipy.io import wavfile
sr=44100; rg=np.random.default_rng(5); D=dict(np.load('giong.npz'))
don=[k for k in D if k.startswith('Cố lên!|') and .45<len(D[k])/16000<.85]; roi=[k for k in D if k.split('|')[0] in ('Cố lên, cố lên!','Cố lên nào!')]
def het(k,dich=None):
    x=D[k]; f=rg.uniform(1.12,1.38)
    if dich: f=np.clip(len(x)/16000/dich,1.08,1.42)
    y=resample(x,int(len(x)*sr/16000/f)); y/=np.abs(y).max()+1e-9
    b,a=butter(2,[260/(sr/2),6800/(sr/2)],'band'); y=lfilter(b,a,y); b,a=butter(1,[1200/(sr/2),3600/(sr/2)],'band'); y=y+1.6*lfilter(b,a,y)   # hét : nhiều cao, ít trầm
    y=np.tanh(3*y/np.abs(y).max()); m=300; y[:m]*=np.linspace(0,1,m); y[-1500:]*=np.linspace(1,0,1500); return y/np.sqrt((y**2).mean())
def lam(L,P,nhom,lac,vo,ten,mo=0):
    n=int(L*sr); o=np.zeros((2,n))
    def dat(y,t,g,p,xa):
        b,a=butter(1,min(15000,34000/xa**.65)/(sr/2)); y=lfilter(b,a,y)*g/xa; i=int((t+xa/340)*sr); 
        for c,(q,d) in enumerate(((1-p,int(p*24)),(p,int((1-p)*24)))):
            j=(i+d+np.arange(len(y))); ok=j<n if mo else np.ones(len(j),bool); np.add.at(o[c],j[ok]%n,y[ok]*np.sqrt(q))
    N=[(rg.uniform(3,28),rg.uniform(.08,.92),rg.normal(0,.05),rg.lognormal(0,.3),rg.choice(don,3)) for _ in range(nhom)]
    for h in range(int(round(L/P))):
        for xa,p,le,g,ks in N:
            if rg.random()<.1: continue
            dat(het(rg.choice(ks),rg.normal(.66,.05)),h*P+.12+le+rg.normal(0,.025),g*(1+.15*(h%2)),p,xa)
    for _ in range(int(lac*L)): dat(het(rg.choice(roi)),rg.uniform(0,L),rg.lognormal(-.1,.4),rg.uniform(.05,.95),rg.uniform(4,30))
    m=int(.9*sr); t=np.arange(m)/sr; b,a=butter(1,3500/(sr/2)); z=[]
    for c in range(2):
        r=lfilter(b,a,rg.standard_normal(m)*np.exp(-t/.17)*np.minimum(1,t/.012)); r/=np.sqrt((r**2).sum())
        for d in (.023,.037,.052,.08): r[int(d*sr)]+=rg.uniform(.15,.3)
        z.append(o[c]+.5*np.fft.irfft(np.fft.rfft(o[c])*np.fft.rfft(r,n),n))
    y=np.array(z); y/=np.sqrt((y**2).mean())
    if vo: w=wavfile.read('vo.wav')[1].T[:, :n]/32767; y+=vo*w/np.sqrt((w**2).mean())
    y/=np.sqrt((y**2).mean()); y=np.tanh(y*.2)*.92; wavfile.write(ten,sr,(y.T*32767).astype('int16')); e=np.sqrt(np.convolve((y**2).mean(0),np.ones(2205)/2205,'same')); print(ten,'to/nhỏ dB',round(20*np.log10(np.percentile(e,95)/np.percentile(e,5)),1))
lam(12,1.2,75,2,0,'co_nhip.wav'); lam(12,1.2,70,11,.45,'co_am_i.wav')
