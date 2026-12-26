# 卡通角色：按 art/ 里的设定图建模，配好骨骼，写入上一级目录的 toons.json
# 用法：pip install numpy scikit-image fast-simplification trimesh embreex && python3 tools/toons.py
# 单位换算：设定图里菠萝高 1018 像素，对应 1.55
import numpy as np, json, base64, pathlib
from skimage.measure import marching_cubes
import fast_simplification as fs, trimesh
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
MATS=['body','body2','mark','limb','shoe','shoe2','lace','sole','tread','sock','leaf','leaf2','dark','white','lens','gloss','blush','tongue','extra','extra2','wire']
GLOSS=dict(lens=1.,wire=.75,dark=.0,mark=.26,body=.2,limb=.2,leaf=.16,leaf2=.18,shoe=.2,shoe2=.2,lace=.24,white=.5,tongue=.5,sock=.12,sole=.2,blush=.2)   # 高光强弱
# 骨骼：0 胯 1 身体 2 头顶 3/4 上臂 5/6 前臂 7/8 手 9/10 大腿 11/12 小腿 13/14 脚 15 眼睛
HX,SX,HY,KY,AY=.131,.157,.42,.30,.185
UA,FA=.105,.095                                               # 上臂、前臂长度

class Toon:
    def __init__(s,name,sx=.27,sy=.80,eye=.9): s.name,s.sx,s.sy,s.eye,s.o=name,sx,sy,eye,[]
    def add(s,v,t,mat,N,W):
        v=np.asarray(v,F);N=np.asarray(N,F);t=np.asarray(t); g=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
        if ((g*N[t[:,0]]).sum(-1)>0).mean()<.5: t=t[:,::-1]
        s.o.append((v,t,mat,N,W(v) if callable(W) else W))
    def mc(s,f,lo,hi,h,tris,mat,W):
        lo,hi=np.array(lo,F),np.array(hi,F); n=np.ceil((hi-lo)/h).astype(int)+1; A=[lo[i]+h*np.arange(n[i],dtype=F) for i in range(3)]
        P=np.stack(np.meshgrid(*A,indexing='ij'),-1); vol=np.pad(f(P),1,constant_values=.05); v,t,_,_=marching_cubes(vol,0); v=((v-1)*h+lo).astype(F)
        if len(t)>tris: v,t=fs.simplify(v,t.astype(np.int32),1-tris/len(t),agg=3)
        v=v.astype(F); e=.003; N=np.stack([f(v+V(e,0,0))-f(v-V(e,0,0)),f(v+V(0,e,0))-f(v-V(0,e,0)),f(v+V(0,0,e))-f(v-V(0,0,e))],-1); N/=np.maximum(ln(N),1e-6)[:,None]; s.add(v,t,mat,N,W)
    def tube(s,pts,r,mat,W=1,nu=8,flat=1.,N0=None):
        p=np.array(pts,F); m=len(p); r=np.broadcast_to(np.array(r,F),(m,)); vs,ns,t=[],[],[]
        for i in range(m):
            d=p[min(i+1,m-1)]-p[max(i-1,0)]; d=d/np.linalg.norm(d); up=V(0,0,1) if N0 is None else N0(p[i]); a=np.cross(d,up); a/=np.linalg.norm(a)+1e-9; b=np.cross(d,a)
            for j in range(nu): q=2*np.pi*j/nu; o=a*np.cos(q)+b*np.sin(q)*flat; vs.append(p[i]+o*r[i]); ns.append(o/np.linalg.norm(o))
        for i in range(m-1):
            for j in range(nu): A,B,C,D=i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+j,(i+1)*nu+(j+1)%nu; t+=[(A,C,B),(B,C,D)]
        k=len(vs)
        for i,sg in((0,-1),(m-1,1)): d=(p[1]-p[0]) if i==0 else (p[-1]-p[-2]); d=d/np.linalg.norm(d); vs.append(p[i]+sg*d*r[i]*.6); ns.append(sg*d); c=len(vs)-1; t+=[(c,i*nu+j,i*nu+(j+1)%nu) if sg<0 else (c,i*nu+(j+1)%nu,i*nu+j) for j in range(nu)]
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
    def smile(s,x,y,w,h,teeth=True):
        top=lambda k:y+.012*k*k*(w/.08); f=lambda g:[(x+(w+g)*k,top(k)+g*.8) for k in np.linspace(-1,1,11)]+[(x+(w+g)*np.cos(a),y+.012*(w/.08)*np.cos(a)**2-(h+g)*np.sin(a)) for a in np.linspace(0,np.pi,15)[1:-1]]
        s.decal(f(.009),'dark',.003); s.decal(f(-.002),'dark',.006)
        if teeth: s.decal([(x+w*.86*k,top(k)-.004) for k in np.linspace(-1,1,9)]+[(x+w*.8*k,top(k)-.004-h*.27*(1-.35*k*k)) for k in np.linspace(1,-1,9)],'white',.010)
        s.decal([(x+w*.5*np.cos(a),y-h*.70+h*.24*np.sin(a)) for a in np.linspace(0,2*np.pi,16,endpoint=False)],'tongue',.010)
    def eyes(s,y,dx,a=.028,b=.04,W=15):
        for g in(-1,1): z=s.z(g*dx,y); s.blob((g*dx,y,z+.001),(a,b,.013),'dark',W); s.blob((g*dx+.009,y+b*.38,z+.0125),(a*.36,b*.3,.004),'white',W,8,6); s.blob((g*dx-.009,y-b*.4,z+.0115),(a*.18,b*.14,.003),'white',W,8,5)
    def cheeks(s,y,dx,a=.034,b=.02):
        for g in(-1,1): s.decal(s.oval(g*dx,y,a,b,16),'blush',.0035,rings=2)
    def limbs(s,ra=.039,rl=.054):
        for i,g in enumerate((-1,1)):
            sx,sy=g*s.sx,s.sy; s.tube([(sx,sy+y,0) for y in np.linspace(.04,-UA-FA-.03,16)],ra,'limb',('arm',i),nu=16)
            A=g*np.radians(45); c,sn=np.cos(A),np.sin(A); R=np.array([[c,sn,0],[-sn,c,0],[0,0,1]],F)          # 设定图里手臂斜 45 度，这里转成自然下垂
            O=V(sx,sy-UA-FA-.062,0)
            def hand(p,g=g):
                q=(p-O)@R; q=q*V(-g,1,1)                      # q：设定图坐标，+x 朝身体
                d=el(q,(-.008,.0,-.006),(.076,.088,.078)); d=smin(d,rc(q,(.056,.066,0),(.02,.03,0),.036,.05),.03)
                d=smin(d,rc(q,(.046,.040,.014),(.062,.012,.032),.040,.035),.012)                             # 拇指
                for a,b,e,r in(((-.022,.006,.052),(.018,.004,.064),(.040,-.008,.042),.033),((-.024,-.041,.040),(.020,-.040,.054),(.044,-.043,.026),.028),((-.006,-.073,.022),(.020,-.073,.034),(.036,-.072,.012),.022)):
                    d=smin(d,smin(rc(q,a,b,r*.92,r),rc(q,b,e,r,r*.95),.018),.010)
                return d
            s.mc(hand,O-.13,O+.13,.0038,3400,'limb',7+i)
            x=g*HX; X=g*SX
            s.tube([(x+(X-x)*k*.35,y,-.002) for k,y in zip(np.linspace(0,1,12),np.linspace(HY+.02,.20,12))],np.linspace(rl*.96,rl*1.04,12),'limb',('leg',i),nu=20)
            xs=x+(X-x)*.4; s.tube([(xs,y,-.003) for y in(.283,.281,.274,.262,.23,.17)],[.052,.062,.069,.0715,.072,.072],'sock',13+i,nu=24)
            up=lambda p,X=X:s.shoe(p-V(X,0,0))
            s.mc(up,(X-.14,.03,-.14),(X+.14,.24,.26),.0058,2600,'shoe',13+i)
            def grn(p,up=up):
                y,z=p[...,1],p[...,2]; u=np.clip((z+.119)/.206,0,1); h=.056+.112*np.maximum(1-u**2.1,0)**.62; return smax(up(p)-.0042,smax(y-h,z-.087,.004),.007)
            s.mc(grn,(X-.14,.03,-.14),(X+.14,.19,.11),.0055,1700,'shoe2',13+i)
            def sole(p,X=X):
                q=p-V(X,0,0); w=.142-.016*ss(.02,-.12,q[...,2])-.012*ss(.12,.25,q[...,2]); a=rc(q*V(1,0,1),(0,0,.018),(0,0,.108),.001,.001); d2=np.sqrt((q[...,0]/w*.142)**2+np.maximum(np.maximum(q[...,2]-.112,-.0-q[...,2]+.006),0)**2)-.142+.012*ss(0,-.13,q[...,2])
                return smax(smax(d2,-q[...,2]-.128,.03),np.abs(q[...,1]-.0305)-.0315,.034)
            s.mc(sole,(X-.16,-.01,-.15),(X+.16,.075,.28),.0055,2200,'sole',13+i)
            for zz in(.088,.129,.168):
                pts=[]
                for k in np.linspace(-1,1,11):
                    a=k*.058; z0=zz-.012*k*k; h=np.linspace(.05,.24,700,dtype=F); q=np.stack([np.full_like(h,X+a),h,np.full_like(h,z0)],-1); w=np.where(up(q)<0)[0]; pts.append((X+a,float(h[w[-1]])+.0085,z0))
                e=np.abs(np.linspace(-1,1,11)); s.tube(pts,.0172*np.sqrt(np.clip(1-e**7,.12,1)),'lace',13+i,nu=12)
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
            vv.append(v);tt.append(t+off);nn.append(N);mm.append(np.full(n,MATS.index(mat)));ww.append(w);gg.append(np.full(n,round(255*GLOSS.get(mat,.4))));oo.append(np.full(n,grp)); ll.append(part[5] if len(part)>5 else np.full(n,128)); off+=n
        v,t,N,m,w,g,l,grp=map(np.concatenate,(vv,tt,nn,mm,ww,gg,ll,oo))
        thin=[MATS.index(x) for x in('mark','blush','white','tongue','dark')]   # 薄贴片不投影，免得留下污渍
        ao=np.ones(off,F); rng=np.random.default_rng(3); K=96
        for q in np.unique(grp):                                # 每组零件各自算遮蔽，互相会动的不算
            ix=np.where(grp==q)[0]; M=trimesh.Trimesh(v,t[(grp[t[:,0]]==q)&~np.isin(m[t[:,0]],thin)],process=False); hit=np.zeros(len(ix),F)
            for _ in range(K):
                d=rng.normal(size=(len(ix),3)); d/=np.linalg.norm(d,axis=1)[:,None]; d=d+N[ix]*1.001; d/=np.linalg.norm(d,axis=1)[:,None]
                loc,ri,_=M.ray.intersects_location(v[ix]+N[ix]*.0035,d,multiple_hits=False); D=np.linalg.norm(loc-v[ix][ri],axis=1); hit[ri]+=np.clip(1-D/.30,0,1)**.8
            ao[ix]=1-hit/K
        ao*=.93+.07*np.clip(N[:,1]+.4,0,1)
        k=np.argsort(-w,1)[:,:4]; w=np.take_along_axis(w,k,1); w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(1)
        a=[(x*s.sx,s.sy,0) for x in(-1,1)]; J=[(0,HY,0),(0,HY,0),(0,s.top,0)]+a+[(x,y-UA,0) for x,y,_ in a]+[(x,y-UA-FA,0) for x,y,_ in a]+[(x*HX,HY,0) for x in(-1,1)]+[(x*HX,KY,0) for x in(-1,1)]+[(x*HX,AY,0) for x in(-1,1)]+[(0,s.eye,0)]
        b=lambda a,ty:base64.b64encode(np.ascontiguousarray(a).astype(ty).tobytes()).decode(); print(s.name,off,'verts',len(t),'tris'); assert off<65536
        return dict(name=s.name,label=label,n=off,base=base,colors=colors,joints=[[round(float(c),4) for c in j] for j in J],pos=b(np.round(v*16000),'<i2'),nor=b(np.round(N*127),'i1'),mat=b(m,'u1'),ao=b(np.round(np.clip(ao,0,1)*255),'u1'),tone=b(l,'u1'),gloss=b(g,'u1'),si=b(k,'u1'),sw=b(w8,'u1'),idx=b(t,'<u2'))
