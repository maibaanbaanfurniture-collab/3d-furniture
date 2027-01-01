// The workshop's pattern book: furniture that is drawn from a short description instead of a model file. Every line in
// range.js becomes a real 3D piece with working doors and drawers, built the first time somebody looks at it.
// Metres, y up, front +z, exactly like the model files; the result has the same shape as loadAsset() gives.
const craftDark='#26221f',craftBrass='#b08d57',craftInside='#c7a47c',craftBooks=new Map(),craftZones=new Map()
class Maker{
 constructor(col){this.col=col;this.sets=new Map();this.zones=[];this.doors=0;this.drawers=0;this.seed=0}
 // raw triangles for one part
 put(part,tex,col,P,N,U,I){let k=[part||'',tex,col].join('|'),s=this.sets.get(k);if(!s)this.sets.set(k,s={part,tex,col,P:[],N:[],U:[],I:[]});let o=s.P.length/3;for(let x of P)s.P.push(x);for(let x of N)s.N.push(x);for(let x of U)s.U.push(x);if(I)for(let i of I)s.I.push(i+o);else for(let i=0;i<P.length/3;i++)s.I.push(i+o)}
 // chamfered bars [x,y,z centre,w,h,d,chamfer]
 bar(part,list,tex=this.skin||'wood',col=this.col){let g=bars(list),a=g.attributes;if(tex==='wood'){let u=a.uv.array,k=this.seed++;for(let i=0;i<u.length;i+=2){u[i]+=k*.73;u[i+1]+=k*.62}}this.put(part,tex,col,a.position.array,a.normal.array,a.uv.array)}
 // the same by its limits
 box(part,x0,x1,y0,y1,z0,z1,c=.004,tex,col){this.bar(part,[[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,c]],tex,col)}
 // turned part: [radius,height] from the bottom up
 turn(part,pts,x,y,z,tex='wood',col=this.col,n=20,tip){
  let P=[],N=[],U=[],I=[],q=[];pts.forEach((p,i)=>{for(let e of i&&i<pts.length-1?[0,1]:[0])q.push([p,i,e])})
  let way=i=>{let [a,b]=[pts[i],pts[i+1]],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return [dy/l,-dx/l]},rows=[]
  for(let i=0;i<pts.length-1;i++){let w=way(i);rows.push([pts[i],w],[pts[i+1],w])}
  rows.forEach(([[r,h],[nr,ny]])=>{for(let j=0;j<=n;j++){let a=j/n*6.28319,s=Math.sin(a),c=Math.cos(a),p=[r*s,h,r*c],m=[nr*s,ny,nr*c];if(tip){p=tip(p);m=tip(m,true)}P.push(p[0]+x,p[1]+y,p[2]+z);N.push(...m);U.push(h+.3+x,j/n*Math.max(.1,r*6))}})
  let back=false;if(tip){let o=tip([0,0,0],true),[a,b,c]=[[1,0,0],[0,1,0],[0,0,1]].map(e=>tip(e,true).map((x,i)=>x-o[i]));back=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])<0}
  for(let k=0;k<rows.length;k+=2)for(let j=0;j<n;j++){let a=k*(n+1)+j,b=a+n+1;I.push(...back?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,a+1,b+1,b])}
  this.put(part,tex,col,P,N,U,I)
 }
 // tapered leg, leaning outwards by dx,dz at the floor
 leg(part,x,z,y0,y1,r0,r1,dx=0,dz=0,tex,col){let h=y1-y0,l=(p,dir)=>dir?p:[p[0]+dx*(1-(p[1]-y0)/h),p[1],p[2]+dz*(1-(p[1]-y0)/h)];this.turn(part,[[0,y0],[r0,y0],[r1,y1],[0,y1]],x,0,z,tex,col,16,l)}
 square(part,x,z,y0,y1,a,b=a,dx=0,dz=0,tex,col=this.col){ // square leg, b at the floor
  let c=[[-1,-1],[1,-1],[1,1],[-1,1]],P=[],N=[],U=[],I=[];for(let k=0;k<4;k++){let [p,q]=[c[k],c[(k+1)%4]],n=[(p[0]+q[0])/2,0,(p[1]+q[1])/2],o=P.length/3;for(let [e,y,r,t] of [[p,y0,b,1],[q,y0,b,1],[q,y1,a,0],[p,y1,a,0]]){P.push(x+e[0]*r/2+dx*t,y,z+e[1]*r/2+dz*t);N.push(...n);U.push(y+x,(e===p?0:r)*2+k*.2)}I.push(o,o+2,o+1,o,o+3,o+2)}
  let o=P.length/3;for(let e of c){P.push(x+e[0]*b/2+dx,y0,z+e[1]*b/2+dz);N.push(0,-1,0);U.push(e[0]*b,e[1]*b)}I.push(o,o+1,o+2,o,o+2,o+3);this.put(part,tex||'wood',col,P,N,U,I)
 }
 // round bar through points
 tube(part,path,r,tex='metal',col=craftDark,n=8){
  let P=[],N=[],U=[],I=[],V=path.map(p=>new T.Vector3(...p)),up=new T.Vector3(),run=0,ref=null
  V.forEach((p,i)=>{let t=(V[i+1]||p).clone().sub(V[i-1]||p).normalize();if(!ref){ref=new T.Vector3(Math.abs(t.y)<.9?0:1,Math.abs(t.y)<.9?1:0,0)}up.copy(ref).addScaledVector(t,-ref.dot(t)).normalize();ref=up.clone();let q=new T.Vector3().crossVectors(t,up);if(i)run+=p.distanceTo(V[i-1])
   for(let j=0;j<=n;j++){let a=j/n*6.28319,m=up.clone().multiplyScalar(Math.cos(a)).addScaledVector(q,Math.sin(a));P.push(p.x+m.x*r,p.y+m.y*r,p.z+m.z*r);N.push(m.x,m.y,m.z);U.push(run,j/n*.1)}})
  for(let i=0;i<V.length-1;i++)for(let j=0;j<n;j++){let a=i*(n+1)+j,b=a+n+1;I.push(a,a+1,b,a+1,b+1,b)}
  for(let [i,s] of [[0,-1],[V.length-1,1]]){let t=(V[1]||V[0]).clone().sub(V[0]);if(s>0)t=V[i].clone().sub(V[i-1]);t.normalize().multiplyScalar(s);let o=P.length/3;P.push(...V[i].toArray());N.push(...t.toArray());U.push(0,0);for(let j=0;j<=n;j++){let k=(i*(n+1)+j)*3;P.push(P[k],P[k+1],P[k+2]);N.push(...t.toArray());U.push(0,0)}for(let j=0;j<n;j++)I.push(...s>0?[o,o+1+j,o+2+j]:[o,o+2+j,o+1+j])}
  this.put(part,tex,col,P,N,U,I)
 }
 // a board that lies along the depth and leans: a and b are the edges of its underside from the front, o points out of its face, t thick
 lap(part,a,b,o,t,z0,z1,tex='wood',col=this.col){
  let P=[],N=[],U=[],I=[],k=this.seed++,q=[a,b,[b[0]+o[0]*t,b[1]+o[1]*t],[a[0]+o[0]*t,a[1]+o[1]*t]],turn=0;q.forEach((p,i)=>{let r=q[(i+1)%4];turn+=p[0]*r[1]-p[1]*r[0]});if(turn<0)q=[q[1],q[0],q[3],q[2]]
  let run=0;for(let i=0;i<4;i++){let p=q[i],r=q[(i+1)%4],l=Math.hypot(r[0]-p[0],r[1]-p[1]),c=P.length/3;for(let [e,z,v] of [[p,z0,run],[r,z0,run+l],[r,z1,run+l],[p,z1,run]]){P.push(e[0],e[1],z);N.push((r[1]-p[1])/l,(p[0]-r[0])/l,0);U.push(z+k*.73,v*2+k*.62)}I.push(c,c+1,c+2,c,c+2,c+3);run+=l}
  for(let [z,s] of [[z1,1],[z0,-1]]){let c=P.length/3;for(let p of q){P.push(p[0],p[1],z);N.push(0,0,s);U.push(p[0]+k*.73,p[1]*2+k*.62)}I.push(...s>0?[c,c+1,c+2,c,c+2,c+3]:[c,c+2,c+1,c,c+3,c+2])}
  this.put(part,tex,col,P,N,U,I)
 }
 // an upright board of any convex outline [[x,y]...], counterclockwise from the front, between two depths. along: the way the grain runs
 plate(part,o,z0,z1,tex=this.skin||'wood',col=this.col,along=[0,1]){
  let P=[],N=[],U=[],I=[],n=o.length,k=tex==='wood'?this.seed++:0,uv=(x,y)=>[x*along[0]+y*along[1]+k*.73,(x*along[1]-y*along[0])*2+k*.62]
  for(let [z,s] of [[z1,1],[z0,-1]]){let c=P.length/3;for(let [x,y] of o){P.push(x,y,z);N.push(0,0,s);U.push(...uv(x,y))}for(let i=1;i<n-1;i++)I.push(...s>0?[c,c+i,c+i+1]:[c,c+i+1,c+i])}
  for(let i=0;i<n;i++){let a=o[i],b=o[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-5)continue;let nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l,c=P.length/3;for(let [q,z,t] of [[a,z0,0],[b,z0,l],[b,z1,l],[a,z1,0]]){P.push(q[0],q[1],z);N.push(nx,ny,0);U.push(t+k*.73,z*2+k*.62)}I.push(c,c+1,c+2,c,c+2,c+3)}
  this.put(part,tex,col,P,N,U,I)
 }
 // flat board of any outline [[x,z]...], edges eased by e; under pulls the lower edge in
 slab(part,o,y0,y1,e=.006,under=0,tex='wood',col=this.col){
  let n=o.length,P=[],N=[],U=[],I=[],cx=o.reduce((a,p)=>a+p[0],0)/n,cz=o.reduce((a,p)=>a+p[1],0)/n,turn=0;for(let i=0;i<n;i++){let a=o[i],b=o[(i+1)%n];turn+=a[0]*b[1]-a[1]*b[0]}
  let out=o.map((p,i)=>{let a=o[(i+n-1)%n],b=o[(i+1)%n],x=b[1]-a[1],z=a[0]-b[0],l=Math.hypot(x,z)||1,s=turn>0?1:-1;return [x/l*s,z/l*s]})
  let rings=[[under+e,y0,-.7,.7],[under,y0+e,-.25,.97],[0,y1-e,.1,.99],[e,y1,.7,.7]],run=[0];for(let i=0;i<n;i++)run.push(run[i]+Math.hypot(o[(i+1)%n][0]-o[i][0],o[(i+1)%n][1]-o[i][1]))
  for(let [d,y,ny,nh] of rings)for(let i=0;i<=n;i++){let p=o[i%n],q=out[i%n];P.push(p[0]-q[0]*d,y,p[1]-q[1]*d);N.push(q[0]*nh,ny,q[1]*nh);U.push(run[i],y*2)}
  for(let r=0;r<3;r++)for(let i=0;i<n;i++){let a=r*(n+1)+i,b=a+n+1;I.push(...turn>0?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,a+1,b+1,b])}
  for(let [r,s] of [[0,-1],[3,1]]){let c=P.length/3,[d,y]=rings[r];P.push(cx,y,cz);N.push(0,s,0);U.push(cx,cz*2);for(let i=0;i<=n;i++){let p=o[i%n],q=out[i%n],x=p[0]-q[0]*d,z=p[1]-q[1]*d;P.push(x,y,z);N.push(0,s,0);U.push(x,z*2)}for(let i=1;i<=n;i++)I.push(...(turn>0)===(s>0)?[c,c+i+1,c+i]:[c,c+i,c+i+1])}
  this.put(part,tex,col,P,N,U,I)
 }
 // upholstered block: corners r, flats swell by puff
 soft(part,x0,x1,y0,y1,z0,z1,r=.05,puff=.015,col=this.col,tex='fabric',lean=null){
  let h=[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2],c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];r=Math.min(r,...h.map(x=>x*.96));let P=[],N=[],U=[],I=[]
  let marks=k=>{let a=h[k],i=a-r,l=[-a,-a+r*.12,-a+r*.45,-i];for(let j=1;j<6;j++)l.push(-i+2*i*j/6);return [...l,i,a-r*.45,a-r*.12,a]}
  for(let k=0;k<3;k++)for(let s of [-1,1]){let a=(k+1)%3,b=(k+2)%3,A=marks(a),B=marks(b),o=P.length/3
   for(let v of B)for(let u of A){let q=[0,0,0];q[k]=s*h[k];q[a]=u;q[b]=v;let inn=q.map((x,j)=>Math.max(-(h[j]-r),Math.min(h[j]-r,x))),d=q.map((x,j)=>x-inn[j]),l=Math.hypot(...d)||1;d=d.map(x=>x/l)
    let f=(1-Math.abs(u/h[a])**2.6)*(1-Math.abs(v/h[b])**2.6),sw=puff*Math.max(0,f)**.8,p=inn.map((x,j)=>x+d[j]*(r+sw)),m=d.slice();m[a]+=puff*2.2*Math.sign(u)*Math.abs(u/h[a])**1.6/h[a]*.5;m[b]+=puff*2.2*Math.sign(v)*Math.abs(v/h[b])**1.6/h[b]*.5;l=Math.hypot(...m);m=m.map(x=>x/l)
    p=p.map((x,j)=>x+c[j]);if(lean){p=lean(p);m=lean(m,true)}P.push(...p);N.push(...m);U.push(q[a]+c[a],(q[b]+c[b])*2)}
   let n=A.length;for(let j=0;j<B.length-1;j++)for(let i=0;i<n-1;i++){let e=o+j*n+i;I.push(...s>0?[e,e+1,e+n,e+1,e+n+1,e+n]:[e,e+n,e+1,e+1,e+n,e+n+1])}}
  this.put(part,tex,col,P,N,U,I)
 }
 done(){return [...this.sets.values()].map(s=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(s.P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(s.N),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(s.U),2));g.setIndex(new T.BufferAttribute(s.P.length/3<65536?new Uint16Array(s.I):new Uint32Array(s.I),1));return {g,col:s.col,tex:s.tex,...(s.tex==='wood'?{wood:true}:{}),...(s.part?{part:s.part}:{})}})}
}
// ---- outlines
const shapes={
 round:(w,d)=>Array.from({length:56},(_,i)=>{let a=i/56*6.28319;return [Math.cos(a)*w/2,Math.sin(a)*d/2]}),
 super:(w,d,p=3.4)=>Array.from({length:72},(_,i)=>{let a=i/72*6.28319,c=Math.cos(a),s=Math.sin(a);return [w/2*Math.sign(c)*Math.abs(c)**(2/p),d/2*Math.sign(s)*Math.abs(s)**(2/p)]}),
 rect:(w,d,r=.02)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],k)=>Array.from({length:7},(_,i)=>{let t=(k+i/6)*Math.PI/2;return [a*(w/2-r)+Math.cos(t)*r,b*(d/2-r)+Math.sin(t)*r]})),
 pill:(w,d)=>shapes.rect(w,d,Math.min(w,d)/2-.001),soft:(w,d)=>shapes.rect(w,d,Math.min(w,d)*.16),
 hex:(w,d)=>Array.from({length:6},(_,i)=>{let a=i/6*6.28319;return [Math.cos(a)*w/2,Math.sin(a)*d/1.732]}),
 boat:(w,d)=>[...Array.from({length:21},(_,i)=>{let t=i/20;return [w/2-w*t,d/2*(.80+.20*Math.sin(t*Math.PI))]}),...Array.from({length:21},(_,i)=>{let t=i/20;return [-w/2+w*t,-d/2*(.80+.20*Math.sin(t*Math.PI))]})],
 pebble:(w,d)=>Array.from({length:64},(_,i)=>{let a=i/64*6.28319,k=1+.07*Math.sin(2*a+.6)+.05*Math.sin(3*a);return [Math.cos(a)*k*w/2.16,Math.sin(a)*k*d/2.16]})
}
// ---- fronts. Doors carry the names the rest of the site knows: door:n with its pull:n, drawer:n
// where the legs of a table are at one height, and two rails from leg to leg for a shelf that does not reach them
function shelfRest(m,y,hx,hz){
 let at=y-.011,q=new Map();for(let s of m.sets.values())if(s.part==='leg')for(let i=0;i<s.I.length;i+=3)for(let k=0;k<3;k++){let a=s.I[i+k]*3,b=s.I[i+(k+1)%3]*3,A=s.P[a+1]-at,B=s.P[b+1]-at;if(A*B>0||A===B)continue;let t=A/(A-B),x=s.P[a]+(s.P[b]-s.P[a])*t,z=s.P[a+2]+(s.P[b+2]-s.P[a+2])*t,c=(x<0?0:1)+(z<0?0:2),o=q.get(c);if(!o)q.set(c,o={x0:9,x1:0,z0:9,z1:0});x=Math.abs(x);z=Math.abs(z);o.x0=Math.min(o.x0,x);o.x1=Math.max(o.x1,x);o.z0=Math.min(o.z0,z);o.z1=Math.max(o.z1,z)}
 let l=[...q.values()];if(l.length<4||l.every(o=>o.x0<hx+.001&&o.z0<hz+.001))return
 let m2=k=>l.reduce((a,o)=>a+o[k],0)/l.length,x=(m2('x0')+m2('x1'))/2,z=m2('z0')+.004,r=.022;m.bar('frame',[-1,1].map(s=>[s*x,at,0,r,r,2*z,.003]));if(x-r/2>hx-.01)m.bar('frame',[[0,at,0,2*x-r+.002,r,.030,.003]])
}
// how far out the front stands at a point: fronts with a frame, a cane panel and the like lie deeper in the middle
function frontAt(m,part,x,y,z){
 let out=null;for(let s of m.sets.values())if(s.part===part){let P=s.P,N=s.N,I=s.I;for(let i=0;i<I.length;i+=3){let a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;if(N[a+2]<.5||P[a+2]>z+.0008||P[a+2]<z-.03)continue;let d=(P[b+1]-P[c+1])*(P[a]-P[c])+(P[c]-P[b])*(P[a+1]-P[c+1]);if(Math.abs(d)<1e-10)continue;let u=((P[b+1]-P[c+1])*(x-P[c])+(P[c]-P[b])*(y-P[c+1]))/d,v=((P[c+1]-P[a+1])*(x-P[c])+(P[a]-P[c])*(y-P[c+1]))/d;if(u<-1e-6||v<-1e-6||u+v>1.000001)continue;let q=u*P[a+2]+v*P[b+2]+(1-u-v)*P[c+2];if(out==null||q>out)out=q}}
 return out
}
// the room a handle takes about its middle [left,right,below,above], and where it is fixed
const pullFoot={
 bar:(t,w)=>{let l=t?.075:Math.min(.16,w*.4)/2;return t?[-.006,.006,-l,l,[[0,-l],[0,l]]]:[-l,l,-.006,.006,[[-l,0],[l,0]]]},
 long:(t,w)=>{let l=(t||Math.min(.5,w*.7))/2;return t?[-.006,.006,-l,l,[[0,-l*.84],[0,l*.84]]]:[-l,l,-.006,.006,[[-l*.84,0],[l*.84,0]]]},
 knob:()=>[-.015,.015,-.015,.015],wood:()=>[-.02,.02,-.02,.02],cup:()=>[-.043,.043,-.018,.015,[[-.039,0],[.039,0]]],ring:()=>[-.022,.022,-.043,.014],half:t=>t?[0,.042,-.042,.042,[[.010,0]]]:[-.044,.044,-.016,.028],
 leather:(t,w)=>{let l=(t?.13:Math.min(.12,w*.4))/2;return t?[-.011,.011,-l,l,[[0,.008-l],[0,l-.008]]]:[-l,l,-.011,.011,[[.008-l,0],[l-.008,0]]]},hole:()=>[-.017,.017,-.017,.017],disc:()=>[-.03,.03,-.03,.03],lip:(t,w)=>{let l=t?Math.min(.30,t*1.5)/2:Math.min(.24,w*.5)/2;return t?[-.013,.013,-l,l]:[-l,l,-.013,.013]},peg:()=>[-.01,.01,-.01,.01],
 slot:(t,w)=>{let l=t?Math.min(.16,t)/2:Math.min(.16,w*.4)/2;return t?[-.008,.008,-l,l]:[-l,l,-.008,.008]}
}
function craftPull(m,part,kind,x,y,z,tall,wide){
 let k=kind==='knob'?kind:kind.replace(/b$/,''),brass=k!==kind?craftDark:craftBrass,foot=pullFoot[k]?.(tall,wide),own=part.replace('pull','door')
 // it stands on the front, also where that lies deeper; where the hollow is too small for it, its screws are longer
 if(foot){let [a,b,c,e,fix=[[0,0]]]=foot,at=(p,q)=>z-(frontAt(m,own,x+p,y+q,z)??z),low=Math.min(...fix.map(f=>at(...f)));if(low>.0035){let fits=k==='hole'||k==='slot'||[[a,c],[a,e],[b,c],[b,e],[a,0],[b,0]].every(f=>at(...f)>low-.002);if(fits)z-=low;else for(let [p,q] of fix)m.turn(part,[[0,-low-.001],[.0052,-low-.001],[.0052,.002],[0,.002]],x+p,y+q,z,k==='wood'||k==='disc'||k==='peg'?'plainwood':'metal',k==='wood'||k==='disc'||k==='peg'?'#8a5a38':brass,10,p=>[p[0],-p[2],p[1]])}}
 if(pullMore[k])return pullMore[k](m,part,x,y,z,tall,wide,brass)
 if(k==='bar'){let l=tall?.15:Math.min(.16,wide*.4),a=tall?[[x,y-l/2,z-.002],[x,y-l/2,z+.024],[x,y+l/2,z+.024],[x,y+l/2,z-.002]]:[[x-l/2,y,z-.002],[x-l/2,y,z+.024],[x+l/2,y,z+.024],[x+l/2,y,z-.002]];m.tube(part,a,.0055,'metal',brass)}
 else if(k==='long'){let l=tall||Math.min(.5,wide*.7);let a=tall?[[x,y-l/2,z+.022],[x,y+l/2,z+.022]]:[[x-l/2,y,z+.022],[x+l/2,y,z+.022]];m.tube(part,a,.006,'metal',brass);for(let s of [-.42,.42])m.tube(part,tall?[[x,y+s*l,z-.002],[x,y+s*l,z+.022]]:[[x+s*l,y,z-.002],[x+s*l,y,z+.022]],.004,'metal',brass)}
 else if(k==='knob')m.turn(part,[[0,0],[.006,0],[.006,.012],[.015,.016],[.015,.026],[0,.030]],x,y,z-.002,'metal',brass,14,(p)=>[p[0],-p[2],p[1]])
 else if(k==='wood')m.turn(part,[[0,0],[.009,0],[.009,.010],[.020,.017],[.020,.027],[0,.032]],x,y,z-.002,'plainwood','#8a5a38',16,(p)=>[p[0],-p[2],p[1]])
 else if(k==='cup'){m.bar(part,[[x,y+.010,z+.013,.085,.008,.026,.002],[x,y-.002,z+.025,.085,.030,.004,.001],[x-.041,y-.002,z+.012,.004,.030,.024,.001],[x+.041,y-.002,z+.012,.004,.030,.024,.001]],'metal',brass)}
 else m.bar(part,tall?[[x,y,z+.0006,.016,Math.min(.16,tall||.16),.003,0]]:[[x,y,z+.0006,Math.min(.16,wide*.4),.016,.003,0]],'metal',craftDark) // a slot to put the fingers in
}
function craftFace(m,part,x0,x1,y0,y1,z,style,t=.02){
 if(m.face&&m.col!==m.face){let c=m.col;m.col=m.face;try{return craftFace(m,part,x0,x1,y0,y1,z,style,t)}finally{m.col=c}}
 if(faceMore[style])return faceMore[style](m,part,x0,x1,y0,y1,z,t,x1-x0,y1-y0)
 let w=x1-x0,h=y1-y0,list=[],r=Math.min(w>.3?.055:.042,w*.2,h*.26),rim=(d=0)=>[[x0+r/2,(y0+y1)/2,z-t/2+d,r,h,t,.003],[x1-r/2,(y0+y1)/2,z-t/2+d,r,h,t,.003],[(x0+x1)/2,y0+r/2,z-t/2+d,w-2*r,r,t,.003],[(x0+x1)/2,y1-r/2,z-t/2+d,w-2*r,r,t,.003]]
 if(style==='frame')list=[[(x0+x1)/2,(y0+y1)/2,z-t+.003,w-.01,h-.01,.006,0],...rim()]
 else if(style==='raised')list=[[(x0+x1)/2,(y0+y1)/2,z-t+.003,w-.01,h-.01,.006,0],...rim(),[(x0+x1)/2,(y0+y1)/2,z-t+.009,w-2*r-.03,h-2*r-.03,.012,.006]]
 else if(style==='flute'||style==='rib'){let s=style==='rib'?.045:.026,n=Math.max(3,Math.round(w/s)),e=w/n;list=[[(x0+x1)/2,(y0+y1)/2,z-t+.004,w,h,.008,0]];for(let i=0;i<n;i++)list.push([x0+e*(i+.5),(y0+y1)/2,z-.007,e*.9,h,.014,.006])}
 else if(style==='slat'){let n=Math.max(3,Math.round((h-2*r)/.034)),e=(h-2*r)/n;list=[...rim()];m.bar(part,[[(x0+x1)/2,(y0+y1)/2,z-t+.003,w-.01,h-.01,.006,0]],'wood','#4a3022');for(let i=0;i<n;i++)list.push([(x0+x1)/2,y0+r+e*(i+.5),z-.009,w-2*r+.004,e*.70,.010,.003])}
 else if(style==='groove'){let n=Math.max(2,Math.round(w/.11)),e=w/n;for(let i=0;i<n;i++)list.push([x0+e*(i+.5),(y0+y1)/2,z-t/2,e-.003,h,t,.004])}
 else if(style==='line'){let n=Math.max(1,Math.round(h/.13)),e=h/n;for(let i=0;i<n;i++)list.push([(x0+x1)/2,y0+e*(i+.5),z-t/2,w,e-.003,t,.004])}
 else if(style==='glass'||style==='grid'){list=rim();if(style==='grid'){let c=w>.42?2:1,q=Math.max(2,Math.round(h/.34));for(let i=1;i<=(c>1?1:0);i++)list.push([(x0+x1)/2,(y0+y1)/2,z-t/2,.014,h-2*r,.012,.002]);for(let i=1;i<q;i++)list.push([(x0+x1)/2,y0+r+(h-2*r)*i/q,z-t/2,w-2*r,.014,.012,.002])}m.bar(part,[[(x0+x1)/2,(y0+y1)/2,z-t/2,w-2*r,h-2*r,.003,0]],'glass','#b9cdd0')}
 else if(style==='cane'){list=rim();m.bar(part,[[(x0+x1)/2,(y0+y1)/2,z-t+.005,w-2*r,h-2*r,.003,0]],'cane','#d9bd8b')}
 else list=[[(x0+x1)/2,(y0+y1)/2,z-t/2,w,h,t,.003]]
 m.bar(part,list)
}
function craftDoor(m,x0,x1,y0,y1,z,hinge,style,pull='bar'){
 let g=.0025,k=m.doors++,L='door:'+k;x0+=g;x1-=g;y0+=g;y1-=g;craftFace(m,L,x0,x1,y0,y1,z,style)
 let in_=pull==='slot'?.012:/^cup/.test(pull)?.050:/^(disc|half)/.test(pull)?.044:.028,x=hinge==='l'?x1-in_:x0+in_,h=y1-y0,low=y0>1.1?y0+Math.min(.16,h*.25):y1>1.5?Math.max(y0+.1,Math.min(1.05,y0+h*.5)):y1-Math.min(.16,h*.3);if(/^long/.test(pull)){let l=Math.min(.55,h*.5)/2+.025;low=Math.max(y0+l,Math.min(y1-l,low))}craftPull(m,'pull:'+k,pull,x,low,z,/^long/.test(pull)?Math.min(.55,h*.5):.16,x1-x0)
}
function craftDrawer(m,x0,x1,y0,y1,z,depth,style,pull='bar'){
 let g=.0025,k=m.drawers++,L='drawer:'+k,t=.02;x0+=g;x1-=g;y0+=g;y1-=g;craftFace(m,L,x0,x1,y0,y1,z,drawerFace2[style]||(/glass|grid|cane|raised/.test(style)?'frame':style==='slat'?'flat':style))
 let a=x0+.016,b=x1-.016,b1=z-t,b0=b1-depth,h=y0+(y1-y0)*.8,c=.012;m.bar(L,[[a+c/2,(y0+.012+h)/2,(b0+b1)/2,c,h-y0-.012,depth,0],[b-c/2,(y0+.012+h)/2,(b0+b1)/2,c,h-y0-.012,depth,0],[(a+b)/2,(y0+.012+h)/2,b0+c/2,b-a-2*c,h-y0-.012,c,0],[(a+b)/2,y0+.018,(b0+b1)/2,b-a-2*c,.008,depth-c,0]],'plainwood',craftInside)
 let two=x1-x0>.95&&!/^(long|slot)/.test(pull);for(let s of two?[-.27,.27]:[0])craftPull(m,L,pull,(x0+x1)/2+s*(x1-x0),pull==='slot'?y1-.014:(y0+y1)/2,z,0,two?(x1-x0)/2:x1-x0)
}
// ---- legs and bases, shared by tables, cabinets and seats
function craftLegs(m,kind,w,d,y1,{r=.022,inset=.05,part='leg',spread=.035,xs=[-1,1]}={}){
 let X=w/2-inset,Z=d/2-inset,at=f=>{for(let x of xs)for(let z of [-1,1])f(x,z)}
 if(legsMore[kind])return void legsMore[kind](m,part,w,d,y1,X,Z,r,at)
 if(kind==='taper')at((x,z)=>m.leg(part,x*X,z*Z,0,y1,r*.6,r,x*spread,z*spread*.7))
 else if(kind==='round')at((x,z)=>m.leg(part,x*X,z*Z,0,y1,r,r))
 else if(kind==='turned')at((x,z)=>m.turn(part,[[0,0],[r*.55,0],[r*.8,y1*.06],[r*.6,y1*.12],[r*1.15,y1*.55],[r*.75,y1*.66],[r*1.2,y1*.70],[r*1.2,y1],[0,y1]],x*X,0,z*Z))
 else if(kind==='square')at((x,z)=>m.square(part,x*X,z*Z,0,y1,r*2,r*2))
 else if(kind==='wedge')at((x,z)=>m.square(part,x*X,z*Z,0,y1,r*2.3,r*1.1,x*spread*.5,z*spread*.5))
 else if(kind==='pin')at((x,z)=>m.tube(part,[[x*X-.03*x,y1,z*Z],[x*(X+.02),.006,z*(Z+.012)],[x*X+.03*x,y1,z*(Z-.05)]],.006))
 else if(kind==='steel'){for(let x of xs)m.bar(part,[[x*X,y1/2,-Z,.03,y1,.03,.002],[x*X,y1/2,Z,.03,y1,.03,.002],[x*X,.015,0,.03,.03,2*Z,.002],[x*X,y1-.015,0,.03,.03,2*Z,.002]],'metal',craftDark)}
 else if(kind==='sled'){for(let x of xs)m.bar(part,[[x*X,y1/2,-Z,r*1.7,y1,r*2,.004],[x*X,y1/2,Z,r*1.7,y1,r*2,.004],[x*X,r*.9,0,r*1.7,r*1.8,2*Z,.004]])}
 else if(kind==='trestle'){for(let x of [-1,1]){m.bar(part,[[x*(X-.08),.03,0,.07,.06,d*.78,.01],[x*(X-.08),y1/2,0,.055,y1,.12,.008],[x*(X-.08),y1-.025,0,.06,.05,d*.66,.008]])}m.bar(part,[[0,y1*.32,0,2*(X-.08),.09,.03,.006]])}
 else if(kind==='x'){for(let x of [-1,1])for(let s of [-1,1]){let l=Math.hypot(y1,d*.68),P=[[x*(X-.06),.0,s*d*.34],[x*(X-.06),y1,-s*d*.34]];m.tube(part,P,r*1.15,'wood',m.col,4)}m.bar(part,[[0,y1/2,0,2*(X-.06),.05,.035,.006]])}
 else if(kind==='a'){for(let x of [-1,1])for(let z of [-1,1])m.square(part,x*(X-.10),z*.05,0,y1,r*2,r*1.8,x*.07,z*(Z-.03));for(let x of [-1,1])m.bar(part,[[x*(X-.065),y1*.36,0,.024,.045,d*.56,.004]])}
 else if(kind==='panel'){for(let x of [-1,1])m.bar(part,[[x*(w/2-.03),y1/2,0,.036,y1,d*.92,.006]])}
 else if(kind==='drum'){let q=Math.min(w,d)*.30;m.turn(part,[[0,0],[q,0],[q,y1],[0,y1]],0,0,0,'wood',m.col,48)}
 else if(kind==='flutedrum'){let q=Math.min(w,d)*.29,n=30,P=[];for(let i=0;i<n;i++){let a=i/n*6.28319;m.leg(part,Math.cos(a)*q,Math.sin(a)*q,0,y1,q*.112,q*.112)}m.turn(part,[[0,.004],[q*.98,.004],[q*.98,y1],[0,y1]],0,0,0,'wood',m.col,32)}
 else if(kind==='pedestal'){let q=Math.min(w,d);m.turn(part,[[0,0],[q*.30,0],[q*.30,.022],[q*.10,.075],[.05,y1*.3],[.045,y1*.6],[q*.11,y1*.94],[q*.20,y1],[0,y1]],0,0,0,'wood',m.col,40)}
 else if(kind==='star'){m.turn(part,[[0,y1*.12],[.05,y1*.12],[.055,y1],[0,y1]],0,0,0);for(let i=0;i<4;i++){let a=Math.PI/4+i*Math.PI/2,q=Math.min(w,d)*.40;m.tube(part,[[Math.cos(a)*.03,y1*.24,Math.sin(a)*.03],[Math.cos(a)*q*.6,y1*.10,Math.sin(a)*q*.6],[Math.cos(a)*q,.022,Math.sin(a)*q]],.022,'wood',m.col,6)}}
 else if(kind==='cone'){for(let x of w>d*1.5?[-1,1]:[0]){let q=Math.min(d*.36,.26);m.turn(part,[[0,0],[q,0],[q*.55,y1],[0,y1]],x*w*.27,0,0,'wood',m.col,40)}}
 else if(kind==='three'){for(let i=0;i<3;i++){let a=Math.PI/2-.55+i*2.0944,q=Math.min(w,d)*.30;m.leg(part,Math.cos(a)*q,Math.sin(a)*q,0,y1,r*.65,r,Math.cos(a)*.05,Math.sin(a)*.05)}}
 else if(kind==='wheel')at((x,z)=>{m.bar('metal',[[x*X,y1-.004,z*Z,.05,.008,.05,.001],[x*X,y1*.62,z*Z,.012,y1*.5,.03,.001]],'metal',craftDark);m.turn('metal',[[0,-.011],[y1*.42,-.011],[y1*.42,.011],[0,.011]],x*X,y1*.42,z*Z,'metal',craftDark,18,p=>[p[1],p[0],p[2]])})
 else if(kind==='plinth')m.box('plinth',-w/2+.03,w/2-.03,0,y1,-d/2+.02,d/2-.045,.002,'plain',craftDark)
 else if(kind==='base')m.box('frame',-w/2,w/2,0,y1,-d/2,d/2-.002,.006)
}
const slopePitch=[35,30,40]
// Under the stairs a space can be a slope, a slope with a square part, a full triangle, square, or go down in steps.
// v.sl={f form, a angle in degrees, s 0 tall on the right / 1 on the left}; older pieces keep theirs in opt
const slopeForms=[['slope','ลาดเอียง','M3 20V13L20 4v16z'],['cut','เหลี่ยม + ลาด','M3 20v-4L11 5h9v15z'],['tri','มุมสามเหลี่ยม','M3 20 20 4v16z'],['box','เหลี่ยม','M4 5h16v15H4z'],['step','ขั้นบันได','M3 20v-5h6v-5h6V4h5v16z']]
// a triangle is closed at its sharp corner: where the first section begins, from the middle
const slopeStart=(q,w,h,bh)=>{if(q.f!=='tri')return -w/2;let {lean,run}=slopeTop(q,w,h,bh);return Math.min(-w/2+w*.35,Math.max(-w/2,run-w/2-(h-.024*Math.hypot(1,lean)-bh-.13)/lean))}
// the description of a piece with the parts the customer has changed: mk={g columns and rows, bh height of the base}
const makeOf=v=>{let m=products[v.id].make,k=v.mk;return m&&k?{...(k.l&&legField[m.f]?legsIn(m,k.l):m),...(k.g?m.f==='slope'?{cols:k.g}:{grid:k.g}:{}),...(k.bh?{bh:k.bh}:{})}:m}
const slopeOf=v=>{let o=v.opt||0,d=products[v.id].sl||{f:'slope',a:slopePitch[o>>1]??35,s:o&1};return v.sl?{...d,...v.sl}:d}
// the angle it really has: a triangle always runs from corner to corner
const slopeAngle=v=>{let q=slopeOf(v);return q.f==='tri'?Math.round(Math.atan((v.h-3)/v.w)*180/Math.PI):q.f==='box'?0:q.a}
// height of the top, x measured from the low end, in metres
function slopeTop(q,w,h,bh=.06){let run=q.f==='cut'?w*.6:w,lean=q.f==='box'?0:q.f==='tri'?(h-.03)/w:Math.min(Math.tan(q.a*Math.PI/180),(h-bh-.10)/run);return {run,lean,Y:x=>x>=run?h:h-(run-x)*lean}}
// a sofa or a bench bent about a point in front of it: both ends come forward
function craftBend(m,R){m.bent((x,y,z)=>{let a=x/R;return [Math.sin(a)*(R-z),y,R-Math.cos(a)*(R-z)]},(nx,ny,nz,x)=>{let a=x/R,c=Math.cos(a),s=Math.sin(a);return [nx*c-nz*s,ny,nx*s+nz*c]})}
const craftFold={
 // Furniture under stairs: the top follows the slope of the steps. cols, from the low side to the high one, 'w:kind': D door, P tall pull-out,
 // R3 three drawers, o open shelves, S sloping shelves for shoes, W pigeonholes for bottles, K desk, B bench, N empty place, H den with a cushion
 slope(m,{w,d,h,cols,front='flat',pull='slot',bh=.06,t=.02,sl={f:'slope',a:35,s:0},pad='#d8cdbd',back=true}){
  let form=sl.f,W=w/2,z0=-d/2,z1=d/2-t,{lean,run,Y:low}=slopeTop(sl,w,h,bh),xb=run-W,Y0=x=>low(x+W),tt=.024*Math.hypot(1,form==='step'?0:lean),y0=bh,list=cols.split('|').map(c=>{let [a,b]=c.includes(':')?c.split(':'):[1,c];return {w:+a,k:b[0],n:+b.slice(1)||0}}),sum=list.reduce((a,c)=>a+c.w,0),start=slopeStart(sl,w,h,bh,t),X=start+t/2,iw=W-t/2-X,z=z1+t,way=[1/Math.hypot(1,lean),lean/Math.hypot(1,lean)]
  let free=k=>'NLK'.includes(k),last=list.length-1
  // steps: every section is level, as high as its low side allows
  let edge=[X];for(let c of list)edge.push(edge.at(-1)+iw*c.w/sum);let shift=form==='step'?W-edge[last]-t/2:0,steps=list.map((c,i)=>Math.max(bh+.18,Math.min(h,h-(edge[last]-edge[i])*lean))),Y=Y0
  // the line under the top between two places, from right to left; hi: not above this height; off: distance below the top
  let under=(p,q,hi,off)=>{let f=x=>Y(x)-off,xs=[p];if(xb>p+.004&&xb<q-.004)xs.push(xb);xs.push(q);let out=[];xs.forEach((x,i)=>{out.push([x,Math.min(hi,f(x))]);let n=xs[i+1];if(n!=null){let a=f(x)-hi,b=f(n)-hi;if(a*b<-1e-9)out.push([x+(n-x)*a/(a-b),hi])}});return out.reverse()}
  let band=(part,p,q,off,high,a,b)=>{let l=under(p,q,9,off).reverse();for(let i=1;i<l.length;i++){let [x0,h0]=l[i-1],[x1,h1]=l[i],e=high*Math.hypot(1,(h1-h0)/(x1-x0));m.plate(part,[[x0,h0-e],[x1,h1-e],[x1,h1],[x0,h0]],a,b,'wood',m.col,Math.abs(h1-h0)>.002?way:[1,0])}}
  if(form==='step')list.forEach((c,i)=>{let a=i?edge[i]-t/2:-W,b=i<last?edge[i+1]-t/2:W;m.box('top',a,b,steps[i]-.024,steps[i],z0,z1+t,.002)})
  else{band('top',-W,W,0,.024,z0,z1+t)}
  let up=(x,part='frame',top=Y(x-t/2))=>m.box(part,x-t/2,x+t/2,0,top-tt,z0,z1,.001);up(start+t/2,'frame',form==='step'?steps[0]:Y(start+.001));up(W-t/2,'frame',h)
  if(start>-W+.02)m.plate('frame',[[-W+.004,.001],[start,.001],[start,Y(start)-tt],[-W+.004,Math.max(.003,Y(-W+.004)-tt)]],z1,z,'wood',m.col,way) // the sharp corner is closed
  // one front with the slope on top, in the manner of the design
  let face=(part,a,b,lo,hi,style)=>{a+=.0025;b-=.0025;lo+=.0025;let T=x=>Math.min(hi,Y(x)-tt-.003),cap=(p,q,l=lo,th=[z1,z],e=0)=>{let y=x=>Y(x)-tt-.003-e;if(y(p)<l){if(y(q)<=l+.002)return;let a=p,b=q;for(let i=0;i<24;i++){let c=(a+b)/2;y(c)<l?a=c:b=c}p=b}m.plate(part,[[p,l],[q,l],...under(p,q,hi-e,tt+.003+e)],...th)}
   if(style==='groove'||style==='flute'){let n=Math.max(2,Math.round((b-a)/(style==='groove'?.11:.034))),e=(b-a)/n;cap(a,b,lo,[z1,z1+.006],.004);for(let i=0;i<n;i++)cap(a+e*i+.0014,a+e*(i+1)-.0014,lo,[z1+.004,z])}
   else if(style==='frame'&&b-a>.2&&T(a)-lo>.16){let r=Math.min(.055,(b-a)*.18);cap(a+.004,b-.004,lo+.004,[z1,z1+.009],.004);cap(a,a+r);cap(b-r,b);m.box(part,a+r,b-r,lo,lo+r,z1,z,.002);if(Y(a+r)-tt-.003>=hi)m.box(part,a+r,b-r,hi-r,hi,z1,z,.002);else band(part,a+r,b-r,tt+.003,r,z1,z)}
   else if(/^(line|band|brick|check)$/.test(style)){let O=[[a,lo],[b,lo],...under(a,b,hi,tt+.003)],top=Math.max(...O.map(p=>p[1]));cap(a,b,lo,[z1,z1+.008],.004);let put=(p,q,r,s,d)=>{let o=clip2(O,Math.max(a,p),Math.min(b,q),r,s);if(o&&o.length>2)m.plate(part,o,z1+.004,z-d)}
    if(style==='line'){let n=Math.max(1,Math.round((top-lo)/.13)),e=(top-lo)/n;for(let i=0;i<n;i++)put(a,b,lo+e*i,lo+e*(i+1)-.003,0)}
    if(style==='band'){let x=a,i=0;while(x<b-.006){let w=[.085,.022,.045,.022][i%4];put(x,x+w-.003,lo,top,i++%2?.006:0);x+=w}}
    if(style==='brick'){let e=.07,g=.17;for(let j=0;lo+e*j<top;j++)for(let x=a-(j%2?g/2:0);x<b;x+=g)put(x,x+g-.003,lo+e*j,lo+e*(j+1)-.003,0)}
    if(style==='check'){let n=Math.max(2,Math.round((b-a)/.10)),e=(b-a)/n;for(let j=0;lo+e*j<top;j++)for(let i=0;i<n;i++)put(a+e*i,a+e*(i+1)-.002,lo+e*j,lo+e*(j+1)-.002,(i+j)%2?0:.006)}}
   else if(/^(glass|cane|slat)$/.test(style)&&b-a>.2&&T(a)-lo>.13){let r=Math.min(.050,(b-a)*.16),p=a+r,q=b-r,n=style==='slat'?'wood':style,top=under(p,q,hi-r,tt+.003+r*Math.hypot(1,form==='step'?0:lean)),O=[[p,lo+r],[q,lo+r],...top];cap(a,p);cap(q,b);m.box(part,p,q,lo,lo+r,z1,z,.002);if(Y(p)-tt-.003>=hi)m.box(part,p,q,hi-r,hi,z1,z,.002);else band(part,p,q,tt+.003,r,z1,z)
    if(O.length>2&&Math.min(...top.map(k=>k[1]))>lo+r+.005){if(style!=='slat')m.plate(part,[[p-.004,lo+r-.004],[q+.004,lo+r-.004],...under(p-.004,q+.004,hi-r+.004,tt+.003+r*.94)],z1+.006,z1+.009,n,n==='glass'?'#b9cdd0':'#d9bd8b');else{m.plate(part,[[p-.004,lo+r-.004],[q+.004,lo+r-.004],...under(p-.004,q+.004,hi-r+.004,tt+.003+r*.94)],z1,z1+.005,'wood','#4a3022');let e=.034,t1=Math.max(...top.map(k=>k[1]));for(let y=lo+r+.004;y<t1;y+=e){let o=clip2(O,p,q,y,y+e*.70);if(o&&o.length>2)m.plate(part,o,z1+.004,z1+.014,'wood',m.col,[1,0])}}}}
   else cap(a,b);return T}
  list.forEach((c,i)=>{
   let a=X,b=X+iw*c.w/sum;X=b;Y=form==='step'?()=>steps[i]:Y0;let l=i?a:start,r=i<last?b:W,ya=Y(a+t/2)-tt,yb=Y(b-t/2)-tt,k=c.k,A=a+t/2,B=b-t/2,cw=B-A,cx=(A+B)/2,xAt=y=>form==='box'||form==='step'?(y<=Y(0)-tt+.001?-9:9):y>h-tt?9:xb-(h-tt-y)/lean // where the slope comes down to a height
   if(i<last)up(b,/[oSWNHKB]/.test(k+list[i+1].k)||form==='step'?'frame':'inner',form==='step'?steps[i+1]:Y(b-t/2))
   if(!free(k))m.box('frame',A,B,y0,y0+t,z0,z1,.001)
   if(!free(k)&&bh>.02)m.box('plinth',l+.001,r-.001,0,y0,z1-.05,z1-.034,.001,'plain',craftDark)
   if(back&&k!=='L'){let o=/[oSWHKB]/.test(k);m.plate(o?'slat':'inner',[[A,free(k)?0:y0],[B,free(k)?0:y0],...under(A,B,9,tt)],z0,z0+.008,o?'wood':'plainwood',o?m.col:craftInside)}
   let fa=i?a:start,fb=i<last?b:W,bay=(p,q,lo,hi,deep=d-.05)=>{if(q-p>.1&&hi-lo>.08)m.zones.push(['f',p+.006,q-.006,lo+.002,hi-.012,z1-.012,'bay',Math.min(.6,deep)])}
   if(k==='R'&&ya-y0<.12)k='P' // too low for a drawer on its own: the section rolls out as one
   if(k==='D'||k==='P'){
    let part=k==='D'?'door:'+m.doors++:'drawer:'+m.drawers++,T=face(part,fa,fb,y0,9,front),tall=T(fb)-y0
    if(k==='D'){craftPull(m,part.replace('door','pull'),pull,fb-(/^cup/.test(pull)?.050:.032),Math.max(y0+.09,Math.min(1.05,y0+tall*.58)),z,Math.min(.4,tall*.35),fb-fa);let n=Math.round((ya-y0)/.38);for(let j=1;j<n;j++)m.box('inner',A,B,y0+(ya-y0)*j/n,y0+(ya-y0)*j/n+.018,z0+.01,z1-.02,.001,'plainwood',craftInside)}
    else{ // the whole section rolls out: a tray at the bottom, shelves with a rim, uprights at the back
     let p=A+.014,q=B-.014,zb=z0+.05,zf=z1,n=Math.max(1,Math.round((ya-y0)/.36));for(let j=0;j<n;j++){let y=y0+.03+(ya-y0-.05)*j/n;m.box(part,p,q,y,y+.014,zb,zf,.001,'plainwood',craftInside);for(let s of [p,q-.010])m.box(part,s,s+.010,y+.014,y+.075,zb,zf,.001,'plainwood',craftInside)}m.box(part,p,q,y0+.03,Math.max(y0+.1,ya-.03),zb-.012,zb,.001,'plainwood',craftInside)
     craftPull(m,part,pull==='slot'?'slot':pull.replace(/^(knob|wood|cup)/,'bar'),(fa+fb)/2+(fb-fa)*.18,Math.max(y0+.09,Math.min(1.0,y0+tall*.55)),z,Math.min(.3,tall*.35),fb-fa)}
    m.zones.push(['f',fa+.004,fb-.004,y0+.004,Math.max(y0+.03,Y(fa)-tt-.01),z,'face',Math.min(.6,d-.06)])}
   if(k==='R'){let hi=ya-.004,n=Math.max(1,Math.min(c.n||2,Math.floor((hi-y0)/.10))),e=(hi-y0)/n,rest=yb-ya;for(let j=0;j<n;j++){let lo=y0+e*j,top=j===n-1&&rest<.30?9:lo+e;if(top===9){let L='drawer:'+m.drawers++;face(L,fa,fb,lo,9,front);let p=fa+.02,q=fb-.02,zb=z1-Math.max(.12,(d-.06)*.86),H=lo+(ya-lo)*.8;m.bar(L,[[p,(lo+.012+H)/2,(zb+z1)/2,.012,H-lo-.012,z1-zb,0],[q,(lo+.012+H)/2,(zb+z1)/2,.012,H-lo-.012,z1-zb,0],[(p+q)/2,(lo+.012+H)/2,zb+.006,q-p,H-lo-.012,.012,0],[(p+q)/2,lo+.018,(zb+z1)/2,q-p,.008,z1-zb-.012,0]],'plainwood',craftInside);craftPull(m,L,pull,(fa+fb)/2,pull==='slot'?Math.min(lo+e-.014,ya-.02):lo+Math.min(e,ya-lo)/2,z,0,fb-fa)}else craftDrawer(m,fa,fb,lo,lo+e,z,Math.max(.12,(d-.06)*.86),front,pull)
     m.zones.push(['f',fa+.004,fb-.004,lo+.004,lo+e-.004,z,'face',Math.min(.6,d-.06)])}
    if(rest>=.30){m.box('frame',A,B,hi,hi+.018,z0,z1,.001);let part='door:'+m.doors++;face(part,fa,fb,hi+.002,9,front);craftPull(m,part.replace('door','pull'),pull,fb-(/^cup/.test(pull)?.050:.03),hi+Math.min(.2,rest*.42),z,Math.min(.16,rest*.4),fb-fa)}}
   if(k==='o'){let n=c.n||Math.max(1,Math.round((yb-y0)/.36)),e=(yb-y0-t)/n;for(let j=1;j<=n;j++){let y=y0+t+e*(j-1),hi=j===n?yb:y0+e*j+t-.018;if(j>1){let p=Math.max(A,xAt(y+.02));if(p<B-.06)m.box('board',p,B,y-.018,y,z0+.008,z1-.012,.002)}let p=Math.max(A,xAt(Math.min(hi,y+.24)));bay(p,B,y,Math.min(hi,Y(p)-tt))}}
   if(k==='S'){let s=.185,n=Math.max(1,Math.floor((yb-y0-.06)/s)),deep=z1-z0-.03;for(let j=0;j<n;j++){let y=y0+t+.02+s*j,p=Math.max(A,xAt(y+.17));if(B-p<.12)break;for(let q=0;q<4;q++){let f=q/3;m.bar('board',[[(p+B)/2,y+.10*(1-f)+.012,z0+.03+deep*f,B-p,.018,deep/4.6,.003]])}m.bar('board',[[(p+B)/2,y+.030,z1-.008,B-p,.034,.012,.002]])}}
   if(k==='W'){let s=.115,n=Math.max(1,Math.round(cw/s)),e=cw/n,rows=Math.floor((yb-y0-t)/e);for(let j=1;j<=rows;j++){let y=y0+t+e*j,p=Math.max(A,xAt(y));if(B-p>.05)m.box('board',p,B,y-.010,y,z0+.008,z1-.012,.001)}for(let j=1;j<n;j++){let x=A+e*j;m.box('board',x-.005,x+.005,y0+t,Y(x)-tt-.002,z0+.008,z1-.014,.001)}}
   if(k==='K'){let y=Math.min(.75,yb-.35);m.box('board',A,B,y-.03,y,z0+.008,z+.0,.004);let p=Math.max(A,xAt(y+.52));if(B-p>.25)m.box('board',p,B,y+.42,y+.438,z0+.008,z0+.26,.002);bay(A,B,y,Math.min(ya,y+.40)>y+.09?Math.min(ya,y+.40):y+.02,d-.05)}
   if(k==='B'){let y=.40;m.box('frame',A,B,y-.022,y,z0,z,.003);let n=cw>.95?2:1,e=(b-a)/n;for(let j=0;j<n;j++)craftDrawer(m,a+e*j+(j?0:t/2),a+e*(j+1)-(j===n-1?t/2:0),y0,y-.024,z,d*.8,front,pull);m.box('frame',A,B,y0,y0+t,z0,z1,.001);m.soft('pad',A+.012,B-.012,y,y+.075,z0+.02,z-.006,.03,.010,pad)
    let q=Math.min(yb-.06,y+.62),p=xAt(q+.05);if(B-.02-Math.max(A+.03,p)>.12)m.soft('pad',Math.max(A+.03,p),B-.02,y+.10,q,z0+.012,z0+.075,.028,.010,pad)}
   if(k==='H'){m.soft('pad',A+.02,B-.02,y0+t,y0+t+.07,z0+.03,z1-.03,.03,.012,pad);let r=Math.min(.05,cw*.1),T=x=>Y(x)-tt-.003;m.plate('frame',[[fa,y0],[fa+r,y0],[fa+r,T(fa+r)],[fa,T(fa)]],z1,z);m.plate('frame',[[fb-r,y0],[fb,y0],[fb,T(fb)],[fb-r,T(fb-r)]],z1,z);band('frame',fa+r,fb-r,tt+.003,.05,z1,z);m.box('frame',fa+r,fb-r,y0,y0+.055,z1,z,.003)}
   if(k==='N')bay(A,B,0,ya)
  })
  if(sl.s){for(let s of m.sets.values()){for(let i=0;i<s.P.length;i+=3){s.P[i]*=-1;s.N[i]*=-1}for(let i=0;i<s.I.length;i+=3)[s.I[i+1],s.I[i+2]]=[s.I[i+2],s.I[i+1]]}for(let q of m.zones)[q[1],q[2]]=[-q[2],-q[1]]}
 },
 // o: top shape, t thickness, legs, apron, shelf (height share), drawers, lip
 table(m,{w,d,h,top='rect',t=.03,legs='taper',r=.024,inset,apron,shelf,drawers=0,under=0,pull='bar',front='flat',two,hutch,side,stone,band,lip,face,steel}){
  m.face=face;if(steel)m.steel=steel
  if(hutch)h-=hutch
  let y=h-t,o=(shapes[top]||shapes.rect)(w,d),thin=Math.min(w,d);inset??=top==='rect'||top==='soft'?.055:thin*.2
  if(stone){(top==='rect'?m.box('',-w/2,w/2,y,h,-d/2,d/2,Math.min(.007,t*.3),'stone',stone):m.slab('',o,y,h,Math.min(.008,t*.3),under,'stone',stone))}else if(two){let e=.006;for(let s of [-1,1])m.bar('top',[[0,h-t/2,s*(d/4+e/4),w,t,d/2-e/2,.005]])}else if(top==='rect')m.box('top',-w/2,w/2,y,h,-d/2,d/2,Math.min(.007,t*.3));else m.slab('top',o,y,h,Math.min(.008,t*.3),under)
  if(band)m.slab('',(shapes[top]||shapes.rect)(w+.002,d+.002),y+t*.30,y+t*.70,.001,0,'metal',band==='b'?craftDark:craftBrass)
  if(lip){let q=(shapes[top]||shapes.rect)(w,d),P=q.map(([x,z])=>[x*(1-.010/w*2),h+.009,z*(1-.010/d*2)]);m.tube('top',[...P,P[0],P[1]],.010,'wood',m.col,8)}
  craftLegs(m,legs,w,d,y,{r,inset,xs:side==='l'?[1]:side==='r'?[-1]:[-1,1]})
  let bx=legs==='slab'?Math.min(w/2-inset-r*.4,w/2-.112):w/2-inset-r*.4,bz=d/2-inset-r*.4,ah=drawers?.115:.075
  if(apron||drawers){let list=[[0,y-ah/2,-bz,2*bx,ah,.02,.003],[-bx,y-ah/2,0,.02,ah,2*bz,.003],[bx,y-ah/2,0,.02,ah,2*bz,.003]];if(!drawers)list.push([0,y-ah/2,bz,2*bx,ah,.02,.003]);m.bar('frame',list)
   if(drawers){let n=drawers,e=(2*bx-.02)/n;m.bar('frame',[[0,y-ah+.006,0,2*bx,.012,2*bz,.002]]);for(let i=0;i<n;i++)craftDrawer(m,-bx+.01+e*i,-bx+.01+e*(i+1),y-ah+.012,y-.003,bz+.012,Math.min(.42,2*bz-.05),front,pull)}}
  if(shelf){let sy=h*shelf,free=/round|pebble|super|pill|hex/.test(top);if(free)m.slab('board',(shapes[top])(w*.62,d*.62),sy,sy+.02,.004);else m.box('board',-bx,bx,sy,sy+.02,-bz,bz,.004);shelfRest(m,sy,free?w*.29:bx,free?d*.29:bz)}
  if(side){ // a stack of drawers under one end
   let sw=.38,x0=side==='l'?-w/2+.03:w/2-.03-sw;m.bar('frame',[[x0+.009,y/2,0,.018,y,d-.08,.002],[x0+sw-.009,y/2,0,.018,y,d-.08,.002],[x0+sw/2,.069,0,sw-.036,.018,d-.08,.002],[x0+sw/2,(y+.06)/2,-d/2+.05,sw-.036,y-.06,.012,0]]);let n=3,e=(y-.085)/n;for(let i=0;i<n;i++)craftDrawer(m,x0+.018,x0+sw-.018,.08+e*i,.08+e*(i+1),d/2-.045,d*.7,front,pull)}
  if(hutch){let hy=h,hh=hutch,n=3;m.bar('frame',[[-w/2+.009,hy+hh/2,-d/2+.09,.018,hh,.18,.002],[w/2-.009,hy+hh/2,-d/2+.09,.018,hh,.18,.002]]);m.bar('board',[[0,hy+hh-.009,-d/2+.09,w-.036,.018,.18,.003],[0,hy+hh*.45,-d/2+.09,w-.036,.016,.18,.003]]);m.bar('slat',[[0,hy+hh/2,-d/2+.004,w-.036,hh-.004,.008,0]]);m.zones.push(['f',-w/2+.03,w/2-.03,hy+hh*.47,hy+hh-.02,-d/2+.18,'bay',.15])}
  let zy=[Math.max(.1,y-.24),y-(apron||drawers?ah:0)-.01];m.zones.push(['f',-bx+.05,bx-.05,...zy,bz-.02,'under',Math.min(.5,bz*1.6)],['b',-bx+.05,bx-.05,...zy,bz-.02,'under',Math.min(.4,bz)])
 },
 // grid: columns 'w:cells/cells'. A cell is kind+share: D door, d double door, R drawer, o open, G glass door, S slatted door
 cabinet(m,{w,d,h,base='taper',bh=.13,grid='D/D',front='flat',pull='bar',t=.02,topT=.024,over=0,back=true,bowl=0,backsplash=0,shelf=1,crown,topCol,stoneTop,r=.02,open,face,trim,ends=0,flute,gallery,shell}){
  if(bowl)h-=.245;if(backsplash)h-=backsplash
  m.face=face;m.trim=trim;let ah=crown==='arch'?Math.min(.22,w*.20):0,gh=gallery?.055:0,H0=h;h-=ah+gh
  let y0=base==='none'?0:bh,y1=h-topT,x0=-w/2+over+ends+(shell?.030:0),x1=w/2-over-ends-(shell?.030:0),z0=-d/2,z1=d/2-t-over*.5,cols=grid.split('|').map(c=>{let [a,b]=c.includes(':')?c.split(':'):[1,c];return {w:+a,cells:b.split('/').map(q=>({k:q[0],h:+q.slice(1)||1}))}}),sum=cols.reduce((a,c)=>a+c.w,0),iw=x1-x0-t
  if(base!=='none')craftLegs(m,base,x1-x0,d-.02,bh+(base==='plinth'?.002:.004),{r,inset:base==='steel'||base==='sled'?.03:.055,spread:.028})
  m.bar('frame',[[x0+t/2,(y0+y1)/2,(z0+z1)/2,t,y1-y0,z1-z0,.002],[x1-t/2,(y0+y1)/2,(z0+z1)/2,t,y1-y0,z1-z0,.002],[(x0+x1)/2,y0+t/2,(z0+z1)/2,x1-x0-2*t,t,z1-z0,.002]])
  if(back)m.bar(open?'slat':'inner',[[0,(y0+y1)/2,z0+.006,x1-x0-2*t+.004,y1-y0-t,.008,0]],open?'wood':'plainwood',open?m.col:craftInside)
  if(stoneTop&&ends)m.slab('',roundCorners(w,d,ends+.004),y1,h,.005,0,'stone','#e6e0d6');else if(stoneTop)m.box('',-w/2,w/2,y1,h,-d/2,d/2,.005,'stone','#e6e0d6');else if(ends)m.slab('top',roundCorners(w,d,ends+.004),y1,h,Math.min(.006,topT*.3));else m.box('top',-w/2,w/2,y1,h,-d/2,d/2,Math.min(.006,topT*.3))
  if(ends){cabinetEnds(m,{w,d,y0,y1,z0,z1,t,R:ends,flute});{let R=ends-.002,e=w/2-.002,f=d/2-.004;m.box('frame',x0-.001,x1+.001,y0,y0+t,z0,z1,.001);m.slab('frame',[[x0,z0],[x0,f],...arc2(-e+R,f-R,R,R,Math.PI/2,Math.PI,10),[-e,z0]],y0,y0+t,.001);m.slab('frame',[[x1,z0],[e,z0],...arc2(e-R,f-R,R,R,0,Math.PI/2,10),[x1,f]],y0,y0+t,.001)}}
  if(shell){m.bar('frame',[-1,1].map(s=>[s*(w/2-.015),(y0+y1)/2,0,.030,y1-y0,d-.002,.003]));m.bar('frame',[[0,y0-.001+.015-.030,0,w,.030,d-.002,.003]])}
  if(ah){let P=[[-w/2,h],[w/2,h]],n=30;for(let i=1;i<n;i++){let u=1-2*i/n;P.push([u*w/2,h+ah*Math.sqrt(1-u*u*.9999)*(1-.0)])}m.plate('top',P,-d/2,d/2-.004,'wood',m.col,[1,0])}
  if(gh){let q=.006,c=craftBrass,X=w/2-.02,Z=d/2-.02;m.tube('metal',[[X,h+gh-.01,Z*.55],[X,h+gh-.01,-Z],[-X,h+gh-.01,-Z],[-X,h+gh-.01,Z*.55]],q,'metal',c,8);for(let [x,z] of [[X,Z*.55],[X,-Z],[-X,-Z],[-X,Z*.55],[0,-Z]])m.turn('metal',[[0,0],[.009,0],[.005,.008],[.005,gh-.012],[.009,gh-.004],[0,gh]],x,h,z,'metal',c,12)}
  let X=x0+t/2
  cols.forEach((c,ci)=>{let cw=iw*c.w/sum,a=X,b=X+cw;X=b;if(ci<cols.length-1)m.bar('inner',[[b,(y0+y1)/2,(z0+z1)/2,t,y1-y0-t,z1-z0-.012,.001]],'plainwood',craftInside)
   let hs=c.cells.reduce((s,q)=>s+q.h,0),Y=y1,H=y1-y0-t*.5
   c.cells.forEach((q,i)=>{let ch=H*q.h/hs,top=Y,low=Y-ch;Y=low;let hingeL=ci<cols.length/2;if(i<c.cells.length-1)m.bar('oUB'.includes(q.k)||'oUB'.includes(c.cells[i+1].k)?'board':'inner',[[(a+b)/2,low,(z0+z1)/2,cw-t,.018,z1-z0-.012,.002]],'oUB'.includes(q.k)||'oUB'.includes(c.cells[i+1].k)?'wood':'plainwood','oUB'.includes(q.k)||'oUB'.includes(c.cells[i+1].k)?m.col:craftInside)
    let fa=ci?a:a-t/2,fb=ci<cols.length-1?b:b+t/2,ft=i?top:y1,fl=i<c.cells.length-1?low:y0,fr=q.k==='G'?'glass':q.k==='W'?'grid':q.k==='S'?'slat':q.k==='C'?'cane':q.k==='F'?'flute':front
    if('DGSCWF'.includes(q.k))craftDoor(m,fa,fb,fl,ft,z1+t,hingeL?'l':'r',fr,pull)
    if('dgscwf'.includes(q.k)){fr={d:front,g:'glass',s:'slat',c:'cane',w:'grid',f:'flute'}[q.k];craftDoor(m,fa,(fa+fb)/2,fl,ft,z1+t,'l',fr,pull);craftDoor(m,(fa+fb)/2,fb,fl,ft,z1+t,'r',fr,pull)}
    if(q.k==='R')craftDrawer(m,fa,fb,fl,ft,z1+t,Math.max(.12,(d-.06)*.86),front,pull)
    if(q.k==='U'){let n=Math.max(2,Math.round((cw-t)/.085));m.bar('board',Array.from({length:n-1},(_,j)=>[a+t/2+(cw-t)*(j+1)/n,low+ch/2,(z0+z1)/2-.006,.009,ch-.020,z1-z0-.030,.001]))}
    if(q.k==='B'){let n=Math.max(1,Math.round((cw-t)/.115)),r=Math.max(1,Math.round((ch-.018)/.115));m.bar('board',[...Array.from({length:n-1},(_,j)=>[a+t/2+(cw-t)*(j+1)/n,low+ch/2,(z0+z1)/2-.006,.010,ch-.020,z1-z0-.030,.001]),...Array.from({length:r-1},(_,j)=>[(a+b)/2,low+.009+(ch-.018)*(j+1)/r,(z0+z1)/2-.006,cw-t,.010,z1-z0-.032,.001])])}
    if(!'RUB'.includes(q.k)&&ch>.42){let n=Math.min(6,Math.round(ch/.34))-1;for(let j=1;j<=n*(shelf?1:0);j++)m.bar(q.k==='o'?'board':'inner',[[(a+b)/2,low+ch*j/(n+1),(z0+z1)/2-.008,cw-t,.018,z1-z0-.03,.002]],q.k==='o'?'wood':'plainwood',q.k==='o'?m.col:craftInside)}
    if(q.k==='r'){m.tube('metal',[[a+t/2,top-.10,(z0+z1)/2],[b-t/2,top-.10,(z0+z1)/2]],.012,'metal',craftDark)}
    if(q.k==='o'||q.k==='r')m.zones.push(['f',a+t/2+.006,b-t/2-.006,low+.014,top-.014,z1-.012,'bay',Math.min(.6,z1-z0-.04)])
    else if(!'UB'.includes(q.k))m.zones.push(['f',fa+.004,fb-.004,fl+.004,ft-.004,z1+t,'face',Math.min(.6,z1-z0-.02)])
   })})
  if(bowl){let n=bowl,bw=Math.min(.46,w/n*.72),bd=Math.min(.36,d*.70);for(let i=0;i<n;i++){let x=w*((i+.5)/n-.5);m.turn('',[[.14,0],[.17,.02],[.225,.10],[.23,.115],[.215,.115],[.20,.10],[.05,.025],[0,.022]].map(([p,q])=>[p,q]),x,h,.02,'ceramic','#f4f1ea',36,p=>[p[0]*bw/.46,p[1],p[2]*bd/.46]);m.tube('',[[x,h,-d/2+.055],[x,h+.20,-d/2+.055],[x,h+.235,-d/2+.085],[x,h+.235,-d/2+.15],[x,h+.215,-d/2+.165]],.010,'metal',craftBrass)}}
  if(backsplash)m.box('slat',-w/2,w/2,h,h+backsplash,-d/2,-d/2+.018,.003)
 },
 // open shelving. post: panel, post, steel, ladder, a
 rack(m,{w,d,h,n=4,post='panel',back='none',cols=1,t=.02,drawers=0,lean=0,first=.08,front='flat',pull='bar',lip,crate,mix,bins,face}){
  m.face=face
  let X=w/2,Z=d/2,ys=Array.from({length:n},(_,i)=>i===n-1?h-(post==='panel'?t/2:.12*(post==='ladder'||post==='post'&&lip?1:0)+t/2):first+t/2+(h-first-t)*i/(n-1)),deep=y=>post==='ladder'?d*(1-.62*(y/h)):d,zc=y=>post==='ladder'?-Z+deep(y)/2:0
  if(post==='panel')m.bar('frame',Array.from({length:cols+1},(_,i)=>[-X+t/2+(w-t)*i/cols,h/2,0,t,h,d,.003]))
  if(post==='post')for(let i=0;i<=cols;i++)for(let z of [-1,1])m.bar('frame',[[-X+.0175+(w-.035)*i/cols,h/2,z*(Z-.0175),.035,h,.035,.004]])
  if(post==='steel')for(let i of [0,cols]){let x=-X+.0125+(w-.025)*i/cols;m.bar('metal',[[x,h/2,-Z+.0125,.025,h,.025,.001],[x,h/2,Z-.0125,.025,h,.025,.001],[x,h-.0125,0,.025,.025,d-.05,.001],[x,.0125,0,.025,.025,d-.05,.001]],'metal',craftDark)}
  if(post==='ladder')for(let x of [-1,1]){m.tube('frame',[[x*(X-.016),0,Z-.02],[x*(X-.016),h,-Z+.04]],.020,'wood',m.col,4);m.bar('frame',[[x*(X-.016),h/2,-Z+.014,.030,h,.028,.004]])}
  if(post==='a')for(let x of [-1,1])for(let z of [-1,1])m.tube('frame',[[x*(X-.02),0,z*(Z-.02)],[x*(X-.06),h,z*Z*.25]],.021,'wood',m.col,4)
  if(postMore[post])postMore[post](m,{X,Z,h,w,d,cols,ys,n})
  if(mix)for(let i=0;i<n-1;i++)for(let u of mix[i%mix.length]||[]){let x=-X+t+(w-2*t)*u;m.bar('frame',[[x,(ys[i]+ys[i+1])/2,-.004,t*.9,ys[i+1]-ys[i]-t+.001,d-.014,.002]])}
  if(bins)for(let i of bins){let k=Math.max(1,Math.round((w-.06)/.36)),e=(w-2*t-.03)/k,H=Math.min(.21,(ys[i+1]-ys[i])*.62);for(let j=0;j<k;j++){let x=-X+t+.015+e*(j+.5),b=e-.02,D=d-.05,y=ys[i]+t/2+.001,c=[[x,y+.004,0,b,.008,D,.001],[x,y+H/2,D/2-.004,b,H,.008,.002],[x,y+H/2,-D/2+.004,b,H,.008,.002],[x-b/2+.004,y+H/2,0,.008,H,D-.016,.002],[x+b/2-.004,y+H/2,0,.008,H,D-.016,.002]];m.bar('',c,'cane','#cfae7c');m.bar('',[[x,y+H,D/2-.004,b+.004,.014,.013,.003],[x,y+H,-D/2+.004,b+.004,.014,.013,.003],[x-b/2+.004,y+H,0,.013,.014,D-.02,.003],[x+b/2-.004,y+H,0,.013,.014,D-.02,.003]],'plainwood','#a9764a')}}
  ys.forEach((y,i)=>{let dd=post==='a'?d*(1-.72*y/h):deep(y),z=zc(y),ww=post==='a'?w-.08:post==='panel'?w-2*t:post==='arch'?w-.046:post==='hoop'?w-.03:post==='lean'?w-.05-.13*y/h:w-(post==='steel'?.05:.02);m.bar('board',[[0,y,z,ww,t,dd-.006,.003]]);if(lip)m.bar('board',[[0,y+.03,z+dd/2-.008,ww,.045,.012,.003],[0,y+.03,z-dd/2+.008,ww,.045,.012,.003]])
   if(i<n-1&&post!=='ladder'&&post!=='a'){let cw=(w-t)/cols;for(let c=0;c<cols;c++){let a=-X+t+cw*c,b=-X+cw*(c+1);m.zones.push(['f',a+.004,b-.004,y+t/2+.004,ys[i+1]-t/2-.004,Z-.01,'bay',Math.min(.55,d-.04)])}}})
  if(back==='x'){for(let s of [-1,1])m.tube('metal',[[-X+.03,s>0?h*.12:h*.88,-Z+.006],[X-.03,s>0?h*.88:h*.12,-Z+.006]],.005)}
  if(back==='panel')m.bar('slat',[[0,h/2,-Z+.005,w-2*t,h-.02,.008,0]])
  if(back==='slat'){let k=Math.round(h/.14);m.bar('slat',Array.from({length:k},(_,i)=>[0,h*(i+.5)/k,-Z+.007,w-2*t,.06,.012,.003]))}
  if(drawers){let y=ys[0]+t/2,y2=ys[1]-t/2,e=(w-2*t)/drawers;for(let i=0;i<drawers;i++)craftDrawer(m,-X+t+e*i,-X+t+e*(i+1),y,y2,Z-.002,d*.82,front,pull)}
 },
 // seats: chairs, bar stools, benches. back none, slat, ladder, spindle, panel, curve, cane, cross
 chair(m,{w,d,h,sh=.45,legs='taper',back='slat',arm,pad,seat='soft',r=.019,t=.028,n,rail,fabric='#d8cbb5',rest,stretch,slats,weave,bend}){
  let yb=sh-(pad?.045:0),y0=yb-t,W=w-(arm?.06:0),tall=h>sh+.12,leanZ=y=>-(y-sh)*.13,zb=-d/2+.05+(tall?(h-sh)*.13:0)*0
  let sd=d-(tall&&back!=='none'?.03:0),zc=(d-sd)/2
  if(slats){let k=Math.max(3,Math.round(sd/.075));m.bar('top',Array.from({length:k},(_,i)=>[0,yb-t/2,zc-sd/2+sd*(i+.5)/k,W,t,sd/k-.012,.004]));m.bar('frame',[-1,1].map(s=>[s*(W/2-.10),y0-.022,zc,.05,.044,sd-.02,.004]))}
  else if(seat==='round')m.slab('top',shapes.round(W,sd).map(([x,z])=>[x,z+zc]),y0,yb,.008,.012);else if(seat==='super')m.slab('top',shapes.super(W,sd,3).map(([x,z])=>[x,z+zc]),y0,yb,.008,.012);else m.slab('top',shapes.rect(W,sd,.045).map(([x,z])=>[x,z+zc]),y0,yb,.007,.008)
  if(pad){if(seat==='round')m.slab('pad',shapes.round(W-.03,sd-.03).map(([x,z])=>[x,z+zc]),yb-.002,sh,.018,.004,'fabric',fabric);else m.soft('pad',-W/2+.012,W/2-.012,yb-.004,sh,zc-sd/2+.012,zc+sd/2-.012,.022,.012,fabric)}
  if(weave)m.slab('',shapes.rect(W-.07,sd-.07,.04).map(([x,z])=>[x,z+zc]),yb-.002,yb+.0025,.001,0,'cane','#d9bd8b')
  let sx=W/2-.045,sz=sd/2-.045
  if(['taper','round','wedge','square','turned'].includes(legs)){let f=(x,z,to,dx,dz)=>legs==='square'||legs==='wedge'?m.square('leg',x,z,0,to,r*2,legs==='wedge'?r*1.2:r*2,dx,dz):legs==='turned'?m.turn('leg',[[0,0],[r*.6,0],[r*.85,to*.2],[r*1.15,to*.5],[r*.75,to*.7],[r*1.1,to*.78],[r,to],[0,to]],x,0,z):m.leg('leg',x,z,0,to,legs==='round'?r:r*.62,r,dx,dz)
   let k=w>1.5?[-1,0,1]:[-1,1];for(let x of k)for(let z of [-1,1]){let sp=legs==='square'||legs==='turned'?0:.022;f(x*sx,zc+z*sz,y0+.004,x*sp,z*sp)}}
  else craftLegs(m,legs,W,sd,y0+.002,{r,inset:.04})
  if(stretch&&legs!=='x'){let y=rest||y0*.36;m.bar('frame',[[0,y,zc+sz,2*sx,.028,.020,.005],[0,y+.05,zc-sz,2*sx,.024,.018,.005],[-sx,y+.025,zc,.018,.024,2*sz,.005],[sx,y+.025,zc,.018,.024,2*sz,.005]])}
  if(!tall||back==='none')return void(bend&&craftBend(m,bend))
  // the back leans a little; posts carry on from the rear legs
  let P=(x,y)=>[x,y,zc-sd/2+.028-(y-sh)*.14],bx=W/2-.032,lean=h=>zc-sd/2+.028-(h-sh)*.14,posts=['slat','ladder','cross','cane','panel','spindle','pad'].includes(back)
  let tilt=(cy,z)=>q=>0
  if(posts)for(let x of W>1.4?[-1,0,1]:[-1,1])m.tube('frame',[P(x*bx,y0),P(x*bx,h-.02)],r*.95,'wood',m.col,10)
  let row=(part,y,tallness,thick=.018,wide=2*bx,tex,col)=>m.bar(part,[[0,y,lean(y),wide,tallness,thick,.005]],tex,col)
  if(back==='slat'||back==='spindle'||back==='pad'){row('frame',h-.035,.062,.024,2*bx+.05);row('frame',sh+.11,.034,.018);let k=n||Math.max(3,Math.round(W/(back==='spindle'?.062:.10)));if(back!=='pad')for(let i=0;i<k;i++){let x=-bx+2*bx*(i+.5)/k;back==='spindle'?m.tube('slat',[P(x,sh+.11),P(x,h-.04)],.0075,'wood',m.col,8):m.tube('slat',[P(x,sh+.11),P(x,h-.05)],.0145,'wood',m.col,4)}}
  if(back==='pad'){let z=(sh+.11+h-.05)/2,L=h-.05-sh-.11;m.soft('pad',-bx+.012,bx-.012,z-L/2,z+L/2,-.03,.03,.024,.012,fabric,'fabric',(p,dir)=>dir?p:[p[0],p[1],p[2]+lean(p[1])+.012])}
  if(back==='ladder'){let k=n||4;for(let i=0;i<k;i++)row('slat',sh+.10+(h-sh-.13)*i/(k-1),.048,.016)}
  if(back==='cross'){row('frame',h-.035,.055,.024,2*bx+.05);row('frame',sh+.11,.034);for(let s of [-1,1])m.tube('slat',[P(-bx+.01,s>0?sh+.12:h-.06),P(bx-.01,s>0?h-.06:sh+.12)],.011,'wood',m.col,6)}
  if(back==='panel')m.bar('slat',[[0,(sh+.12+h)/2,lean((sh+.12+h)/2),2*bx+.03,h-sh-.12,.018,.006]])
  if(back==='cane'){row('frame',h-.03,.05,.024,2*bx+.03);row('frame',sh+.12,.04,.02);let y=(sh+.14+h-.05)/2;row('pad',y,h-.05-sh-.14,.005,2*bx-.01,'cane','#d9bd8b')}
  if(back==='curve'){let R=W/2-.02,k=n||7,ring=y=>Array.from({length:17},(_,i)=>{let a=Math.PI+i/16*Math.PI;return [Math.cos(a)*R,y,zc+.02+Math.sin(a)*(sd/2-.02)*.98-(y-sh)*.10]});m.tube('frame',ring(h-.02),.017,'wood',m.col,10);for(let i=0;i<k;i++){let a=Math.PI+(i+.5)/k*Math.PI,x=Math.cos(a)*R*.94,z=zc+.02+Math.sin(a)*(sd/2-.04);m.tube('slat',[[x*.93,yb-.01,z],[Math.cos(a)*R,h-.02,zc+.02+Math.sin(a)*(sd/2-.02)*.98-(h-.02-sh)*.10]],.0085,'wood',m.col,8)}}
  if(backMore[back])backMore[back](m,{P,lean,bx,h,sh,r,y0,W,n,fabric,row,zc,sd})
  if(arm&&back!=='curve'&&back!=='shell'){let ay=sh+.21,ax=W/2+.006;for(let s of [-1,1]){m.bar('frame',[[s*ax,ay,zc+.005,.046,.022,sd-.03,.006]]);m.tube('frame',[[s*(ax-.008),y0,zc+sz-.01],[s*ax,ay,zc+sz-.035]],r*.85,'wood',m.col,8);m.bar('frame',[[s*(ax-.022),ay,lean(ay)+.012,.05,.022,.054,.004]])}}
  if(bend)craftBend(m,bend)
 },
 // sofa and armchair. arm box, slim, round, wood, none; back cushion, tight, roll, low; base leg, plinth, frame, sled
 sofa(m,q){if(q.plan==='day')return craftDay(m,q);let {w,d,h,n=2,sh=.43,arm='box',back='cushion',base='leg',chaise,aw,wood='#8f5f3b',tone,bend}=q
  let F=m.col,fab='fabric',bw=m.col;aw??={box:.16,slim:.09,round:.20,wood:.07,none:0,puff:.23,flare:.16,arch:.18,roll:.17,shelf:.20,slats:.05,woven:.05}[arm];let W2=w/2,D2=d/2,by=base==='plinth'?.07:.14,y1=sh-.15-by<.03?sh-(sh-by)*.55:sh-.15,keep=m.col
  m.col=wood
  if(base==='leg')craftLegs(m,'taper',w,d,by+.02,{r:.024,inset:.09,spread:.03});if(base==='peg')craftLegs(m,'round',w,d,by+.02,{r:.026,inset:.10});if(base==='sled')craftLegs(m,'steel',w,d,by+.02,{inset:.12});if(legsMore[base]&&!/^(skirt|frame)$/.test(base))craftLegs(m,base,w,d,by+.02,{r:.030,inset:.10})
  if(base==='plinth')m.box('frame',-W2+.04,W2-.04,0,by+.01,-D2+.05,D2-.07,.006);if(base==='frame'){craftLegs(m,'wedge',w,d,by+.02,{r:.024,inset:.06});m.box('frame',-W2+.02,W2-.02,by-.01,by+.045,-D2+.03,D2-.03,.010)}
  if(arm==='wood')for(let s of [-1,1]){let x=s*(W2-.03);m.bar('frame',[[x,(sh+.20)/2,D2-.07,.045,sh+.20,.05,.008],[x,(sh+.24)/2,-D2+.07,.045,sh+.24,.05,.008],[x,sh+.215,-.01,.062,.03,d-.05,.010],[x,by+.06,0,.035,.05,d-.14,.006]])}
  m.col=keep
  let x0=-W2+aw,x1=W2-aw,z0=-D2,zf=D2-.01;m.soft('cushion',x0-.01,x1+.01,by,y1+.02,z0+.03,zf-.02,.03,.004)
  if(base==='skirt')m.soft('cushion',-W2+.012,W2-.012,.012,by+.03,-D2+.02,D2-.03,.02,.002)
  if(armMore[arm])for(let s of [-1,1])armMore[arm](m,s,s>0?W2-aw:-W2,s>0?W2:-W2+aw,by,sh,D2,wood);else if(arm!=='wood'&&arm!=='none')for(let s of [-1,1]){let a=s>0?W2-aw:-W2,b=a+aw,top={box:sh+.17,slim:sh+.15,round:sh+.20}[arm];m.soft('cushion',a,b,by,top,-D2,D2-.005,arm==='round'?aw*.46:.045,arm==='round'?.014:.008)}
  let tight=/^(tight|tuft|channel|bands|fan|grid|wing)$/.test(back),bt=back==='low'?Math.min(h,sh+.26):h
  if(back==='roll')m.soft('cushion',-W2+(arm==='none'?0:aw*.4),W2-(arm==='none'?0:aw*.4),by,h,-D2,-D2+.21,.10,.02);else m.soft('cushion',x0-.01,x1+.01,by,back==='fan'?h-(h-sh)*.34:tight?h-(back==='tight'||back==='tuft'||back==='channel'?0:.012):h-(back==='bolster'?.16:.10),-D2,-D2+(tight?.20:.13),.05,tight?.012:.004)
  let e=(x1-x0)/n,sz0=-D2+(tight||back==='roll'?.19:.12)
  for(let i=0;i<n;i++){let a=x0+e*i+.003,b=x0+e*(i+1)-.003;m.soft('seat:'+i,a,b,y1,sh,sz0,zf+(chaise&&i===(chaise==='l'?0:n-1)?0:0),.045,.016)
   if(back==='cushion'||back==='low'){let L=bt-sh+.01,c=sh+L/2-.01;m.soft('rest:'+i,a+.006,b-.006,c-L/2,c+L/2,-.075,.075,.06,.026,F,fab,(p,dir)=>{let q=-.17,s=Math.sin(q),k=Math.cos(q),y=dir?p[1]:p[1]-c,z=p[2],r=[p[0],y*k-z*s,y*s+z*k];return dir?r:[r[0],r[1]+c,r[2]-D2+.215]})}
   if(restMore[back])restMore[back](m,{i,a,b,sh,h,bt,D2,F,x0,x1})
   if(back==='channel'){let k=Math.max(3,Math.round(e/.11)),g=e/k;for(let j=0;j<k;j++)m.soft('rest:'+i,a+g*j+.001,a+g*(j+1)-.001,sh-.02,h-.01,-D2+.15,-D2+.25,.045,.006)}
   if(back==='tuft')for(let q=0;q<3;q++)for(let j=0;j<2;j++)m.turn('rest:'+i,[[0,0],[.013,0],[.011,.007],[0,.010]],a+e*(q+.5)/3,sh+.12+(h-sh-.2)*j,-D2+.208,'fabric',shadeOf(F,.8),12,p=>[p[0],-p[2],p[1]])}
  if(chaise){let a=chaise==='l'?x0:x1-e,b=a+e;m.soft('cushion',a,b,by,y1+.02,zf-.08,zf+.52,.03,.004);m.soft('seat:'+(chaise==='l'?0:n-1),a+.003,b-.003,y1,sh,zf-.07,zf+.53,.045,.016);m.col=wood;for(let x of [a+.08,b-.08])m.leg('leg',x,zf+.44,0,by+.02,.015,.024,0,.02);m.col=keep}
  if(bend)craftBend(m,bend)
 },
 pouf(m,{w,d,h,top='rect',legs='taper',puff=.02,tuft,wood='#8f5f3b',ring}){
  let y=legs==='none'?.012:.12,keep=m.col;m.col=wood;if(legs!=='none'){craftLegs(m,legs,w,d,y+.02,{r:.021,inset:top==='round'?w*.2:.08,spread:.025});if(top==='round')m.slab('frame',shapes.round(w*.94,d*.94),y,y+.035,.005);else m.box('frame',-w/2+.03,w/2-.03,y,y+.035,-d/2+.03,d/2-.03,.006)}m.col=keep
  let y0=legs==='none'?0:y+.03;if(top==='round'){m.turn('seat',[[0,y0],[w*.46,y0],[w*.495,y0+.03],[w*.5,(y0+h)/2],[w*.495,h-.06],[w*.45,h-.018],[w*.36,h-.004],[0,h]],0,0,0,'fabric',m.col,44);if(ring)for(let k of [.35,.65])m.turn('cushion',[[w*.497,y0+(h-y0)*k-.008],[w*.508,y0+(h-y0)*k],[w*.497,y0+(h-y0)*k+.008]],0,0,0,'fabric',shadeOf(m.col,.86),44)}
  else{m.soft('cushion',-w/2+.005,w/2-.005,y0,y0+(h-y0)*.55,-d/2+.005,d/2-.005,.04,.006);m.soft('seat',-w/2,w/2,y0+(h-y0)*.5,h-puff*.6,-d/2,d/2,.055,puff);if(tuft){let a=Math.round(w/.26),b=Math.round(d/.26);for(let i=0;i<a;i++)for(let j=0;j<b;j++)m.turn('seat',[[0,0],[.013,0],[.011,.007],[0,.010]],w*((i+.5)/a-.5)*.92,h-puff*.35,d*((j+.5)/b-.5)*.9,'fabric',shadeOf(m.col,.8),12)}}
 },
 // boxes: planters, crates, hampers, benches with a lid. side v upright boards, h lying boards, p plain
 crate(m,{w,d,h,side='h',legs='none',lh=.12,lid,post=true,gap=.006,handle,soil,trellis,div=0,board=.10,open,cross}){
  let y0=legs==='none'?0:lh,t=.018,H=(trellis?trellis:h)-(lid?.022:0),x=w/2-(lid?.012:0),z=d/2-(lid?.012:0),hh=H-y0
  if(legs!=='none')craftLegs(m,legs,2*x,2*z,y0+.02,{r:.022,inset:.045,spread:.02})
  if(side==='h'){let k=Math.max(2,Math.round(hh/board)),e=hh/k;for(let i=0;i<k;i++){let y=y0+e*(i+.5);m.bar('frame',[[0,y,z-t/2,2*x,e-gap,t,.004],[0,y,-z+t/2,2*x,e-gap,t,.004],[-x+t/2,y,0,t,e-gap,2*z-2*t,.004],[x-t/2,y,0,t,e-gap,2*z-2*t,.004]])}}
  else if(side==='v'){for(let [L,at,ax] of [[2*x,z-t/2,0],[2*x,-z+t/2,0],[2*z-2*t,x-t/2,1],[2*z-2*t,-x+t/2,1]]){let k=Math.max(3,Math.round(L/board)),e=L/k;m.bar('frame',Array.from({length:k},(_,i)=>{let u=-L/2+e*(i+.5);return ax?[at,y0+hh/2,u,t,hh,e-gap,.004]:[u,y0+hh/2,at,e-gap,hh,t,.004]}))}}
  else if(side==='cane'||side==='knit'){let e=.034;for(let s of [-1,1]){m.bar('frame',[[0,y0+e/2,s*(z-t/2),2*x,e,t,.004],[0,H-e/2,s*(z-t/2),2*x,e,t,.004],[s*(x-t/2),y0+e/2,0,t,e,2*z-2*t,.004],[s*(x-t/2),H-e/2,0,t,e,2*z-2*t,.004],[-x+e/2,y0+hh/2,s*(z-t/2),e,hh-2*e,t,.003],[x-e/2,y0+hh/2,s*(z-t/2),e,hh-2*e,t,.003]]);m.bar(side==='knit'?'':'slat',[[0,y0+hh/2,s*(z-t/2),2*x-2*e+.004,hh-2*e+.004,.005,0],[s*(x-t/2),y0+hh/2,0,.005,hh-2*e+.004,2*z-2*t+.002,0]],side==='knit'?'fabric':'cane',side==='knit'?'#cfc4b2':'#d9bd8b')}}
  else if(side==='flute'){let q=(L,at,ax)=>{let k=Math.max(4,Math.round(L/.028)),e=L/k;m.bar('frame',Array.from({length:k},(_,i)=>{let u=-L/2+e*(i+.5);return ax?[at,y0+hh/2,u,t,hh,e*.94,.007]:[u,y0+hh/2,at,e*.94,hh,t,.007]}))};q(2*x,z-t/2,0);q(2*x,-z+t/2,0);q(2*z-2*t,x-t/2,1);q(2*z-2*t,-x+t/2,1);m.bar('inner',[[0,y0+hh/2,z-t-.003,2*x-2*t,hh,.004,0],[0,y0+hh/2,-z+t+.003,2*x-2*t,hh,.004,0]],'plainwood',craftInside)}
  else m.bar('frame',[[0,y0+hh/2,z-t/2,2*x,hh,t,.004],[0,y0+hh/2,-z+t/2,2*x,hh,t,.004],[-x+t/2,y0+hh/2,0,t,hh,2*z-2*t,.004],[x-t/2,y0+hh/2,0,t,hh,2*z-2*t,.004]])
  if(cross)for(let s of [-1,1]){let e=.020;for(let k of [-1,1]){let p=[-x+.004,k>0?y0:H],q=[x-.004,k>0?H:y0],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*e,(q[0]-p[0])/l*e],o=clip2([[p[0]-n[0],p[1]-n[1]],[q[0]-n[0],q[1]-n[1]],[q[0]+n[0],q[1]+n[1]],[p[0]+n[0],p[1]+n[1]]],-x+.004,x-.004,y0+.002,H-.002);if(o)m.plate('slat',o,s>0?z:-z-(k>0?.010:.008),s>0?z+(k>0?.010:.008):-z,'wood',m.col,[(q[0]-p[0])/l,(q[1]-p[1])/l])}}
  if(post&&side!=='cane'&&side!=='knit')for(let a of [-1,1])for(let b of [-1,1])m.bar('leg',[[a*(x-t-.014),y0+hh/2,b*(z-t-.014),.028,hh,.028,.003]])
  m.bar('board',[[0,y0+.02,0,2*x-2*t,.016,2*z-2*t,.002]]);for(let i=1;i<=div;i++)m.bar('board',[[-x+2*x*i/(div+1),y0+hh*.45,0,.014,hh*.86,2*z-2*t,.002]])
  if(lid)m.box('top',-w/2,w/2,h-.022,h,-d/2,d/2,.005);if(handle){let rim=side==='cane'||side==='knit';for(let s of [-1,1])m.bar('handle',[[s*(x+.001),rim?H-.017:y0+hh*.76,0,.004,rim?.020:.03,Math.min(.11,d*.4),0]],'metal',craftDark)}
  if(soil)m.bar('',[[0,H-.045,0,2*x-2*t,.02,2*z-2*t,0]],'plain','#4a3a2c')
  if(trellis){let k=Math.max(2,Math.round(w/.17)),q=Math.max(3,Math.round((h-H)/.17));m.bar('slat',[...Array.from({length:k+1},(_,i)=>[-x+.014+(2*x-.028)*i/k,(H*.4+h)/2,-z+.030,.022,h-H*.4,.014,.003]),...Array.from({length:q},(_,i)=>[0,H+.05+(h-H-.07)*i/(q-1),-z+.043,2*x,.022,.012,.003])])}
 },
 // garden benches, loungers, swings are seats with boards; stands and rails are here
 stand(m,q){let {w,d,h,kind='rail',n=4,shelf,fill,steel}=q
  let X=w/2-.02,Z=d/2-.02;m.steel=steel
  if(standMore[kind])return standMore[kind](m,{...q,X,Z})
  if(kind==='rail'){for(let x of [-1,1]){m.tube('frame',[[x*X,0,Z],[x*(X-.03),h,0],[x*X,0,-Z]].slice(0,2),.018,'wood',m.col,8);m.tube('frame',[[x*X,0,-Z],[x*(X-.03),h,0]],.018,'wood',m.col,8);m.bar('frame',[[x*(X-.008),.20,0,.022,.03,d*.80,.005]])}m.tube('metal',[[-X+.03,h-.05,0],[X-.03,h-.05,0]],.012,'metal',craftDark);if(shelf)m.bar('board',Array.from({length:4},(_,i)=>[0,.225,d*.7*((i+.5)/4-.5),2*X-.02,.016,d*.7/4-.012,.003]))}
  if(kind==='frame'){for(let x of [-1,1])m.bar('frame',[[x*X,h/2,0,.032,h,.032,.005],[x*X,.018,0,.034,.036,d,.006]]);m.bar('frame',[[0,h-.017,0,w-.008,.034,.032,.005]]);m.tube('metal',[[-X,h-.14,0],[X,h-.14,0]],.012,'metal',craftDark);if(shelf)m.bar('board',[[0,.16,0,2*X,.02,d*.9,.004]])}
  if(kind==='tree'){m.leg('frame',0,0,.03,h,.024,.018);for(let i=0;i<4;i++){let a=i*Math.PI/2+.4,q=Math.min(w,d)/2-.012;m.tube('leg',[[0,.19,0],[Math.cos(a)*q*.55,.08,Math.sin(a)*q*.55],[Math.cos(a)*q,.014,Math.sin(a)*q]],.016,'wood',m.col,8)}for(let i=0;i<n*2;i++){let a=i*2.4,y=h-.10-Math.floor(i/2)*.13,q=Math.min(w,d)*.30;m.tube('slat',[[0,y,0],[Math.cos(a)*q,y+.10,Math.sin(a)*q]],.010,'wood',m.col,8)}}
  if(kind==='ladder'){for(let x of [-1,1])m.tube('frame',[[x*X,0,Z],[x*(X-.02),h,-Z]],.017,'wood',m.col,8);for(let i=0;i<n;i++){let y=h*(.14+.80*i/(n-1));m.tube('slat',[[-X,y,Z-2*Z*y/h],[X,y,Z-2*Z*y/h]],.012,'wood',m.col,8)}}
  if(kind==='rungs'){for(let x of [-1,1])m.bar('frame',[[x*X,h/2,0,.03,h,.03,.004],[x*X,.018,0,.034,.036,d,.005]]);for(let i=0;i<n;i++)m.tube('slat',[[-X,h*(.34+.62*i/(n-1)),0],[X,h*(.34+.62*i/(n-1)),0]],.012,'wood',m.col,8);if(shelf)m.bar('board',[[0,.15,0,2*X,.02,d*.86,.004]])}
  if(kind==='trellis'){let a=Math.max(3,Math.round(w/.16)),b=Math.max(4,Math.round(h/.18));for(let x of [-1,1])m.bar('frame',[[x*X,h/2,0,.04,h,.04,.005],[x*X,.02,0,.05,.04,d,.005]]);m.bar('slat',[...Array.from({length:a-1},(_,i)=>[-X+2*X*(i+1)/a,h/2+.06,.006,.022,h-.14,.012,.003]),...Array.from({length:b},(_,i)=>[0,.14+(h-.20)*i/(b-1),-.006,2*X,.022,.012,.003])])}
  if(kind==='arch'){for(let z of [-1,1]){let P=[[-X,0,z*Z],[-X,h*.62,z*Z]];for(let i=1;i<12;i++){let a=Math.PI-i/12*Math.PI;P.push([Math.cos(a)*X,h*.62+Math.sin(a)*(h*.38-.02),z*Z])}P.push([X,h*.62,z*Z],[X,0,z*Z]);m.tube('frame',P,.022,'wood',m.col,4)}for(let i=0;i<13;i++){let a=Math.PI-i/12*Math.PI;m.bar('slat',[[Math.cos(a)*X,h*.62+Math.sin(a)*(h*.38-.02),0,.03,.02,d,.003]])}for(let k=0;k<4;k++)for(let x of [-1,1])m.bar('slat',[[x*X,h*.12+h*.14*k,0,.016,.022,d,.003]])}
  if(kind==='wine'){let c=Math.max(2,Math.round(w/.125)),r=Math.max(2,Math.round(h/.125)),a=w/c,b=h/r;for(let z of [-1,1])m.bar('frame',[...Array.from({length:c+1},(_,i)=>[-w/2+.008+(w-.016)*i/c,h/2,z*(d/2-.018),.016,h,.03,.002]),...Array.from({length:r+1},(_,i)=>[0,.008+(h-.016)*i/r,z*(d/2-.018),w,.016,.030,.002])]);m.bar('board',Array.from({length:c+1},(_,i)=>[-w/2+.008+(w-.016)*i/c,.008,0,.016,.016,d-.06,.002]).concat([-1,1].flatMap(s=>Array.from({length:r+1},(_,i)=>[s*(w/2-.008),.008+(h-.016)*i/r,0,.016,.016,d-.06,.002]))))}
  if(kind==='steps'){let k=n;for(let i=0;i<k;i++){let y=h*(i+1)/k,dd=d/k,z=d/2-dd*(i+.5);m.bar('top',[[0,y-.012,z,w,.024,dd+.02,.005]])}for(let x of [-1,1])for(let i=0;i<k;i++){let y=h*(i+1)/k-.024,dd=d/k;m.bar('frame',[[x*(w/2-.03),y/2,d/2-dd*(i+.5),.022,y,dd,.003]])}}
  if(kind==='house'){let wh=h*.58,t=.018;m.bar('frame',[[-w/2+.06,wh/2+.03,0,t,wh,d-.10,.003],[w/2-.06,wh/2+.03,0,t,wh,d-.10,.003],[0,.04,0,w-.12,.02,d-.10,.003],[0,wh/2+.03,-d/2+.06,w-.12,wh,t,.003]]);let o=w*.17;m.bar('frame',[[-(w/2-.06+o)/2,wh/2+.03,d/2-.06,w/2-.06-o,wh,t,.003],[(w/2-.06+o)/2,wh/2+.03,d/2-.06,w/2-.06-o,wh,t,.003],[0,wh*.90,d/2-.06,2*o,wh*.26,t,.003]]);let L=Math.hypot(w/2,h-wh-.03);for(let z of [-1,1])for(let k=0;k<5;k++){let f=(k+.5)/5,ww=(w-.12)*(1-f);m.bar('slat',[[0,wh+.03+(h-wh-.06)*f,z*(d/2-.06),ww,(h-wh-.06)/5+.001,t,0]])}
   for(let s of [-1,1]){let a=[s*w/2,wh-.01],b=[0,h-.022],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],o=[-u[1]*s,u[0]*s].map(x=>x*Math.sign(u[0]*s||1)*-1);if(o[1]<0)o=o.map(x=>-x);for(let k=0;k<6;k++){let at=(f,e)=>[a[0]+u[0]*l*f+o[0]*e,a[1]+u[1]*l*f+o[1]*e],f0=k/6,f1=Math.min(1,(k+1.18)/6);m.lap('top',at(f0,.013),at(f1,.001),o,.018,-d/2,d/2)}}for(let x of [-1,1])for(let z of [-1,1])m.bar('leg',[[x*(w/2-.08),.02,z*(d/2-.08),.04,.04,.04,.003]])}
  if(kind==='lounger'){let yb=.30,k=Math.round(d*.62/.085),z1=d/2;m.bar('frame',[-1,1].map(s=>[s*(w/2-.03),yb-.03,0,.045,.07,d-.02,.006]));m.bar('top',Array.from({length:k},(_,i)=>[0,yb+.014,z1-.05-(d*.62-.05)*(i+.5)/k,w-.02,.022,.068,.004]));let q=Math.round(d*.40/.085),a=.62;for(let i=0;i<q;i++){let u=(d*.40)*(i+.5)/q;m.tube('slat',[[-w/2+.02,yb+.02+Math.sin(a)*u,z1-d*.62-Math.cos(a)*u],[w/2-.02,yb+.02+Math.sin(a)*u,z1-d*.62-Math.cos(a)*u]],.026,'wood',m.col,4)}for(let x of [-1,1])m.tube('frame',[[x*(w/2-.09),yb+.0,z1-d*.62],[x*(w/2-.09),yb+Math.sin(a)*d*.40,z1-d*.62-Math.cos(a)*d*.40]],.018,'wood',m.col,4);for(let x of [-1,1])for(let z of [-1,1])m.square('leg',x*(w/2-.06),z*(d/2-.16),0,yb-.02,.05,.045)}
  if(kind==='picnic'){let th=h,tw=d*.46;m.bar('top',Array.from({length:5},(_,i)=>[0,th-.016,tw*((i+.5)/5-.5),w,.032,tw/5-.008,.005]));for(let s of [-1,1])m.bar('top',Array.from({length:2},(_,i)=>[0,.44,s*(d/2-.06-.13*i),w,.03,.12,.005]));for(let x of [-1,1]){m.bar('frame',[[x*(w/2-.22),.41,0,.04,.07,d-.04,.005],[x*(w/2-.22),th-.06,0,.04,.06,tw-.04,.005]]);for(let s of [-1,1])m.tube('leg',[[x*(w/2-.18),0,s*(d/2-.14)],[x*(w/2-.18),th-.05,s*tw*.24]],.034,'wood',m.col,4)}}
  if(kind==='tiers'){for(let i=0;i<n;i++){let dd=d/n,y=h*(i+1)/n;m.bar('board',Array.from({length:2},(_,j)=>[0,y-.010,d/2-dd*(i+.25+j*.5),w,.020,dd/2-.008,.003]));}for(let x of [-1,1]){m.tube('frame',[[x*(w/2-.03),0,d/2-.02],[x*(w/2-.03),h-.01,-d/2+.04]],.019,'wood',m.col,4);m.bar('frame',[[x*(w/2-.03),h/2-.01,-d/2+.025,.034,h-.02,.034,.004]]);for(let i=0;i<n;i++){let y=h*(i+1)/n-.03;m.bar('frame',[[x*(w/2-.03),y,(d/2-d/n*(i+.0)-.0-d/2+.03)/2,.022,.03,d-d/n*i-.03,.003]])}}}
 }
}
// the piece takes up exactly the size on its label (knobs and handles do not count) and stands on the floor
function craftTrue(list,zones,w,h,d){
 let lo=[9,9,9],hi=[-9,-9,-9];for(let {g,tex,part} of list)if(!/^(pull:|handle)/.test(part||'')&&!(tex==='metal'&&/^drawer/.test(part||''))){let p=g.attributes.position.array;for(let i=0;i<p.length;i++){let k=i%3;if(p[i]<lo[k])lo[k]=p[i];if(p[i]>hi[k])hi[k]=p[i]}}
 let want=[w,h,d],k=want.map((v,i)=>v/(hi[i]-lo[i])),b=[-(hi[0]+lo[0])/2,-lo[1],-(hi[2]+lo[2])/2]
 if(k.every(v=>Math.abs(v-1)<.002)&&b.every(v=>Math.abs(v)<.001))return
 for(let {g} of list){let p=g.attributes.position.array;for(let i=0;i<p.length;i++)p[i]=(p[i]+b[i%3])*k[i%3]}
 for(let z of zones){z[1]=(z[1]+b[0])*k[0];z[2]=(z[2]+b[0])*k[0];z[3]=(z[3]+b[1])*k[1];z[4]=(z[4]+b[1])*k[1];z[5]*=k[2]}
}
// Storage and tables are drawn again for every size, so boards, legs and handles keep their real thickness. Far from the size the
// design was made for (under half, over 2.2 times) the rest is stretched, as all other designs are
const sizeKey=p=>{let b=products[p.id],o='';if(b.make?.f==='slope'){let q=slopeOf(p),z=slopeOf(b);o=q.f+(q.f==='tri'||q.f==='box'?'':q.a)+q.s;if(o===z.f+(z.f==='tri'||z.f==='box'?'':z.a)+z.s)o=''}if(p.mk)o+=JSON.stringify(p.mk);return p.w===b.w&&p.d===b.d&&p.h===b.h?o?p.id+'/'+o:p.id:[p.id,p.w,p.d,p.h,...(o?[o]:[])].join()}
function builtOf(v){let p=products[v.id];if(v.mk?.l&&/^(chair|sofa|pouf)$/.test(p.make?.f))return {...p,mk:{l:v.mk.l},make:makeOf({id:v.id,mk:{l:v.mk.l}})};if(!/^(cabinet|table|rack|crate|slope)$/.test(p.make?.f))return p;let low=p.make.f==='crate'?.75:.5,near=k=>Math.max(p[k]*low,Math.min(p[k]*2.2,v[k]));let o=p.make.f==='slope'&&(v.sl||v.opt),mk=/^(slope|cabinet|table)$/.test(p.make.f)&&v.mk;return v.w===p.w&&v.d===p.d&&v.h===p.h&&!o&&!mk?p:{...p,...(mk?{mk,make:makeOf(v)}:{}),w:near('w'),d:near('d'),h:near('h'),...(o?{opt:v.opt||0,...(v.sl?{sl:v.sl}:{})}:{})}}
// built the first time it is needed; the last ninety are kept
function craftBuild(p){
 let key=sizeKey(p),old=craftBooks.get(key);if(old){craftBooks.delete(key);craftBooks.set(key,old);return old}
 let m=new Maker(p.color),{w,d,h}=p;craftFold[p.make.f](m,{...p.make,w:w/100,d:d/100,h:h/100,...(p.make.f==='slope'?{sl:slopeOf(p)}:{})});let list=m.done();craftTrue(list,m.zones,w/100,h/100,d/100);craftZones.set(key,m.zones);craftBooks.set(key,list)
 if(craftZones.size>900)craftZones.delete(craftZones.keys().next().value)
 if(craftBooks.size>110){let [k,gone]=craftBooks.entries().next().value;craftBooks.delete(k);gone.forEach(q=>q.g.dispose())}
 return list
}
// the colour a part has before anybody paints it
const craftTone=(v,k)=>products[v.id].make&&(isCad(v)?cadList(v):craftBuild(products[v.id])).find(q=>partKey(v.id,q)?.split(':')[0]===k.split(':')[0])?.col
// the door a person opens: hinged on the right, its pull on the left and within reach. -1 when there is none
const craftMain=new Map(),mainDoor=v=>{let p=products[v.id];if(!p.make)return mainLeaf[p.name]??0;let cad=isCad(v),key=cad?cadSpec(v).key:sizeKey(builtOf(v));if(craftMain.has(key))return craftMain.get(key)
 let box=new Map();for(let {g,part} of cad?cadList(v):craftBuild(builtOf(v))){if(!/^(door|pull):/.test(part||''))continue;g.computeBoundingBox();box.has(part)?box.get(part).union(g.boundingBox):box.set(part,g.boundingBox.clone())}
 let best=-1,far=9;for(let [k,a] of box){if(k[0]!=='d')continue;let n=+k.slice(5),b=box.get('pull:'+n),y=b&&(b.min.y+b.max.y)/2,w=a.max.x-a.min.x;if(!b||b.min.x+b.max.x>=a.min.x+a.max.x-.04||y<.25||y>1.6||w<.2||w>.75)continue;let e=Math.abs(y-1);if(e<far){far=e;best=n}}
 craftMain.set(key,best);return best}
const craftRows=v=>{if(!products[v.id].make)return [];let p=builtOf(v),k=sizeKey(p);if(!craftZones.has(k)){craftBooks.delete(k);craftBuild(p)}return craftZones.get(k)}
for(let p of products)if(p?.make)Object.defineProperty(meshes,p.name,{get:()=>craftBuild(p)});else if(p?.like!=null&&p.room===1)Object.defineProperty(meshes,p.name,{get:()=>meshes[products[p.like].name]})
const slopeText=v=>{let q=slopeOf(v),a=slopeAngle(v);return 'ทรง'+slopeForms.find(f=>f[0]===q.f)[1]+(a?' '+a+'°':'')+(q.f==='box'?'':q.s?' ด้านสูงอยู่ซ้าย':' ด้านสูงอยู่ขวา')}
