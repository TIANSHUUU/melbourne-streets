# 角色瘦身：由 toons.py 调用。去掉看不出差别的面，再做一份远景用的低面数索引（和近景共用同一批顶点）
import base64, ctypes, numpy as np, meshoptimizer as mo
# 允许的误差，占角色身高的比例：(身体, 五官)。五官轮廓最容易看出棱角，要留得更细
NEAR, FAR = (.0013,.00035), (.005,.0015)
FACE = ('blush','white','tongue','dark','lens','gloss','wire','eye')
Z = ctypes.c_size_t
RAW = dict(pos=('<i2',3),nor=('i1',3),mat=('u1',1),ao=('u1',1),tone=('u1',1),gloss=('u1',1),si=('u1',4),sw=('u1',4))
dec = lambda s,t: np.frombuffer(base64.b64decode(s),t)
enc = lambda a,t: base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode()

def simplify(d, idx, err):
    """减面时同时照顾形状、法线、明暗和骨骼权重，这样弯胳膊弯腿也不会破"""
    n=len(d['pos']); P=np.ascontiguousarray(d['pos']/16000,'<f4'); W=np.zeros((n,16),'<f4'); np.put_along_axis(W,d['si'].astype(int),(d['sw']/255).astype('<f4'),1)
    A=np.ascontiguousarray(np.concatenate([d['nor']/127,d['ao']/255,d['tone']/128,W],1),'<f4'); w=np.array([.35]*3+[.5,.6]+[.25]*16,'<f4'); out=np.zeros(len(idx),np.uint32)
    k=mo.simplify_with_attributes(out,np.ascontiguousarray(idx),P,A,w,index_count=Z(len(idx)),vertex_count=Z(n),vertex_positions_stride=Z(12),vertex_attributes_stride=Z(A.shape[1]*4),attribute_count=Z(A.shape[1]),target_index_count=Z(0),target_error=ctypes.c_float(err))
    return out[:k].copy()

def split(d, idx, err, face):
    t=idx.reshape(-1,3); f=face[t[:,0]]; return np.concatenate([simplify(d,t[~f].ravel(),err[0]),simplify(d,t[f].ravel(),err[1])])

def slim(m, mats):
    d={k:dec(m[k],t).reshape(-1,c) for k,(t,c) in RAW.items()}; full=dec(m['idx'],'<u2').astype(np.uint32)
    face=np.isin(d['mat'][:,0],[mats.index(x) for x in FACE]); near=split(d,full,NEAR,face); far=split(d,near,FAR,face)
    keep,inv=np.unique(near,return_inverse=True); new=np.zeros(m['n'],np.uint32); new[keep]=np.arange(len(keep)); near,far=inv,new[far]
    o={**m,'n':len(keep)}; o.update({k:enc(d[k][keep],t) for k,(t,c) in RAW.items()}); o['idx']=enc(near,'<u2'); o['far']=enc(far,'<u2')
    print(m['name'],len(full)//3,'→ 近',len(near)//3,'远',len(far)//3,'顶点',m['n'],'→',len(keep)); return o