LIMBS=dict(dark='#1d2440',wire='#1d2440',white='#ffffff',sock='#e8f3f8',sole='#ffffff',blush='#f58a6a',tongue='#f2766b',tread='#8f97a8')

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

def bean(name,apron):
    T=Toon(name,sx=.262,sy=.77,eye=.86); T.top=1.1
    base=lambda p:el(p,(0,.765,0),(.285,.375,.235)); cx=lambda y:.045*np.sin((y-.77)*8.5)
    def body(p):
        x,y,z=p[...,0],p[...,1],p[...,2]; d=base(p); g=np.sqrt((x-cx(y))**2+np.maximum(-d-.0,0)**2*.5)-.021; on=np.where((z>0)&(y<.985),.06,0); return smax(d,-(g+on),.02)
    T.body=body; T.mc(body,(-.33,.36,-.28),(.33,1.18,.28),.0095,3600,'body',1)
    T.eyes(.875,.088); T.cheeks(.805,.15); T.smile(0,.822,.05,.056)
    for g in(-1,1): T.line([(g*(.065+.05*k),.952+.012*np.sin(k*3.1)) for k in np.linspace(0,1,6)],[.004,.008,.009,.009,.007,.004],'wire',.003)
    if apron:
        T.mc(lambda p:smax(smax(np.abs(base(p)-.012)-.008,smax(p[...,1]-(.70-.35*np.maximum(np.abs(p[...,0])-.13,0)),.41-p[...,1],.01),.008),-p[...,2]-.02,.01),(-.32,.38,-.06),(.32,.75,.29),.0065,3200,'extra',1)
        T.mc(lambda p:smax(smax(np.abs(base(p)-.027)-.008,smax(np.abs(p[...,0])-.085,np.abs(p[...,1]-.56)-.045,.02),.006),-p[...,2],.01),(-.12,.49,0),(.12,.63,.3),.007,420,'extra2',1)
        T.tube([(.292*np.sin(a),.655,.242*np.cos(a)-.0) for a in np.linspace(1.5,4.78,16)],.014,'extra2',1)
    T.limbs(); return T.done(dict(LIMBS,body='#6e3d22' if apron else '#8f5230',mark='#5f3520',limb='#6e3d22' if apron else '#8f5230',extra='#1f7a63',extra2='#fff1dc',blush='#d9785a',shoe='#f3e7d3' if apron else '#4f7fb8',shoe2='#1f7a63' if apron else '#f2c14e',lace='#1f7a63' if apron else '#ffffff'),'咖啡豆')

