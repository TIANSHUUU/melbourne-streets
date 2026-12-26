# 卡通角色：按 art/ 里的设定图建模，配好骨骼，写入上一级目录的 toons.json
# 用法：pip install numpy scipy scikit-image fast-simplification trimesh embreex meshoptimizer && python3 tools/toons.py
# 单位换算：设定图里菠萝高 1018 像素，对应 1.55
import numpy as np, json, base64, pathlib
from skimage.measure import marching_cubes
import fast_simplification as fs, trimesh
from slim import slim
from scipy.interpolate import PchipInterpolator, CubicSpline
F=np.float32
def V(*a): return np.array(a,F)
def ln(p): return np.sqrt((p*p).sum(-1))
def rc(p,a,b,r1,r2):
    a,b=V(*a),V(*b); d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return ln(p-a-t[...,None]*d)-(r1+(r2-r1)*t)
def el(p,c,r):
    q=(p-V(*c))/V(*r); k0=ln(q); k1=ln(q/V(*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
def bx(p,c,h,r):
    q=np.abs(p-V(*c))-V(*h)+r; return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
MATS=['body','body2','mark','limb','shoe','shoe2','lace','sole','tread','sock','leaf','leaf2','dark','white','lens','gloss','blush','tongue','extra','extra2','wire','pit','stem','cap','eye']
GLOSS=dict(lens=1.,wire=.75,dark=.0,mark=.26,body=.2,limb=.2,leaf=.16,leaf2=.18,shoe=.2,shoe2=.2,lace=.24,white=.5,tongue=.5,sock=.12,sole=.2,blush=.2,eye=.22,pit=.6,cap=.35,stem=.3,extra=.2,extra2=.2,body2=.22)   # 高光强弱
# 骨骼：0 胯 1 身体 2 头顶 3/4 上臂 5/6 前臂 7/8 手 9/10 大腿 11/12 小腿 13/14 脚 15 眼睛
HX,SX,HY,KY,AY=.131,.157,.42,.30,.185
UA,FA=.105,.095                                               # 上臂、前臂长度

class Toon:
    def __init__(s,name,sx=.27,sy=.80,eye=.9,hx=HX,shx=SX,sock=.283,lod=1.,spread=0.): s.name,s.sx,s.sy,s.eye,s.o,s.hx,s.shx,s.sock,s.lod,s.spread,s.noao,s.shs=name,sx,sy,eye,[],hx,shx,sock,lod,spread,(),1.; s.gl={}
    def add(s,v,t,mat,N,W):
        v=np.asarray(v,F);N=np.asarray(N,F);t=np.asarray(t); g=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
        if ((g*N[t[:,0]]).sum(-1)>0).mean()<.5: t=t[:,::-1]
        s.o.append((v,t,mat,N,W(v) if callable(W) else W))
    def mc(s,f,lo,hi,h,tris,mat,W):
        lo,hi=np.array(lo,F),np.array(hi,F); n=np.ceil((hi-lo)/h).astype(int)+1; A=[lo[i]+h*np.arange(n[i],dtype=F) for i in range(3)]
        P=np.stack(np.meshgrid(*A,indexing='ij'),-1); vol=np.pad(f(P),1,constant_values=.05); v,t,_,_=marching_cubes(vol,0); v=((v-1)*h+lo).astype(F)
        if len(t)>tris: v,t=fs.simplify(v,t.astype(np.int32),1-tris/len(t),agg=3)
        v=v.astype(F); e=.003; N=np.stack([f(v+V(e,0,0))-f(v-V(e,0,0)),f(v+V(0,e,0))-f(v-V(0,e,0)),f(v+V(0,0,e))-f(v-V(0,0,e))],-1); N/=np.maximum(ln(N),1e-6)[:,None]; s.add(v,t,mat,N,W)
    def tube(s,pts,r,mat,W=1,nu=8,flat=1.,N0=None,cap=.6):
        p=np.array(pts,F); m=len(p); r=np.broadcast_to(np.array(r,F),(m,)); vs,ns,t=[],[],[]
        for i in range(m):
            d=p[min(i+1,m-1)]-p[max(i-1,0)]; d=d/np.linalg.norm(d); up=V(0,0,1) if N0 is None else N0(p[i]); a=np.cross(d,up); a/=np.linalg.norm(a)+1e-9; b=np.cross(d,a)
            for j in range(nu): q=2*np.pi*j/nu; o=a*np.cos(q)+b*np.sin(q)*flat; vs.append(p[i]+o*r[i]); ns.append(o/np.linalg.norm(o))
        for i in range(m-1):
            for j in range(nu): A,B,C,D=i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+j,(i+1)*nu+(j+1)%nu; t+=[(A,C,B),(B,C,D)]
        k=len(vs)
        for i,sg in((0,-1),(m-1,1)): d=(p[1]-p[0]) if i==0 else (p[-1]-p[-2]); d=d/np.linalg.norm(d); vs.append(p[i]+sg*d*r[i]*cap); ns.append(sg*d); c=len(vs)-1; t+=[(c,i*nu+j,i*nu+(j+1)%nu) if sg<0 else (c,i*nu+(j+1)%nu,i*nu+j) for j in range(nu)]
        v=np.array(vs,F);N=np.array(ns,F);t=np.array(t); g=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); bad=(g*N[t].mean(1)).sum(-1)<0; t[bad]=t[bad][:,::-1]; s.add(v,t,mat,N,W)
    def blob(s,c,r,mat,W=1,nu=14,nv=9):
        u=np.linspace(0,2*np.pi,nu,endpoint=False); w=np.linspace(0,np.pi,nv+1); n=np.array([[np.sin(b)*np.cos(a),np.cos(b),np.sin(b)*np.sin(a)] for b in w for a in u],F)
        t=[q for i in range(nv) for j in range(nu) for q in((i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+j),(i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j))]; N=n/V(*r); N/=ln(N)[:,None]; s.add(n*V(*r)+V(*c),t,mat,N,W)
    # 贴在身体表面的图案：轮廓点 (x,y) 投到正面
    def z(s,x,y):
        g=np.linspace(-.05,.5,1100,dtype=F); q=np.stack([np.full_like(g,x),np.full_like(g,y),g],-1); i=np.where(s.body(q)<0)[0]; return float(g[i[-1]]) if len(i) else 0.
    def nrm(s,p): e=.004; p=np.asarray(p,F); n=np.array([s.body(p+V(e,0,0))-s.body(p-V(e,0,0)),s.body(p+V(0,e,0))-s.body(p-V(0,e,0)),s.body(p+V(0,0,e))-s.body(p-V(0,0,e))],F); return n/np.linalg.norm(n)
    def decal(s,pts,mat,off,W=1,rings=4):
        pts=np.array(pts,F); c=pts.mean(0); m=len(pts); vs=[c]+[c+(q-c)*k/rings for k in range(1,rings+1) for q in pts]; P=[]; N=[]
        for x,y in vs: q=V(x,y,s.z(x,y)); n=s.nrm(q); P.append(q+n*off); N.append(n)
        t=[(0,1+j,1+(j+1)%m) for j in range(m)]+[f for k in range(rings-1) for j in range(m) for f in((1+k*m+j,1+(k+1)*m+j,1+k*m+(j+1)%m),(1+k*m+(j+1)%m,1+(k+1)*m+j,1+(k+1)*m+(j+1)%m))]; s.add(P,t,mat,N,W)
    def line(s,pts,r,mat,off=0.,W=1,flat=.5): s.tube([V(x,y,s.z(x,y))+s.nrm((x,y,s.z(x,y)))*off for x,y in pts],r,mat,W,nu=8,flat=flat,N0=s.nrm)
    def oval(s,x,y,a,b,n=20): return [(x+a*np.cos(q),y+b*np.sin(q)) for q in np.linspace(0,2*np.pi,n,endpoint=False)]
    def frame(s,x,y):
        q=V(x,y,s.z(x,y)); n=s.nrm(q); a=np.cross(V(0,1,0),n); a/=np.linalg.norm(a); return q,a,np.cross(n,a),n
    def eyes(s,y,dx,a,b,d=.020,W=15):                       # 贴着表面朝向的椭圆眼睛，左上角一道弯高光
        for g in(-1,1):
            q,A,B,n=s.frame(g*dx,y); M=np.stack([A,B,n]); nu,nv=26,12; s.blob((0,0,0),(a,b,d),'eye',W,nu,nv); v,t,m,N,w=s.o[-1]; s.o[-1]=((v@M+q-n*.002).astype(F),t,m,(N@M).astype(F),w)
            P=[]
            for u,w in((-.50,.26),(-.42,.46),(-.22,.63),(.06,.70)): P.append(q+A*u*a+B*w*b+n*(d*np.sqrt(max(0,1-u*u-w*w))-.001))
            s.tube(P,np.array([.85,1,1.05,.8])*a*.20,'white',W,nu=10,flat=.35,N0=lambda _p,n=n:n)
    def cheeks(s,y,dx,a,b):
        for g in(-1,1): s.decal(s.oval(g*dx,y,a,b,24),'blush',.004,rings=4)
    def brows(s,pts,r):                                      # 给右边眉毛的三个点（外、顶、内），弯成弧
        P=np.array(pts,F); u=np.linspace(0,1,9)[:,None]; c=2*P[1]-(P[0]+P[2])/2; Q=(1-u)**2*P[0]+2*u*(1-u)*c+u*u*P[2]
        for g in(-1,1): s.line([(g*x,y) for x,y in Q],r*np.sqrt(1-np.linspace(-1,1,9)**8*.7),'wire',.004,flat=.8)
    def mouth(s,y,w,h,curve,teeth=0,tongue=(.6,.72,.26),lip=0):
        top=lambda k:y+curve*k*k
        def shape(e): return [((w+e)*k,top(k)+e) for k in np.linspace(-1,1,17)]+[((w+e)*np.sign(np.cos(b))*abs(np.cos(b))**.86,top(1)*(1-np.sin(b)**.8)+top(0)*np.sin(b)**.8-(h+e)*np.sin(b)**1.02) for b in np.linspace(0,np.pi,25)[1:-1]]
        if lip: s.decal(shape(0),'wire',.004,rings=6); s.decal(shape(-lip),'dark',.0065,rings=6)
        else: s.decal(shape(0),'dark',.005,rings=6)
        if teeth: s.decal([(w*.79*k,top(k)-.013+.002*(1-k*k)) for k in np.linspace(-1,1,13)]+[(w*.78*k,top(k)-.013-teeth*(1-abs(k)**3.2)**.6) for k in np.linspace(1,-1,17)[1:-1]],'white',.011,rings=4)
        a,c,b=tongue; s.decal([(w*a*np.cos(q),y-h*c+h*b*(np.sin(q)-(.28*np.exp(-(np.cos(q)/.22)**2) if np.sin(q)>0 else 0))) for q in np.linspace(0,2*np.pi,28,endpoint=False)],'tongue',.011,rings=4)
    def limbs(s,ra=.039,rl=.054):
        for i,g in enumerate((-1,1)):
            sx,sy=g*s.sx,s.sy; s.tube([(sx,sy+y,0) for y in np.linspace(.04,-UA-FA-.03,16)],ra,'limb',('arm',i),nu=16 if s.lod==1 else 12)
            A=g*np.radians(45); c,sn=np.cos(A),np.sin(A); R=np.array([[c,sn,0],[-sn,c,0],[0,0,1]],F)          # 设定图里手臂斜 45 度，这里转成自然下垂
            O=V(sx,sy-UA-FA-.062,0)
            def hand(p,g=g):
                q=(p-O)@R; q=q*V(-g,1,1)                      # q：设定图坐标，+x 朝身体
                d=el(q,(-.008,.0,-.006),(.076,.088,.078)); d=smin(d,rc(q,(.056,.066,0),(.02,.03,0),.036,.05),.03)
                d=smin(d,rc(q,(.046,.040,.014),(.062,.012,.032),.040,.035),.012)                             # 拇指
                for a,b,e,r in(((-.022,.006,.052),(.018,.004,.064),(.040,-.008,.042),.033),((-.024,-.041,.040),(.020,-.040,.054),(.044,-.043,.026),.028),((-.006,-.073,.022),(.020,-.073,.034),(.036,-.072,.012),.022)):
                    d=smin(d,smin(rc(q,a,b,r*.92,r),rc(q,b,e,r,r*.95),.018),.010)
                return d
            s.mc(hand,O-.13,O+.13,.0038,int(3400*s.lod),'limb',7+i)
            x=g*s.hx; X=g*s.shx
            s.tube([(x+(X-x)*k*.35,y,-.002) for k,y in zip(np.linspace(0,1,12),np.linspace(HY+.02,.20,12))],np.linspace(rl*.96,rl*1.04,12),'limb',('leg',i),nu=20 if s.lod==1 else 14)
            xs=x+(X-x)*.4; s.tube([(xs,y,-.003) for y in(s.sock,s.sock-.002,s.sock-.009,s.sock-.021,.23,.17)],[.052,.062,.069,.0715,.072,.072],'sock',11+i,nu=24 if s.lod==1 else 18)
            up=lambda p,X=X:s.shoe(p-V(X,0,0))
            s.mc(up,(X-.14,.03,-.14),(X+.14,.24,.26),.0058,int(2600*s.lod),'shoe',13+i)
            def grn(p,up=up):
                y,z=p[...,1],p[...,2]; u=np.clip((z+.119)/.206,0,1); h=.056+.112*np.maximum(1-u**2.1,0)**.62; return smax(up(p)-.0042,smax(y-h,z-.087,.004),.007)
            s.mc(grn,(X-.14,.03,-.14),(X+.14,.19,.11),.0055,int(1700*s.lod),'shoe2',13+i)
            def sole(p,X=X):
                q=p-V(X,0,0); w=.142-.016*ss(.02,-.12,q[...,2])-.012*ss(.12,.25,q[...,2]); a=rc(q*V(1,0,1),(0,0,.018),(0,0,.108),.001,.001); d2=np.sqrt((q[...,0]/w*.142)**2+np.maximum(np.maximum(q[...,2]-.112,-.0-q[...,2]+.006),0)**2)-.142+.012*ss(0,-.13,q[...,2])
                return smax(smax(d2,-q[...,2]-.128,.03),np.abs(q[...,1]-.0305)-.0315,.034)
            s.mc(sole,(X-.16,-.01,-.15),(X+.16,.075,.28),.0055,int(2200*s.lod),'sole',13+i)
            for zz in(.088,.129,.168):
                pts=[]
                for k in np.linspace(-1,1,11):
                    a=k*.058; z0=zz-.012*k*k; h=np.linspace(.05,.24,700,dtype=F); q=np.stack([np.full_like(h,X+a),h,np.full_like(h,z0)],-1); w=np.where(up(q)<0)[0]; pts.append((X+a,float(h[w[-1]])+.0085,z0))
                e=np.abs(np.linspace(-1,1,11)); s.tube(pts,.0172*np.sqrt(np.clip(1-e**7,.12,1)),'lace',13+i,nu=12 if s.lod==1 else 9)
            if s.shs!=1:
                for v,_,mt,*_r in s.o:
                    if mt in('shoe','shoe2','sole','lace') and (v[:,0].mean()>0)==(g>0): v[:]=(v-V(X,0,0))*s.shs+V(X,0,0)
    @staticmethod
    def shoe(q):
        d=smin(el(q,(0,.050,.118),(.121,.102,.124)),el(q,(0,.055,-.012),(.119,.150,.107)),.045); d=smin(d,rc(q,(0,.10,.0),(0,.178,-.022),.104,.076),.03)
        d=smin(d,rc(q,(0,.09,.03),(0,.128,.062),.095,.074),.03)
        return smax(smax(d,q[...,1]-.224,.024),.05-q[...,1],.004)
    def done(s,colors,label,base=.39):
        vv,tt,nn,mm,ww,gg,ll,oo=[],[],[],[],[],[],[],[]; off=0
        for part in s.o:
            v,t,mat,N,W=part[:5]; n=len(v); w=np.zeros((n,16),F)
            if isinstance(W,int): w[:,W]=1; grp=0 if W in(1,2,15) else W
            elif W[0]=='arm': d=s.sy-v[:,1]; i=W[1]; a=ss(UA-.075,UA+.075,d); w[:,3+i]=1-a; w[:,5+i]=a; grp=7+i
            else: i=W[1]; a=1-ss(KY-.06,KY+.06,v[:,1]); w[:,9+i]=1-a; w[:,11+i]=a; grp=13+i
            vv.append(v);tt.append(t+off);nn.append(N);mm.append(np.full(n,MATS.index(mat)));ww.append(w);gg.append(np.full(n,round(255*s.gl.get(mat,GLOSS.get(mat,.4)))));oo.append(np.full(n,grp)); ll.append(part[5] if len(part)>5 else np.full(n,128)); off+=n
        v,t,N,m,w,g,l,grp=map(np.concatenate,(vv,tt,nn,mm,ww,gg,ll,oo))
        thin=[MATS.index(x) for x in('mark','blush','white','tongue','dark',*s.noao)]   # 薄贴片不投影，免得留下污渍
        ao=np.ones(off,F); rng=np.random.default_rng(3); K=96
        for q in np.unique(grp):                                # 每组零件各自算遮蔽，互相会动的不算
            ix=np.where(grp==q)[0]; M=trimesh.Trimesh(v,t[(grp[t[:,0]]==q)&~np.isin(m[t[:,0]],thin)],process=False); hit=np.zeros(len(ix),F)
            for _ in range(K):
                d=rng.normal(size=(len(ix),3)); d/=np.linalg.norm(d,axis=1)[:,None]; d=d+N[ix]*1.001; d/=np.linalg.norm(d,axis=1)[:,None]
                loc,ri,_=M.ray.intersects_location(v[ix]+N[ix]*.0035,d,multiple_hits=False); D=np.linalg.norm(loc-v[ix][ri],axis=1); hit[ri]+=np.clip(1-D/.30,0,1)**.8
            ao[ix]=1-hit/K
        ao*=.93+.07*np.clip(N[:,1]+.4,0,1)
        k=np.argsort(-w,1)[:,:4]; w=np.take_along_axis(w,k,1); w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(1)
        a=[(x*s.sx,s.sy,0) for x in(-1,1)]; J=[(0,HY,0),(0,HY,0),(0,s.top,0)]+a+[(x,y-UA,0) for x,y,_ in a]+[(x,y-UA-FA,0) for x,y,_ in a]+[(x*s.hx,HY,0) for x in(-1,1)]+[(x*s.hx,KY,0) for x in(-1,1)]+[(x*s.hx,AY,0) for x in(-1,1)]+[(0,s.eye,0)]
        b=lambda a,ty:base64.b64encode(np.ascontiguousarray(a).astype(ty).tobytes()).decode(); print(s.name,off,'verts',len(t),'tris'); assert off<65536
        return dict(name=s.name,label=label,n=off,base=base,spread=s.spread,colors=colors,joints=[[round(float(c),4) for c in j] for j in J],pos=b(np.round(v*16000),'<i2'),nor=b(np.round(N*127),'i1'),mat=b(m,'u1'),ao=b(np.round(np.clip(ao,0,1)*255),'u1'),tone=b(l,'u1'),gloss=b(g,'u1'),si=b(k,'u1'),sw=b(w8,'u1'),idx=b(t,'<u2'))
LIMBS=dict(dark='#1d2440',wire='#1d2440',white='#ffffff',sock='#e8f3f8',sole='#ffffff',blush='#f58a6a',tongue='#f2766b',tread='#8f97a8')

def vis(**k):
    """把“想看到的颜色”换算成材质颜色：抵消 toons.js 里提亮曲线对深色的影响"""
    o={}
    for n,h in k.items():
        c=np.array([int(h[i:i+2],16)/255 for i in(1,3,5)]); l=np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4); m=max(l.max(),1e-4); a=min(1.,-np.log(1-min(m,.93))/2.45); l=l*a/m; s=np.where(l<.0031308,l*12.92,1.055*l**(1/2.4)-.055); o[n]='#%02x%02x%02x'%tuple(np.round(np.clip(s,0,1)*255).astype(int))
    return o
