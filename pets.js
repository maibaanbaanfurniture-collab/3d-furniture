// The dog and the cat: sculpted by tools/pets/sculpt.py, moved here. Metres, looking along +z, standing on y=0.
// A shape is a short list of numbers (petShapes); legs are solved so that the paws stay where they are put.
let petPath='models/pets/'
const petKinds={dog:{label:'น้องหมา',pace:.62,stride:.21,lift:.045,room:.17,jump:.30},cat:{label:'แมวเปอร์เซีย',pace:.50,stride:.15,lift:.030,room:.12,jump:.80}}
const petStill={y:0,pitch:0,bend:0,fz:0,fy:0,fp:0,rz:0,ry:0,rp:0,neck:0,turn:0,head:0,roll:0,t1:0,t2:0,t3:0,wag:0,shut:0}
const petShapes={
 dog:{stand:{neck:.26,head:-.10},sit:{y:-.183,pitch:-.72,fz:-.012,rz:.055,ry:-.066,rp:-.98,neck:.40,head:.26},lie:{y:-.222,pitch:-.075,fz:.105,fy:-.022,fp:-.55,rz:.030,ry:-.066,rp:-.98,neck:-.10,head:.12},
  nap:{y:-.224,pitch:-.05,fz:.105,fy:-.022,fp:-.55,rz:.030,ry:-.066,rp:-.98,neck:.78,head:-.42,shut:1},eat:{pitch:.10,y:-.01,neck:1.02,head:.02},up:{y:-.035,pitch:-.98,rz:.05,fz:-.02,fy:.30,fp:-1.1,neck:.35,head:.45}},
 cat:{stand:{neck:.06},sit:{y:-.128,pitch:-.86,fz:-.020,rz:.044,ry:-.044,rp:-.98,neck:.52,head:.30,t1:.06,t2:-.52,t3:-.42},lie:{y:-.146,pitch:-.05,fz:.060,fy:-.014,fp:-.55,rz:.022,ry:-.044,rp:-.98,neck:-.12,head:.12,t1:-.78,t2:-.52,t3:-.18},
  nap:{y:-.147,pitch:-.03,fz:.052,fy:-.014,fp:-.55,rz:.022,ry:-.044,rp:-.98,neck:.62,head:-.30,shut:1,t1:-.78,t2:-.52,t3:-.18},eat:{pitch:.10,y:-.008,neck:.92,head:.05,t1:-.5},up:{y:-.020,pitch:-1.02,rz:.035,fz:-.012,fy:.215,fp:-1.1,neck:.35,head:.40,t1:-.9}}
}
const petLoads={},petFur={}
function furMap(){ // short hairs, as light and dark strokes
 if(petFur.map)return petFur.map
 let c=document.createElement('canvas');c.width=c.height=256;let x=c.getContext('2d'),r=n=>{let v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};x.fillStyle='#f1f1f1';x.fillRect(0,0,256,256);x.lineWidth=1.1
 for(let i=0;i<5200;i++){let a=r(i)*256,b=r(i+.3)*256,l=9+r(i+.6)*14,k=(r(i+.8)-.5)*5;x.strokeStyle=r(i+.1)<.5?'#ffffff66':'#8a8a8a26';for(let d of [-256,0,256]){x.beginPath();x.moveTo(a+k,b+d);x.lineTo(a,b+l+d);x.stroke()}}
 let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return petFur.map=t
}
async function petFile(k){
  let r=await fetch(petPath+k+'.bin'+modelsV);if(!r.ok)throw Error(k)
  let bin=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n0=new DataView(bin).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,n0))),at=4+n0,{n}=head
  let p=new Uint16Array(bin,at,n*3),P=new Float32Array(n*3),U=new Float32Array(n*2);for(let i=0;i<n*3;i++)P[i]=head.lo[i%3]+p[i]/65535*head.size[i%3];at+=n*6;at+=(4-at%4)%4
  for(let i=0;i<n;i++){U[i*2]=(P[i*3+2]*.8+Math.abs(P[i*3])*1.3)*9;U[i*2+1]=(P[i*3+1]+P[i*3+2]*.6)*6}
  let N8=new Int8Array(bin,at,n*4),N=new Float32Array(n*3);for(let i=0;i<n;i++)for(let q=0;q<3;q++)N[i*3+q]=N8[i*4+q]/127;at+=n*4
  let c8=new Uint8Array(bin,at,n*4),C=new Float32Array(n*3),L=new Float32Array(n);for(let i=0;i<n;i++){for(let q=0;q<3;q++)C[i*3+q]=(c8[i*4+q]/255)**2;L[i]=c8[i*4+3]/255}at+=n*4
  let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('hair',new T.BufferAttribute(L,1))
  g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(bin,at,n*4),4));at+=n*4;let w8=new Uint8Array(bin,at,n*4),W=new Float32Array(n*4);for(let i=0;i<n*4;i++)W[i]=w8[i]/255;g.setAttribute('skinWeight',new T.BufferAttribute(W,4));at+=n*4
  g.setIndex(new T.BufferAttribute(new Uint32Array(bin,at,head.i),1));return {g,head}
}
function loadPet(k){
 return petLoads[k]??=(async()=>{
  let [{g,head},long]=await Promise.all([petFile(k),k==='cat'?petFile('catfur').then(q=>q.g).catch(()=>null):null]);g.addGroup(0,head.skin,0);g.addGroup(head.skin,head.i-head.skin,1)
  let fur=furMap(),coat=new T.MeshStandardMaterial({vertexColors:true,map:renderer?fur:null,bumpMap:renderer?fur:null,bumpScale:.9,roughness:.88}),wet=new T.MeshStandardMaterial({vertexColors:true,roughness:.12})
  return {kind:k,g,mats:[coat,wet],long:long&&renderer?{g:long,mats:longHair()}:null,...head}
 })().catch(e=>{delete petLoads[k];throw e})
}
// Long hair: the skin drawn again and again, a little further out each time, and every layer keeps only the hairs that reach it.
// They hang a little, lie towards the tail and are darker at the root
function longHair(){
 if(petFur.long)return petFur.long
 let S=256,d=new Uint8Array(S*S*4),r=n=>{let v=Math.sin(n*91.7+3.1)*43758.5453;return v-Math.floor(v)},N=matchMedia('(pointer:coarse)').matches?9:16
 for(let i=0;i<S*S;i++){d[i*4]=r(i)*255;d[i*4+1]=r(i+.37)*255;d[i*4+2]=r(i+.71)*255;d[i*4+3]=255}
 let t=new T.DataTexture(d,S,S);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;petFur.seeds=t
 return petFur.long=Array.from({length:N},(_,i)=>{
  let m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),h=(i+1)/N,proto=T.MeshStandardMaterial.prototype
  m.onBeforeCompile=function(s,q){
   proto.onBeforeCompile.call(this,s,q);s.uniforms.seeds={value:t};s.uniforms.layer={value:h}
   s.vertexShader='attribute float hair;uniform float layer;varying vec3 vHair;varying vec3 vRest;varying vec3 vFlat;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat hl=hair*.043;vHair=vec3(hair,layer,0.);vRest=position;vFlat=abs(normal);vec3 way=normalize(normal+vec3(0.,-.55,-.42)*layer);transformed+=mix(normal,way,.8)*hl*layer;')
   s.fragmentShader='uniform sampler2D seeds;uniform float layer;varying vec3 vHair;varying vec3 vRest;varying vec3 vFlat;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(vHair.x<.045)discard;
 vec3 wf=pow(vFlat,vec3(4.));wf/=wf.x+wf.y+wf.z;vec2 at=wf.x>.5?vRest.zy:wf.y>.5?vRest.xz:vRest.xy;
 float fine=texture2D(seeds,at*3.4).r,lock=texture2D(seeds,at*.62+.3).g;
 float tall=fine*.72+lock*.42;if(tall<layer*(.94)+.06)discard;
 diffuseColor.rgb*=mix(.60,1.10,smoothstep(0.,.85,layer))*(.88+.24*lock);`)
  }
  m.customProgramCacheKey=()=>'longhair';return m
 })
}
// a body of its own, with pose(shape)
function petBody(M){
 let bones={},J=M.joints,at=b=>J[b][1],root=new T.Group(),order=M.names.map(b=>{let q=new T.Bone();bones[b]=q;return q})
 for(let b of M.names){let [par,p]=J[b],o=par?at(par):[0,0,0];bones[b].position.set(p[0]-o[0],p[1]-o[1],p[2]-o[2]);if(par)bones[par].add(bones[b])}
 let mesh=new T.SkinnedMesh(M.g,M.mats);root.add(mesh);mesh.add(bones.root);mesh.updateMatrixWorld(true);let rig=new T.Skeleton(order);mesh.bind(rig,new T.Matrix4());softSkin(mesh,rig);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;mesh.userData.resident=true;root.userData.person=true
 if(M.long)for(let m of M.long.mats){let q=new T.SkinnedMesh(M.long.g,m);q.bind(rig,new T.Matrix4());q.frustumCulled=false;q.receiveShadow=true;q.userData.resident=true;root.add(q)}
 let ang=(a,b)=>Math.atan2(b[2]-a[2],a[1]-b[1]),len=(a,b)=>Math.hypot(b[2]-a[2],b[1]-a[1]),legs=[]
 for(let s of ['R','L'])for(let q of ['f','r']){let A=at(q+'u'+s),B=at(q+'l'+s),C=at(q+'f'+s);legs.push({s:s==='L'?1:-1,q,u:bones[q+'u'+s],l:bones[q+'l'+s],f:bones[q+'f'+s],A,C,l1:len(A,B),l2:len(B,C),r1:ang(A,B),r2:ang(B,C),way:q==='f'?-1:1})}
 let R0=at('root'),C0=at('chest'),turn=(y,z,t)=>[y*Math.cos(t)-z*Math.sin(t),y*Math.sin(t)+z*Math.cos(t)]
 // step: how far each paw is moved, by leg: [z,y,foot]
 function pose(o,step){
  let y=R0[1]+o.y,z=R0[2],t0=o.pitch,t1=t0+o.bend;bones.root.position.set(o.side||0,y,z);bones.root.rotation.set(t0,0,o.lean||0);bones.chest.rotation.set(o.bend,o.twist||0,0)
  bones.neck.rotation.set(o.neck*.6,o.turn*.45,0);bones.head.rotation.set(o.neck*.4+o.head,o.turn*.55,o.roll);bones.tail1.rotation.set(o.t1,o.wag*.6,0);bones.tail2.rotation.set(o.t2,o.wag*.7,0);bones.tail3.rotation.set(o.t3,o.wag*.8,0)
  let [cy,cz]=turn(C0[1]-R0[1],C0[2]-R0[2],t0)
  legs.forEach((L,i)=>{
   let front=L.q==='f',[a,b]=front?turn(L.A[1]-C0[1],L.A[2]-C0[2],t1):turn(L.A[1]-R0[1],L.A[2]-R0[2],t0),ay=y+a+(front?cy:0),az=z+b+(front?cz:0),st=step?step[i]:[0,0,0]
   let ty=L.C[1]+(front?o.fy:o.ry)+st[1],tz=L.C[2]+(front?o.fz:o.rz)+st[0],dy=ty-ay,dz=tz-az,d=Math.max(Math.abs(L.l1-L.l2)+.004,Math.min(L.l1+L.l2-.0015,Math.hypot(dy,dz))),base=Math.atan2(dz,-dy)
   let g1=base+L.way*Math.acos(Math.max(-1,Math.min(1,(L.l1*L.l1+d*d-L.l2*L.l2)/(2*L.l1*d)))),ey=ay-L.l1*Math.cos(g1),ez=az+L.l1*Math.sin(g1),cy2=ay-d*Math.cos(base),cz2=az+d*Math.sin(base),g2=Math.atan2(cz2-ez,ey-cy2)
   let h1=L.r1-g1,h2=L.r2-g2,foot=(front?o.fp:o.rp)+st[2];L.u.rotation.x=h1-(front?t1:t0);L.l.rotation.x=h2-h1;L.f.rotation.x=foot-h2;L.u.rotation.z=0
  })
 }
 pose(petStill);return {root,mesh,bones,rig,pose,legs,M}
}
// four paws one after the other: a walk. f runs from 0 to 1 per stride, k is how much of a stride
function petGait(P,f,k){let on=.64,first={R:{f:.75,r:.5},L:{f:.25,r:0}};return P.legs.map(L=>{let t=(f+first[L.s>0?'L':'R'][L.q])%1,s=petKinds[P.M.kind].stride*k,z,y=0,p=0;if(t<on)z=s*(.5-t/on);else{let u=(t-on)/(1-on),e=u*u*(3-2*u);z=s*(-.5+e);y=petKinds[P.M.kind].lift*Math.sin(Math.PI*u)*k;p=Math.sin(Math.PI*u)*.75*k*(1-u*.6)}return [z,y,p]})}
// ---- what a pet can do with a piece from the pet room. A plan is: where to stand, the way in (each point is walked to or, with
// hop, jumped to), and the shape at the end. Metres on the floor plan of the piece, front +z; null when the piece is not for pets
function petPlan(v,who){
 let p=products[v.id],m=p.make;if(p.room!==12||m?.f!=='pet')return null
 let W=p.w/100,D=p.d/100,H=p.h/100,F=D/2+(who==='dog'?.30:.22),cat=who==='cat',k=m.kind,end=(x,z,y,o={})=>({from:[x,F],way:[{x,z,y,...(o.hop?{hop:1}:{})}],do:'nap',verb:'nap',...o})
 if(k==='kennel'){if(cat!==(p.kind==='บ้านแมว'))return null;let l=m.lift??.05,por=m.porch||0,x=m.doors===2?-W*.235:0;return end(x,Math.max(-D/2+(cat?.21:.29),D/2-por-(cat?.215:.375)),l+.055,{do:'lie'})}
 if(k==='barrel')return cat?null:end(0,.05,.17,{do:'lie',hop:1})
 if(k==='wedge')return cat?null:end(0,.05,.075,{do:'lie'})
 if(k==='cube')return cat?H>.95?end(0,-.02,(m.legs?.12:0)+.055,{do:'lie'}):end(0,0,H-.004,{hop:1}):null
 if(k==='loft')return cat?end(-W*.15,-.02,.085,{do:'lie'}):null
 if(k==='dentable')return cat?end(0,-.02,(m.legs&&m.legs!=='none'?.10:.02)+.055,{do:'lie'}):null
 if(k==='hammock')return cat?end(-.02,0,H*.68-.018,{hop:1,yaw:1.45}):null
 if(k==='runwheel'){let R=Math.min(W/2,(H-.05)/2)-.004;return cat?{...end(0,0,H-2*R+.018,{hop:1,yaw:1.35}),do:'sit',verb:'climb'}:null}
 if(k==='igloo')return cat?end(0,-.03,.085,{do:'lie'}):null
 if(k==='minibed'){let wide=W>D*1.15;return end(wide?(cat?-.03:-.07):0,.02,.19,{hop:1,yaw:wide?1.35:0})}
 if(cat&&k==='nestbench')return end(-W/2+W/(m.n||2)*.5,-.02,(m.legs==='plinth'?.03:m.lift??.10)+.055,{do:'lie'})
 if(cat&&k==='blocks')return end(-W/2+W/(m.nx||2)*.5,-.02,.085,{do:'lie'})
 if(cat&&k==='petcab')return end(-W/4,-.02,(m.bh??.12)+.055,{do:'lie'})
 if(cat&&k==='tentscratch')return end(0,-.02,.05,{do:'lie'})
 if(cat&&k==='twinpost')return {from:[-W/2+W/(m.n||2)*.5,D/2+.13],way:[],do:'scratch',verb:'scratch'}
 if(k==='petbed'){if(!cat&&(m.style==='round'||m.style==='bunk'))return null;let wide=W>D*1.15,y={box:.066+Math.min(.09,H*.4)-.012,round:.095,cot:H-.028,bunk:.155,canopy:.078,sofa:.24}[m.style||'box'];return end(wide?(cat?-.03:-.07):0,m.style==='sofa'?.06:0,y,{hop:1,yaw:wide?1.35:0})}
 if(k==='pen')return {from:[0,F],way:[{x:0,z:.15,y:.004},{x:-W*.02,z:-D*.12,y:.004}],do:'lie',verb:'nap'}
 if(k==='steps'||k==='ramp'){let n=m.n||3,way=k==='steps'?Array.from({length:n},(_,i)=>({x:0,z:D/2-D/n*(i+.5),y:H*(i+1)/n,hop:1})):[{x:0,z:D/2-.04,y:.02},{x:0,z:-D/2+.14,y:H-.02}];return {from:[0,F],way,do:'sit',verb:'climb'}}
 if(k==='scratch'&&cat)return {from:[0,D/2+(m.style==='ramp'?.06:.15)],way:[],do:m.style==='ramp'||m.style==='wave'?'knead':'scratch',verb:'scratch'}
 if(k==='feeder')return H>(cat?.22:.42)?null:{from:[-W/2+W/(m.n||2)*.5,D/2+(cat?.135:.215)],way:[],do:'eat',verb:'eat',high:H}
 if(k==='tower'&&cat){ // up from shelf to shelf, to the best bed at the top
  let spots=m.plan.filter(q=>'snb'.includes(q[0])).map(q=>({x:q[1]*W,z:q[2]*D,y:(q[0]==='s'?q[5]+1:q[0]==='n'?q[4]+2.5:q[5]+q[6])/100,bed:q[0]==='n'})).sort((a,b)=>a.y-b.y),top=spots.filter(q=>q.bed).pop()||spots.at(-1),way=[],y=0
  // boxes that carry a shelf are left out: only places with room above them
  let open=q=>!m.plan.some(o=>o!==q&&'sbn'.includes(o[0])&&Math.hypot(o[1]*W-q.x,o[2]*D-q.z)<.17&&(z=>z>q.y+.02&&z<q.y+.26)((o[0]==='s'?o[5]-2:o[0]==='n'?o[4]-2:o[5])/100))
  for(let g=0;g<9&&y<top.y-.01;g++){let near=spots.filter(q=>q.y>y+.05&&q.y<=y+.62&&(q===top||open(q)));let q=near.includes(top)?top:near.at(-1);if(!q)q=top;way.push({...q,hop:1});y=q.y}
  return {from:[(way[0]?.x||0),F],way,do:'nap',verb:'climb'}}
 return null
}
const petVerbs={nap:['ไปนอน','กำลังนอนเล่น'],climb:['ปีนขึ้นไป','กำลังปีนเล่น'],scratch:['ลับเล็บ','กำลังลับเล็บ'],eat:['กินข้าว','กำลังกินข้าว']}
const savedPets=()=>{try{let v=localStorage.getItem('tfw.pets');return v==null?['dog','cat']:v.split(',').filter(k=>petKinds[k])}catch{return ['dog','cat']}}
// ---- the pets of one room. crew is the list of people (actor.js), whose way-finding is shared
function addPets(scene,refresh,crew,held=false){
 if(!renderer)return null
 let list=[],want=savedPets(),alive=true,raf=0,last=0,still=matchMedia('(prefers-reduced-motion: reduce)').matches,api=()=>crew.list[0]?.api,rnd=(a,b)=>a+(b-a)*Math.random(),fix=a=>Math.atan2(Math.sin(a),Math.cos(a))
 const spin=(r,x,z)=>{let a=r.deg*Math.PI/180,c=Math.cos(a),n=Math.sin(a);return [r.x+x*c+z*n,r.z-x*n+z*c]}
 function solid(me,x,z,pad){if(api().solid(x,z,pad))return true;let l=crew.list[0];if(l?.shown){let p=l.spot();if(Math.hypot(p.x-x,p.z-z)<.26+pad)return true}return list.some(o=>o!==me&&o.on&&!o.use&&Math.hypot(o.x-x,o.z-z)<o.room+me.room+.05)}
 function freeSpot(me,x,z,far=9){let best=null;for(let d=0;d<far;d+=.14)for(let i=0,n=d?Math.ceil(d*18):1;i<n;i++){let a=i/n*6.2832,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(api().inside(X,Z,.22)&&!solid(me,X,Z,me.room))return [X,Z]}return best}
 function add(kind,M){
  let K=petKinds[kind],B=petBody(M),me={kind,x:0,z:0,y:0,yaw:rnd(-1,1),on:true,room:K.room,use:null,ask:null,phase:0},now={...petStill},aim={...petStill,...petShapes[kind].stand},gait=0,pace=0,age=rnd(0,9),look=[0,0],lookFor=0,run,paws=null
  let blob=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({transparent:true,opacity:.22,color:0x1c120c,depthWrite:false}));blob.rotation.x=-Math.PI/2;blob.userData.beam=true;blob.userData.person=true;scene.add(B.root,blob)
  let p0=freeSpot(me,...(l=>l?[l.x+rnd(-.8,.8),l.z+rnd(.4,.9)]:[0,0])(crew.list[0]?.spot()));if(p0)[me.x,me.z]=p0
  const shape=n=>{aim={...petStill,...petShapes[kind][n]||petShapes[kind].stand};me.shape=n}
  function* wait(t){while(t>0&&!me.ask)t-=yield}
  function* face(yaw,t=.35){let d=fix(yaw-me.yaw),n=Math.max(t,Math.abs(d)/4.2),f=0,a=me.yaw;if(Math.abs(d)<.05)return;while(f<1){f=Math.min(1,f+(yield)/n);me.yaw=a+d*f*f*(3-2*f);gait=Math.sin(Math.PI*f)*.35;me.phase+=.012}gait=0}
  // a straight line on the floor or on a piece; true when it had to stop for somebody
  function* line(x,z,y=me.y,speed=K.pace,free){
   let dx=x-me.x,dz=z-me.z,L=Math.hypot(dx,dz);if(L<.02)return;yield* face(Math.atan2(dx,dz),.15);let s=0,x0=me.x,z0=me.z,y0=me.y,hold=0
   while(s<L){let dt=yield;let v=speed*Math.min(1,.25+s/.12,.25+(L-s)/.12);if(!free){let ahead=crew.list.concat(list).some(o=>{if(o===me||!(o.shown||o.on)||o.use)return false;let p=o.spot?o.spot():o,a=p.x-me.x,b=p.z-me.z,f=(a*dx+b*dz)/L;return f>.02&&Math.hypot(a,b)<(o.spot?.46:.36)});if(ahead&&hold<1.6){hold+=dt;gait*=.8;continue}}
    s=Math.min(L,s+v*dt);me.x=x0+dx*s/L;me.z=z0+dz*s/L;me.y=y0+(y-y0)*s/L;me.phase+=v*dt/(K.stride/.64);gait+=(Math.min(1,.55+v/speed*.45)-gait)*Math.min(1,dt*9);pace=v}
   gait=0;pace=0
  }
  function* go(x,z,speed){shape('stand');let way=api().route(me.x,me.z,x,z);if(!way)return false;for(let q of way){if(me.ask&&me.ask!==me.job)return false;yield* line(q[0],q[1],0,speed)}return true}
  function* hop(x,z,y){
   let dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz);if(d>.03)yield* face(Math.atan2(dx,dz),.15);let up=y-me.y,x0=me.x,z0=me.z,y0=me.y,T0=.34+Math.abs(up)*.28+d*.18,arc=.07+Math.max(0,up)*.16+d*.10,st=petShapes[kind].stand,s=kind==='dog'?1:.68
   aim={...petStill,...st,y:-.07*s,pitch:up>0?-.16:.10,neck:-.1};for(let t=0;t<.24;t+=yield);aim={...petStill,...st,pitch:up>0?-.62:-.2,fy:.06*s,fz:.04*s,rz:-.05*s,ry:.01,neck:.2}
   for(let t=0;t<1;){t=Math.min(1,t+(yield)/T0);me.x=x0+dx*t;me.z=z0+dz*t;me.y=up<0?y0+up*t*t+Math.sin(Math.PI*t)*arc*.8:y0+up*(t<.62?1-(1-t/.62)**2:1)+Math.sin(Math.PI*t)*arc;if(t>.55)aim={...petStill,...st,pitch:up<0?.42:.12,fz:.03*s,fy:up<0?-.0:.02*s,ry:.05*s,neck:-.15}}
   me.y=y;shape('stand');aim.y=-.035*s;for(let t=0;t<.13;t+=yield);shape('stand')
  }
  // use a piece: walk up, get in or on, stay, and come out the same way
  function* visit(uid,ask){
   let it=scene.userData.items?.get(uid),P=it&&petPlan(it.rec.v,kind);if(!P||(it.rec.y||0)>.05)return fail(ask)
   let r=it.rec,b=products[r.v.id],sx=r.v.w/b.w,sy=r.v.h/b.h,sz=r.v.d/b.d,at=(x,z)=>spin(r,x*sx,z*sz),turn=r.deg*Math.PI/180,[ax,az]=at(...P.from)
   if(list.some(o=>o!==me&&o.use?.uid===uid)){if(ask)voice.say(petSay(kind,sayings.wait));return}
   if(!(yield* go(...near(ax,az))))return fail(ask)
   me.use={uid,sig:JSON.stringify([r.x,r.z,r.deg,r.y,r.v]),back:near(ax,az)};if(P.way.length||P.do)yield* line(ax,az,0,K.pace*.7,true)
   let been=[[me.x,me.z,0,0]];for(let q of P.way){let [x,z]=at(q.x,q.z),y=q.y*sy;if(q.hop)yield* hop(x,z,y);else yield* line(x,z,y,K.pace*.62,true);been.push([x,z,y,q.hop])}
   yield* face(turn+(P.yaw||0)+(P.way.length?0:Math.PI));shape(P.do==='scratch'?'up':P.do==='knead'?'stand':P.do)
   if(P.do==='eat'){let low=Math.min(1,Math.max(.25,1-(P.high*sy-.17)/(kind==='dog'?.42:.30)));aim.neck*=low;aim.y-=0;aim.fz=-.02}
   let stay=ask?1e9:P.do==='nap'||P.do==='lie'?rnd(9,20):rnd(4,8),t=0;while(t<stay&&!(me.ask&&me.ask!==me.job)&&!me.stop){let dt=yield;t+=dt;let w=age*9;paws=P.do==='scratch'?B.legs.map(L=>L.q==='f'?[Math.sin(w+(L.s>0?Math.PI:0))*.012,Math.sin(w+(L.s>0?Math.PI:0))*(kind==='dog'?.05:.034),0]:[0,0,0]):P.do==='knead'?B.legs.map(L=>L.q==='f'?[Math.max(0,Math.sin(w*.8+(L.s>0?Math.PI:0)))*.05+.02,Math.max(0,Math.cos(w*.8+(L.s>0?Math.PI:0)))*.02+.02,0]:[0,0,0]):null;if(P.do==='eat'){aim.head=Math.sin(age*8)*.05}}
   paws=null;shape('stand');for(let q=0;q<.35;q+=yield);let back=been.reverse();for(let i=1;i<back.length;i++){let [x,z,y]=back[i];if(back[i-1][3])yield* hop(x,z,y);else yield* line(x,z,y,K.pace*.62,true)}
   let [bx,bz]=me.use.back;yield* line(bx,bz,0,K.pace*.8,true);me.use=null
  }
  const voice=speaker(scene,()=>me.on&&!scene.userData.capturing?new T.Vector3(me.x,me.y+(me.lift||0)+(kind==='dog'?.72:.42),me.z):null,()=>$('intro')||$('hero'))
  function near(x,z){return solid(me,x,z,.13)?freeSpot(me,x,z,.9)||[x,z]:[x,z]}
  function fail(ask){if(ask)voice.say(petSay(kind,sayings.way))}
  function* life(){
   yield* wait(rnd(.4,2))
   for(;;){
    me.job=me.ask;me.stop=false
    if(me.ask){let j=me.ask;if(j.uid)yield* visit(j.uid,true);if(me.ask===j)me.ask=null;me.job=null;crew.list[0]?.update();continue}
    if(still){shape('sit');yield* wait(5);continue}
    let q=Math.random(),mine=[...scene.userData.items?.values()||[]].filter(it=>petPlan(it.rec.v,kind)&&!(it.rec.y>.05)&&!list.some(o=>o.use?.uid===it.uid)),folk=crew.list.filter(o=>o.shown&&o.idle?.())
    if(mine.length&&q<.38)yield* visit(mine[Math.floor(Math.random()*mine.length)].uid,false)
    else if(folk.length&&q<.55){let o=folk[Math.floor(Math.random()*folk.length)],p=o.spot(),s=freeSpot(me,p.x+Math.sin(p.yaw||0)*.6,p.z+Math.cos(p.yaw||0)*.6,1.2);if(s&&(yield* go(...s))){let p2=o.spot();yield* face(Math.atan2(p2.x-me.x,p2.z-me.z));shape('sit');aim.head-=.25;me.happy=1;yield* wait(rnd(4,8));me.happy=0}}
    else{for(let n=0;n<12;n++){let s=api().inside&&[rnd(-1,1)*api().inside.w/2,rnd(-1,1)*api().inside.d/2];if(!s||!api().inside(s[0],s[1],.3)||solid(me,s[0],s[1],me.room+.04))continue;if(yield* go(...s))break}
     let w=Math.random();if(w<.40){shape('sit');yield* wait(rnd(4,9))}else if(w<.60){shape('lie');yield* wait(rnd(6,14))}else yield* wait(rnd(1,3))}
    shape('stand');yield* wait(.5)
   }
  }
  run=life();run.next()
  me.step=dt=>{
   age+=dt
   if(me.use){let it=scene.userData.items?.get(me.use.uid),r=it?.rec;if(!r||JSON.stringify([r.x,r.z,r.deg,r.y,r.v])!==me.use.sig)me.reset()}
   else if(!me.entering&&!gait&&!me.job&&(me.check=(me.check||0)-dt)<0){me.check=.5;if(api().solid(me.x,me.z,.02))me.reset()}
   run.next(dt)
   let k=1-Math.exp(-dt*(me.shape==='stand'?9:5.5));for(let n in now)now[n]+=(aim[n]-now[n])*k
   if((lookFor-=dt)<0){lookFor=rnd(1.2,3.6);look=[me.shape==='nap'||me.shape==='eat'?0:rnd(-.75,.75),rnd(-.1,.14)]}
   me.lt=(me.lt||0)+((gait?look[0]*.3:look[0])-(me.lt||0))*Math.min(1,dt*4);me.lh=(me.lh||0)+(look[1]-(me.lh||0))*Math.min(1,dt*4)
   let c={...now},wag=kind==='dog'?(me.happy||me.shape==='eat'?.55*Math.sin(age*17):gait?.22*Math.sin(age*9):.10*Math.sin(age*3)*(me.shape!=='nap')):.28*Math.sin(age*1.7)*(me.shape==='nap'?.4:1)
   c.turn+=me.lt;c.head+=me.lh+.012*Math.sin(age*2.2);c.wag=wag;if(kind==='cat')c.t3+=.25*Math.sin(age*1.3+1);c.bend+=.010*Math.sin(age*(me.shape==='nap'?1.9:2.8))
   if(gait>.02){let f=me.phase*6.2832;c.y+=.006*Math.cos(f*2)*gait*(kind==='dog'?1:.6);c.lean=.03*Math.sin(f)*gait;c.twist=.05*Math.sin(f)*gait;c.neck+=.03*Math.sin(f*2+.8)*gait}
   let steps=paws;if(!steps&&gait>.02)steps=petGait(B,me.phase%1,gait);B.pose(c,steps)
   let g=me.use?0:api().groundAt(me.x,me.z);me.lift=(me.lift||0)+(g-(me.lift||0))*Math.min(1,dt*9);B.root.position.set(me.x,me.y+me.lift+.004,me.z);B.root.rotation.y=me.yaw;blob.position.set(me.x,.012+me.lift,me.z);blob.scale.set(kind==='dog'?.13:.09,kind==='dog'?.27:.19,1);blob.rotation.z=me.yaw;let k0=me.entering?me.entering.through():1;blob.visible=me.on&&me.y<.05&&k0>0;B.mesh.castShadow=k0>.1
  }
  me.reset=()=>{me.entering?.clear();me.use=null;me.job=me.ask=null;paws=null;gait=0;me.y=0;let s=freeSpot(me,me.x,me.z);if(s)[me.x,me.z]=s;shape('stand');run=life();run.next()}
  me.see=on=>{if(!on){me.entering?.clear();voice.shut()}me.on=on;B.root.visible=blob.visible=on;if(on&&me.y===0&&api().solid(me.x,me.z,.02))me.reset()}
  // comes in from the room next door, like the people: what is still behind the wall is not seen
  me.come=({x,z,nx,nz,to,first})=>{
   me.use=null;me.job=me.ask=null;paws=null;gait=0;me.y=0;Object.assign(me,{x:x-nx*.42,z:z-nz*.42,yaw:Math.atan2(nx,nz)});shape('stand')
   let plane=new T.Plane(new T.Vector3(nx,0,nz),-(x*nx+z*nz)),mats=[...M.mats,...(M.long?.mats||[])];renderer.localClippingEnabled=true
   for(let m of mats){m.clippingPlanes=[plane];m.needsUpdate=true}
   me.entering={through:()=>(me.x-x)*nx+(me.z-z)*nz,clear(){me.entering=null;for(let m of mats)if(m.clippingPlanes?.[0]===plane){m.clippingPlanes=null;m.needsUpdate=true}B.mesh.castShadow=true}}
   run=(function*(){yield* line(x+nx*first,z+nz*first,0,K.pace*1.25,true);me.entering?.clear();if(!me.ask)yield* go(...to);yield* life()})();run.next();me.on=true;B.root.visible=true;me.step(.001)
  }
  // from its place in the room next door, through the open door
  me.cross=({x,z,yaw,path,wait:hold})=>{
   me.use=null;me.job=me.ask=null;paws=null;gait=0;me.y=0;Object.assign(me,{x,z,yaw});shape('stand');me.entering={through:()=>1,clear(){me.entering=null}}
   run=(function*(){for(let t=0;t<hold;)t+=yield;for(let q of path){if(me.ask&&api().inside(me.x,me.z,.2))break;yield* line(q[0],q[1],0,K.pace*1.2,true)}me.entering?.clear();yield* life()})();run.next();me.on=true;B.root.visible=true;me.step(.001)
  }
  me.order=uid=>{me.ask={uid};me.stop=false}
  me.end=()=>{voice.shut();me.entering?.clear();B.root.removeFromParent();blob.removeFromParent();B.rig.dispose();blob.geometry.dispose();blob.material.dispose()}
  me.voice=voice;me.body=B;me.skip=(t,dt=.03)=>{for(;t>0;t-=dt)me.step(dt)};me.step(.016);list.push(me);return me
 }
 async function bring(k){let M=await loadPet(k);if(!alive||!want.includes(k)||!api())return null;let me=list.find(o=>o.kind===k)||add(k,M);me.see(!held);refresh();return me}
 function frame(now){
  raf=requestAnimationFrame(frame);let run=!scene.userData.capturing&&!document.hidden&&!$('panel').open&&!document.body.classList.contains('configuring')&&list.some(o=>o.on)&&api()&&scene.userData.items
  if(!run){last=now;return}if(now-last<22)return
  let dt=Math.min(.1,(now-last)/1000);last=now;for(let o of list)if(o.on){o.step(dt);o.voice.place()}refresh()
 }
 let save=()=>{try{localStorage.setItem('tfw.pets',want.join())}catch{}}
 let pets={list,get want(){return want},
  // one after the other through the door, behind the people; way as in actor.js. release() shows whoever did not get to walk
  async arrive(way,spot){
   let wait=ms=>new Promise(ok=>setTimeout(ok,ms));if(!held)return
   for(let k of want){for(let n=0;n<40&&alive&&!list.some(o=>o.kind===k);n++)await wait(100);let me=list.find(o=>o.kind===k);if(!alive)return;if(!me||me.on||!want.includes(k))continue
    while(alive&&(scene.userData.capturing||document.hidden))await wait(200)
    me.come({...way,to:spot(k)});for(let n=0;n<60&&alive&&me.entering;n++)await wait(100);await wait(350)}
  },
  async across(trip){
   let wait=ms=>new Promise(ok=>setTimeout(ok,ms));if(!held)return
   for(let k of want){for(let n=0;n<60&&alive&&!list.some(o=>o.kind===k);n++)await wait(30);let me=list.find(o=>o.kind===k);if(!alive)return;if(!me||me.on)continue;let t=trip(k);if(t)me.cross(t)}
  },
  release(){held=false;for(let o of list)if(!o.on&&want.includes(o.kind))o.see(true)},
  has:k=>want.includes(k),
  async toggle(k){if(want.includes(k)){want=want.filter(q=>q!==k);save();let o=list.find(o=>o.kind===k);if(o){if(o.use)o.reset();o.see(false)}refresh();return}want=[...want,k];save();return bring(k)},
  // what the menu of a piece offers: one line for every pet that can use it
  tasks:it=>it.rec.y>.05?[]:Object.keys(petKinds).flatMap(k=>{let p=petPlan(it.rec.v,k);return p?[['pet:'+k,petKinds[k].label+petVerbs[p.verb][0],p.verb]]:[]}),
  busy:uid=>{let o=list.find(o=>o.on&&o.ask?.uid===uid);return o?{pet:o.kind,uid}:null},
  stop(uid){for(let o of list)if(o.ask?.uid===uid)o.stop=true},
  async go(uid,k){if(held)pets.release();if(!want.includes(k)){want=[...want,k];save();crew.list.find(o=>o.shown)?.say(sayings.call)}let me=await bring(k).catch(()=>{notify('โหลด'+petKinds[k].label+'ไม่สำเร็จ ลองอีกครั้ง')});me?.order(uid);crew.list[0]?.update()},
  near:(x,z,pad)=>list.some(o=>o.on&&!o.use&&Math.hypot(o.x-x,o.z-z)<o.room+.06+pad),
  end(){alive=false;cancelAnimationFrame(raf);for(let o of list)o.end();list.length=0}}
 raf=requestAnimationFrame(frame);for(let k of want)bring(k).catch(e=>console.warn('pet',e));return pets
}
