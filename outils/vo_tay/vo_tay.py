# Tiếng vỗ tay của đám đông trong sân trường : từng người vỗ, mỗi cái vỗ là một tiếng nổ nhiễu ngắn qua 2 cộng hưởng của lòng bàn tay, rồi tiếng dội của sân.
# Ra : vo_tay.mp3, 12 s, nối vòng được ; kênh trái / phải khác nhau.
import numpy as np, sys
from scipy.signal import lfilter, butter, fftconvolve
from scipy.io import wavfile
sr=44100; L=12; n=sr*L; rg=np.random.default_rng(7)
def cong_huong(x,f,bw):
    r=np.exp(-np.pi*bw/sr); a=[1,-2*r*np.cos(2*np.pi*f/sr),r*r]; return lfilter([1-r*r,0,-(1-r*r)],a,x)
def mau(f,rong):   # một cái vỗ : hai bàn tay chạm không cùng lúc (2 đến 4 xung cách nhau vài phần nghìn giây), rồi hơi trong lòng bàn tay
    m=int(.06*sr); t=np.arange(m)/sr; e=np.zeros(m); k=rg.integers(1,4)
    for i in range(k): d=0 if i==0 else rg.uniform(.0008,.005); a=1 if i==0 else rg.uniform(.3,.9); e+=a*(t>=d)*np.exp(-np.maximum(t-d,0)/rg.uniform(.0012,.0035))
    x=rg.standard_normal(m)*e; y=cong_huong(x,f,rong)+.45*cong_huong(x,f*rg.uniform(1.9,2.6),rong*2.2)+.10*x+.35*cong_huong(x,rg.uniform(180,420),200)
    y*=np.minimum(1,t/.0003); return y/np.sqrt((y**2).sum()+1e-9)
def dam(N,gan):
    out=np.zeros((2,n))
    for _ in range(N):
        f=rg.choice([rg.uniform(550,1000),rg.uniform(900,1700),rg.uniform(1500,2600)],p=[.3,.45,.25]); rong=rg.uniform(250,900); xa=rg.uniform(*gan); g=1/xa*rg.lognormal(0,.35)
        b,a=butter(1,min(16000,30000/xa**.6)/(sr/2)); ms=[lfilter(b,a,mau(f*rg.uniform(.94,1.06),rong)) for _ in range(6)]; p=rg.uniform(.1,.9); tr=rg.integers(0,28)
        nhip=1/np.clip(rg.normal(4.0,.65),2.6,5.6); t=rg.uniform(0,nhip); ph=rg.uniform(0,6.28); 
        while t<L:
            if rg.random()>.03:
                m=ms[rg.integers(6)]; amp=g*rg.lognormal(0,.22)*(1+.25*np.sin(ph+6.28*t/L*2)); i=int(t*sr); ix=(i+np.arange(len(m)))%n
                out[0,ix]+=m*amp*np.sqrt(1-p); out[1,(ix+tr)%n]+=m*amp*np.sqrt(p)
            t+=nhip*rg.normal(1,.045)
    return out
s=dam(26,(3,9))+dam(230,(9,38))
# sân trường ba mặt nhà : vài tiếng dội sớm và đuôi vang ngắn
m=int(.9*sr); t=np.arange(m)/sr; b,a=butter(1,3800/(sr/2)); kq=[]
for c in range(2):
    h=lfilter(b,a,rg.standard_normal(m)*np.exp(-t/.17)*np.minimum(1,t/.012)); h/=np.sqrt((h**2).sum())
    for d in (.021,.034,.047,.071,.096): h[int((d+rg.uniform(-.004,.004))*sr)]+=rg.uniform(.15,.35)
    x=s[c]; w=np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(h,n),n); kq.append(x+.55*w)
y=np.array(kq); F=np.fft.rfftfreq(n,1/sr); Y=np.fft.rfft(y); y=np.fft.irfft(Y*(F/(F+140))/np.sqrt(1+(F/9000)**2),n)
y/=np.sqrt((y**2).mean()); y=np.tanh(y*.17/.9)*.9; print('rms',np.sqrt((y**2).mean()),'dinh',abs(y).max())
wavfile.write('vo.wav',sr,(y.T*32767).astype('int16'))
P=(abs(np.fft.rfft(y[0]))**2); 
for lo in (125,250,500,1000,2000,4000,8000): print(lo,round(10*np.log10(P[(F>=lo*.7)&(F<lo*1.41)].sum()/P.sum()),1))