def grid_mesh(v,nv,nu): return np.array([z for i in range(nv-1) for j in range(nu) for z in((i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+j),(i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j))])
def smooth_normals(v,t):
    g=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); N=np.zeros_like(v); [np.add.at(N,t[:,k],g) for k in range(3)]; return N/np.maximum(ln(N),1e-9)[:,None]
def leaf(T,az,P0,P1,P2,W,TH,mat,s0=.17,nt=20,nu=18):
    """一片厚叶子：沿贝塞尔曲线扫掠的椭圆截面；P 是（离中轴的距离，高度）"""
    out=V(np.sin(az),0,np.cos(az)); side=V(np.cos(az),0,-np.sin(az)); up=V(0,1,0); t=1-(1-np.linspace(0,1,nt))**1.5; Q=[out*a+up*b for a,b in(P0,P1,P2)]
    C=np.array([(1-u)**2*Q[0]+2*u*(1-u)*Q[1]+u*u*Q[2] for u in t],F); D=np.gradient(C,axis=0); D/=ln(D)[:,None]
    q=s0+(1-s0)*t; prof=np.sqrt(np.clip(1-np.abs(2*q-1)**2.1,0,1))*(.82+.36*np.sin(np.pi*np.clip(q-.02,0,1)))/1.18; prof[-1]=0
    v=[];tone=[]
    for i in range(nt):
        n=np.cross(D[i],side); n/=np.linalg.norm(n); n=n if n@(up*.3+out*.05*(abs(D[i][1])<.95)+(out if abs(D[i][1])>=.95 else up))>0 else -n
        for a in np.linspace(0,2*np.pi,nu,endpoint=False): v.append(C[i]+side*np.cos(a)*W*prof[i]+n*np.sin(a)*TH*prof[i]); tone.append(124+16*t[i]+14*np.sin(a)-16*(1-t[i])**2)
    f=[z for i in range(nt-1) for j in range(nu) for z in((i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+j),(i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j))]; v=np.array(v,F); f=np.array(f)
    N=smooth_normals(v,f); N[-nu:]=D[-1]; ctr=np.repeat(C,nu,0)
    if ((v-ctr)*N).sum()<0: f=f[:,::-1]; N[:-nu]*=-1
    T.o.append((v,f,mat,N,2,np.clip(tone,0,255)))

