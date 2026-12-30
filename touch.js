// What a body may not go into. Every piece of furniture is filled with small cells in its own directions: its skin is drawn into
// them, then air runs in from outside. What the air does not reach is solid, so a closed cabinet is full and an open shelf is not.
const touchCell=.04
function solidCells(it,open){
 let r=it.rec,g=it.root.children[0],sig=[r.v.w,r.v.d,r.v.h,r.v.id,g?.uuid].join(),key=open?'cells1':'cells0';if(it[key]?.sig===sig)return it[key].grid
 // with its door open the door is gone and the inside is room
 let was=open?open.k():0;if(open)open.move(1)
 let grid=null,inv=new T.Matrix4(),m4=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),p=new T.Vector3(),tris=[],box=new T.Box3()
 it.root.updateWorldMatrix(true,true);inv.copy(it.root.matrixWorld).invert()
 it.root.traverse(m=>{if(!m.isMesh||m.isSkinnedMesh||m.userData.beam||m.userData.view||m.userData.deco||open?.parts.includes(m))return;for(let o=m;o&&o!==it.root.parent;o=o.parent)if(!o.visible&&o!==it.root)return
  let P=m.geometry.attributes.position;if(!P)return;let I=m.geometry.index?.array,n=I?I.length:P.count;m4.multiplyMatrices(inv,m.matrixWorld);for(let i=0;i<n;i+=3){let t=[0,1,2].map(j=>p.fromBufferAttribute(P,I?I[i+j]:i+j).applyMatrix4(m4).toArray());tris.push(t);for(let q of t)box.expandByPoint(p.set(...q))}})
 if(open)open.move(was)
 if(tris.length&&box.max.y-box.min.y>.05){
  let s=touchCell,o=[box.min.x-1.5*s,box.min.y-1.5*s,box.min.z-1.5*s],n=[0,1,2].map(k=>Math.min(160,Math.ceil((box.max.toArray()[k]-o[k])/s)+2)),N=n[0]*n[1]*n[2],A=new Uint8Array(N),at=(x,y,z)=>((Math.floor((y-o[1])/s))*n[2]+Math.floor((z-o[2])/s))*n[0]+Math.floor((x-o[0])/s)
  for(let [u,v,w] of tris){a.set(...u);b.set(...v);c.set(...w);let l=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a)),k=Math.max(1,Math.ceil(l/(s*.7)));for(let i=0;i<=k;i++)for(let j=0;j<=k-i;j++){let e=i/k,f=j/k,h=1-e-f,q=at(a.x*h+b.x*e+c.x*f,a.y*h+b.y*e+c.y*f,a.z*h+b.z*e+c.z*f);if(q>=0&&q<N)A[q]=1}}
  let todo=[0];A[0]=2;while(todo.length){let q=todo.pop(),x=q%n[0],y=Math.floor(q/n[0]/n[2]),z=Math.floor(q/n[0])%n[2];for(let [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){let X=x+dx,Y=y+dy,Z=z+dz;if(X<0||Y<0||Z<0||X>=n[0]||Y>=n[1]||Z>=n[2])continue;let k=(Y*n[2]+Z)*n[0]+X;if(!A[k]){A[k]=2;todo.push(k)}}}
  for(let i=0;i<N;i++)A[i]=A[i]===2?0:1
  grid={A,n,o,s,far:Math.max(...['x','z'].flatMap(k=>[Math.abs(box.min[k]),Math.abs(box.max[k])]))*1.42,has(x,y,z){let i=Math.floor((x-o[0])/s),j=Math.floor((y-o[1])/s),k=Math.floor((z-o[2])/s);return i>=0&&j>=0&&k>=0&&i<n[0]&&j<n[1]&&k<n[2]&&A[(j*n[2]+k)*n[0]+i]===1}}
 }
 it[key]={sig,grid};return grid
}
// a few points of the body on every bone, a little under the skin, so that touching is no harm and going in is
function bodyPoints(skin,K){
 let out=[];for(let n of ['hip','spine','head','thigh-1','thigh1','calf-1','calf1','arm-1','arm1','fore-1','fore1']){
  let S=skin[n];if(!S?.length)continue;let l=new Map(),cell=n==='spine'||n==='hip'||n==='head'?.075:.065
  for(let i=0;i<S.length;i+=3){let k=[0,1,2].map(j=>Math.round(S[i+j]/cell)).join();let q=l.get(k);if(!q)l.set(k,q=[0,0,0,0]);for(let j=0;j<3;j++)q[j]+=S[i+j];q[3]++}
  let P=[...l.values()].filter(q=>q[3]>1).map(q=>[q[0]/q[3],q[1]/q[3],q[2]/q[3]]),deep=/arm|fore/.test(n)?.026:.034
  for(let p of P){let same=P.filter(q=>Math.abs(q[1]-p[1])<cell*.9),cx=0,cz=0;for(let q of same){cx+=q[0]/same.length;cz+=q[2]/same.length}let dx=p[0]-cx,dz=p[2]-cz,d=Math.hypot(dx,dz)||1,k=Math.max(0,d-deep)/d;out.push({n,p:new T.Vector3(cx+dx*k,p[1],cz+dz*k)})}}
 return out
}
