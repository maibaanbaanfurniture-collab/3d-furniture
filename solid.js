// What a piece really fills. Every piece is cut into upright columns, 2.5 cm on a side, each holding the stretches of height
// that are solid. With these a chair can still go under a desk and a lamp on a table, but no two things can share a place.
const cellSize=.025
function columnsOf(root,skip=()=>false){
 let box=new T.Box3(),list=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),inv=new T.Matrix4(),M=new T.Matrix4()
 root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert()
 root.traverse(m=>{
  if(!m.isMesh||m.isSkinnedMesh||m.userData.beam||m.userData.view||m.userData.resident&&!m.geometry.index||skip(m))return;for(let o=m;o&&o!==root.parent;o=o.parent)if(!o.visible&&o!==root)return
  let p=m.geometry.attributes.position;if(!p)return;M.multiplyMatrices(inv,m.matrixWorld);let I=m.geometry.index?.array,N=I?I.length:p.count,V=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(M);V.set([a.x,a.y,a.z],i*3)}
  for(let i=0;i<N;i++){let k=(I?I[i]:i)*3;a.set(V[k],V[k+1],V[k+2]);box.expandByPoint(a)}
  list.push([V,I,N,M.determinant()<0])
 })
 if(box.isEmpty())return null
 let q=cellSize,X0=box.min.x,Z0=box.min.z,nx=Math.max(1,Math.ceil((box.max.x-X0)/q)),nz=Math.max(1,Math.ceil((box.max.z-Z0)/q));if(!(nx*nz<=160000))return null
 let hits=new Array(nx*nz)
 for(let [V,I,N,flip] of list)for(let i=0;i<N;i+=3){
  let A=(I?I[i]:i)*3,B=(I?I[i+1]:i+1)*3,C=(I?I[i+2]:i+2)*3,ax=V[A],ay=V[A+1],az=V[A+2],bx=V[B],by=V[B+1],bz=V[B+2],cx=V[C],cy=V[C+1],cz=V[C+2],d=(bx-ax)*(cz-az)-(cx-ax)*(bz-az);if(Math.abs(d)<1e-9)continue
  let x0=Math.max(0,Math.ceil((Math.min(ax,bx,cx)-X0)/q-.5)),x1=Math.min(nx-1,Math.floor((Math.max(ax,bx,cx)-X0)/q-.5)),z0=Math.max(0,Math.ceil((Math.min(az,bz,cz)-Z0)/q-.5)),z1=Math.min(nz-1,Math.floor((Math.max(az,bz,cz)-Z0)/q-.5)),up=(d<0)!==flip
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){let X=X0+(x+.5)*q,Z=Z0+(z+.5)*q,u=((X-ax)*(cz-az)-(cx-ax)*(Z-az))/d,v=((bx-ax)*(Z-az)-(X-ax)*(bz-az))/d;if(u<0||v<0||u+v>1)continue;(hits[z*nx+x]??=[]).push([ay+u*(by-ay)+v*(cy-ay),up])}
 }
 // from the floor up: a face looking down opens a solid stretch, a face looking up closes it
 let cells=[]
 for(let k=0;k<hits.length;k++){let l=hits[k];if(!l)continue;l.sort((p,q)=>p[0]-q[0]||p[1]-q[1])
  let out=[],deep=0,from=0;for(let [y,up] of l){if(!up){if(!deep++)from=y}else if(deep>0){if(!--deep)out.push([from,y])}else{let last=out.at(-1);out.push([last?Math.max(last[1],y-.04):y<.3&&box.min.y>-.05?Math.max(0,box.min.y):y-.04,y])}}
  if(deep>0)out.push([from,Math.min(box.max.y,from+.03)])
  let m=[];for(let s of out){let e=m.at(-1);if(e&&s[0]<=e[1]+.012)e[1]=Math.max(e[1],s[1]);else m.push([...s])}
  if(m.length)cells.push({x:X0+(k%nx+.5)*q,z:Z0+(Math.floor(k/nx)+.5)*q,s:m})}
 let grid=new Array(nx*nz);for(let c of cells)grid[Math.floor((c.z-Z0)/q)*nx+Math.floor((c.x-X0)/q)]=c.s
 return {cells,grid,X0,Z0,nx,nz,box}
}
// the solid stretches of a piece at a place in the room; at = {x,y,z,deg}
function solidAt(k,at,x,z){let a=at.deg*Math.PI/180,c=Math.cos(a),n=Math.sin(a),dx=x-at.x,dz=z-at.z,i=Math.floor((dx*c-dz*n-k.X0)/cellSize),j=Math.floor((dx*n+dz*c-k.Z0)/cellSize);return i<0||j<0||i>=k.nx||j>=k.nz?null:k.grid[j*k.nx+i]}
// how many columns of A, standing at a, run into B standing at b; stops at the limit
function clash(A,a,B,b,limit=1,slack=.006){
 let ra=Math.hypot(Math.max(-A.box.min.x,A.box.max.x),Math.max(-A.box.min.z,A.box.max.z)),rb=Math.hypot(Math.max(-B.box.min.x,B.box.max.x),Math.max(-B.box.min.z,B.box.max.z));if(Math.hypot(a.x-b.x,a.z-b.z)>ra+rb)return 0
 if(a.y+A.box.min.y>b.y+B.box.max.y||b.y+B.box.min.y>a.y+A.box.max.y)return 0
 let t=a.deg*Math.PI/180,c=Math.cos(t),n=Math.sin(t),hit=0
 // seen from A, only a window can touch B
 let u=(b.deg-a.deg)*Math.PI/180,e=Math.cos(u),f=Math.sin(u),dx=b.x-a.x,dz=b.z-a.z,ox=dx*c-dz*n,oz=dx*n+dz*c,X0=1e9,X1=-1e9,Z0=1e9,Z1=-1e9
 for(let x of [B.box.min.x,B.box.max.x])for(let z of [B.box.min.z,B.box.max.z]){let X=ox+x*e+z*f,Z=oz-x*f+z*e;X0=Math.min(X0,X);X1=Math.max(X1,X);Z0=Math.min(Z0,Z);Z1=Math.max(Z1,Z)}
 let i0=Math.max(0,Math.floor((X0-A.X0)/cellSize)),i1=Math.min(A.nx-1,Math.floor((X1-A.X0)/cellSize)),j0=Math.max(0,Math.floor((Z0-A.Z0)/cellSize)),j1=Math.min(A.nz-1,Math.floor((Z1-A.Z0)/cellSize))
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){let own=A.grid[j*A.nx+i];if(!own)continue;let qx=A.X0+(i+.5)*cellSize,qz=A.Z0+(j+.5)*cellSize,s=solidAt(B,b,a.x+qx*c+qz*n,a.z-qx*n+qz*c);if(!s)continue
  search:for(let [l,h] of own)for(let [L,H] of s)if(l+a.y+slack<H+b.y&&L+b.y+slack<h+a.y){if(++hit>=limit)return hit;break search}}
 return hit
}