def pineapple():
    T=Toon('pineapple',sx=.300,sy=.655,eye=.9); T.top=1.1; A,Y0,HU,HL,n=.339,.70,.437,.357,2.34
    bk=lambda y:.905+.085*ss(.88,1.08,y)
    def body(p):
        x,y,z=p[...,0],p[...,1],p[...,2]; q=np.sqrt(x*x+(z/bk(y))**2)/A; u=np.where(y>Y0,(y-Y0)/HU,(Y0-y)/HL); return ((q**n+np.abs(u)**n)**(1/n)-1)*.31
    T.body=body
    nv,nu=56,64; v=[]                                          # 身体：规整的旋转网格，反光才平滑
    for a in np.linspace(-np.pi/2,np.pi/2,nv):
        h=np.abs(np.sin(a))**(2/n)*np.sign(a); R=A*np.cos(a)**(2/n) if abs(a)<np.pi/2-1e-6 else 0; y=Y0+h*(HU if h>0 else HL)
        for b in np.linspace(0,2*np.pi,nu,endpoint=False): v.append((R*np.sin(b),y,R*np.cos(b)*bk(y)))
    v=np.array(v,F); f=np.array([z for i in range(nv-1) for j in range(nu) for z in((i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+j),(i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j))]); N=smooth_normals(v,f); N[:nu]=(0,-1,0); N[-nu:]=(0,1,0); T.add(v,f,'body',N,1)
    def side(z,y=.8505): g=np.linspace(0,.4,900,dtype=F); q=np.stack([g,np.full_like(g,y),np.full_like(g,z)],-1); return float(g[np.where(body(q)<0)[0][-1]])
    for row,y in enumerate((1.058,.946,.838,.732,.620,.510,.414)):    # 凸起的 V 形纹，每圈 10 个，隔行错开
        for k in range(12):
            a=(k+.5*(row%2))/10*2*np.pi if k<10 else np.radians(30*(2*k-21))
            if (k>9)!=(row==5 and np.cos(a)>.3): continue                # 正面下方那排只有两个
            R=[]; g=np.linspace(.03,.42,900,dtype=F); w=A*max(1-abs((y-Y0)/(HU if y>Y0 else HL))**n,0)**(1/n)
            cx=np.sin(a)*w
            if np.cos(a)>0 and ((row==1 and abs(cx)<.2) or (row in(2,3) and abs(cx)<.33) or (row==4 and abs(cx)<.15)): continue
            if row==6 and k%5: continue
            for dx,dy in((-.047,-.0255),(-.044,-.0225),(-.034,-.013),(-.019,.0015),(-.006,.0145),(0,.0172),(.006,.0145),(.019,.0015),(.034,-.013),(.044,-.0225),(.047,-.0255)):
                b=a+dx/max(w,.12); q=np.stack([np.sin(b)*g,np.full_like(g,y+dy),np.cos(b)*g],-1); R.append(q[np.where(body(q)<0)[0][-1]])
            T.tube(R,.0140*np.array([.45,.85,1,1,1,1,1,1,1,.85,.45]),'mark',1,nu=10,flat=.72,N0=T.nrm)
    AZ=[np.radians(q) for q in(52.5,127.5,232.5,307.5)]         # 三层侧叶，每层 4 片
    for a in AZ: leaf(T,a,(.05,1.045),(.25,1.275),(.448,1.158),.092,.076,'leaf')
    for a in AZ: leaf(T,a,(.05,1.075),(.19,1.415),(.442,1.278),.092,.078,'leaf')
    for a in AZ: leaf(T,a,(.03,1.10),(.12,1.480),(.330,1.432),.090,.080,'leaf')
    leaf(T,0,(0,1.12),(0,1.33),(0,1.553),.098,.090,'leaf',s0=.1)
    for k in range(4): leaf(T,k*np.pi/2,(.115,1.055),(.205,1.245),(.118,1.415),.097,.056,'leaf2',s0=.05)
    ey=.8545; dx=.1385; R=.109                                    # 圆墨镜
    for g in(-1,1):
        ya=g*.20; c,sn=np.cos(ya),np.sin(ya); zc=T.z(g*dx,ey)+.016; M=lambda x,y,z:np.array((g*dx+x*c+z*sn,ey+y,zc-x*sn+z*c),F); m=40; q=np.linspace(0,2*np.pi,m,endpoint=False)
        def ring(prof,mat):
            v=[M(r*np.cos(a),r*np.sin(a),z) for r,z in prof for a in q]; f=np.array([z for i in range(len(prof)-1) for j in range(m) for z in((i*m+j,i*m+(j+1)%m,(i+1)*m+j),(i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j))]); v=np.array(v,F); N=smooth_normals(v,f); k=((N*(v-M(0,0,-.05))).sum(-1)>0).mean()
            if k<.5: f=f[:,::-1]; N=-N
            T.o.append((v,f,mat,N,1))
        rt=.0125; ring([(R-rt+rt*np.cos(a),rt*1.25*np.sin(a)) for a in np.linspace(-np.pi*.75,np.pi*1.0,14)],'wire'); ring([(R-rt*1.3,.002),(R*.72,.007),(R*.4,.0105),(.001,.012)],'lens')
        hl=[M(x,y,.0135-.010*((x*x+y*y)/R**2)) for x,y in((-.074,.040),(-.062,.052),(-.046,.063),(-.028,.071))]; T.tube(hl,[.010,.0135,.0135,.010],'white',1,nu=10,flat=.25,N0=lambda p:M(0,0,1)-M(0,0,0))
        T.tube([M(g*(R-.008),.0,.0)]+[(g*(side(z)+.006),ey-.004,z) for z in np.linspace(.19,-.15,14)],[.012]+[.0188]*14,'wire',1,nu=12,flat=.7,N0=lambda p:np.array((g*1.,0,.0001+p[2]*2.5),F)/np.hypot(1,p[2]*2.5))
        T.line([(g*(.139+.044*k),.992+.017*(1-k*k)-.010*k*k) for k in np.linspace(-1,1,9)],.0125*np.sqrt(1-np.linspace(-1,1,9)**8*.7),'wire',.004,flat=.8)
    T.tube([(x,ey+.024+.012*(1-(x/.034)**2),T.z(0,ey)+.026-6*x*x) for x in np.linspace(-.036,.036,9)],.0115,'wire',1,nu=12)
    for g in(-1,1): T.decal(T.oval(g*.227,.712,.044,.033,24),'blush',.0035,rings=4)
    top=lambda k:.717+.014*k*k; W0,H0=.119,.145                        # 大笑的嘴
    def mouth(e,o):
        a=np.linspace(0,np.pi,25)[1:-1]; pts=[((W0+e)*k,top(k)+e) for k in np.linspace(-1,1,17)]+[((W0+e)*np.sign(np.cos(b))*abs(np.cos(b))**.86,top(1)*(1-np.sin(b)**.8)+top(0)*np.sin(b)**.8-(H0+e)*np.sin(b)**1.02) for b in a]; T.decal(pts,'wire' if o else 'dark',.004 if o else .0065,rings=6)
    mouth(.0,1); mouth(-.0125,0)
    T.decal([(.093*k,top(k)-.0165+.002*(1-k*k)) for k in np.linspace(-1,1,13)]+[(.092*k,top(k)-.0165-.047*(1-abs(k)**3.2)**.6) for k in np.linspace(1,-1,17)[1:-1]],'white',.0125,rings=4)
    T.decal([(.066*np.cos(b),.610+(.036*np.sin(b)-(.010*np.exp(-(np.cos(b)/.22)**2) if np.sin(b)>0 else 0))) for b in np.linspace(0,2*np.pi,28,endpoint=False)],'tongue',.0125,rings=4)
    T.limbs(); return T.done(dict(LIMBS,body='#ffc112',mark='#ffcd30',limb='#ffc112',leaf='#2d7320',leaf2='#5fa232',wire='#1b1a1c',lens='#0e0e11',dark='#40120a',tongue='#fb6a50',blush='#f8714c',shoe='#ff7a20',shoe2='#30761f',lace='#2d7320',sock='#fffaf4',sole='#fffcf8'),'菠萝',base=.344)