def avocado():
    T=Toon('avocado',sx=.25,sy=.74,eye=.98); T.top=1.15
    pear=lambda p,o=0:smin(el(p,(0,.665,0),(.285-o,.27-o,.25)),el(p,(0,.955,0),(.185-o,.2-o,.19)),.16)
    T.body=lambda p:smax(pear(p,.022),p[...,2]-.135,.03)
    T.mc(lambda p:smax(pear(p),p[...,2]-.115,.03),(-.33,.36,-.28),(.33,1.2,.16),.0105,2300,'body',1)
    T.mc(lambda p:smax(smax(pear(p,.012),p[...,2]-.128,.018),.06-p[...,2],.004),(-.33,.36,.04),(.33,1.2,.16),.0085,1300,'extra2',1)
    T.mc(lambda p:smax(smax(pear(p,.04),p[...,2]-.137,.01),.09-p[...,2],.004),(-.33,.36,.07),(.33,1.2,.16),.0085,1100,'body2',1)
    T.blob((0,.625,.125),(.118,.122,.085),'extra',1,24,14); T.blob((-.045,.672,.193),(.022,.016,.008),'gloss',1,10,6)
    T.eyes(.985,.07,.024,.035); T.cheeks(.925,.118,.028,.017); T.smile(0,.932,.04,.044)
    T.tube([(0,1.13,-.01),(0,1.175,-.012),(.012,1.205,-.012)],[.016,.014,.017],'extra',2)
    T.limbs(); return T.done(dict(LIMBS,body='#3f7a3d',body2='#e6ee9c',extra2='#a9cf58',extra='#9a5b32',gloss='#d59a68',limb='#4c8c46',shoe='#f26d7d',shoe2='#7a4fa0',lace='#ffffff'),'牛油果')

