# 卡通角色：用距离场做圆润的形状，转成网格并配好骨骼，写入上一级目录的 toons.json
# 用法：pip install numpy scikit-image fast-simplification && python3 tools/toons.py
import numpy as np, json, base64, pathlib
from skimage.measure import marching_cubes
import fast_simplification as fs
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
FLAT={'mark','gloss','blush','tongue','white','tread','wire'}        # 这些小细节不描边
# 骨骼：0 胯 1 身体 2 头顶 3/4 上臂 5/6 前臂 7/8 手 9/10 大腿 11/12 小腿 13/14 脚 15 眼睛
HX,HY,KY,AY=.115,.43,.265,.115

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
    def limbs(s,ra=.036,rl=.043,kick=True):
        for i,g in enumerate((-1,1)):
            sx,sy=g*s.sx,s.sy; aw=lambda v,i=i:np.stack([(a:=ss(.45,1.55,(s.sy-v[:,1])/.17)),1-a],-1)
            ys=np.linspace(.03,-.36,14); s.tube([(sx,sy+y,0) for y in ys],ra,'limb',('arm',i),nu=10)
            def hand(p,g=g):
                q=p-V(sx,sy-.35,0); d=el(q,(0,-.052,0),(.05,.06,.056)); d=smin(d,rc(q,(0,.02,0),(0,-.03,0),ra+.002,.045),.02)
                for k in range(4): d=smin(d,rc(q,(g*.012,-.098+.004*abs(k-1.4),.037-.0245*k),(-g*.038,-.082,.036-.024*k),.0205,.0185),.007)
                return smin(d,rc(q,(g*.0,-.035,.05),(-g*.045,-.052,.052),.021,.018),.009)
            s.mc(hand,(sx-.09,sy-.51,-.08),(sx+.09,sy-.30,.1),.0055,800,'limb',7+i)
            x=g*HX; s.tube([(x,y,0) for y in np.linspace(HY+.03,.1,13)],rl,'limb',('leg',i),nu=10)
            s.tube([(x,.165,0),(x,.15,0),(x,.1,0),(x,.07,0)],[.049,.052,.05,.05],'sock',13+i,nu=12)
            def up(p,x=x): q=p-V(x,0,0); d=smin(el(q,(0,.052,.085),(.066,.056,.088)),el(q,(0,.066,-.012),(.06,.066,.07)),.045); d=smin(d,rc(q,(0,.07,-.004),(0,.112,-.006),.052,.055),.03); d=smax(d,-(ln(q*V(1,0,1)+V(0,0,.004))-.047+100*(q[...,1]<.1)),.006); return smax(d,.03-q[...,1],.006)
            s.mc(up,(x-.09,0,-.11),(x+.09,.15,.2),.0055,1100,'shoe',13+i)
            s.mc(lambda p,x=x:smax(up(p)-.0045,smax(p[...,2]+.022,p[...,1]-.105,.004),.004),(x-.09,0,-.11),(x+.09,.14,.0),.005,350,'shoe2',13+i)
            s.mc(lambda p,x=x:smax(smax(smin(rc((p-V(x,0,0))*V(1,0,1),(0,0,-.018),(0,0,.098),.069,.073),9+0*p[...,0],.01),np.abs(p[...,1]-.021)-.0205,.008),-9+0*p[...,0],.001),(x-.09,-.005,-.11),(x+.09,.05,.2),.0055,550,'sole',13+i)
            for k in range(3):
                zz=.05+.03*k; yy=lambda a:max((h for h in np.linspace(.03,.15,120) if up(V(x+a,h,zz)[None])[0]<0),default=.03); s.tube([(x+a,yy(a)+.003,zz+.006*np.cos(a*30)) for a in np.linspace(-.036,.036,7)],.0095,'lace',13+i,nu=7)
    def done(s,colors,label):
        vv,tt,nn,mm,ww,oo=[],[],[],[],[],[]; off=0
        for v,t,mat,N,W in s.o:
            n=len(v); w=np.zeros((n,16),F)
            if isinstance(W,int): w[:,W]=1
            elif W[0]=='arm': d=s.sy-v[:,1]; i=W[1]; a=ss(.09,.25,d); c=ss(.31,.36,d)*0; w[:,3+i]=1-a; w[:,5+i]=a*(1-c); w[:,7+i]=a*c
            elif W[0]=='leg': i=W[1]; a=1-ss(KY-.075,KY+.075,v[:,1]); w[:,9+i]=1-a; w[:,11+i]=a
            vv.append(v);tt.append(t+off);nn.append(N);mm.append(np.full(n,MATS.index(mat)));ww.append(w);oo.append(np.full(n,0 if mat in FLAT else 255) if mat not in('leaf','leaf2') else np.round(255*np.clip((1-np.repeat(np.linspace(0,1,n//3),3)**2.2)*.95,.02,1)).astype(int)); off+=n
        v,t,N,m,w,o=map(np.concatenate,(vv,tt,nn,mm,ww,oo)); k=np.argsort(-w,1)[:,:4]; w=np.take_along_axis(w,k,1); w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(1)
        a=[(g*s.sx,s.sy,0) for g in(-1,1)]; J=[(0,HY,0),(0,HY,0),(0,s.top,0)]+a+[(x,y-.17,0) for x,y,_ in a]+[(x,y-.35,0) for x,y,_ in a]+[(g*HX,HY,0) for g in(-1,1)]+[(g*HX,KY,0) for g in(-1,1)]+[(g*HX,AY,0) for g in(-1,1)]+[(0,s.eye,0)]
        b=lambda a,ty:base64.b64encode(np.ascontiguousarray(a).astype(ty).tobytes()).decode(); print(s.name,off,'verts',len(t),'tris')
        return dict(name=s.name,label=label,n=off,colors=colors,joints=[[round(float(c),4) for c in j] for j in J],pos=b(np.round(v*16000),'<i2'),nor=b(np.round(N*127),'i1'),mat=b(m,'u1'),out=b(o,'u1'),si=b(k,'u1'),sw=b(w8,'u1'),idx=b(t,'<u2'))
LIMBS=dict(dark='#1d2440',wire='#1d2440',white='#ffffff',sock='#e8f3f8',sole='#ffffff',blush='#f58a6a',tongue='#f2766b',tread='#8f97a8')

def leaf(T,base,az,tilt,L,Wd,curl,mats=('leaf','leaf2'),bone=2):
    m=11; u=np.linspace(0,1,m); out=V(np.sin(az),0,np.cos(az)); side=V(np.cos(az),0,-np.sin(az)); p=np.array(base,F); C=[p.copy()]; ang=tilt
    for i in range(1,m): ang=tilt+curl*u[i]; p=p+(out*np.sin(ang)+V(0,1,0)*np.cos(ang))*L/(m-1); C.append(p.copy())
    C=np.array(C); w=Wd*np.sin(np.pi*np.clip(u*.8+.2,0,1))**.8*(1-u**4)+.0005
    for h,mt in((-1,mats[0]),(1,mats[1])):                     # 左右两半，一亮一暗
        v=[];N=[];t=[]
        for i in range(m):
            d=C[min(i+1,m-1)]-C[max(i-1,0)]; d=d/np.linalg.norm(d); up=np.cross(side,d); up=up/np.linalg.norm(up); th=.02*(1-u[i])+.0012
            for q,n in((C[i]-up*th*.0+up*th,up*.9+side*h*.2),(C[i]+side*h*w[i]+up*th*1.2,side*h),(C[i]-up*th,-up*.9+side*h*.2)): v.append(q); N.append(n/np.linalg.norm(n))
        for i in range(m-1):
            for j in range(2): A,B,Cc,D=i*3+j,i*3+j+1,i*3+3+j,i*3+4+j; t+=[(A,Cc,B),(B,Cc,D)]
        v=np.array(v,F);N=np.array(N,F);t=np.array(t); g=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); bad=(g*N[t].mean(1)).sum(-1)<0; t[bad]=t[bad][:,::-1]; T.o.append((v,t,mt,N,bone))

def pineapple():
    T=Toon('pineapple',sx=.262,sy=.76,eye=.9); T.top=1.1
    T.body=lambda p:rc(p*V(1,1,1.08),(0,.70,0),(0,.845,0),.292,.262)
    T.mc(T.body,(-.34,.36,-.32),(.34,1.16,.32),.011,2600,'body',1)
    for row,y in enumerate((.50,.60,.70,.80,.90,1.0)):          # 身上的 V 形纹，避开脸
        n=9; 
        for k in range(n):
            a=(k+.5*(row%2))/n*2*np.pi; R=[]
            for dx,dy in((-.034,-.02),(-.017,0),(0,.02),(.017,0),(.034,-.02)):
                b=a+dx/.27; g=np.linspace(.05,.4,500,dtype=F); q=np.stack([np.sin(b)*g,np.full_like(g,y+dy),np.cos(b)*g],-1); i=np.where(T.body(q)<0)[0][-1]; R.append(q[i])
            c=R[2]
            if c[2]>.1 and abs(c[0])<.235 and .60<y<.99: continue
            if c[2]>.18 and .55<y<.62 and abs(c[0])<.1: continue
            T.tube(R,.0085,'mark',1,nu=6,flat=.45,N0=T.nrm)
    b=(0,1.075,0)
    for k in range(7): leaf(T,b,k/7*6.283+.2,.98,.27,.062,.5)
    for k in range(6): leaf(T,(0,1.09,0),k/6*6.283+.52,.62,.36,.07,.34)
    for k in range(4): leaf(T,(0,1.1,0),k/4*6.283,.28,.42,.074,.18)
    leaf(T,(0,1.1,-.01),0,-.02,.50,.08,.0); leaf(T,(0,1.1,.01),np.pi/2,.03,.46,.07,.0); leaf(T,(0,1.075,.05),0,.2,.25,.074,.05)
    ey=.892; dx=.112; R=.09                                      # 圆墨镜
    for g in(-1,1):
        zc=T.z(g*dx,ey)+.012; ya=g*.36; c,s=np.cos(ya),np.sin(ya); M=lambda x,y,z,g=g,c=c,s=s,zc=zc:(g*dx+x*c+z*s,ey+y,zc-x*s+z*c)
        n=26; q=np.linspace(0,2*np.pi,n,endpoint=False); vs=[];N=[];t=[]
        for rr,zz,nz in((1.,-.014,-.2),(1.04,.0,0),(1.,.013,.45),(.8,.021,.95),(.4,.026,1),(.02,.027,1)):
            for a in q: vs.append(M(R*rr*np.cos(a),R*rr*np.sin(a),zz)); k=np.sqrt(max(0,1-nz*nz)); o=M(np.cos(a)*k,np.sin(a)*k,nz); o0=M(0,0,0); N.append(np.array(o)-np.array(o0))
        for i in range(5):
            for j in range(n): t+=[(i*n+j,i*n+(j+1)%n,(i+1)*n+j),(i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j)]
        T.add(vs,t,'lens',N,1)
        def quad(P,mat,h):
            vs=[M(x,y,.0275-.012*((x*x+y*y)/R**2)**1.3+h) for x,y in P]; nn=np.array(M(0,0,1))-np.array(M(0,0,0)); T.add(vs,[(0,i,i+1) for i in range(1,len(P)-1)],mat,[nn]*len(P),1)
        quad([(-.03,.062),(.028,.066),(-.036,-.062),(-.066,-.036)],'gloss',.002)
        quad([(-.052+.017*np.cos(a)*.8-.012*np.sin(a),.040+.017*np.sin(a)+.006*np.cos(a)) for a in np.linspace(0,6.283,10,endpoint=False)],'white',.004)
        T.tube([M(g*R*.98,.02,0)]+[(g*x,ey+.03-.004*k,z) for k,(x,z) in enumerate(((.236,.135),(.266,.07),(.276,-.02)))],.0095,'wire',1)
        T.line([(g*(.075+.075*k),1.018+.016*np.sin(k*np.pi*.9+.35)) for k in np.linspace(0,1,7)],[.006,.011,.013,.013,.012,.010,.006],'wire',.003)
    T.tube([(x,ey+.012+.010*(1-(x/.03)**2),T.z(0,ey)+.022) for x in np.linspace(-.032,.032,6)],.010,'dark',1)
    T.cheeks(.785,.168,.036,.021); T.smile(0,.792,.088,.098); T.limbs()
    return T.done(dict(LIMBS,body='#f8a50c',mark='#d9720a',limb='#f8a50c',leaf='#45a63c',leaf2='#23722f',lens='#262c42',gloss='#5d647c',shoe='#ee5a18',shoe2='#2f8f46',lace='#2f8f46'),'菠萝')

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
