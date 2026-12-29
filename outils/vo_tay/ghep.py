# Tiếng vỗ tay hơn nghìn người (LE chọn, 2026-12-29), ghép từ hai bản thu thật, CC0 :
#  p565 = freesound.org/people/pluralz/sounds/735565 (khán giả hòa nhạc, 500 đến 1000 người) ; b21 = bigsoundbank.com/applaudissements-s0021.html (600 người).
# Kết quả : v30/am/vo_tay_1.mp3 (= vt_that) và vo_tay_2.mp3 (= vt_nghin), phát xen kẽ, dùng chung cho v30 đến v37. Cần numpy, scipy, ffmpeg và hai tệp mp3 trong /tmp/thu.
import subprocess,numpy as np
from scipy.signal import fftconvolve
from scipy.io import wavfile
sr=44100
def doc(f,a=0,d=None):
    c=['ffmpeg','-v','error','-ss',str(a)]+(['-t',str(d)] if d else [])+['-i',f'/tmp/thu/{f}.mp3','-ac','2','-ar',str(sr),'-f','f32le','-']; return np.frombuffer(subprocess.run(c,capture_output=True).stdout,'f4').reshape(-1,2).copy()
def gh(ten,y,rms=.13):
    y=y/np.sqrt((y[len(y)//6:len(y)*4//6]**2).mean())*rms; y=np.tanh(y/.85)*.85; wavfile.write(ten,sr,(y*32767).astype('i2')); subprocess.run(['ffmpeg','-v','error','-y','-i',ten,'-c:a','libmp3lame','-b:a','160k',ten.replace('.wav','.mp3')])
def vien(x,a,b):
    m=int(a*sr); x[:m]*=np.linspace(0,1,m)[:,None]; m=int(b*sr); x[-m:]*=np.linspace(1,0,m)[:,None]**1.6; return x
ch=lambda x:x/np.sqrt((x[2*sr:8*sr]**2).mean())
gh('vt_that.wav',vien(doc('p565',.5,13),.1,4),.15)
n=13*sr; o=ch(doc('p565',.5,13))[:n]
for f,a,t,g,d in (('p565',6,.25,.8,1),('b21',1,.12,.55,0),('b21',8,.4,.45,1)):
    x=ch(doc(f,a,13)); x=x[:,::-1] if d else x; x=vien(x,.5,.5)[:n-int(t*sr)]; i=int(t*sr); o[i:i+len(x)]+=g*x
gh('vt_nghin.wav',vien(o,.15,4),.17)
