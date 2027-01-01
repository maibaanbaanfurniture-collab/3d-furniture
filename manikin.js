// A plain white figure for scale on the design page: no face, no hair, any height. It stands next to the piece, reaches for the highest
// door or shelf (on its toes when that is needed), sits down or lies down, and holds still. The body is one smooth skin round a few bones,
// worked out for the pose at hand; nothing is loaded. All lengths of the body are shares of its height.
const manLow=90,manHigh=210,manMemo=new Map()
// ---- distance to the skin
const smin_=(a,b,k)=>{let h=k-Math.abs(a-b);return h>0?Math.min(a,b)-h*h/(4*k):Math.min(a,b)}
function coneShape(a,b,r1,r2){ // a limb from a to b, r1 thick at a and r2 at b
 let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l2=x*x+y*y+z*z||1e-9,rr=r1-r2,a2=l2-rr*rr,il=1/l2
 let f=(px,py,pz)=>{let u=px-a[0],v=py-a[1],w=pz-a[2],q=u*x+v*y+w*z,q2=q-l2,cx=u*l2-x*q,cy=v*l2-y*q,cz=w*l2-z*q,X2=cx*cx+cy*cy+cz*cz,Y2=q*q*l2,Z2=q2*q2*l2,k=Math.sign(rr)*rr*rr*X2
  if(Math.sign(q2)*a2*Z2>k)return Math.sqrt(X2+Z2)*il-r2;if(Math.sign(q)*a2*Y2<k)return Math.sqrt(X2+Y2)*il-r1;return (Math.sqrt(X2*a2*il)+q*rr)*il-r1}
 return {f,c:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],R:Math.sqrt(l2)/2+Math.max(r1,r2)}
}
function chainShape(l){ // a whole limb: round points of their own thickness, with a smooth line and a smooth outline through them
 let pt=[],q=i=>l[Math.max(0,Math.min(l.length-1,i))],g=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<l.length-1;i++)for(let j=0;j<4;j++){let t=j/4,[A,B,C,D]=[q(i-1),q(i),q(i+1),q(i+2)];pt.push([...[0,1,2].map(k=>B[0][k]+(C[0][k]-B[0][k])*t),g(A[1],B[1],C[1],D[1],t)])}pt.push([...l.at(-1)[0],l.at(-1)[1]])
 let n=pt.length-1,S=new Float64Array(n*8),lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<n;i++){let a=pt[i],b=pt[i+1],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];S.set([a[0],a[1],a[2],x,y,z,a[3],b[3]-a[3]],i*8)}for(let p of pt)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]-p[3]);hi[k]=Math.max(hi[k],p[k]+p[3])}
 let inv=Array.from({length:n},(_,i)=>1/(S[i*8+3]**2+S[i*8+4]**2+S[i*8+5]**2||1e-9)),f=(x,y,z)=>{let d=9;for(let i=0,o=0;i<n;i++,o+=8){let u=x-S[o],v=y-S[o+1],w=z-S[o+2],a=S[o+3],b=S[o+4],c=S[o+5],t=(u*a+v*b+w*c)*inv[i];t=t<0?0:t>1?1:t;u-=a*t;v-=b*t;w-=c*t;let e=Math.sqrt(u*u+v*v+w*w)-S[o+6]-S[o+7]*t;if(e<d)d=e}return d}
 return {f,c:lo.map((v,k)=>(v+hi[k])/2),R:Math.hypot(...lo.map((v,k)=>hi[k]-v))/2}
}
function eggShape(c,m,r){ // an ellipsoid; m: its axes, three rows
 let [a,b,d]=r,ia=1/a,ib=1/b,id=1/d,f=(px,py,pz)=>{let u=px-c[0],v=py-c[1],w=pz-c[2],x=(u*m[0]+v*m[1]+w*m[2])*ia,y=(u*m[3]+v*m[4]+w*m[5])*ib,z=(u*m[6]+v*m[7]+w*m[8])*id,k=Math.sqrt(x*x+y*y+z*z);x*=ia;y*=ib;z*=id;return k*(k-1)/(Math.sqrt(x*x+y*y+z*z)||1e-9)}
 return {f,c,R:Math.max(a,b,d)}
}
// ---- bones for a pose, facing +z with the feet on the floor at y 0. tilt, waist, chest, neck: how far each part bends forward
function bonesOf(H,P){
 let V=(x,y,z)=>[x*H,y*H,z*H],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],len=a=>Math.hypot(...a),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>mul(a,1/(len(a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 let turn=t=>{let c=Math.cos(t),s=Math.sin(t);return p=>[p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c]},axes=t=>{let c=Math.cos(t),s=Math.sin(t);return [1,0,0,0,c,s,0,-s,c]}
 let {tilt=0,waist=0,chest=0,neck=0}=P,a=tilt,b=a+waist,d=b+chest,e=d+neck,hip=P.hip,W=add(hip,turn(a)(V(0,.075,0))),C=add(W,turn(b)(V(0,.10,0))),N=add(C,turn(d)(V(0,.130,-.004))),big=1+Math.max(0,Math.min(.34,(1.62-H)*.42)),head=add(N,turn(e)(V(0,.0275+.066*big,.012)))
 // two bones from a joint to a point, bent towards a side; the point comes back when it is too far away
 let limb=(from,to,l1,l2,side)=>{let v=sub(to,from),L=len(v),most=(l1+l2)*.9985;if(L>most){to=add(from,mul(v,most/L));v=sub(to,from);L=most}L=Math.max(L,Math.abs(l1-l2)+.001);let u=unit(v),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),n=unit(sub(side,mul(u,dot(side,u))));return [add(add(from,mul(u,x)),mul(n,h)),to]}
 let out={H,big,hip,W,C,N,head,a,b,d,e,axes,V,add,sub,mul,unit,cross,turn,arms:[],legs:[]}
 for(let s of [1,-1]){
  let q=P.hands[s>0?0:1],up=q.up||0,sh=add(C,turn(d)(V(s*(.104-up*.012),.0885+up*.024,-.006))),f=unit(q.f),wrist=q.p?sub(q.p,mul(f,.056*H)):add(sh,V(s*.040,-.3205,q.swing||.008)),[el,wr]=limb(sh,wrist,.172*H,.152*H,q.elbow||[s*.45,-.35,-.8]);let slip=sub(wr,wrist);out.arms.push({s,sh,el,wr,f:q.stiff?f:unit(add(f,mul(unit(sub(wr,el)),.35))),n:q.n,curl:q.curl??.25,slip})
  let g=P.feet[s>0?0:1],h=add(hip,turn(a)(V(s*.050,-.014,0))),[kn,an]=limb(h,g.p,.237*H,.243*H,g.knee||[s*.10,.1,1]);out.legs.push({s,h,kn,an,t:g.t||0,out:g.out??.16*s,up:g.toe})
 }
 return out
}
// the skin round the bones, in groups that melt into each other
function shapesOf(B){
 let {H,V,add,sub,mul,unit,cross,turn}=B,A=B.axes,cone=(a,b,r,q)=>coneShape(a,b,r*H,q*H),egg=(c,m,...r)=>eggShape(c,m,r.map(n=>n*H)),at=(o,t,...p)=>add(o,turn(t)(V(...p))),body=[],arms=[],legs=[]
 let {hip,W,C,N,head,a,b,d,e}=B,chain=l=>[chainShape(l.map(([p,r])=>[p,r*H]))],big=B.big
 body.push(egg(at(hip,a,0,.006,-.002),A(a),.083,.062,.058),egg(at(hip,a,.036,-.020,-.024),A(a),.045,.048,.045),egg(at(hip,a,-.036,-.020,-.024),A(a),.045,.048,.045),egg(at(W,(a+b)/2,0,.006,.002),A((a+b)/2),.070,.075,.050),egg(at(C,d,0,.004,.004),A(d),.086,.092,.060),egg(at(C,d,.036,.030,.024),A(d),.045,.040,.034),egg(at(C,d,-.036,.030,.024),A(d),.045,.040,.034),egg(at(C,d,0,.052,-.014),A(d),.082,.052,.044),cone(at(C,d,.030,.112,-.010),at(C,d,.088,.090,-.008),.027,.028),cone(at(C,d,-.030,.112,-.010),at(C,d,-.088,.090,-.008),.027,.028),cone(at(C,d,0,.100,-.010),at(N,e,0,.040,.002),.036,.029))
 let skull=[egg(at(head,e,0,.012*big,-.004),A(e),.0445*big,.054*big,.054*big),egg(at(head,e,0,-.022*big,.010),A(e),.0350*big,.043*big,.040*big)]
 for(let {s,sh,el,wr,f,n,curl} of B.arms){
  let mid=(p,q,k)=>add(p,mul(sub(q,p),k));let l=chain([[sh,.0305],[mid(sh,el,.42),.0272],[el,.0212],[mid(el,wr,.28),.0226],[mid(el,wr,.70),.0172],[wr,.0140]])
  // the hand: f to the finger tips, n out of the palm, t to the thumb
  let F=unit(f),Nn=unit(sub(n,mul(F,n[0]*F[0]+n[1]*F[1]+n[2]*F[2]))),Th=mul(cross(F,Nn),s),hand=(x,y,z)=>add(wr,add(add(mul(F,x*H),mul(Nn,y*H)),mul(Th,z*H)));l.push(cone(wr,hand(.016,0,0),.0145,.0135),egg(hand(.032,.001,-.001),[...F,...Nn,...Th],.034,.0118,.0245))
  for(let i=0;i<4;i++){let z=.0168-i*.0112,L=[.044,.049,.046,.037][i],c1=curl*.8,c2=curl*2,x0=.055-(i===3?.004:0),p0=hand(x0,0,z),p1=hand(x0+Math.cos(c1)*L*.5,Math.sin(c1)*L*.5,z*.96),p2=hand(x0+Math.cos(c1)*L*.5+Math.cos(c2)*L*.5,Math.sin(c1)*L*.5+Math.sin(c2)*L*.5,z*.92);l.push(cone(p0,p1,.0062,.0057),cone(p1,p2,.0057,.0047))}
  l.push(cone(hand(.012,.004,.016),hand(.034,.010+curl*.006,.031),.0092,.0072),cone(hand(.034,.010+curl*.006,.031),hand(.057,.014+curl*.016,.032-curl*.006),.0070,.0054));arms.push(l)
 }
 for(let {s,h,kn,an,t,out,up} of B.legs){
  let mid=(p,q,k)=>add(p,mul(sub(q,p),k)),shin=unit(sub(an,kn)),bk=unit(sub([0,0,-1],mul(shin,-shin[2])));if(!(Math.abs(shin[2])<.98))bk=[0,-1,0]
  let l=chain([[h,.0490],[mid(h,kn,.45),.0425],[mid(h,kn,.86),.0318],[kn,.0298],[add(mid(kn,an,.27),mul(bk,.0065*H)),.0308],[add(mid(kn,an,.62),mul(bk,.002*H)),.0222],[an,.0165]])
  // the foot: t lifts the heel; out turns the toes outwards
  let ct=Math.cos(t),st=Math.sin(t),co=Math.cos(out),so=Math.sin(out),foot=(x,y,z)=>{let Y=y*ct-z*st,Z=y*st+z*ct;if(up){return add(an,V(x*co+Z*so*.35,Z*.96,-Y))}return add(an,V(x*co+Z*so,Y,-x*so+Z*co))}
  l.push(cone(an,foot(0,-.018,-.016),.0170,.0190),cone(foot(0,-.020,-.018),foot(s*.004,-.022,.044),.0185,.0175),cone(foot(-s*.004,-.025,.044),foot(-s*.004,-.0285,.082),.0160,.0105),cone(foot(s*.012,-.027,.040),foot(s*.012,-.0300,.072),.0125,.0090));legs.push(l)
 }
 return {body,skull,arms,legs}
}
// ---- from distance to triangles: one point in every cell the skin passes through (surface nets), with the true normal of the skin
function skinOver(S,H,cell,floor){
 let all=[...S.body,...S.skull,...S.arms.flat(),...S.legs.flat()],lo=[9,9,9],hi=[-9,-9,-9];for(let q of all)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],q.c[i]-q.R);hi[i]=Math.max(hi[i],q.c[i]+q.R)}
 lo=lo.map(v=>v-cell*3);hi=hi.map(v=>v+cell*3);let n=lo.map((v,i)=>Math.ceil((hi[i]-v)/cell)+1),[nx,ny,nz]=n,val=new Float32Array(nx*ny*nz).fill(1),k1=.034*H,k2=.022*H,k3=.008*H,k4=.014*H
 let union=(l,k,x,y,z)=>{let d=9;for(let q of l)d=smin_(d,q.f(x,y,z),k);return d}
 let field=(G,x,y,z)=>{let b=smin_(union(G.body,k1,x,y,z),union(G.skull,.020*H,x,y,z),.012*H),d=b;for(let l of G.arms)if(l.length){let q=union(l,k3,x,y,z);d=Math.min(d,smin_(b,q,k2))}for(let l of G.legs)if(l.length){let q=union(l,k4,x,y,z);d=Math.min(d,smin_(b,q,k2))}return floor?Math.max(d,-y):d}
 let near=(c,r)=>{let f=l=>l.filter(q=>Math.hypot(q.c[0]-c[0],q.c[1]-c[1],q.c[2]-c[2])<q.R+r);return {body:f(S.body),skull:f(S.skull),arms:S.arms.map(f),legs:S.legs.map(f)}},M=8,blocks=[],reach=cell*M*.87+.045*H
 for(let k=0;k<nz-1;k+=M)for(let j=0;j<ny-1;j+=M)for(let i=0;i<nx-1;i+=M){let c=[lo[0]+(i+M/2)*cell,lo[1]+(j+M/2)*cell,lo[2]+(k+M/2)*cell],G=near(c,reach);if(!(G.body.length+G.skull.length+G.arms[0].length+G.arms[1].length+G.legs[0].length+G.legs[1].length))continue;let d=field(G,...c);if(d>cell*M*.95)continue;let deep=d<-cell*M*1.3
  blocks.push([i,j,k]);for(let z=k;z<Math.min(nz,k+M);z++)for(let y=j;y<Math.min(ny,j+M);y++)for(let x=i;x<Math.min(nx,i+M);x++)val[x+nx*(y+ny*z)]=deep?-1:field(G,lo[0]+x*cell,lo[1]+y*cell,lo[2]+z*cell)}
 let id=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[],at=(x,y,z)=>x+nx*(y+ny*z),corner=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1],edges=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]]
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){let o=at(x,y,z),m=0;for(let i=0;i<8;i++)if(val[o+corner[i]]<0)m|=1<<i;if(!m||m===255)continue
  let X=0,Y=0,Z=0,c=0;for(let [a,b] of edges){let A=m>>a&1,B=m>>b&1;if(A===B)continue;let u=val[o+corner[a]],v=val[o+corner[b]],t=u/(u-v);X+=(a&1)+t*((b&1)-(a&1));Y+=(a>>1&1)+t*((b>>1&1)-(a>>1&1));Z+=(a>>2)+t*((b>>2)-(a>>2));c++}
  id[o]=P.length/3;P.push(lo[0]+(x+X/c)*cell,lo[1]+(y+Y/c)*cell,lo[2]+(z+Z/c)*cell)}
 let quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)}
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){let o=at(x,y,z),s=val[o]<0;if(s!==val[o+1]<0)quad(id[o-nx-nx*ny],id[o-nx*ny],id[o],id[o-nx],s);if(s!==val[o+nx]<0)quad(id[o-1-nx*ny],id[o-1],id[o],id[o-nx*ny],s);if(s!==val[o+nx*ny]<0)quad(id[o-1-nx],id[o-nx],id[o],id[o-1],s)}
 // normals and soft shade in the hollows, both from the distance field
 let cnt=P.length/3,Nm=new Float32Array(P.length),Co=new Float32Array(P.length),e=cell*.7,kept=null,box='';for(let i=0;i<cnt;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2],key=[x,y,z].map((v,j)=>Math.floor((v-lo[j])/(cell*M))).join();if(key!==box){box=key;kept=near([x,y,z],cell*M*1.8+.06*H)}let g=kept,F=(a,b,c)=>field(g,a,b,c),d0=F(x,y,z),a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l
  P[i*3]=x-a*d0*.8;P[i*3+1]=y-b*d0*.8;P[i*3+2]=z-c*d0*.8;Nm[i*3]=a;Nm[i*3+1]=b;Nm[i*3+2]=c;let sh=0;for(let q of [.012,.03,.055]){let r=q*H;sh+=Math.max(0,r-F(x+a*r,y+b*r,z+c*r))/r}let w=1-Math.min(.38,sh*.17);Co[i*3]=w;Co[i*3+1]=w*(.985+.015*w);Co[i*3+2]=w*(.965+.035*w)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('normal',new T.BufferAttribute(Nm,3));geo.setAttribute('color',new T.BufferAttribute(Co,3));geo.setIndex(I);return geo
}
// ---- what the piece looks like to somebody who wants to use it: heights seen from above, and how far forward things stand seen from the front
// manDress: the bedding, cushions and other things lying on the piece while they are shown; the figure then rests on top of them
let manDress=null
function manMap(body,make,cell=.025){ // make(p) -> [u,v,w]; the largest w of every cell
 let tri=[],p=new T.Vector3(),all=!!manDress;body.updateMatrixWorld(true);for(let part of all?[body,manDress]:[body]){part.updateMatrixWorld(true);part.traverse(m=>{if(!m.isMesh||m.userData.beam||m.userData.view||!all&&exampleOnly(m.userData.part)&&m.userData.part!=='soft:mattress')return;for(let q=m;q;q=q.parent)if(!q.visible)return;let a=m.geometry.attributes.position,I=m.geometry.index?.array,n=I?I.length:a.count;for(let i=0;i<n;i++){p.fromBufferAttribute(a,I?I[i]:i).applyMatrix4(m.matrixWorld);tri.push(...make(p))}})}
 let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<tri.length;i+=3){u0=Math.min(u0,tri[i]);u1=Math.max(u1,tri[i]);v0=Math.min(v0,tri[i+1]);v1=Math.max(v1,tri[i+1])}
 let nu=Math.max(1,Math.ceil((u1-u0)/cell)),nv=Math.max(1,Math.ceil((v1-v0)/cell)),out=new Float32Array(nu*nv).fill(-1e3)
 for(let i=0;i<tri.length;i+=9){let [a,b,c,d,e,f,g,h,k]=tri.slice(i,i+9),i0=Math.max(0,Math.floor((Math.min(a,d,g)-u0)/cell)),i1=Math.min(nu-1,Math.floor((Math.max(a,d,g)-u0)/cell)),j0=Math.max(0,Math.floor((Math.min(b,e,h)-v0)/cell)),j1=Math.min(nv-1,Math.floor((Math.max(b,e,h)-v0)/cell)),D=(e-h)*(a-g)+(g-d)*(b-h)
  for(let y=j0;y<=j1;y++)for(let x=i0;x<=i1;x++){let w;if(Math.abs(D)<1e-9)w=Math.max(c,f,k);else{let U=u0+(x+.5)*cell,V=v0+(y+.5)*cell,s=((e-h)*(U-g)+(g-d)*(V-h))/D,t=((h-b)*(U-g)+(a-g)*(V-h))/D,r=1-s-t;if(s<-.02||t<-.02||r<-.02)continue;w=s*c+t*f+r*k}if(w>out[x+nu*y])out[x+nu*y]=w}}
 return Object.assign((u,v)=>{let x=Math.floor((u-u0)/cell),y=Math.floor((v-v0)/cell);return x<0||y<0||x>=nu||y>=nv?-1e3:out[x+nu*y]},{u0,u1,v0,v1,cell})
}
// measured once for a model as it stands there
const manSeen=new WeakMap(),manKept=(b,k,f)=>{let q=manSeen.get(b)||manSeen.set(b,{}).get(b);return q[k]??=f()}
const manTop=b=>manKept(b,manDress?'topOn':'top',()=>manMap(b,p=>[p.x,p.z,p.y])),manFront=b=>manKept(b,manDress?'frontOn':'front',()=>manMap(b,p=>[p.x,p.y,p.z])),manBare=f=>{let keep=manDress;manDress=null;try{return f()}finally{manDress=keep}}
const manSits=['sofa','pouf','bench','chair'],manBeds=['bed','slat','draw','head','lounger'],manDesks=['table','desk'],manPets=/สัตว์|สุนัข|แมว|ชามอาหาร/
// the ways that make sense for a piece
function manWays(v){
 let p=products[v.id],out=[['stand','ยืน']];if(isWindow(v)||manPets.test(p.kind))return out
 if(manSits.includes(p.type))out.push(['sit','นั่ง']);if(manDesks.includes(p.type))out.push(['desk','นั่งโต๊ะ'])
 if(manBeds.includes(p.type))out.push(['lie','นอน'],...(p.type==='lounger'?[]:[['edge','นั่งขอบ']]))
 if(['cab','ward','shelf'].includes(p.type)&&v.h>=88&&!/ที่นั่ง|โต๊ะ/.test(p.kind))out.push(['reach','เอื้อมหยิบ'])
 return out
}
const manFor=v=>!isDecor(v)&&!isProp(v)&&!roomEdit?.preview
// ---- poses. Each gives the bones, the place, what it tells, and from where it is seen best
const restArm=(s,more={})=>({f:[s*.03,-1,.10],n:[-s,0,.12],curl:.30,elbow:[s*.5,0,-1],...more}),armsDown=()=>[1,-1].map(s=>restArm(s)),feetFlat=(H,x=.050,z=0)=>[1,-1].map((s,i)=>({p:[s*x*H,.040*H,z+(i?-.012:.012)*H]}))
const cmWord=n=>Math.round(Math.abs(n)*100)+' ซม.'
function manPose(way,H,v,body){
 let h=v.h/100+(body.userData.lift||0),w=v.w/200,d=v.d/200,name=isWindow(v)?isDoor(v)?'ประตู':'หน้าต่าง':'ชิ้นนี้'
 if(way==='reach'){let r=manReach(H,v,body);if(r)return r;way='stand'}
 if(way==='sit'||way==='edge'){let r=manSit(H,v,body,way==='edge');if(r)return r;way='stand'}
 if(way==='desk')return manDesk(H,v,body)
 if(way==='lie')return manLie(H,v,body)
 let gap=H-h;return {P:{hip:[0,.535*H,0],hands:armsDown(H),feet:feetFlat(H)},at:[w+.42+H*.10,0,Math.min(d*.3,.12)],yaw:-.10,floor:true,tell:Math.abs(gap)<.02?'สูงพอดีกับ'+name:gap>0?'สูงกว่า'+name+' '+cmWord(gap):name+'สูงกว่า '+cmWord(gap)}
}
// the highest handle, and the highest open shelf
function manGoals(v,body){
 let out=[],box=new Map();body.traverse(m=>{let k=/^pull:(\d+)$/.exec(m.userData.part||'')?.[1];if(!m.isMesh||k==null||!m.visible)return;let b=new T.Box3().setFromObject(m);box.has(k)?box.get(k).union(b):box.set(k,b)})
 let doors=nameMovers(body.userData.movers||[]).filter(m=>m.type==='door'||m.type==='drawer').map(m=>{let n=m.key.split(':')[1],b=m.type==='door'&&box.get(n);if(b){let c=b.getCenter(new T.Vector3());c.z=b.max.z;if(b.max.y-b.min.y>.3)c.y=Math.max(b.min.y+.06,Math.min(b.max.y-.06,1.05));return {c,m}}b=new T.Box3();for(let q of m.meshes)b.expandByObject(q);let c=b.getCenter(new T.Vector3());c.z=b.max.z;c.y=m.type==='drawer'?b.max.y-.02:c.y>1.3?b.min.y+.03:b.max.y-.05;return {c,m}}).sort((a,b)=>b.c.y-a.c.y||Math.abs(a.c.x)-Math.abs(b.c.x))
 if(doors[0])out.push({kind:'door',p:doors[0].c.toArray(),label:doors[0].m.label,drawer:doors[0].m.type==='drawer'})
 let F=manFront(body),zF=v.d/200,best=null;for(let i=1;i<10;i++){let x=F.u0+(F.u1-F.u0)*i/10,run=0;for(let y=F.v1-F.cell;y>F.v0+.05;y-=F.cell){let z=F(x,y);if(z<zF-.13)run+=F.cell;else{if(run>.15&&z>zF-.16){let c={y:y+F.cell*.5,x,z,run};if(!best||c.y>best.y+.02||Math.abs(c.y-best.y)<.03&&Math.abs(x)<Math.abs(best.x))best=c}run=0}}}
 if(best)out.push({kind:'shelf',p:[best.x,best.y,Math.min(zF,best.z)]});else if(!out.length){let M=manTop(body),y=M(0,0);if(y>.3)out.push({kind:'shelf',top:1,p:[0,y,zF]})}return out.sort((a,b)=>b.p[1]-a.p[1])
}
function manReach(H,v,body){
 let goals=manKept(body,manDress?'goalsOn':'goals',()=>manGoals(v,body)).filter(g=>g.p[1]>.42*H),g=goals[0];if(!g){let y=manTop(body)(0,0);g={kind:'shelf',top:1,p:[0,y>.2?y:v.h/100,v.d/200]}}
 // how far the lower part of the piece keeps the feet away
 let F=manFront(body),zLow=-9;for(let y=.03;y<Math.min(.62*H,F.v1);y+=.05)for(let k=-4;k<=4;k++)zLow=Math.max(zLow,F(g.p[0]+k*.05,y));let toes=Math.max(zLow,-v.d/200),shelf=g.kind==='shelf',tx=-.085*H
 let hand=[g.p[0],g.p[1]+(shelf?.045*H:0),g.p[2]-(shelf?.07:-.012)],L=.374*H,pick=null
 // flat on the floor first, then on the toes; as upright as it goes, close enough to touch
 for(let up of [0,.02,.035,.05,.062])for(let bend of [0,.08,.16,.26,.4,.55,.72])for(let out of [.155,.20,.25,.30,.36,.42]){
  if(up&&bend>.17)continue;let pz=toes+out*H,D=pz-hand[2],raise=hand[1]>.95*H?1:Math.max(0,(hand[1]/H-.7)*4),sy=(.61+up)*H+(.1885*Math.cos(bend)+.024*raise)*H,sz=.1885*Math.sin(bend)*H,q=Math.hypot(hand[1]-sy,D-sz,.02*H);if(D<.09*H)continue
  let c=Math.max(0,q-L*.95)*60+(q<L*.62?(.62*L-q)*3:0)+up*22+bend*1.1+out*.6;if(!pick||c<pick.c)pick={c,up,bend,out,pz,D,q,raise,short:Math.max(0,q-L)}}
 if(!pick)return null;let {up,bend,pz,D,raise,short}=pick,R=[tx,hand[1],D],f=[.10,hand[1]>1.02*H?.75:.12,1]; if(short>.004){let s=[-.09*H,(.61+up+.1885+.024)*H,0];let k=L/Math.hypot(R[1]-s[1],R[2]-s[2]);R=[tx,s[1]+(R[1]-s[1])*k,s[2]+(R[2]-s[2])*k]}
 let t=Math.asin(Math.min(1,up/.074)),lift=(.074*Math.sin(t)),ball=.062*H,feet=[1,-1].map(s=>({p:[s*.048*H,(.040+lift)*H,-(1-Math.cos(t))*ball*.9+(s>0?-.02*H:0)],t}))
 let hands=[restArm(1,{swing:.02}),{p:R,f,n:shelf?[0,-1,.2]:[.95,-.1,.25],curl:shelf?.34:.95,up:raise,stiff:1,elbow:[-.75,-.6,-.2]}]
 let say=(shelf?(g.top?'หยิบของด้านบน สูง ':'หยิบของชั้นบน สูง ')+cmWord(g.p[1]):'เปิด'+g.label+' มือจับสูง '+cmWord(g.p[1]))+(short>.004?' เอื้อมไม่ถึง ขาดอีก '+Math.max(1,Math.ceil(short*100))+' ซม.':up?' ต้องเขย่ง':' ยืนเอื้อมถึง')
 let extra=[];if(shelf){let s=.10,box=new T.Mesh(new T.BoxGeometry(s*1.25,s,s*.9),partMat('#ff6a2b','plain'));box.position.set(g.p[0]-.02,g.p[1]+s/2+.002,g.p[2]-.075);box.castShadow=box.receiveShadow=true;extra.push(box);hands[1].p=short>.004?hands[1].p:[tx,g.p[1]+s*.55,g.p[2]>0?pz-(g.p[2]-.012):pz-g.p[2]+.012];hands[1].n=[0,0,1];hands[1].f=[.25,.55,.8]}
 return {P:{hip:[0,(.535+up)*H,-bend*.03*H],waist:bend,neck:hand[1]>H?-.42:-.08+(hand[1]<.7*H?.3:0),hands,feet},at:[g.p[0]+tx,0,pz],yaw:Math.PI,floor:true,extra,tell:say,bad:short>.004,tip:!!up,view:{yaw:1.02,pitch:.2}}
}
// the seat: how high, where its front edge is and where the back begins
function manSeat(v,body,edge){
 let M=manTop(body),p=products[v.id],want=(p.seat||.45)*(v.h/p.h),tries=v.w>150?[-v.w/400+.02,v.w/400,0]:[0],best=null
 for(let x of tries){let l=[];for(let z=M.v1;z>M.v0;z-=.0125){let y=Math.max(M(x,z),M(x-.05,z),M(x+.05,z));l.push([z,y>-900?y:-9])}
  let i=l.findIndex(q=>q[1]>.16&&q[1]<.95);if(i<0)continue;let ys=l.slice(i,i+30).map(q=>q[1]).filter(y=>y>.1).sort((a,b)=>a-b),y=ys[Math.floor(ys.length*.5)],j=l.findIndex((q,k)=>k>i+6&&(q[1]>y+.13||q[1]<0)),back=j>0&&l[j][1]>y+.13?l[j][0]:null;if(j<0)j=l.length-1;
  let q={x,y,front:l[i][0],back,deep:l[i][0]-(back??l[Math.min(l.length-1,j)][0])};if(!best||Math.abs(q.y-want)<Math.abs(best.y-want)-.02)best=q}
 return best
}
function manSit(H,v,body,edge){
 let s=manSeat(v,body,edge);if(!s)return null;let soft=/sofa|pouf/.test(products[v.id].type)||edge?.022:.006,y=s.y-soft,hipY=y+.066*H,seatIn=.215*H,pz=s.front-seatIn,lean=.04
 if(s.back!=null&&pz-.062*H<s.back+.01)pz=s.back+.068*H;else if(s.back!=null){let gap=pz-.055*H-s.back;if(gap>.03&&!edge)lean=-Math.min(.42,Math.atan(gap/(.19*H)))}
 let side=0;if(edge&&v.w/200>.5){side=1}
 let kneeZ=.232*H,shin=.243*H,drop=hipY-.014*H,floorY=.040*H,reach=drop-floorY,feetOn=reach-shin<=.048*H,kneeDrop=Math.max(-.03*H,Math.min(.048*H,drop-floorY-shin)),aY=feetOn?floorY:Math.max(floorY,drop-kneeDrop-shin*.985),aZ=(Math.sqrt(Math.max(0,(.237*H)**2-kneeDrop**2)))+(feetOn?Math.sqrt(Math.max(0,shin**2-(drop-kneeDrop-aY)**2))*.4+.01*H:-.015*H)
 let feet=[1,-1].map((q,i)=>({p:[q*.062*H,aY,aZ+(i?-.015:.02)*H],knee:[q*.12,1,.35],t:feetOn?0:.35})),lapY=drop-kneeDrop*.55+.052*H,hands=[1,-1].map(q=>({p:[q*.062*H,lapY,.165*H],f:[-q*.18,-.10,1],n:[0,-1,0],curl:.16,elbow:[q*.7,-.4,-.7]}))
 let P={hip:[0,hipY,0],tilt:-.10+lean*.55,waist:.08+lean*.45,chest:.03-lean*.25,neck:-.02-lean*.55,hands,feet},cm=n=>Math.round(n*100),knee=.283*H+.02
 let tell=!feetOn?'เท้าลอยจากพื้น '+cmWord(aY-floorY):y<.21*H?'ที่นั่งเตี้ย เข่าสูงกว่าสะโพก':'เท้าวางถึงพื้นพอดี';tell='ที่นั่งสูง '+cm(s.y)+' ซม. '+tell
 if(side)return {P,at:[v.w/200-(s.front-pz)-.005,0,Math.min(v.d/200*.25,.35)],yaw:Math.PI/2,floor:true,tell:tell.replace('ที่นั่ง','ขอบเตียง'),view:{yaw:.75,pitch:.26}}
 return {P,at:[s.x,0,pz],yaw:0,floor:true,tell,view:{yaw:.72,pitch:.22}}
}
function manDesk(H,v,body){
 let M=manTop(body),F=manFront(body),top=0,x=0,front=v.d/200;if(manDress){let bare=manBare(()=>manTop(body)),clear=X=>{let n=0;for(let i=-4;i<=4;i++)for(let z=front-.03;z>front-.34;z-=.03){let q=bare(X+i*.06,z);if(q<.3){n+=.2;continue}n+=Math.max(0,M(X+i*.06,z)-q-.012)*8}return n},best=1e9;for(let X of [0,.12,-.12,.24,-.24,.36,-.36,.5,-.5]){if(Math.abs(X)>v.w/200-.30&&X)continue;let c=clear(X)+Math.abs(X)*.1;if(c<best-.01){best=c;x=X}}}for(let z=front;z>front-.3;z-=.025){let y=M(x,z);if(y>.3){front=z;break}}for(let z=front-.05;z>front-.3;z-=.025)top=Math.max(top,M(x,z));if(!(top>.2)||top>1.2)top=v.h/100
 // the room for the knees: how low the piece comes down in front
 let low=top;for(let y=top-.02;y>.2;y-=.0125){let z=Math.max(F(-.1,y),F(0,y),F(.1,y));if(z>front-.18)low=y;else break}
 let stool=Math.min(.255*H,Math.max(.12*H,top-.165*H)),hipY=stool+.066*H,pz=front+.115*H,drop=hipY-.014*H,knee=drop-.02*H+.045*H,free=low-knee
 let R=top+.018*H,feet=[1,-1].map(q=>({p:[q*.062*H,.040*H,.225*H],knee:[q*.12,1,.35]})),hands=[1,-1].map(q=>({p:[q*.090*H,R,.262*H],f:[-q*.30,-.04,1],n:[0,-1,0],curl:.18,elbow:[q*.9,-.3,-.5]}))
 let seat=new T.Mesh(crease(new T.LatheGeometry([[0,0],[.155,0],[.165,.01],[.165,stool-.02],[.150,stool],[0,stool]].map(q=>new T.Vector2(...q)),40)),manSkin(false));seat.position.set(x,0,pz);seat.castShadow=seat.receiveShadow=true
 return {P:{hip:[0,hipY,0],tilt:.02,waist:.10,chest:.06,neck:.18,hands,feet},at:[x,0,pz],yaw:Math.PI,floor:true,extra:[seat],tell:'โต๊ะสูง '+cmWord(top)+(free>.015?' สอดเข่าได้ เหลือ '+cmWord(free):' หัวเข่าติดคาน ลองเพิ่มความสูง'),bad:free<=.015,view:{yaw:1.02,pitch:.2}}
}
function manLie(H,v,body){
 let M=manTop(body),bare=manBare(()=>manTop(body)),x=v.w>=150?-Math.min(v.w/400,.42):0,ys=[],hb=M.v0;for(let z=-v.d/400;z<v.d/400;z+=.025)ys.push(M(x,z));ys=ys.filter(y=>y>0).sort((a,b)=>a-b);let y=ys[Math.floor(ys.length/2)]||.45,lounge=products[v.id].type==='lounger',steep=0
 hb=bare.v0;for(let z=0;z>bare.v0;z-=.0125)if(bare(x,z)>y+.22&&!lounge){hb=z;break}
 if(lounge){let zs=[],a=null;for(let z=v.d/200;z>-v.d/200;z-=.0125){let q=M(x,z);if(q>y+.05){a=z;break}}if(a!=null){let q=a-.45,k=M(x,q);while(k<0&&q<a){q+=.02;k=M(x,q)}steep=Math.atan2(Math.max(0,k-y),a-q)}hb=a??hb}
 let soft=lounge?.004:.022,Y=y-soft+.058*H,zc=lounge&&steep?hb+.02:hb+.09+.465*H,spare=v.d/200-(zc+.535*H+.03)
 // The upper body bends until it rests on the pillows instead of in them. When there is place at the foot of the bed the body lies
 // lower down, so that only the head is on the pillow
 let under=(c,k0,k1)=>{let q=0;for(let k=k0;k<=k1;k+=.02)for(let e of [-.05,0,.05])q=Math.max(q,M(x+e*H*1.2,c-k*H)-y);return Math.min(.34,q)},wa=0,ch=0,ne=lounge?.12:.06,heel=.026*H
 if(!lounge){let bend=c=>{let head=under(c,.36,.47),neck=under(c,.25,.35);if(head<.02&&neck<.02)return 0;for(let t=0;t<1.5;t+=.02){let a=.42*t,b=a+.38*t,e=b+.34*t+.06,n=.10*Math.sin(a)+.130*Math.sin(b);if((n+.075*Math.sin(e))*H-.012>=head&&(.10*Math.sin(a)+.105*Math.sin(b))*H-.006>=neck)return t}return 1.5},best=null
  for(let s=0;s<=Math.max(0,Math.min(.34,spare-.03));s+=.02){let t=bend(zc+s),c=t+s*.5;if(!best||c<best.c-.005)best={c,t,s}}
  let t=best.t;zc+=best.s;wa=.42*t;ch=.38*t;ne=.34*t+.06
  // a folded blanket under the feet lifts them
  let lift=0;for(let k=.16;k<=.53;k+=.02)for(let e of [-.055,.055])lift=Math.max(lift,(M(x+e*H,zc+k*H)-y)/Math.min(1,k/.44));heel=Math.max(-.12,Math.min(heel,heel-lift))}
 let bent=steep+wa,P={hip:[0,Y,0],tilt:-Math.PI/2,waist:bent,chest:ch,neck:ne,hands:[1,-1].map(q=>({p:[q*.142*H,Y-.026*H+(bent>.05&&!lounge?.012*H:0),(-.075-.10*Math.cos(bent)-.0885*Math.cos(bent+ch)+.362)*H],f:[q*.05,0,1],n:[0,-1,0],curl:.18,elbow:[q*1,-.25,0]})),feet:[1,-1].map(q=>({p:[q*.055*H,Y-heel,.478*H],knee:[q*.2,1,0],toe:1,out:q*.30}))}
 return {P,at:[x,0,zc],yaw:0,floor:false,tell:spare>=0?'นอนได้พอดี เหลือที่ '+cmWord(spare):'ตัวยาวเกินเตียง '+cmWord(spare),bad:spare<-.02,view:{yaw:.72,pitch:.52}}
}
// ---- the figure as a thing in the scene
function manSkin(shaded=true){return manMemo.get('skin'+shaded)||manMemo.set('skin'+shaded,new T.MeshStandardMaterial({color:'#ffffff',emissive:'#ffffff',emissiveIntensity:.10,roughness:.66,metalness:0,vertexColors:shaded,...(shine()?{envMap:shine(),envMapIntensity:.55}:{})})).get('skin'+shaded)}
function manFigure(q,H,fine){
 let key=JSON.stringify([H.toFixed(3),q.floor,q.P],(k,v)=>typeof v==='number'?+v.toFixed(3):v),old=manMemo.get('geo');if(old?.key!==key||fine&&!old.fine){let B=bonesOf(H,q.P),g=skinOver(shapesOf(B),H,(fine?.0045:.0080)*H,q.floor);old?.g.dispose();manMemo.set('geo',old={key,g,fine,top:B.head[1]+.066*H,head:B.head})}
 let G=new T.Group(),m=new T.Mesh(old.g,manSkin());m.castShadow=m.receiveShadow=true;m.position.set(...q.at);m.rotation.y=q.yaw;G.add(m,...(q.extra||[]));G.userData.head=new T.Vector3(...old.head).add(new T.Vector3(0,q.floor?.075*H:.06*H,0)).applyAxisAngle(new T.Vector3(0,1,0),q.yaw).add(m.position);return G
}
// ---- what the customer chose; the height is remembered
let man={on:false,h:170,way:'',last:''}
try{let h=+localStorage.getItem('tfw.man');if(h>=manLow&&h<=manHigh)man.h=h}catch{}
const manIcon='M12 6.500a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600zM8 21l1-7-2-1V9.500a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2V13l-2 1 1 7M20.500 3v18M19 3h3M19 21h3'
// the lines for the size would run across a body at work
const manBusy=()=>man.on&&!!o&&manFor(o)&&['reach','desk'].includes(manNow())
// a small view gets one low bar instead of the card
function manTight(){let b=$('manCard'),v=$('viewer');if(b&&v)b.classList.toggle('tight',v.clientWidth<720||v.clientHeight<430);return !!b?.classList.contains('tight')}
const manNow=()=>{let l=manWays(o);return l.some(w=>w[0]===man.way)?man.way:l[0][0]}
function manToggle(on=!man.on){man.on=on;man.way='';if(on&&/เด็ก/.test(rooms[products[o.id].room])&&man.h>135)man.h=110;let b=$('manBtn');b?.setAttribute('aria-pressed',on);manCard();stage?.figure(true);lineButtons()}
function manSet(p){Object.assign(man,p);if(p.h){man.h=Math.max(manLow,Math.min(manHigh,Math.round(p.h)));try{localStorage.setItem('tfw.man',man.h)}catch{}}manCard();stage?.figure(!!p.way);if(p.way)lineButtons()}
function manCard(){
 let box=$('manCard');if(!box)return;box.hidden=!man.on;manTight();$('viewer').classList.toggle('manOn',man.on);if(!man.on)return
 let ways=manWays(o),now=manNow(),sig=o.id+ways.map(w=>w[0]).join();if(box.dataset.sig!==sig){box.dataset.sig=sig
  box.innerHTML='<div class="manHead"><b>หุ่นเทียบส่วนสูง</b><button type="button" class="manShut" aria-label="ปิดหุ่น" onclick="manToggle(false)">'+svg('M6 6l12 12M18 6 6 18')+'</button></div>'+
  '<div class="manTall"><button type="button" aria-label="เตี้ยลง 5 เซนติเมตร" onclick="manSet({h:man.h-5})">−</button><label><input id="manH" type="number" inputmode="numeric" min="'+manLow+'" max="'+manHigh+'" aria-label="ส่วนสูงของหุ่น เซนติเมตร"><span>ซม.</span></label><button type="button" aria-label="สูงขึ้น 5 เซนติเมตร" onclick="manSet({h:man.h+5})">+</button></div>'+
  '<input id="manR" type="range" min="'+manLow+'" max="'+manHigh+'" step="1" aria-label="เลื่อนส่วนสูงของหุ่น">'+
  (ways.length>1?'<div class="manWays" role="radiogroup" aria-label="ท่าของหุ่น">'+ways.map(([k,n])=>'<button type="button" role="radio" data-way="'+k+'" onclick="manSet({way:\''+k+'\'})">'+n+'</button>').join('')+'</div>':'')+'<p class="manTell" id="manTell" role="status"></p>'
  let r=$('manR'),h=$('manH');r.oninput=()=>{man.h=+r.value;h.value=man.h;fillRange(r);stage?.figure()};r.onchange=()=>manSet({h:+r.value});h.onchange=()=>manSet({h:+h.value||man.h});h.onkeydown=e=>{if(e.key==='Enter')h.blur()}}
 $('manR').value=man.h;if(document.activeElement!==$('manH'))$('manH').value=man.h;fillRange($('manR'));box.querySelectorAll('[data-way]').forEach(b=>b.setAttribute('aria-checked',b.dataset.way===now))
}
const fillRange=r=>r.style.setProperty('--at',((r.value-r.min)/(r.max-r.min)*100).toFixed(1)+'%')
