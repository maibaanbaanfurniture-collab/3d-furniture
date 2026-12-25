// Real blades of grass on the lawn floors of a customer's room. They stand on the painted floor (floors.js) and take their colour,
// shadows and lamp light from the very spot they grow on. Where a slab, a rug or the foot of a piece touches the ground no
// blade is drawn, so nothing grows through the furniture. Browsers without a graphics card see the painted lawn only.
let growTurf=()=>null
;(()=>{
const lite=matchMedia('(max-width:760px),(pointer:coarse)').matches
// height of the blades in metres, how much they differ, how far they lean, distance between two tufts
const sorts={30:{h:.035,odd:.42,lean:.75,gap:.040},31:{h:.024,odd:.22,lean:.6,gap:.036},32:{h:.019,odd:.14,lean:.4,gap:.032},33:{h:.031,odd:.42,lean:.75,gap:.038}}
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,R=(a,b)=>a+(b-a)*rnd()
function tuft(o){
 let P=[],C=[],G=[],I=[],n=lite?7:9
 for(let i=0;i<n;i++){
  let t=i*2.4+R(-.4,.4),q=Math.sqrt((i+.5)/n)*o.gap*.82,x=Math.cos(t)*q,z=Math.sin(t)*q,h=o.h*R(1-o.odd,1+o.odd*.6),a=R(0,6.283),l=Math.sin(R(.15,1)*o.lean)*h,w=R(.0021,.0032),u=Math.cos(a),v=Math.sin(a),k=P.length/3,f=R(.86,1.14)
  // root, middle, tip; the blade is turned across its own lean so that it shows its flat side from above
  for(let [y,s,wide,c] of [[0,0,1,.42],[.55,.30,.82,.92],[1,1,0,1.42]])for(let e of wide?[-1,1]:[0]){P.push(x+u*l*s-v*w*wide*e,h*y*(1-.18*s),z+v*l*s+u*w*wide*e);C.push(c*f,c*f*(1+.05*y),c*f*(1-.10*y));G.push(x,z)}
  I.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('root',new T.Float32BufferAttribute(G,2));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(P.length/3*2).fill(0),2));g.setIndex(I);return g
}
growTurf=(scene,v,shape,plate,own)=>{
 let o=sorts[v.pattern];if(!renderer||!o)return null
 let most=lite?5200:15000,gap=Math.max(o.gap,Math.sqrt(shape.area/most)),wide=Math.min(1.7,gap/o.gap);if(gap>.115)return null // halls are seen from far away
 seed=5;let g=own(tuft(o)),at=[]
 for(let z=-v.d/2;z<v.d/2;z+=gap)for(let x=-v.w/2;x<v.w/2;x+=gap){let a=x+gap*R(.1,.9),b=z+gap*R(.1,.9);if(shape.inside(a,b,.02))at.push([a,b])}
 if(!at.length)return null
 // places that are kept free, seen from above
 let N=q=>Math.max(8,Math.min(320,Math.round(q/.025))),nx=N(v.w),nz=N(v.d),base=new Uint8Array(nx*nz),bits=new Uint8Array(nx*nz),px=nx/v.w,pz=nz/v.d
 if(v.pattern===33){let [a,j]=lawnStone,q=a+j,on=t=>{t=((t%q)+q)%q;return t>j/2-.002&&t<j/2+a+.002};for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)if(on((i+.5)/px)&&on((k+.5)/pz))base[k*nx+i]=255}
 bits.set(base);let cut=own(new T.DataTexture(bits,nx,nz,T.RedFormat,T.UnsignedByteType));cut.minFilter=cut.magFilter=T.NearestFilter;cut.unpackAlignment=1;cut.needsUpdate=true
 let m=own(new T.MeshBasicMaterial({map:plate,vertexColors:true,side:T.DoubleSide})),size=new T.Vector2(v.w,v.d)
 m.userData.lawn=true
 m.onBeforeCompile=function(s){
  T.MeshBasicMaterial.prototype.onBeforeCompile.call(this,s);s.uniforms.turfCut={value:cut};s.uniforms.turfSize={value:size}
  s.vertexShader='attribute vec2 root;uniform sampler2D turfCut;uniform vec2 turfSize;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vec2 turfAt=(instanceMatrix*vec4(root.x,0.,root.y,1.)).xz/turfSize+.5;vMapUv=vec2(turfAt.x,1.-turfAt.y);
if(turfAt.x<.0015||turfAt.y<.0015||turfAt.x>.9985||turfAt.y>.9985||texture2D(turfCut,turfAt).r>.5)transformed=vec3(root.x,-.05,root.y);`).replace('#include <project_vertex>','#include <project_vertex>\n').replace(/vSunW=\(modelMatrix\*[^;]*;/,q=>q+'vSunW.y=.003;')
  s.fragmentShader=s.fragmentShader.replace('normalize(cross(dFdx(vSunW),dFdy(vSunW)))','vec3(0.,1.,0.)')
 }
 m.customProgramCacheKey=()=>'turf'
 let mesh=own(new T.InstancedMesh(g,m,at.length)),M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),S=new T.Vector3(),up=new T.Vector3(0,1,0)
 at.forEach(([x,z],i)=>mesh.setMatrixAt(i,M.compose(P.set(x,0,z),Q.setFromAxisAngle(up,R(0,6.283)),S.set(wide,R(.84,1.14)*Math.min(1.25,wide),wide))))
 mesh.frustumCulled=false;mesh.userData.beam=mesh.userData.view=true;mesh.raycast=()=>{};scene.add(mesh)
 // what stands on the ground now. Only the lowest three centimetres of a piece matter
 let known=new WeakMap(),last='',a=new T.Vector3()
 function feet(root,sig){let g=root.children[0]||root,q=known.get(g);if(!q||q.sig!==sig){let k=columnsOf(root),l=[];if(k)for(let c of k.cells)if(c.s[0][0]<.03)l.push(c.x,c.s[0][0],c.z);q={sig,l};known.set(g,q)}return q.l}
 return {mesh,step(){
  let items=scene.userData.items,list=items?[...items.values()].map(t=>[t.root,JSON.stringify([t.rec.v.w,t.rec.v.d,t.rec.v.h,t.rec.v.box,t.rec.v.add,t.rec.v.head])]):scene.children.filter(q=>q.userData.stock).map(q=>[q,''])
  list=list.filter(([r])=>r.visible&&r.position.y<.03)
  let now=list.map(([r,s])=>[r.uuid,r.children[0]?.uuid,r.position.x.toFixed(3),r.position.y.toFixed(3),r.position.z.toFixed(3),r.rotation.y.toFixed(3),s].join()).join('|');if(now===last)return;last=now
  bits.set(base)
  for(let [r,s] of list){r.updateMatrixWorld(true);let l=feet(r,s);for(let i=0;i<l.length;i+=3){a.set(l[i],l[i+1],l[i+2]).applyMatrix4(r.matrixWorld);if(a.y>.026)continue;let x=Math.floor((a.x+v.w/2)*px),z=Math.floor((a.z+v.d/2)*pz);for(let p=0;p<2;p++)for(let q=0;q<2;q++)if(x+p>=0&&z+q>=0&&x+p<nx&&z+q<nz)bits[(z+q)*nx+x+p]=255}}
  cut.needsUpdate=true
 }}
}
})()