def lathe(table,kz=1.,z0=0.):
    """由（高度，半宽）表得到旋转体的距离场；kz 是前后压扁的比例"""
    T=np.array(sorted(table),float); g=PchipInterpolator(T[:,0],np.where(T[:,1]>0,T[:,1]**2,0)); dg=g.derivative(); lo,hi=T[0,0],T[-1,0]; sl,sh=(T[1,1]**2)/(T[1,0]-lo),-(T[-2,1]**2)/(hi-T[-2,0])
    ys=np.linspace(lo-.3,hi+.3,4001); G=np.where(ys<lo,(ys-lo)*sl,np.where(ys>hi,(ys-hi)*sh,g(np.clip(ys,lo,hi)))); D=np.gradient(G,ys)
    def f(p):
        y=p[...,1]; G1=np.interp(y,ys,G); D1=np.interp(y,ys,D); r2=p[...,0]**2+((p[...,2]-z0)/kz)**2; return ((r2-G1)/np.sqrt(4*r2+D1**2+.004)).astype(F)
    f.half=lambda y:float(np.sqrt(max(0,np.interp(y,ys,G)))); f.kz,f.z0=kz,z0; return f

def ribbon(T,f,path,r,mat,off=.011):
    """绕在身体上的带子：path 是（从正面起的角度，高度）"""
    A=np.array(path,float); q=np.linspace(A[0,0],A[-1,0],44); Y=PchipInterpolator(A[:,0],A[:,1])(q); P=[]
    for d,y in zip(np.radians(q),Y): h=f.half(y)+off; P.append((h*np.sin(d),y,f.z0+h*f.kz*np.cos(d)))
    T.tube(P,r,mat,1,nu=12,flat=.42,N0=lambda p:np.array((p[0],0,(p[2]-f.z0)/f.kz**2),F)/np.hypot(p[0],(p[2]-f.z0)/f.kz**2))

