// Boards that lie on each other in one plane flicker: the graphics card cannot tell which of the two is in front. Wherever two faces of
// a piece look the same way from the same plane and cover each other, the smaller one is taken back by a third of a millimetre, a third
// one by two. Nothing else changes: sizes, joints and the cut list are those of the drawing (takeOff in price.js looks at that one).
const flushStep=.00035,flushIds=new WeakMap(),flushFaces=new WeakMap(),flushMade=new Map(),flushCopies=new WeakMap();let flushNo=0,flushOff=false
const flushId=a=>{let n=flushIds.get(a);if(!n)flushIds.set(a,n=++flushNo);return n}
// the flat faces of every board in a mesh: normal, place, area, outline box and corners. M: where the mesh sits in the piece
function facesOf(g,M){
 let P=g.attributes.position,I=g.index?.array;if(!I)return [];let kept=!M&&flushFaces.get(P);if(kept)return kept
 let l=asmLoose.get(g);if(!l)asmLoose.set(g,l=loose([{g,part:'',tex:'wood'}]));if(!l.length)return []
 let of=l[0].of,n=P.count,X=new Float64Array(n*3),e=M?.elements,by=new Map(),out=[];for(let i=0;i<n;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(e){X[i*3]=e[0]*x+e[4]*y+e[8]*z+e[12];X[i*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];X[i*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}else{X[i*3]=x;X[i*3+1]=y;X[i*3+2]=z}}
 for(let t=0;t<I.length;t+=3){
  let a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=X[b]-X[a],uy=X[b+1]-X[a+1],uz=X[b+2]-X[a+2],wx=X[c]-X[a],wy=X[c+1]-X[a+1],wz=X[c+2]-X[a+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,A=Math.hypot(nx,ny,nz);if(A<4e-6)continue
  nx/=A;ny/=A;nz/=A;let q=Math.round(nx*40)+','+Math.round(ny*40)+','+Math.round(nz*40),k=of[I[t]]+'|'+q,d=nx*X[a]+ny*X[a+1]+nz*X[a+2],r=by.get(k);if(!r)by.set(k,r=[]);let f=r.find(f=>Math.abs(f.d-d)<.00012);if(!f)r.push(f={q,n:[nx,ny,nz],d,A:0,lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9],at:new Set()})
  f.A+=A/2;for(let v of [a,b,c]){f.at.add(v/3);for(let h=0;h<3;h++){let x=X[v+h];if(x<f.lo[h])f.lo[h]=x;if(x>f.hi[h])f.hi[h]=x}}}
 for(let r of by.values())for(let f of r)if(f.A>1e-4)out.push(f);if(!M)flushFaces.set(P,out);return out
}
function settleFaces(root,apart){ // apart: leaves that move on their own are only compared with themselves
 if(flushOff||!renderer)return root;let list=[],sig=apart?'a':'b'
 let walk=(o,M,box)=>{for(let m of o.children){if(!m.visible||m.userData.beam||m.userData.scenery||m.userData.view||typeof m.userData.fx==='number')continue;if(m.matrixAutoUpdate)m.updateMatrix();let own=m.matrix.elements.every((x,i)=>x===(i%5?0:1))?M:M?M.clone().multiply(m.matrix):m.matrix.clone()
  if(m.isMesh){if(m.geometry?.index&&m.geometry.attributes.position&&m.userData.tex!=='glow'){list.push({m,M:own,box});sig+=';'+flushId(m.geometry.attributes.position)+(own?'@'+own.elements.map(x=>x.toFixed(4)).join():'')+(box?'#'+box:'')}}else if(m.isGroup)apart?walk(m,null,(box||'')+list.length+'.'):walk(m,own,box)}}
 walk(root,null,'');if(!list.length)return root
 let made=flushMade.get(sig);if(made){flushMade.delete(sig);flushMade.set(sig,made)}else{
  made=new Array(list.length).fill(null);let bins=new Map();list.forEach((e,i)=>{for(let f of facesOf(e.m.geometry,e.M)){let k=e.box+'|'+f.q;(bins.get(k)||bins.set(k,[]).get(k)).push({f,i})}})
  for(let l of bins.values()){if(l.length<2)continue;l.sort((a,b)=>a.f.d-b.f.d);let near=new Map(),add=(a,b)=>(near.get(a)||near.set(a,[]).get(a)).push(b)
   for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length&&l[j].f.d-l[i].f.d<.0003;j++){let a=l[i].f,b=l[j].f,[x,y,z]=a.n.map(Math.abs),[p,q]=x>=y&&x>=z?[1,2]:y>=z?[0,2]:[0,1],w=Math.min(a.hi[p],b.hi[p])-Math.max(a.lo[p],b.lo[p]),h=Math.min(a.hi[q],b.hi[q])-Math.max(a.lo[q],b.lo[q]);if(w>.0008&&h>.0008&&w*h>4e-5){add(l[i],l[j]);add(l[j],l[i])}}
   if(!near.size)continue;let done=new Map();for(let e of [...near.keys()].sort((a,b)=>b.f.A-a.f.A||a.i-b.i||a.f.lo[0]-b.f.lo[0]||a.f.lo[1]-b.f.lo[1])){let to=e.f.d,on=near.get(e).map(o=>done.get(o)).filter(d=>d!==undefined).sort((a,b)=>b-a);for(let d of on)if(Math.abs(d-to)<flushStep*.9)to=d-flushStep;done.set(e,to);if(to!==e.f.d)(made[e.i]??=[]).push([e.f,to-e.f.d])}}
  made=made.map((l,i)=>{if(!l)return null;let {m,M}=list[i],P=m.geometry.attributes.position,out=new Float32Array(P.count*3),L=M&&new T.Matrix3().setFromMatrix4(M).invert(),v=new T.Vector3();for(let k=0;k<P.count;k++){out[k*3]=P.getX(k);out[k*3+1]=P.getY(k);out[k*3+2]=P.getZ(k)}
   for(let [f,n] of l){v.set(...f.n).multiplyScalar(n);if(L)v.applyMatrix3(L);for(let k of f.at){out[k*3]+=v.x;out[k*3+1]+=v.y;out[k*3+2]+=v.z}}return new T.BufferAttribute(out,3)})
  if(flushMade.size>420)flushMade.delete(flushMade.keys().next().value);flushMade.set(sig,made)}
 made.forEach((P,i)=>{if(!P)return;let {m}=list[i],g=m.geometry,own=flushCopies.get(g);if(!own)flushCopies.set(g,own=new Map());let c=own.get(P)
  if(!c){c=new T.BufferGeometry();for(let k in g.attributes)c.setAttribute(k,g.attributes[k]);c.setIndex(g.index);c.setAttribute('position',P);if(asmLoose.has(g))asmLoose.set(c,asmLoose.get(g));if(own.size>6)own.delete(own.keys().next().value);own.set(P,c)}m.geometry=c})
 return root
}
