import json,base64,numpy as np,collections
import os;R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../../v14')+'/';B=json.load(open(R+'map.json'));b=base64.b64decode(open(R+'map.txt').read());LC=np.array(B['lodc'])
def pos(g):return np.frombuffer(b,np.float32,g['count']*3,g['offset']).reshape(-1,9)
def inst(g):return np.repeat([r[0] for r in g['runs']],[r[1] for r in g['runs']])
C=B['collision'];I=np.frombuffer(b,np.float32,C['count']*7,C['offset']).reshape(-1,7)[:,:6]