def bean(name,apron):
    T=Toon(name,sx=.302,sy=.735,eye=1.082,sock=.318,lod=.62,spread=.16); T.top=1.5
    f=lathe([(.396,0),(.41,.16),(.44,.235),(.48,.268),(.52,.286),(.56,.297),(.60,.306),(.68,.320),(.76,.334),(.84,.350),(.92,.364),(1.0,.372),(1.08,.371),(1.16,.359),(1.24,.337),(1.32,.302),(1.40,.255),(1.44,.221),(1.48,.180),(1.52,.124),(1.542,0)],kz=.895,z0=.028)
    cx=CubicSpline([.38,.55,.80,1.08,1.33,1.56],[.006,-.004,.034,-.031,.018,.002])
    T.body=f; T.noao=('wire','eye','extra2'); T.gl=dict(body=.12,limb=.14); nv,nu=84,92; v=[]; lo,hi=.396,1.542
    for a in np.linspace(0,np.pi,nv):                         # 豆子的缝：从头顶前侧一直绕到背后
        y=(lo+hi)/2-(hi-lo)/2*np.cos(a); h=f.half(y)
        for s in np.linspace(0,2*np.pi,nu,endpoint=False):
            t=s-.42*np.sin(2*s); back=np.cos(s)<0; c=float(cx(y)) if back else .014-.030*np.clip((1.52-y)/.12,0,1); sh=np.arcsin(np.clip(c/max(h,.05),-.6,.6))*np.cos(s)**2*(1 if back else ss(1.36,1.42,y)); t=t+(-sh if back else sh)
            x=h*np.sin(t); w=(1 if back else float(ss(1.375,1.46,y)))*np.exp(-(abs(x-c)/.0165)**1.7)*min(1,h/.06); k=1-.042*w/max(h,.09); v.append((x*k,y-(.020*w if y>1.5 else 0),f.z0+h*f.kz*np.cos(t)*k))
    v=np.array(v,F); t=grid_mesh(v,nv,nu); N=smooth_normals(v,t); N[:nu]=(0,-1,0); N[-nu:]=(0,1,0); T.add(v,t,'body',N,1)
    T.eyes(1.082,.133,.063,.089); T.brows([(.194,1.212),(.146,1.244),(.101,1.226)],.0135); T.cheeks(.958,.221,.052,.035); T.mouth(.953,.118,.146,.017,teeth=.052,tongue=(.60,.70,.27))
    if apron:
        zf=lambda x:.366-1.25*x*x
        def sheet(p,e,t,shape): x,y,z=p[...,0],p[...,1],p[...,2]; n=np.sqrt(1+(2.5*x)**2); return smax(np.abs((z-zf(x)-e)/n)-t,shape(np.abs(x),y),.012)
        bib=lambda x,y:smax(smax((x-(.236+(.745-y)*.175))*.985,y-.748,.03),(.408+.055*np.clip(x/.29,0,1.2)**5)-y,.03)
        T.mc(lambda p:sheet(p,-.016,.017,bib),(-.33,.37,.18),(.33,.78,.40),.0062,3600,'extra',1)
        poc=lambda x,y:smax(smax(x-.134,y-.681,.012),np.hypot(np.maximum(x-.068,0),np.maximum(.575-y,0))-.066,.004)
        T.mc(lambda p:sheet(p,.004,.009,lambda x,y:smax(smax(x-.134,y-.681,.02),np.where(y<.585,np.hypot(np.maximum(x-.060,0),(.585-y))-.074,-.05),.01)),(-.16,.48,.30),(.16,.71,.40),.005,900,'extra2',1)
        half=[(40,.735),(47,.815),(56,.878),(68,.914),(85,.933),(102,.932),(125,.914),(150,.888),(180,.868)]; ribbon(T,f,half+[(360-a,y) for a,y in half[-2::-1]],.0265,'extra'); ribbon(T,f,[(48,.630),(180,.630),(312,.630)],.0265,'extra')
        zb=f.z0-f.half(.63)*f.kz-.034
        for g in(-1,1):
            c=np.linspace(0,1,15); L=PchipInterpolator(np.linspace(0,1,7),np.array([(.004,.632,0),(.040,.662,-.018),(.082,.664,-.024),(.096,.638,-.020),(.080,.610,-.022),(.040,.612,-.016),(.004,.630,0)]))(c); T.tube([(g*a,b,zb+d) for a,b,d in L],.0170,'extra',1,nu=9)
            T.tube([(g*a,b,zb-.004) for a,b in((.004,.625),(.020,.598),(.036,.568),(.050,.540))],[.014,.019,.023,.024],'extra',1,nu=9,flat=.5)
        T.blob((0,.633,zb-.012),(.026,.029,.024),'extra',1,14,9)
    T.limbs(); return T.done(vis(**dict(LIMBS,body='#a8481c' if apron else '#c07a45',limb='#a8481c' if apron else '#c07a45',wire='#1b1a1c',lens='#121113',dark='#2b0d05',tongue='#fb7a60',blush='#fb7f5e',extra='#237029',extra2='#fdf0dc',shoe='#fdf0dc' if apron else '#4f8fd0',shoe2='#237029' if apron else '#ffd34d',lace='#57a82c' if apron else '#ffffff',sock='#fffaf4',sole='#fffefc',eye='#141315')),'咖啡豆',base=.397)