def milk():
    T=Toon('milk',sx=.25,sy=.75,eye=.86); T.top=1.1
    box=lambda p,o=0:bx(p,(0,.70,0),(.232+o,.31+o,.2+o),.045)
    T.body=lambda p:smin(box(p),smax(smax((np.abs(p[...,2])*.74+(p[...,1]-1.165)*.67),np.abs(p[...,0])-.222,.02),.95-p[...,1],.01),.012)
    T.mc(T.body,(-.28,.36,-.25),(.28,1.22,.25),.0095,2200,'body',1)
    T.mc(lambda p:bx(p,(0,1.185,0),(.222,.045,.017),.012),(-.25,1.12,-.05),(.25,1.25,.05),.007,500,'extra',1)
    wave=lambda p:.535+.022*np.sin(p[...,0]*24+p[...,2]*20)
    T.mc(lambda p:smax(T.body(p)-.006,p[...,1]-wave(p),.004),(-.28,.36,-.25),(.28,.62,.25),.0085,1300,'extra',1)
    T.mc(lambda p:smax(ln((p-V(.1,1.075,.075))@np.array([[1,0,0],[0,.74,.67],[0,-.67,.74]],F).T*V(1,0,1))-.05,np.abs(((p-V(.1,1.075,.075))@V(0,.74,.67)))-.03,.008),(.03,1.0,.02),(.17,1.15,.17),.006,420,'extra2',1)
    T.eyes(.87,.085); T.cheeks(.80,.145); T.smile(0,.812,.05,.056)
    T.limbs(); return T.done(dict(LIMBS,body='#fdf8ee',extra='#4a9bd6',extra2='#f0574f',limb='#fdf8ee',blush='#ffab98',shoe='#f2c14e',shoe2='#4a9bd6',lace='#4a9bd6'),'牛奶盒')

ms=[pineapple(),bean('barista',True),bean('bean',False),avocado(),milk()]
s='[\n'+',\n'.join(json.dumps(m,separators=(',',':'),ensure_ascii=False) for m in ms)+'\n]\n'; (pathlib.Path(__file__).resolve().parent.parent/'toons.json').write_text(s,encoding='utf-8'); print(len(s)//1024,'KB')
