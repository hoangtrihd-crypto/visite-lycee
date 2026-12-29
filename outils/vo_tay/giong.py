import numpy as np, json, sys, glob
from piper import PiperVoice, SynthesisConfig
v=PiperVoice.load('/tmp/piper/giong/vi-vivos-x-low.onnx'); D={}
for cau,k in (('Cố lên!',3),('Cố lên, cố lên!',1),('Cố lên nào!',1),('Kéo đi! Kéo mạnh lên!',1)):
    for s in range(65):
        for j in range(k):
            a=np.concatenate([c.audio_float_array for c in v.synthesize(cau,SynthesisConfig(speaker_id=s,length_scale=1.0+.12*j,noise_scale=.6,noise_w_scale=.6))])
            e=np.convolve(np.abs(a),np.ones(320)/320,'same'); i=np.where(e>.06*e.max())[0]; D[f'{cau}|{s}|{j}']=a[max(0,i[0]-80):i[-1]+400].astype('float32')
np.savez('/tmp/vt/giong.npz',**D)
L=[len(x)/16000 for q,x in D.items() if q.startswith('Cố lên!|')]; print(len(D),np.percentile(L,[0,10,50,90,100]))