def avocado():
    T=Toon('avocado',sx=.335,sy=.705,eye=1.108,sock=.286,lod=.62,spread=.30); T.top=1.44
    f=lathe([(.357,0),(.37,.11),(.40,.192),(.44,.252),(.48,.293),(.52,.325),(.56,.348),(.60,.366),(.64,.379),(.68,.388),(.76,.394),(.84,.386),(.92,.363),(1.0,.327),(1.08,.292),(1.16,.265),(1.24,.242),(1.32,.210),(1.36,.186),(1.40,.150),(1.44,.089),(1.456,0)],kz=.858)
    flat=lambda p:f(p*V(1,1,0)); T.noao=('wire','eye'); T.gl=dict(body=.07); zc=.078       # 正面在 zc 处切平
    nv,nb,nf=70,52,9; v=[];N=[]
    for a in np.linspace(0,np.pi,nv):
        y=.9065-.5495*np.cos(a); h=max(f.half(y),1e-4); D=h*f.kz; m=np.arccos(np.clip(zc/D,-1,1)) if D>zc else 0.
        for q in np.linspace(m,2*np.pi-m,nb): v.append((h*np.sin(q),y,D*np.cos(q))); N.append((0,0,0))
        for u in np.linspace(1,-1,nf+2)[1:-1]: v.append((-h*np.sin(m)*u,y,D*np.cos(m))); N.append((0,0,1))
    v=np.array(v,F); N=np.array(N,F); t=grid_mesh(v,nv,nb+nf); g=np.stack([f(v+V(*d)*.003)-f(v-V(*d)*.003) for d in((1,0,0),(0,1,0),(0,0,1))],-1); g/=np.maximum(ln(g),1e-6)[:,None]; N=np.where(N.sum(1)[:,None]>0,N,g); e=np.zeros(len(v),bool); e.reshape(nv,-1)[:,[0,nb-1]]=True; N[e]=N[e]+V(0,0,.8); N/=ln(N)[:,None]; T.add(v,t,'body',N,1)
    T.mc(lambda p:smax(smax(flat(p)+.034,p[...,2]-.093,.012),.05-p[...,2],.004),(-.39,.36,.04),(.39,1.45,.11),.0062,3000,'extra2',1)
    ys=np.linspace(.3,1.5,1201); ws=np.array([f.half(y) for y in ys])-.070
    def flesh(p): w=np.maximum(np.interp(p[...,1],ys,ws),.004); return smax(flat(p)+.070,(p[...,2]-(.097+.29*np.maximum(w-p[...,0]**2/w,0)))*.93,.010).astype(F)
    T.body=flesh
    T.mc(lambda p:smax(flesh(p),.07-p[...,2],.004),(-.35,.40,.06),(.35,1.41,.19),.0064,3800,'body2',1)
    nv,nu=26,36; v=[]                                         # 果核：下圆上尖的蛋形
    for a in np.linspace(-np.pi/2,np.pi/2,nv):
        s=np.sin(a); y=.650+s*(.250 if s>0 else .160); R=np.cos(a)*(1-.10*max(s,0))
        for b in np.linspace(0,2*np.pi,nu,endpoint=False): v.append((.187*R*np.sin(b),y,.128+.167*R*np.cos(b)))
    v=np.array(v,F); t=np.array([z for i in range(nv-1) for j in range(nu) for z in((i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+j),(i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j))]); N=smooth_normals(v,t); N[:nu]=(0,-1,0); N[-nu:]=(0,1,0); T.add(v,t,'pit',N,1)
    T.eyes(1.108,.109,.0465,.0715,d=.018); T.brows([(.146,1.214),(.112,1.246),(.077,1.238)],.0105); T.cheeks(.995,.180,.0485,.033); T.mouth(1.014,.080,.096,.015,tongue=(.70,.64,.36))
    T.tube([(0,y,0) for y in(1.43,1.455,1.48,1.505,1.525,1.537,1.543)],[.038,.0355,.0345,.0375,.041,.036,.026],'stem',2,nu=18,cap=.12)
    T.limbs(); return T.done(vis(**dict(LIMBS,body='#3a7016',body2='#fdff5e',extra2='#9fd60c',pit='#9a430d',stem='#b5622f',limb='#86c81a',wire='#1b1a1c',lens='#121113',dark='#4d1804',tongue='#fb8066',blush='#fb8263',shoe='#262628',shoe2='#ffffff',lace='#ffffff',sock='#ffffff',sole='#ffffff',eye='#141315')),'牛油果',base=.357)

def milk():
    T=Toon('milk',sx=.352,sy=.715,eye=.92,hx=.155,shx=.176,sock=.316,lod=.62,spread=.50); T.top=1.4; T.noao=('wire','eye','extra','cap'); T.shs=1.10; X,Z=.396,.270
    def body(p):
        x,y,z=np.abs(p[...,0]),p[...,1],np.abs(p[...,2]); rf=(z-Z)*.677+(y-1.19)*.736; tp=(x-X)*.918+(y-1.20)*.397
        gab=.026*ss(.004,.026,-(rf+.034))*ss(1.205,1.235,y)            # 屋顶两侧凹进去的三角
        d=smax(smax(x-X,z-Z,.045),rf,.030); d=smax(d,tp+gab,.022); return smax(smax(d,.408-y,.075),y-1.44,.01)
    T.body=body; T.mc(body,(-.42,.38,-.30),(.42,1.47,.30),.0078,6500,'body',1)
    T.mc(lambda p:smax(np.hypot(np.maximum(np.abs(p[...,0])-.262,0),np.maximum(np.abs(p[...,1]-1.476)-.007,0))-.053,np.abs(p[...,2])-.0315,.045),(-.34,1.40,-.05),(.34,1.55,.05),.006,1700,'extra',1)
    def band(p):                                              # 底部的蓝色波浪
        x,y,z=p[...,0],p[...,1],p[...,2]; k=2*np.pi/.318; q=X*k; side=np.abs(x)-X>np.abs(z)-Z; ph=np.where(side,q+(Z-np.abs(z))/(2*Z)*(8*np.pi-2*q)*1.0,np.abs(x)*k); return smax(body(p)-.0055,(y-(.585+.019*np.cos(ph)))*.93,.007)
    T.mc(band,(-.42,.38,-.30),(.42,.63,.30),.0068,4200,'extra',1)
    n=V(0,.736,.677); e=V(0,.677,-.736); C=V(0,1.292,.160)
    def cyl(p,h0,h1,rad,k,ribs=0):
        q=p-C; h=q@n; a,b=q[...,0],q@e; d=np.sqrt(a*a+b*b)-rad
        if ribs: d=d+.0042*(.5+.5*np.cos(np.arctan2(a,b)*ribs))*ss(.060,.050,h)
        return smax(d,np.maximum(h0-h,h-h1),k)
    T.mc(lambda p:cyl(p,-.02,.018,.109,.012),(-.13,1.17,.04),(.13,1.42,.29),.006,1200,'body',1)
    T.mc(lambda p:cyl(p,.012,.078,.101,.018,24),(-.13,1.17,.04),(.13,1.45,.31),.0042,5200,'cap',1)
    T.eyes(.920,.153,.0685,.100,d=.016); [T.line([(g*(.160+.0555*np.cos(a)),1.066+.050*np.sin(a)) for a in np.linspace(-.05,np.pi+.05,13)],.0122*np.sqrt(1-np.linspace(-1,1,13)**8*.7),'wire',.004,flat=.8) for g in(-1,1)]; T.cheeks(.780,.228,.059,.039); T.mouth(.790,.069,.066,.018,tongue=(.52,.70,.27))
    T.limbs(); return T.done(vis(**dict(LIMBS,body='#fff9f3',limb='#fff9f3',extra='#35b4f6',cap='#ee2f2c',wire='#1f1c1a',lens='#151312',dark='#1f1a18',tongue='#fb6f7a',blush='#fb7f8a',shoe='#ffcf0a',shoe2='#35b0f0',lace='#3aa9e6',sock='#ffffff',sole='#ffffff',eye='#171412')),'牛奶盒',base=.408)

ms=[slim(m,MATS) for m in(pineapple(),bean('barista',True),bean('bean',False),avocado(),milk())]
s='[\n'+',\n'.join(json.dumps(m,separators=(',',':'),ensure_ascii=False) for m in ms)+'\n]\n'; (pathlib.Path(__file__).resolve().parent.parent/'toons.json').write_text(s,encoding='utf-8'); print(len(s)//1024,'KB')
