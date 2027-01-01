// Mesh and weights exported from Mai-Tripo-Rig.blend in glTF coordinates.
const rigLayout={"hip":[null,[0,92,0]],"spine":["hip",[0,92,0]],"head":["spine",[0,149,0]],"thigh-1":["hip",[-9,92,0]],"calf-1":["thigh-1",[-10,49,1]],"foot-1":["calf-1",[-10,9,0]],"arm-1":["spine",[-17.6,137,-1.6]],"fore-1":["arm-1",[-19.5,111,-0.6]],"hand-1":["fore-1",[-21.3,89,0.6]],"thigh1":["hip",[9,92,0]],"calf1":["thigh1",[10,49,1]],"foot1":["calf1",[10,9,0]],"arm1":["spine",[17.6,137,-1.6]],"fore1":["arm1",[19.5,111,-0.6]],"hand1":["fore1",[21.3,89,0.6]]}
// Pastel_Balance (static T-pose, separate clothes) brought to the same pivots by tools/girl/build.py, arms lowered 82° from the T-pose.
// She has no neck bone (stiff): neck, head and hair are part of the back. "head" is only a mark for where the head is; it moves nothing.
const girlLayout={"hip":[null,[0.0,93.5,-0.8]],"spine":["hip",[0.0,93.5,-0.8]],"thigh-1":["hip",[-7.8,93.5,-0.8]],"calf-1":["thigh-1",[-7.2,51.0,-1.7]],"foot-1":["calf-1",[-6.0,11.5,-3.2]],"arm-1":["spine",[-15.8,139.4,-2.4]],"fore-1":["arm-1",[-19.1,113.4,-2.0]],"hand-1":["fore-1",[-22.3,93.5,-1.8]],"thigh1":["hip",[7.8,93.5,-0.8]],"calf1":["thigh1",[7.2,51.0,-1.7]],"foot1":["calf1",[6.0,11.5,-3.2]],"arm1":["spine",[15.8,139.4,-2.4]],"fore1":["arm1",[19.1,113.4,-2.0]],"hand1":["fore1",[22.3,93.5,-1.8]],"head":["spine",[0.0,148.5,0.0]]}
// The child (Pip) with the proportions of a five-year-old, made by tools/kid. Drawn as tall as the others, so all measures compare; size makes it small.
const kidLayout={"hip":[null,[0.0,89.8,0.0]],"spine":["hip",[0.0,89.8,0.0]],"thigh-1":["hip",[-9.8,89.8,0.0]],"calf-1":["thigh-1",[-11.9,49.1,0.6]],"foot-1":["calf-1",[-13.2,15.2,0.0]],"arm-1":["spine",[-16.1,132.6,-0.8]],"fore-1":["arm-1",[-21.3,107.8,-0.8]],"hand-1":["fore-1",[-25.9,86.9,-0.8]],"thigh1":["hip",[9.8,89.8,0.0]],"calf1":["thigh1",[11.9,49.1,0.6]],"foot1":["calf1",[13.2,15.2,0.0]],"arm1":["spine",[16.1,132.6,-0.8]],"fore1":["arm1",[21.3,107.8,-0.8]],"hand1":["fore1",[25.9,86.9,-0.8]],"head":["spine",[0.0,146.5,0.0]]}
// Body measures in metres used by the pose solver: hip pivot, ankle, thigh and calf length, hip above seat,
// seat height where knees start to rise, shoulder above hip, upper arm and forearm-to-grip.
const people={
 man:{dir:'models/tripo/',layout:rigLayout,hip:.92,ankle:.09,thigh:.43,calf:.40,seat:.092,knee:.398,shoulder:.45,upper:.26,lower:.31,lap:.91,label:'ชาย'},
 woman:{dir:'models/girl/',layout:girlLayout,stiff:true,hair:.6,hip:.935,ankle:.115,thigh:.425,calf:.395,seat:.088,knee:.415,shoulder:.459,upper:.262,lower:.275,lap:.66,label:'หญิง'},
 kid:{dir:'models/kid/',layout:kidLayout,stiff:true,tall:[90,140,110],pace:.84,nape:[.50,-.12],hip:0.898,ankle:0.152,thigh:0.408,calf:0.339,seat:.10,knee:0.391,shoulder:0.428,upper:0.253,lower:0.264,lap:.7,label:'เด็ก'}
}
// who is in the room: any of the three. Older visits saved one name, or 'both'
const everybody=l=>Object.keys(people).filter(k=>l.includes(k))
function savedWho(){try{let v=localStorage.getItem('tfw.who')||localStorage.getItem('tfw.gender')||'',l=everybody(v==='both'?['man','woman']:v.split(','));return l.length?l:['man']}catch{return ['man']}}
const heightsOf=k=>people[k].tall||[150,190,k==='woman'?164:174]
function savedHeight(k){let [lo,hi,usual]=heightsOf(k);try{let n=+(localStorage.getItem('tfw.height.'+k)||!people[k].tall&&localStorage.getItem('tfw.height')||usual);return Math.max(lo,Math.min(hi,Math.round(n)))}catch{return usual}}
// skin, sleeves and strands are cut apart where the picture is; let light run smoothly over those cuts
function joinSeams(g){
 let p=g.attributes.position,q=g.attributes.normal,map=new Map(),a=new T.Vector3(),b=new T.Vector3()
 for(let i=0;i<p.count;i++){let k=Math.round(p.getX(i)*1e4)+'_'+Math.round(p.getY(i)*1e4)+'_'+Math.round(p.getZ(i)*1e4),l=map.get(k);l?l.push(i):map.set(k,[i])}
 for(let l of map.values()){if(l.length<2)continue;let N=l.map(i=>new T.Vector3().fromBufferAttribute(q,i));l.forEach((i,j)=>{a.set(0,0,0);for(let n of N)if(n.dot(N[j])>.35)a.add(n);a.normalize();q.setXYZ(i,a.x,a.y,a.z)})}
}
// raise this whenever a file of the people changes
const personLoads={},peopleV='?v=130'
function loadPerson(key){
 return personLoads[key]??=(async()=>{
  const url=people[key].dir,full=key==='man'
  async function get(f){let r=await fetch(url+f+peopleV);if(!r.ok)throw Error(f);return r}
  async function image(name){
   let bitmap=await createImageBitmap(await (await get(name+'.webp')).blob())
   let tex=new T.Texture(bitmap);tex.flipY=false;tex.needsUpdate=true;tex.anisotropy=4
   if(name==='albedo')tex.colorSpace=T.SRGBColorSpace
   return tex
  }
  async function shape(){
   let r=await get(renderer?'studio.bin':'lite.bin')
   let b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
   let [n,m]=new Uint32Array(b,0,2)
   let shaded=b.byteLength===8+n*19+m*2;if(!shaded&&8+n*18+m*2!==b.byteLength)throw Error('Invalid character')
   let g=new T.BufferGeometry()
   g.setIndex(new T.BufferAttribute(new Uint16Array(b,8+n*18,m),1))
   g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(b,8,n*3),x=>x/16000),3))
   g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(new Uint16Array(b,8+n*6,n*2),x=>x/65535),2))
   g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,8+n*10,n*4),4))
   g.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(new Uint8Array(b,8+n*14,n*4),x=>x/255),4))
   g.computeVertexNormals();if(shaded)joinSeams(g)
   // strands of hair keep the depth they were given in the model
   if(shaded){let q=new Uint8Array(b,8+n*18+m*2,n),c=new Float32Array(n*3);for(let i=0;i<n;i++)c[i*3]=c[i*3+1]=c[i*3+2]=q[i]/127.5;g.setAttribute('color',new T.BufferAttribute(c,3))}
   return g
  }
  let [g,map,detail,surface]=await Promise.all([shape(),image('albedo'),renderer&&full&&image('detail'),renderer&&image('surface')])
  let material=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.94,vertexColors:!!g.attributes.color})
  if(renderer&&full){
   material.normalMap=detail;material.normalScale.set(.54,.54)
   material.roughnessMap=surface;material.metalnessMap=surface;material.metalness=.74;material.aoMap=surface;material.aoMapIntensity=.54
  }else if(renderer){
   material.roughnessMap=surface;material.roughness=1;material.metalness=0
  }else{
   let c=document.createElement('canvas');c.width=map.image.width;c.height=map.image.height;let ctx=c.getContext('2d')
   ctx.drawImage(map.image,0,0);material.pixels=ctx.getImageData(0,0,c.width,c.height)
  }
  meshes.people??={};meshes.people[key]={g,material}
  if(full)meshes.Mai=meshes.people.man
  return meshes.people[key]
 })().catch(e=>{delete personLoads[key];throw e})
}
async function loadResident(){
 let ok=await Promise.all(savedWho().map(k=>loadPerson(k).then(()=>true,()=>false)))
 if(!ok.includes(true))await loadPerson('man')
}
// Y-up, +Z forward. Rest coordinates in cm, matching the Blender pivot hierarchy.
function addPerson(scene,refresh,layout,mini,crew,gender){
 if(!meshes.people?.[gender]?.g)return null
 const lead=!crew.list.length,me={doing:null,goal:null}
 let K=people[gender]
 const plan=typeof layout==='object'?layout:null,bed=layout==='bedroom',lounge=layout==='living'
 const set=plan&&fitPlan(plan)?plan.set:0,outline=plan&&roomShape(plan),area=outline?.main,Z=plan?area.z0:0
 if(plan&&(area.w<.74||area.d<.74||set===1&&area.w<3&&area.d<3.02||set===2&&area.w<3.06&&area.d<3))return null
 let root=new T.Group();root.userData.person=true;root.rotation.order='YXZ';let bones={},centers={},owned=[],pi=Math.PI,chair,door,knob
 scene.add(root)
 function pivot(name,parent,x,y,z=0){
  let o=bones[name]=new T.Bone(),v=centers[name]=new T.Vector3(x/100,y/100,z/100)
  o.position.copy(v);if(parent)o.position.sub(centers[parent])
  ;(bones[parent]||root).add(o)
 }
 function moving(m){m.userData.resident=true;return m}
 let body,rig,fingers
 function build(){
  if(body){root.remove(body);rig.dispose();bones.hip.removeFromParent()}
  for(let k in bones)delete bones[k]
  for(let [name,[parent,xyz]] of Object.entries(K.layout))pivot(name,parent,...xyz)
  body=moving(new T.SkinnedMesh(meshes.people[gender].g,meshes.people[gender].material))
  root.add(body);body.castShadow=body.receiveShadow=true;body.layers.enable(5);body.frustumCulled=false
  root.updateMatrixWorld(true)
  if(K.stiff){let h=bones.head;h.updateMatrix();h.matrixAutoUpdate=false}
  {let R=rigBones(K,gender,bones);fingers=R.fingers;root.updateMatrixWorld(true);rig=new T.Skeleton(R.list)}body.bind(rig);softSkin(body,rig)
 }
 build()
 // Separate triangles at existing seams, preserving the baked texture atlas.
 function separate(m,select,x,z){
  const g=m.geometry,a=g.attributes.position,idx=g.index.array,keep=[],part=[]
  for(let i=0;i<idx.length;i+=3){
   let tri=[idx[i],idx[i+1],idx[i+2]]
   ;(tri.every(j=>select(a.getX(j),a.getY(j),a.getZ(j)))?part:keep).push(...tri)
  }
  if(!part.length)return
  let still=g.clone().setIndex(keep),cut=g.clone().setIndex(part);owned.push(still,cut);m.geometry=still
  let obj=moving(new T.Mesh(cut,m.material)),hinge=new T.Group()
  obj.userData.product=m.userData.product;obj.position.set(-x,0,-z)
  hinge.position.set(x,0,z);hinge.add(obj);scene.add(hinge);return hinge
 }
 const hingeX=1.72,hingeZ=-2,grip=.57,handleY=.916
 let H={x:0,z:0,grip:.3,y:.9,door:null}
 if(crew.parts)({chair,door}=crew.parts)
 else if(bed)for(let m of [...scene.children]){
  if(m.name==='Work')chair=separate(m,(x,y,z)=>z>-1.65,-.54,-1.16)
  if(m.name==='Ito')door=separate(m,(x,y,z)=>x>1.057&&x<1.723&&y>.532&&y<1.028&&z>=-2.043&&z< -1.995,hingeX,hingeZ)
 }
 function piece(parent,g,c,x,y,z){
  owned.push(g);let m=moving(new T.Mesh(g,mat(c)));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m
 }
 if(chair)chair.userData.piece='chair'
 if(door)door.userData.piece='Ito'
 if(door&&!crew.parts)knob=piece(door,new T.SphereGeometry(.026,10,8),'#c6a06b',-grip,handleY,.033)
 crew.parts??={chair,door}
 let shade=piece(scene,new T.CircleGeometry(1,24),'#382921',0,.027,0)
 shade.rotation.x=-pi/2;shade.material=new T.MeshBasicMaterial({transparent:true,opacity:.28,color:0x1c120c,depthWrite:false,alphaMap:softRound()});owned.push(shade.material)
 const sideBed=set===1&&area.w>=3,sideSofa=set===2&&area.w>=3.06
 // what only a child's games use: up lifts the body, out stretches the legs along slope, ride and hold are the hands and legs on
 // a horse and a swing, sw is how far the swing or the horse is over
 const calmed={up:0,out:0,slope:0,ride:0,hold:0,sw:0}
 // the hands (use.js): how far each has gone for its point, to the chest (rc lc) or the mouth (rm), tilt of what is held, door, book, nod
 const still0={gr:0,gl:0,rc:0,lc:0,rm:0,tp:0,dk:0,bk:0,tk:0,nod:0,ak:0,am:0}
 const hub=bed?[.12,.06]:lounge?[1.38,.54]:sideBed?[area.x+1.16,Z+1.3]:sideSofa?[area.x+1.15,Z+1.53]:[area.x,set?Z+2.57:area.z]
 const start=!mini&&bed?[.66,-.86]:!mini&&lounge?[1.5,-.72]:bed?[.1,.68]:lounge?[.07,1.14]:hub
 let height=savedHeight(gender),auto=!matchMedia('(prefers-reduced-motion: reduce)').matches
 let size=height/174.835,paused=false,shown=crew.shown,detour=false,waiting=0,placed=lead,age=0,step=0,last=0,raf=0,dirty=true,previous='',pending=null,job=null,routine=null,stage=null,elapsed=0
 let no=0 // while the head is shaken
 let state={x:start[0],z:start[1],yaw:.68,seat:0,recline:0,reach:0,open:0,swivel:0,walk:0,level:0,lean:0,look:0,crouch:0,lay:0,...calmed,...still0}
 let sit=null,lie=null,clip=null,rise=0
 // in the big hand (hand.js): hang is how loosely the body dangles, at the point it is held by, sway how far it swings
 const carry={on:false,hang:0,at:null,sway:[0,0]},kept={x:0,z:0},napeAt=new T.Vector3()
 function nape(out){root.updateMatrixWorld(true);return out.set(0,...(K.nape||[gender==='woman'?.475:.50,-.095])).applyMatrix4(bones.spine.matrixWorld)}
 function facing(out){return out.set(0,0,1).transformDirection(bones.spine.matrixWorld)}
 const clamp=v=>Math.min(1,Math.max(0,v)),ease=t=>clamp(t)**2*(3-2*clamp(t)),mix=(a,b,t)=>a+(b-a)*t,angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
 function pose(){
  let {x,z,yaw,walk:w,seat:q,level,reach,open,swivel,lean,look}=state,r=clip&&state.lay>0?0:state.recline
  let b=bones,swing=Math.cos(step),bounce=.5+.5*Math.cos(2*step),breath=Math.sin(age*2.67),floor=ground()
  root.scale.setScalar(size);let at=world(),free=outline&&shown&&!A.hands.trial&&!carry.on&&!me.entering&&q<.02&&r<.02;if(!free)kept.x=kept.z=0;else if(kept.x||kept.z)at={x:at.x+kept.x,z:at.z+kept.z,yaw:at.yaw};root.position.set(at.x,floor,at.z);root.rotation.set(carry.on?carry.sway[0]:0,at.yaw,carry.on?carry.sway[1]:0);if(state.up)root.position.y+=state.up;if(frameOf)swayed(frameOf)
  // on a seat and on a bed the body takes the shape that was measured against what is really under it (settle)
  let hipY=mix(K.hip-w*(.006+.034*bounce)-reach*Math.max(0,.82*(size-.973)),sit?sit.y:(level-floor)/size+K.seat,q)-(state.crouch+(A.hands.dip||0))*(1-q),ws=q*(1-r)
  if(lie)hipY=mix(hipY,lie.y,r)
  b.hip.position.set(.019*w*Math.sin(step),hipY,0)
  b.hip.rotation.set(-pi/2*r,-.07*w*swing,.025*w*Math.sin(step))
  b.spine.rotation.set(.018+.011*breath+.048*w+lean,.155*w*swing,.016*w*Math.sin(step))
  b.head.rotation.set(-lean*.12,look+(no>0?.26*Math.sin(no*13)*Math.min(1,no*2.5):0)+.05*Math.sin(age*1.38)*(1-r*.7)-.1*w*swing,0)
  const swings=.5+.5*Math.sin(age*.23)
  const rest=(o,name,t)=>{let k=o?.k[name];if(!k||t<=0)return;let e=b[name].rotation;e.set(mix(e.x,k[0],t),mix(e.y,k[1],t),mix(e.z,k[2],t))}
  rest(lie,'spine',r);if(lie){let k=lie.k.head,e=b.head.rotation;e.x=mix(e.x,k[0],r)}
  {let P=meshes.people[gender],t=Math.round(ease(r)*20)/20;if(P.flat&&P.flatAt!==t){P.flatAt=t;let a=P.g.attributes.position;for(let i=0;i<P.flat.length;i+=3)a.setZ(P.flat[i],mix(P.flat[i+1],P.flat[i+2],t));a.needsUpdate=true}}
  if(chair){crew.turn.set(me,shown?swivel:0);chair.rotation.y=-pi*.5*Math.max(...crew.turn.values())}
  if(H.door)H.door.rotation.y=shown?1.13*open:0
  for(let s of [-1,1]){
   let a=b['arm'+s],f=b['fore'+s],u=b['thigh'+s],k=b['calf'+s],foot=b['foot'+s]
   // Two-link knee solve. The planted foot moves back relative to the pelvis.
   let stride=s*swing,flight=Math.max(0,-s*Math.sin(step)),fz=.291*w*stride
   let drop=hipY-K.ankle-.087*w*flight**2,dist=Math.hypot(drop,fz),L1=K.thigh,L2=K.calf
   let knee=Math.acos(Math.min(1,Math.max(-1,(dist*dist-L1**2-L2**2)/(2*L1*L2))))
   let thigh=-Math.atan2(fz,drop)-Math.atan2(L2*Math.sin(knee),L1+L2*Math.cos(knee))
   let excess=Math.max(0,(level-floor)/size-K.knee)
   let thighDrop=Math.min(.225,excess*1.75),ankle=Math.min(.43,Math.max(0,excess-L1*Math.sin(thighDrop))*6)
   let flex=pi/2-thighDrop,bend=Math.acos(1-(1-Math.cos(flex))*q)
   u.rotation.set(thigh*(1-q)-bend*(1-r),0,s*(.055*q+.014*w))
   k.rotation.set(knee*(1-q)+bend*(1-r),0,0)
   foot.rotation.set(-(u.rotation.x+k.rotation.x)*(1-r)+.28*w*flight+ankle*q*(1-r)+(state.crouch<0?-state.crouch*12.2*(1-q):0),s*.085,0)
   a.rotation.set(.08+.40*w*stride-.33*q-.65*lean,0,s*(.11+.095*q+.045*w))
   f.rotation.set(-.14-.11*w-K.lap*q,s*.08,0)
   b['hand'+s].rotation.set(.05*w*stride+.07*q,0,0)
   for(let n of ['thigh','calf','foot','arm','fore','hand']){rest(sit,n+s,ws);rest(lie,n+s,r)}
   if(state.out>0){let o=state.out;u.rotation.x=mix(u.rotation.x,-1.52+state.slope,o);u.rotation.z=mix(u.rotation.z,s*.13,o);k.rotation.x=mix(k.rotation.x,.05,o);foot.rotation.set(mix(foot.rotation.x,-.12,o),s*.2,0)}
   if(state.ride>0){let o=state.ride;u.rotation.x=mix(u.rotation.x,-.92,o);u.rotation.z=mix(u.rotation.z,s*.40,o);k.rotation.x=mix(k.rotation.x,.80,o);foot.rotation.x=mix(foot.rotation.x,.12,o);a.rotation.set(mix(a.rotation.x,-.98,o),0,mix(a.rotation.z,s*.10,o));f.rotation.set(mix(f.rotation.x,-.35,o),0,0)}
   if(state.hold>0){let o=state.hold;a.rotation.set(mix(a.rotation.x,-.42,o),0,mix(a.rotation.z,s*.24,o));f.rotation.set(mix(f.rotation.x,-1.95,o),0,0);b['hand'+s].rotation.set(0,0,0)}
   // a child whose feet do not reach the floor lets them swing
   if(K.tall&&sit?.hang&&ws>.98&&!state.out&&!state.ride){let t=age*3.3+s*1.25;k.rotation.x-=.17*(1+Math.sin(t))*swings;foot.rotation.x+=.10*Math.sin(t-.8)*swings}
   if(reach&&s===-1){
    let theta=1.13*open,dz=(z-H.z-H.grip*Math.sin(theta)-.033*Math.cos(theta))/size-K.shoulder*Math.sin(lean)-.009
    let dy=hipY+K.shoulder*Math.cos(lean)-(H.y-floor)/size,U=K.upper,F=K.lower,elbow=Math.acos(Math.max(-1,Math.min(1,(dz*dz+dy*dy-U*U-F*F)/(2*U*F))))
    a.rotation.x=mix(a.rotation.x,-Math.atan2(dz,dy)+Math.atan2(F*Math.sin(elbow),U+F*Math.cos(elbow))-lean,reach)
    a.rotation.z*=1-reach;f.rotation.x=mix(f.rotation.x,-elbow,reach)
   }
  }
  setDent(clip&&lie?.dent&&shown?dentAt(state.lay):0)
  if(clip&&state.lay>0){let k=clip.at(state.lay);setPose(k);b.spine.rotation.x+=.007*breath;b.head.rotation.y+=.05*Math.sin(age*.5)*state.lay**4}
  if(state.nod){b.head.rotation.x+=state.nod*1.5;if(K.stiff)b.spine.rotation.x+=state.nod*.3}
  applyMove(A);useHands(A);afterMove(A);if(free&&!(state.ak>.05))keepOut()
  let high=0
  if(carry.on){let h=carry.hang
   if(h>0)for(let s of [-1,1]){let k=Math.sin(age*5.2+s*1.3),u=b['thigh'+s].rotation,c=b['calf'+s].rotation,f=b['foot'+s].rotation,a=b['arm'+s].rotation,e=b['fore'+s].rotation
    u.x=mix(u.x,-.20+.17*k,h);u.z=mix(u.z,s*.07,h);c.x=mix(c.x,.46+.20*Math.sin(age*5.2+s*1.3-.9),h);f.x=mix(f.x,.50,h);a.x=mix(a.x,-.34+.12*k,h);a.z=mix(a.z,s*(.52+.07*Math.sin(age*4.1+s)),h);e.x=mix(e.x,-.62-.10*k,h)}
   if(carry.at){nape(napeAt);root.position.add(carry.at).sub(napeAt);high=Math.max(0,root.position.y-floor)}}
  shade.position.set(high?root.position.x:at.x,bed?.025:.023,high?root.position.z:at.z);shade.scale.set(.40*size,.28*size,1);shade.material.opacity=.42*Math.max(0,1-high/1.4);shade.visible=shown&&(q<.45||high>0);root.visible=shown
  if(state.ak>.01&&A.act?.P&&!high){let h=A.act.P.h,k=state.ak,low=k*Math.max(0,1-h[1]/(.5*size)),p=mvAt(A,[h[0],0,h[2]+.12*low]);shade.position.x=mix(shade.position.x,p.x,k);shade.position.z=mix(shade.position.z,p.z,k);shade.scale.multiplyScalar(1+.55*low)}
  if(me.entering){let k=me.entering.through();body.castShadow=k>.2;shade.visible=k>-.05;if(!renderer)root.visible=k>.02}else body.castShadow=true
 }
 // ---- contact. The height of everything under and around the body is drawn on a fine grid, the skin of each limb is
 // known from the mesh, and every joint is turned just far enough to rest on what is there: nothing sinks in, nothing floats
 // ---- lying down is one movement through five shapes: sitting, legs lifted, turning, on the back with the knees up, flat.
 // A curve without corners runs through them, and what each limb needs to clear the bed is worked out beforehand and smoothed,
 // so nothing is corrected (and nothing jumps) while it plays. Getting up is the same movement backwards
 const joints=['spine','head',...[-1,1].flatMap(s=>['thigh','calf','foot','arm','fore','hand'].map(n=>n+s))]
 function readPose(){let k={x:state.x,z:state.z,yaw:state.yaw,y:bones.hip.position.y,p:bones.hip.rotation.x};for(let n of joints){let e=bones[n].rotation;k[n+'.x']=e.x;k[n+'.y']=e.y;k[n+'.z']=e.z}return k}
 function setPose(k){let b=bones;b.hip.position.set(0,k.y,0);b.hip.rotation.set(k.p,0,0);for(let n of joints)b[n].rotation.set(k[n+'.x'],k[n+'.y'],k[n+'.z'])}
 // curve through values at uneven places, without overshoot
 function curve(l,v){
  let n=l.length,h=[],d=[],m=new Array(n).fill(0);for(let i=0;i<n-1;i++){h.push(l[i+1]-l[i]);d.push((v[i+1]-v[i])/h[i])}
  for(let i=1;i<n-1;i++)if(d[i-1]*d[i]>0){let a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])}
  return t=>{let i=0;while(i<n-2&&t>l[i+1])i++;let u=Math.max(0,Math.min(1,(t-l[i])/h[i])),w=u*u,c=w*u;return (2*c-3*w+1)*v[i]+(c-2*w+u)*h[i]*m[i]+(3*w-2*c)*v[i+1]+(c-w)*h[i]*m[i+1]}
 }
 function makeClip(item,from,to,on){
  let soft=0,F=(x,z)=>on.F(x,z)-(soft?soft*on.dent(x,z):0)
  let keep={...state},was=age,frame0=frameOf,b=bones,held=clip;clip=null;age=0;frameOf=item
  let still={walk:0,reach:0,lean:0,look:0,crouch:0,lay:0};Object.assign(state,still,from,{recline:0});let l0=lie;lie=null;pose();let a=readPose();lie=l0;Object.assign(state,still,to,{recline:1});pose();let e=readPose()
  e.yaw=a.yaw+angle(e.yaw-a.yaw)
  // the same turn can be written in two ways: take the one closer to where the limb comes from
  for(let n of joints){let two=[[e[n+'.x'],e[n+'.y'],e[n+'.z']],[e[n+'.x']+pi,pi-e[n+'.y'],e[n+'.z']+pi]].map(l=>l.map((v,i)=>{let o=a[n+'.'+'xyz'[i]];return o+angle(v-o)})),d=two.map(l=>l.reduce((t,v,i)=>t+Math.abs(v-a[n+'.'+'xyz'[i]]),0)),l=two[d[0]<=d[1]?0:1];'xyz'.split('').forEach((c,i)=>e[n+'.'+c]=l[i])}
  let way=(l,turn,go,p,spine,head,thigh,calf,arm,fore,extra={})=>{let k={...a,l,p,yaw:mix(a.yaw,e.yaw,turn),x:mix(a.x,e.x,go),z:mix(a.z,e.z,go*go),y:mix(a.y,e.y,.5)};Object.assign(k,{'spine.x':spine,'head.x':head,'head.y':0});for(let s of [-1,1]){k['thigh'+s+'.x']=thigh-(s<0?.05:0);k['thigh'+s+'.z']=s*.06;k['calf'+s+'.x']=calf;k['foot'+s+'.x']=.18;k['foot'+s+'.y']=s*.10;k['arm'+s+'.x']=arm;k['arm'+s+'.y']=0;k['arm'+s+'.z']=s*.30;k['fore'+s+'.x']=fore;k['fore'+s+'.y']=0;k['hand'+s+'.x']=.1}return Object.assign(k,extra)}
  let keys=[{...a,l:0},way(.24,.10,.16,-.34,.20,0,-1.62,.70,.40,-.40),way(.46,.62,.55,-.52,.27,0,-1.55,.72,.46,-.42),way(.68,.97,.88,-.86,.30,0,-1.18,1.02,.40,-.62),{...e,l:1}]
  // hips on the mattress in the shapes in between
  for(let k of keys.slice(1,4)){soft=on.dent?dentAt(k.l):0;Object.assign(state,{x:k.x,z:k.z,yaw:k.yaw});let w=world();root.position.x=w.x;root.position.z=w.z;root.rotation.y=w.yaw;setPose(k);k.y+=(EPS-gap(['hip'],F,.25))/size}
  let L=keys.map(k=>k.l),names=Object.keys(a),run={};for(let n of names)run[n]=curve(L,keys.map(k=>k[n]))
  // clearance along the way: hips, back, both legs, both forearms
  let N=33,fix={y:[],s:[],'t-1':[],t1:[],'f-1':[],f1:[]},base=t=>{let k={};for(let n of names)k[n]=run[n](t);return k}
  for(let i=0;i<N;i++){
   soft=on.dent?dentAt(i/(N-1)):0;let k=base(i/(N-1)),w,go={y:0,s:0,'t-1':0,t1:0,'f-1':0,f1:0};if(i&&i<N-1){Object.assign(state,{x:k.x,z:k.z,yaw:k.yaw});w=world();root.position.x=w.x;root.position.z=w.z;root.rotation.y=w.yaw;setPose(k)
    go.y=Math.max(-.12,Math.min(.2,(EPS-gap(['hip'],F,.25))/size));b.hip.position.y+=go.y
    for(let n=0;n<3;n++){let d=EPS-gap(['spine','head'],F,.3,undefined,5);if(d<=.002)break;go.s+=d/.42/size;b.spine.rotation.x+=d/.42/size}
    for(let s of [-1,1]){for(let n=0;n<8;n++){let d=EPS-gap(['thigh'+s,'calf'+s,'foot'+s],F,.45,undefined,8);if(d<=.002)break;d=Math.min(.22,d/.5/size);go['t'+s]+=d;b['thigh'+s].rotation.x-=d}
     for(let n=0;n<4;n++){let d=EPS-gap(['fore'+s,'hand'+s],F,.3,undefined,3);if(d<=.002)break;d=Math.min(.3,d/.2/size);go['f'+s]+=d;b['fore'+s].rotation.x-=d}}}
   for(let n in fix)fix[n].push(go[n])}
  for(let n in fix){let v=fix[n];if(n!=='y')v=v.map((_,i)=>Math.max(v[i-1]??0,v[i],v[i+1]??0));for(let k=0;k<5;k++)v=v.map((q,i)=>i&&i<N-1?((v[i-1]+q*2+v[i+1])/4):0);fix[n]=curve(v.map((_,i)=>i/(N-1)),v)}
  Object.assign(state,keep);age=was;frameOf=frame0;clip=held
  return {sig:sigOf(item),at(t){let k=base(t);k.y+=fix.y(t);k['spine.x']+=fix.s(t);for(let s of [-1,1]){k['thigh'+s+'.x']-=fix['t'+s](t);k['fore'+s+'.x']-=fix['f'+s](t)}return k}}
 }
 const toes=.065   // how high the heels go, at a height of 1.75
 const EPS=.003,flatThing=v=>v.h<=4||!!products[v.id].drape
 function ground(){return (bed?.023:lounge?.018:.005)+rise}
 // rugs lift the feet a little
 function groundAt(x,z){
  let base=bed?.023:lounge?.018:.005,top=0
  for(let it of list()){let r=it.rec;if(!isProp(r.v)||onWall(r.v)||r.on||!flatThing(r.v)||(r.y||0)>.05)continue;let a=-r.deg*pi/180,c=Math.cos(a),n=Math.sin(a),dx=x-r.x,dz=z-r.z;if(Math.abs(dx*c+dz*n)<r.v.w/200&&Math.abs(-dx*n+dz*c)<r.v.d/200)top=Math.max(top,(r.y||0)+Math.min(.035,r.v.h/100)+.002-base)}
  return top
 }
 function skinOf(){
  let P=meshes.people[gender];if(P.skin)return P.skin
  let g=P.g,p=g.attributes.position,own=ownBones(P,K),uv=g.attributes.uv,names=Object.keys(K.layout),cells={},out={}
  for(let i=0;i<p.count;i++){
   let name=names[own[i]],hair=gender==='woman'&&uv.getX(i)<.5&&uv.getY(i)>K.hair;if(K.stiff&&name==='spine'&&p.getY(i)>centers.head.y+.02)name='head';if(hair&&(name!=='head'||p.getY(i)<centers.head.y+.03))continue // long hair gives way
   let c=centers[name],x=p.getX(i)-c.x,y=p.getY(i)-c.y,z=(p.getZ(i)-c.z)*(hair?.93:1),l=cells[name]??=new Map(),id=[x,y,z].map(q=>Math.round(q/.014)).join(),o=l.get(id),far=Math.hypot(x,z);if(!o||far>o[3])l.set(id,[x,y,z,far])}
  if(gender==='woman'){let back=new Map(),key=(x,y)=>Math.round(x/.025)+'_'+Math.round(y/.025),hair=i=>uv.getX(i)<.5&&uv.getY(i)>K.hair,list=[];for(let i=0;i<p.count;i++)if(!hair(i)&&p.getY(i)>.85&&p.getY(i)<1.75){let k=key(p.getX(i),p.getY(i));back.set(k,Math.min(back.get(k)??9,p.getZ(i)))}
   for(let i=0;i<p.count;i++){if(!hair(i))continue;let x=p.getX(i),y=p.getY(i),z=p.getZ(i),edge=9;if(y>centers.head.y+.12)continue;for(let u=-2;u<3;u++)for(let v=-1;v<2;v++)edge=Math.min(edge,back.get((Math.round(x/.025)+u)+'_'+(Math.round(y/.025)+v))??9);let top=Math.min(1,(centers.head.y+.12-y)/.10);if(edge>1)edge=-.10;if(z<edge-.004)list.push(i,z,z+(edge-.004+(z-edge)*.12-z)*top)}
   P.flat=list;P.flatAt=0}
  for(let n of names)out[n]=Float32Array.from([...(cells[n]?.values()||[])].flatMap(q=>q.slice(0,3)))
  return P.skin=out
 }
 // ---- bedding gives way. A duvet, a throw or a pillow is not a board: folds are pressed flat under the body and the cloth
 // rises again beside it. The body is first laid on the pressed surface, then the cloth is moved out from under its real skin
 const softThing=it=>{let v=it.rec.v,b=products[v.id];return b.prop?b.group==='ผ้า'&&!onWall(v):['bed','slat','draw','head','sofa','pouf'].includes(b.type)}
 // bedding and loose cushions give up to a pillow's height, firm upholstery stays as it is
 const givesTo=(it,level)=>!softThing(it)||['sofa','pouf'].includes(products[it.rec.v.id].type)?-9:level+.24
 const fine=(a,b,c)=>Math.max(a.distanceToSquared(b),b.distanceToSquared(c),c.distanceToSquared(a))<.021
 function press(F,x,z,yaw){
  let ux=Math.sin(yaw),uz=Math.cos(yaw),l=[];for(let t=-.3;t<.85;t+=.03)for(let k=-.18;k<.19;k+=.045){let h=F(x+ux*t*size+uz*k,z+uz*t*size-ux*k);if(h>0)l.push(h)}
  l.sort((a,b)=>a-b);let L=l[Math.floor(l.length*.4)]??0
  return Object.assign((x,z)=>{let h=F(x,z),e=h-L;return h<0||e<=0||e>.24?h:Math.max(F.hard(x,z),L+.1*e)},{L})
 }
 // cushions that lean against the back are moved over a little while somebody lies there
 const leaning=it=>{let b=products[it.rec.v.id];return /^(pillow|cushion)$/.test(b.prop||'')&&it.rec.v.h>28}
 let dents=[],dentNow=0,aside=[]
 const near0=(a,b)=>Math.abs(a-b)<1e-4
 const dentAt=t=>ease((t-.2)/.72)
 function setDent(w){if(w===dentNow)return;let was=dentNow;dentNow=w;for(let c of aside){let p=c.root.position;if(near0(p.x,c.x+c.dx*was)&&near0(p.z,c.z+c.dz*was)){p.x=c.x+c.dx*w;p.z=c.z+c.dz*w}}for(let d of dents){let p=d.a.array;for(let i=0;i<d.at.length;i++){let k=d.at[i]*3;for(let j=0;j<3;j++)d.push[k+j]=d.go[i*3+j]*w}
  // where two people press the same cloth the deeper dent counts, and it rises only as far as the other one lets it
  let all=[...d.a.pushes.values()];for(let n of d.at){let k=n*3,best=null,s=0;for(let q of all){let l=q[k]**2+q[k+1]**2+q[k+2]**2;if(l>s){s=l;best=q}}for(let j=0;j<3;j++)p[k+j]=d.a.rest[k+j]+(best?best[k+j]:0)}d.a.needsUpdate=true}}
 function cleanDent(){setDent(0);for(let d of dents)d.a.pushes.delete(me);dents=[];aside=[]}
 // how far the cloth has to go down, on the grid of the field and for every point of the cloth
 function makeDent(items,F,L){
  let {q,n,X0,Z0,A,read}=F.grid,U=new Float32Array(n*n).fill(9),v=new T.Vector3(),step=q*.9,far=step*1.42,N=body.geometry.attributes.position.count,D=new Float32Array(n*n),w=[]
  root.updateMatrixWorld(true);rig.update()
  for(let i=0;i<N;i++){body.getVertexPosition(i,v);v.applyMatrix4(body.matrixWorld);let a=Math.round((v.x-X0)/q),c=Math.round((v.z-Z0)/q);if(a<3||c<3||a>n-4||c>n-4)continue;for(let x=-3;x<4;x++)for(let z=-3;z<4;z++){let k=(c+z)*n+a+x;if(v.y<U[k])U[k]=v.y}}
  for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){let k=j*n+i;U[k]=Math.min(U[k],U[k-1]+step,U[k-n]+step,U[k-n-1]+far,U[k-n+1]+far)}
  for(let j=n-2;j>0;j--)for(let i=n-2;i>0;i--){let k=j*n+i;U[k]=Math.min(U[k],U[k+1]+step,U[k+n]+step,U[k+n+1]+far,U[k+n-1]+far)}
  let C=read(U),hard=F.hard;for(let j=0;j<n;j++)for(let i=0;i<n;i++){let k=j*n+i,h=A[k];if(h>0&&h<L+.25&&h>U[k]-.008)D[k]=Math.max(0,h-Math.max(U[k]-.008,hard(X0+i*q,Z0+j*q)))}
  let a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),inv=new T.Matrix4()
  for(let it of items.filter(softThing)){let top=givesTo(it,L);it.root.traverse(m=>{
   if(!m.isMesh||m.isSkinnedMesh||m.userData.beam||m.userData.view||m===shade)return;for(let o=m;o;o=o.parent)if(!o.visible)return
   let g=m.geometry,p=g.attributes.position,I=g.index?.array,K=I?I.length:p.count,on=new Set(),wide=[];if(!p)return
   for(let i=0;i<K;i+=3){let t=[0,1,2].map(j=>I?I[i+j]:i+j);a.fromBufferAttribute(p,t[0]).applyMatrix4(m.matrixWorld);if(a.y<L-.3||a.y>L+.4||Math.abs(a.x-X0-n*q/2)>n*q/2||Math.abs(a.z-Z0-n*q/2)>n*q/2)continue;b.fromBufferAttribute(p,t[1]).applyMatrix4(m.matrixWorld);c.fromBufferAttribute(p,t[2]).applyMatrix4(m.matrixWorld);if(fine(a,b,c)){wide.push(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a)));t.forEach(i=>on.add(i))}}
   // coarse cloth has to give way over the length of its own threads
   wide.sort((a,b)=>a-b);let reach=wide.length?Math.max(0,wide[Math.floor(wide.length*.9)]-.045):0
   let at=[],from=[],go=[];inv.copy(m.matrixWorld).invert()
   for(let i of on){a.fromBufferAttribute(p,i);b.copy(a).applyMatrix4(m.matrixWorld);if(b.y>top)continue;let to=C(b.x,b.z)-.012;let deep=F(b.x,b.z)-b.y>.005,far=Math.max(reach,deep?.06:0);if(far)for(let e=0;e<16;e++){let r=far*(e%2?1:.55);to=Math.min(to,C(b.x+Math.cos(e*pi/8)*r,b.z+Math.sin(e*pi/8)*r)-.012)}if(deep)to-=.012;if(to<0||to>=b.y)continue;c.set(b.x,to,b.z).applyMatrix4(inv).sub(a);at.push(i);from.push(a.x,a.y,a.z);go.push(c.x,c.y,c.z)}
   if(!at.length)return
   if(!m.userData.loose){let k=new T.BufferGeometry(),l=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);l.set([a.x,a.y,a.z],i*3)}for(let n in g.attributes)if(n!=='position')k.setAttribute(n,g.attributes[n]);k.setAttribute('position',new T.BufferAttribute(l,3));k.setIndex(g.index);for(let r of g.groups)k.addGroup(r.start,r.count,r.materialIndex);k.userData=g.userData;k.boundingBox=g.boundingBox;k.boundingSphere=g.boundingSphere;m.geometry=k;m.userData.loose=true;owned.push(k)}
   {let A=m.geometry.attributes.position;if(!A.pushes?.size){A.rest=A.array.slice();A.pushes=new Map()}else at.forEach((n,i)=>{for(let j=0;j<3;j++)go[i*3+j]+=from[i*3+j]-A.rest[n*3+j]});let push=new Float32Array(A.array.length);A.pushes.set(me,push);dents.push({a:A,at,go,push})}})}
  return read(D)
 }
 // two bones bent so the hand lands on a point. The elbow lies low beside the body, the forearm goes over it and never through it
 function handTo(s,point,F,own,L){
  let a=bones['arm'+s],f=bones['fore'+s],h=bones['hand'+s],t,e,end=new T.Vector3(),q=new T.Quaternion(),turn=new T.Quaternion(),X=new T.Vector3(1,0,0),best=null,v=new T.Vector3(),S=skinOf()['fore'+s]
  root.updateMatrixWorld(true);t=a.parent.worldToLocal(point.clone()).sub(a.position);let d=t.length(),lo=.05,hi=2.6,tip=e=>end.copy(h.position).applyAxisAngle(X,-e).add(f.position)
  for(let k=0;k<24;k++){e=(lo+hi)/2;tip(e).length()>d?lo=e:hi=e}
  q.setFromUnitVectors(tip(e).normalize(),t.normalize());f.rotation.set(-e,0,0);h.rotation.set(0,0,0)
  for(let k=0;k<72;k++){a.quaternion.setFromAxisAngle(t,k*pi/36).multiply(q);let low=gap(['arm'+s,'fore'+s],F,.4);if(low<-.015)continue
   let m=f.matrixWorld.elements,c=0;for(let i=0;i<S.length;i+=3)if(own(m[0]*S[i]+m[4]*S[i+1]+m[8]*S[i+2]+m[12],m[2]*S[i]+m[6]*S[i+1]+m[10]*S[i+2]+m[14])>m[1]*S[i]+m[5]*S[i+1]+m[9]*S[i+2]+m[13]+.015)c++
   f.getWorldPosition(v);let z=Math.abs(v.y-L-.08)+c/S.length*3*2+strain(armTwist(K,s,a.quaternion))*.5;if(!best||z<best[0])best=[z,k,c/S.length*3]}
  if(!best)return 9;turn.setFromAxisAngle(t,best[1]*pi/36);a.quaternion.copy(turn).multiply(q);return best[2]
 }
 const chain=(it,uid)=>{for(let n=0;it&&n<6;n++){if(it.uid===uid)return true;it=scene.userData.items.get(it.rec.on)}return false}
 function fieldOf(items,cx,cz,R,cap,split){
  const q=.015,n=Math.ceil(2*R/q),A=new Float32Array(n*n).fill(-1),C=split&&new Float32Array(n*n).fill(-1),X0=cx-R,Z0=cz-R,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),B=new T.Box3()
  for(let it of items){let gives=split?givesTo(it,split):-9;it.root.updateMatrixWorld(true);it.root.traverse(m=>{
   if(!m.isMesh||m.isSkinnedMesh||m.userData.beam||m.userData.view||m===shade)return;for(let o=m;o;o=o.parent)if(!o.visible)return
   let g=m.geometry,p=g.attributes.position,I=g.index?.array,N=I?I.length:p.count;if(!p)return;if(!g.boundingBox)g.computeBoundingBox();B.copy(g.boundingBox).applyMatrix4(m.matrixWorld);if(B.max.x<X0||B.min.x>cx+R||B.max.z<Z0||B.min.z>cz+R||B.min.y>cap)return
   for(let i=0;i<N;i+=3){
    a.fromBufferAttribute(p,I?I[i]:i).applyMatrix4(m.matrixWorld);b.fromBufferAttribute(p,I?I[i+1]:i+1).applyMatrix4(m.matrixWorld);c.fromBufferAttribute(p,I?I[i+2]:i+2).applyMatrix4(m.matrixWorld);if(Math.min(a.y,b.y,c.y)>cap)continue
    let x0=Math.max(0,Math.ceil((Math.min(a.x,b.x,c.x)-X0)/q-.5)),x1=Math.min(n-1,Math.floor((Math.max(a.x,b.x,c.x)-X0)/q+.5)),z0=Math.max(0,Math.ceil((Math.min(a.z,b.z,c.z)-Z0)/q-.5)),z1=Math.min(n-1,Math.floor((Math.max(a.z,b.z,c.z)-Z0)/q+.5)),d=(b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z);if(Math.abs(d)<1e-9)continue
    let e=.004/Math.sqrt(Math.abs(d)),firm=split&&!(Math.max(a.y,b.y,c.y)<gives&&fine(a,b,c))
    for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){let X=X0+i*q,Z=Z0+j*q,u=((X-a.x)*(c.z-a.z)-(c.x-a.x)*(Z-a.z))/d,v=((b.x-a.x)*(Z-a.z)-(X-a.x)*(b.z-a.z))/d;if(u<-e||v<-e||u+v>1+e)continue;let y=a.y+u*(b.y-a.y)+v*(c.y-a.y);if(y<=cap){let k=j*n+i;if(y>A[k])A[k]=y;if(firm&&y>C[k])C[k]=y}}
   }})}
  const read=B=>(x,z)=>{let i=Math.round((x-X0)/q),j=Math.round((z-Z0)/q);return i<0||j<0||i>=n||j>=n?-1:B[j*n+i]},F=read(A);return split?Object.assign(F,{hard:read(C),grid:{q,n,X0,Z0,A,read}}):F
 }
 // least distance between the skin of some limbs and what is under it; something much higher than the limb is a wall, not a support
 function gap(names,F,wall=.3,low=ground(),skip=0){
  let S=skinOf(),m=9,few=skip?new Array(skip+1).fill(9):null;root.updateMatrixWorld(true)
  for(let name of names){let e=bones[name].matrixWorld.elements,p=S[name];for(let i=0;i<p.length;i+=3){let x=p[i],y=p[i+1],z=p[i+2],Y=e[1]*x+e[5]*y+e[9]*z+e[13],h=Math.max(low,F(e[0]*x+e[4]*y+e[8]*z+e[12],e[2]*x+e[6]*y+e[10]*z+e[14])),d=Y-h;if(d>-wall){if(!few){if(d<m)m=d}else if(d<few[skip]){let k=skip;while(k&&few[k-1]>d){few[k]=few[k-1];k--}few[k]=d}}}}
  return few?few[skip]:m
 }
 function over(name,F){let S=skinOf()[name],e,m=9,t=0;root.updateMatrixWorld(true);e=bones[name].matrixWorld.elements;for(let i=0;i<S.length;i+=3){let x=S[i],y=S[i+1],z=S[i+2],d=e[1]*x+e[5]*y+e[9]*z+e[13]-F(e[0]*x+e[4]*y+e[8]*z+e[12],e[2]*x+e[6]*y+e[10]*z+e[14]);if(d>1)d=.3;m=Math.min(m,d);t+=d}return [m,t/S.length*3]}
 // some limbs as a surface, for a hand to rest on
 function ownTop(names){
  let S=skinOf(),G=new Map();root.updateMatrixWorld(true)
  for(let n of names){let e=bones[n].matrixWorld.elements,p=S[n];for(let i=0;i<p.length;i+=3){let x=e[0]*p[i]+e[4]*p[i+1]+e[8]*p[i+2]+e[12],y=e[1]*p[i]+e[5]*p[i+1]+e[9]*p[i+2]+e[13],z=e[2]*p[i]+e[6]*p[i+1]+e[10]*p[i+2]+e[14];for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){let k=(Math.round(x/.025)+u)+'_'+(Math.round(z/.025)+v);if(y>(G.get(k)??-9))G.set(k,y)}}}
  return (x,z)=>G.get(Math.round(x/.025)+'_'+Math.round(z/.025))??-9
 }
 // turn from lo towards hi and stop at the first angle that is free
 function ease1(set,lo,hi,ok){
  let n=Math.max(4,Math.ceil(Math.abs(hi-lo)/.07)),at=lo;set(lo);if(ok())return lo
  for(let i=1;i<=n;i++){let t=lo+(hi-lo)*i/n;set(t);if(ok()){for(let k=0;k<6;k++){let m=(at+t)/2;set(m);if(ok())t=m;else at=m}set(t);return t}at=t}
  return hi
 }
 // the free place on a seat: how high it is, where its front edge and its back are, seen in the direction the person will face
 // clutter: how high the things of others stand on the place itself; the back and the arms of the seat are not in the way
 function seatAt(item,F,cx,cz,yaw,bare){
  let r=item.rec,look=(x,z)=>{let [a,b]=spin(r,x,z);return F(a,b)},fx=Math.sin(yaw),fz=Math.cos(yaw),mid=[]
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)mid.push(look(cx+i*.05*fz+j*.045*fx,cz-i*.05*fx+j*.045*fz))
  mid.sort((a,b)=>a-b);let level=mid[Math.floor(mid.length*.4)],front=0,back=-1
  for(let t=0;t<.9;t+=.015){let h=Math.max(...[-.09,0,.09].map(i=>look(cx+t*fx+i*fz,cz+t*fz-i*fx)));if(h<level-.09)break;front=t}
  for(let t=0;t<.9;t+=.015){let h=Math.max(...[-.15,-.12,-.09,-.06,-.03,0,.03,.06,.09,.12,.15].map(i=>look(cx-t*fx+i*fz,cz-t*fz-i*fx)));if(h>level+(t>.05?.06:.17)||h<0){back=t;break}}
  return {level,front,back:back<0?.9:back,clutter:bare===F?0:bare?mid2(bare).at(-3):mid.at(-3)-level}
  function mid2(B){let l=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){let [a,b]=spin(r,cx+i*.05*fz+j*.045*fx,cz-i*.05*fx+j*.045*fz);l.push(F(a,b)-B(a,b))}return l.sort((a,b)=>a-b)}
 }
 const local=(item,[gx,gz])=>{let t=item.rec.deg*pi/180;return [gx*Math.cos(t)-gz*Math.sin(t),gx*Math.sin(t)+gz*Math.cos(t)]}
 // hips far enough back to lean, far enough forward for the lower legs to pass the edge
 function hipSpot(q,x,z,yaw){let S=skinOf(),deep=0;for(let n of ['hip','spine']){let p=S[n];for(let i=0;i<p.length;i+=3)deep=Math.max(deep,-p[i+2])}
  let go=Math.max(q.front-(K.thigh-.085)*size,-q.back+deep*size+.012);go=Math.max(-.32,Math.min(.4,go));return [x+go*Math.sin(yaw),z+go*Math.cos(yaw)]}
 // from the hips to the crown of the head
 function headTop(){let p=skinOf().head,m=0;for(let i=1;i<p.length;i+=3)m=Math.max(m,p[i]);return (m+centers.head.y-centers.hip.y)*size}
 // take the shape for a place; state itself is left alone
 let lastF
 function settle(item,to,kind){
  let keep={...state},was=age,frame0=frameOf,at={...keep};age=0;frameOf=item;let held=clip;clip=null;Object.assign(state,{walk:0,reach:0,open:keep.open,lean:0,look:0,crouch:0,lay:0,...calmed,...still0},to)
  if(kind==='sit')sit=null;else lie=null
  let near=kind==='sit'?list().filter(t=>chain(t,item.uid)):list().filter(t=>chain(t,item.uid)||!onWall(t.rec.v)&&!chain(t,item.uid)),here=world(),b=bones
  if(kind!=='sit')cleanDent()
  let loose=kind==='sit'?[]:near.filter(leaning);if(loose.length)near=near.filter(t=>!loose.includes(t))
  let F=fieldOf(near,here.x,here.z,kind==='sit'?.85:1.45,to.level+.46,kind!=='sit'&&to.level),raw=F,dent=null,stand=null;if(kind!=='sit')F=press(raw,here.x,here.z,here.yaw)
  let turn=(n,i=0)=>v=>{b[n].rotation['xyz'[i]]=v},free=(...n)=>()=>gap(n,F)>=EPS
  lastF=F;pose()
  if(kind==='sit'){
   for(let s of [-1,1]){b['thigh'+s].rotation.x=-pi/2;b['calf'+s].rotation.x=pi/2}
   // a rail or an arm low over the seat is not something to sit on: come forward until the hips are clear of it
   {let gx=Math.sin(here.yaw),gz=Math.cos(here.yaw),x0=root.position.x,z0=root.position.z,put=n=>{root.position.x=x0+gx*.015*n;root.position.z=z0+gz*.015*n},see=()=>gap(['hip','thigh-1','thigh1'],F,.17,-1),best=[0,see()],first=best[1]
    for(let n=1;n<20&&best[1]<-.028;n++){put(n);let g=see();if(g>best[1]+.004)best=[n,g]}put(best[1]>first+.02?best[0]:0)}
   b.hip.position.y+=(EPS-gap(['hip','thigh-1','thigh1'],F,.17,-1))/size
   // feet flat on the floor when they reach it, otherwise the lower legs hang
   let legs=()=>{
   let hy=b.hip.position.y
   for(let s of [-1,1]){
    let want=Math.asin(Math.max(-.55,Math.min(.62,(K.calf+K.ankle-hy)/K.thigh))),t=ease1(turn('thigh'+s),-(pi/2+want),-(pi/2+want)-.6,()=>gap(['thigh'+s],F,.17,-1)>=EPS-.001);b['thigh'+s].rotation.z=s*.055
    b['calf'+s].rotation.x=-t-.05;b['foot'+s].rotation.set(.05,s*.1,0);if(gap(['foot'+s],()=>-1)<0)ease1(turn('calf'+s),b['calf'+s].rotation.x,b['calf'+s].rotation.x-.7,()=>{b['foot'+s].rotation.x=-b['thigh'+s].rotation.x-b['calf'+s].rotation.x;return gap(['foot'+s],()=>-1)>=-.002})
   }}
   legs()
   // trousers and shoes stay in front of the seat: slide forward until nothing of them is inside it
   let ux=Math.sin(here.yaw),uz=Math.cos(here.yaw),S=skinOf(),inside=()=>{root.updateMatrixWorld(true);let c=0;for(let n of ['calf-1','calf1','foot-1','foot1']){let e=b[n].matrixWorld.elements,p=S[n];for(let i=0;i<p.length;i+=3){let x=p[i],y=p[i+1],z=p[i+2],Y=e[1]*x+e[5]*y+e[9]*z+e[13];if(F(e[0]*x+e[4]*y+e[8]*z+e[12],e[2]*x+e[6]*y+e[10]*z+e[14])>Y+.012)c++}}return c}
   for(let n=0;n<18&&inside()>1;n++){root.position.x+=ux*.015;root.position.z+=uz*.015}
   // with the knees up on a low seat the hips can settle a little deeper
   for(let n=0;n<2;n++){legs();let d=gap(['hip','thigh-1','thigh1'],F,.17,-1);if(d<.006||d>.2)break;b.hip.position.y-=(d-EPS)/size}legs()
   // hands rest on the thighs, clear of armrests and cushions
   let own=ownTop(K.tall?['thigh-1','thigh1']:['thigh-1','thigh1','hip','spine']),self=(x,z)=>Math.max(F(x,z),own(x,z));b.spine.rotation.x=.04;let held={},out0=K.tall?-.02:.13
   for(let s of [-1,1]){let a=b['arm'+s].rotation,f=b['fore'+s].rotation,h=b['hand'+s].rotation,top=null
    for(let u of [-.55,-.4,-.25,-.1,.05])for(let y of K.tall?[.15,.3,.45,.6]:[0,.2,.4,.6])for(let e of [.5,.7,.9,1.1,1.3])for(let w of [-.3,0,.3]){a.set(u,-s*y,s*out0);f.set(-e,0,0);h.set(w,0,0);let [low,mean]=over('hand'+s,self);if(low<.003||gap(['fore'+s,'arm'+s],F,.4)<EPS||over('fore'+s,own)[0]<-.012)continue;let c=mean+Math.abs(w)*.01+Math.abs(u+.25)*.03;if(!top||c<top[0])top=[c,u,y,e,w]}
    held[s]=top;if(top){a.set(top[1],-s*top[2],s*out0);f.set(-top[3],0,0);h.set(top[4],0,0)}else{a.set(-.25,0,s*.13);f.set(-1.2,0,0);h.set(0,0,0);ease1(turn('fore'+s),K.tall?-.8:-1.2,K.tall?-1.2:-2,()=>gap(['fore'+s,'hand'+s],F,.25)>=EPS)}}
   // a hand that found no place does what the other one does
   for(let s of [-1,1])if(!held[s]&&held[-s]){let t=held[-s],a=b['arm'+s].rotation,f=b['fore'+s].rotation,h=b['hand'+s].rotation;a.set(t[1],-s*t[2],s*out0);f.set(-t[3],0,0);h.set(t[4],0,0);if(gap(['fore'+s,'hand'+s],F,.25)<0){a.set(-.25,0,s*.13);f.set(-1.2,0,0);h.set(0,0,0)}}
  }else{
   for(let s of [-1,1]){b['thigh'+s].rotation.set(0,0,s*.05);b['calf'+s].rotation.set(0,0,0);b['foot'+s].rotation.set(.38,s*.26,0);b['arm'+s].rotation.set(.2,0,s*.15);b['fore'+s].rotation.set(-.1,0,0);b['hand'+s].rotation.set(0,0,0)}
   b.spine.rotation.set(0,0,0);b.head.rotation.set(0,0,0)
   b.hip.position.y+=(EPS-gap(['hip'],F,.17))/size
   // back, neck and head in one straight line, the pillow gives way under them. Further down the bed, or a little to the side,
   // when a headboard, a standing pillow or an armrest is in the way
   if(loose.length)stand=fieldOf(loose,here.x,here.z,1.45,to.level+.46)
   // points of the body without anything under them, and inside a cushion
   let parts=['head','spine','hip','thigh-1','thigh1','calf-1','calf1','foot-1','foot1'],each=(n,ok)=>{root.updateMatrixWorld(true);let c=0,N=0,S=skinOf();for(let m of n){let e=b[m].matrixWorld.elements,p=S[m];for(let i=0;i<p.length;i+=3){let x=p[i],y=p[i+1],z=p[i+2];N++;if(ok(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]))c++}}return c/N}
   let hit=(...n)=>{root.updateMatrixWorld(true);let c=0,S=skinOf();for(let m of n){let e=b[m].matrixWorld.elements,p=S[m];for(let i=0;i<p.length;i+=3){let x=p[i],y=p[i+1],z=p[i+2],X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];if(raw.hard(X,Z)>Y+.03||raw(X,Z)>F.L+.24)c++}}return c}
   let ux=Math.sin(here.yaw),uz=Math.cos(here.yaw),x0=root.position.x,z0=root.position.z,y0=b.hip.position.y,best=null
   for(let m of [0,.04,.08,.12,-.04,-.08,-.12])for(let k=0;k<11;k++){if(m&&k>best.k+1)break;
    root.position.x=x0+ux*k*.04+uz*m;root.position.z=z0+uz*k*.04-ux*m;b.hip.position.y=y0;turn('head')(0);turn('spine')(0);b.hip.position.y+=(EPS-gap(['hip'],F,.17))/size
    let back=ease1(turn('spine'),-.05,.45,free('spine','head')),off=gap(['foot-1','foot1'],F,.3)>.12?.5:0,cost=Math.max(0,back-.02)*4+k*.03+off+Math.abs(m)*.5+Math.min(2,hit(...parts)*.02)+each(parts.slice(1),(X,Y,Z)=>raw(X,Z)<F.L-.07)*4+(stand?each(parts,(X,Y,Z)=>stand(X,Z)>Y)*2:0)
    if(!best||cost<best.cost-1e-6)best={cost,k,m,back,y:b.hip.position.y}}
   root.position.x=x0+ux*best.k*.04+uz*best.m;root.position.z=z0+uz*best.k*.04-ux*best.m;b.hip.position.y=best.y;turn('spine')(best.back);turn('head')(0)
   for(let t of loose){let f=fieldOf([t],here.x,here.z,1.45,9),q=t.root.position,cx=q.x-root.position.x,cz=q.z-root.position.z,side=Math.sign(cx*uz-cz*ux)||1,p=0;while(p<.24&&each(parts,(X,Y,Z)=>f(X-uz*side*p,Z+ux*side*p)>Y+.01)>.001)p+=.02;aside.push({root:t.root,x:q.x,z:q.z,side,p})}
   // cushions that touch move together
   for(let n=0;n<3;n++)for(let t of aside)for(let o of aside)if(t.side===o.side&&Math.hypot(t.x-o.x,t.z-o.z)<.42)t.p=Math.max(t.p,o.p)
   for(let t of aside){t.dx=uz*t.side*t.p;t.dz=-ux*t.side*t.p}
   // legs let go until calf and heel lie on the bed
   for(let s of [-1,1]){turn('calf'+s)(s<0?.05:.02);ease1(turn('thigh'+s),.12,-.7,free('thigh'+s,'calf'+s,'foot'+s));if(K.tall)ease1(turn('calf'+s),.45,.02,free('calf'+s,'foot'+s))}
   // arms beside the body, elbows and hands down; on a narrow seat a hand goes to the belly instead
   let own=ownTop(['spine','hip']),self=(x,z)=>Math.max(F(x,z),own(x,z))
   for(let s of [-1,1]){
    let a=b['arm'+s].rotation,f=b['fore'+s].rotation,h=b['hand'+s].rotation,done=false
    for(let wide of [.12,.08,.05]){
     a.set(0,0,s*wide);f.set(-.12,0,0);h.set(0,0,0);let t=ease1(turn('arm'+s),.42,-.4,()=>gap(['arm'+s],F)>=0),g=ease1(turn('fore'+s),-.03,-.9,()=>gap(['fore'+s,'hand'+s],F)>=-.012)
     if(t>-.2&&g>-.75&&over('hand'+s,F)[0]<.05&&over('fore'+s,F)[0]<.05&&hit('arm'+s,'fore'+s,'hand'+s)<2){done=true;break}}
    if(!done){
     // try a few places on the belly and take the one the arm reaches most freely
     let c=Math.cos(here.yaw),n=Math.sin(here.yaw),top=null
     for(let up of s<0?[.10,.05,.15]:[.17,.12,.22])for(let side of [.04,.08,.12]){let x=root.position.x-ux*up*size+s*side*size*c,z=root.position.z-uz*up*size-s*side*size*n,y=own(x,z);if(y<0)continue
      let bad=handTo(s,new T.Vector3(x,y+.035*size,z),F,own,F.L);if(bad>1)continue
      for(let w=-1.2;w<1.21;w+=.15){h.set(w,0,0);let [low,mean]=over('hand'+s,self),cost=mean+bad*1.2+Math.max(0,.002-low)*5+Math.abs(w)*.01;if(!top||cost<top[0])top=[cost,a.x,a.y,a.z,f.x,w]}}
     if(top){a.set(top[1],top[2],top[3]);f.set(top[4],0,0);h.set(top[5],0,0)}else{a.set(.1,0,s*.06);f.set(-.3,0,0);h.set(0,0,0)}}
   }
   if(raw.grid)dent=makeDent(near,raw,F.L)
  }
  // the folded skin is a little thinner than the stiff limbs used above: close the last gap with the real surface
  if(kind==='sit'){let P=meshes.people[gender].g.attributes,own=ownBones(meshes.people[gender],K),v=new T.Vector3(),m=9,names=Object.keys(K.layout),want=new Set(['hip','thigh-1','thigh1'].map(n=>names.indexOf(n)));root.updateMatrixWorld(true)
   for(let i=0;i<P.position.count;i++){if(!want.has(own[i]))continue;body.getVertexPosition(i,v);v.applyMatrix4(body.matrixWorld);let d=v.y-F(v.x,v.z);if(d>-.17&&d<m)m=d}
   if(m<.12)b.hip.position.y-=(m-EPS)/size}
  let out={F:raw,dent,y:b.hip.position.y,k:{},sig:sigOf(item),go:[(root.position.x-here.x),(root.position.z-here.z)]};for(let n in b)if(n!=='hip'&&!(kind==='sit'&&(n==='spine'||n==='head')))out.k[n]=[b[n].rotation.x,b[n].rotation.y,b[n].rotation.z]
  if(kind==='sit'){out.hang=gap(['foot-1','foot1'],()=>-1)>.07;sit=out}else lie=out
  Object.assign(state,at);age=was;frameOf=frame0;clip=held;return out
 }
 // changes when the piece, or something lying on it, changes
 const sigOf=item=>JSON.stringify([size,gender,item.rec.v,list().filter(t=>t!==item&&chain(t,item.uid)).map(t=>[t.rec.v,t.rec.at,t.rec.deg])])


 const tween=(time,to,flags={})=>({time,to,...flags})
 // ---- furniture frame: while a piece is in use, state.x/z/yaw are local to it, so it can be moved or turned freely
 let frameOf=null
 const list=()=>[...(scene.userData.items?.values()||[])]
 const spin=(r,x,z)=>{let a=r.deg*pi/180,c=Math.cos(a),n=Math.sin(a);return [r.x+x*c+z*n,r.z-x*n+z*c]}
 function world(){
  if(!frameOf)return state
  let r=frameOf.rec,[x,z]=spin(r,state.x,state.z);return {x,z,yaw:state.yaw+r.deg*pi/180}
 }
 function enter(item){
  let r=item.rec,a=-r.deg*pi/180,c=Math.cos(a),n=Math.sin(a),dx=state.x-r.x,dz=state.z-r.z
  Object.assign(state,{x:dx*c+dz*n,z:-dx*n+dz*c,yaw:state.yaw+a});frameOf=item
 }
 function leave(){me.berth=null;if(state.sw||state.up)Object.assign(state,calmed);swayed(frameOf);Object.assign(state,world());frameOf=null}
 // a swing, a rocking horse or a balance board goes over by sw about its pivot, and the child with it
 function swayed(item){
  let own=item&&products[item.rec.v.id].kid;if(!own?.py||!state.sw&&!item.sway)return
  let v=item.rec.v,k=v.h/products[v.id].h,f=state.sw*({swing:.42,ride:.17,stand:.16})[own.act],c=Math.cos(f),n=Math.sin(f),g=item.root.children[0];item.sway=!!state.sw;scene.backdrop=null
  if(own.act==='swing')g.traverse(m=>{if(m.isMesh&&/^(board|rope)$/.test(m.userData.part||'')){moving(m);m.rotation.x=f;m.position.set(0,own.py*(1-c),-own.py*n)}})
  else{let py=own.py*k;g.rotation.x=f;g.position.set(0,py*(1-c),-py*n);g.traverse(m=>{if(m.isMesh)moving(m)})}
  if(!f||frameOf!==item)return
  let py=own.py*k,y=root.position.y-py,z=state.z,[wx,wz]=spin(item.rec,state.x,y*n+z*c),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0)
  root.position.set(wx,py+y*c-z*n,wz);root.quaternion.setFromAxisAngle(Y,item.rec.deg*pi/180).multiply(new T.Quaternion().setFromAxisAngle(X,f)).multiply(new T.Quaternion().setFromAxisAngle(Y,state.yaw))
 }
 // real size of a piece in metres (sample rooms scale some stock models)
 function dims(item){
  let g=item.root.children[0],v=item.rec.v,b=products[v.id];if(b.like!=null&&isBed(v))b=products[b.like]
  if(g?.userData.base)return {w:v.w/100,d:v.d/100,h:v.h/100,sx:v.w/g.userData.base.w,sy:v.h/g.userData.base.h,sz:v.d/g.userData.base.d}
  let f=g?.userData.unit?g:g?.children.find(m=>m.userData.stock||m.userData.unit)||g,q=f?.isGroup?f.scale:{x:v.w/b.w,y:v.h/b.h,z:v.d/b.d}
  return {w:b.w/100*q.x,d:b.d/100*q.z,h:b.h/100*q.y,sx:q.x,sy:q.y,sz:q.z,g:f}
 }
 const playVerb={sit:'kidsit',lie:'kidlie',in:'playin',slide:'slide',swing:'swing',ride:'ride',stand:'rock'}
 const doorTypes=['cab','ward','mini','sink'],bedTypes=['bed','slat','draw','head']
 // what this piece lets the character do
 // things made for children are for the child alone; any: ask for whoever may do it (the menu calls the child in)
 function tasks(item,any){
  let uses=useTasks(item);if(uses.length)return gender==='kid'&&!any&&useGrown(item)?[]:uses
  if(onWall(item.rec.v)||isProp(item.rec.v))return []
  if(products[item.rec.v.id].room===12)return ['look']
  let toy=products[item.rec.v.id].kid;if(toy)return [...(any||gender==='kid')&&(item.rec.y||0)<.05?[playVerb[toy.act]]:[],'look']
  let t=products[item.rec.v.id].type,baked=!!item.root.children[0]?.userData.base,uid=item.uid,out=[]
  if(baked){
   if(uid==='Kumo')out.push('lie','edge')
   if(uid==='chair'||uid==='Lounge')out.push('sit')
   if(uid==='Aki'&&scene.userData.items.has('chair'))out.push('work')
   if(uid==='Ito'&&door)out.push('open')
   if(uid==='Hana'||uid==='shelf')return ['look']
  }else{
   if(bedTypes.includes(t))out.push('lie','edge')
   let raised=(item.rec.y||0)>.05,own=products[item.rec.v.id]
   if(!raised&&(['sofa','pouf','bench'].includes(t)||t==='chair'&&own.seat<.56))out.push('sit')
   if(!raised&&t==='sofa'&&item.rec.v.w>=175)out.push('nap')
   if(!raised&&doorTypes.includes(t)&&mainDoor(item.rec.v)>=0)out.push('open')
   if(topDoor(item)>=0)out.push('openup')
  }
  out.push('look');return out
 }
 // ---- route finding on a 10 cm grid around everything standing on the floor
 const RW=bed?5.2:lounge?6.4:plan.w,RD=plan?plan.d:5.2
 function reachOut(it){
  let r=it.rec,sig=[r.x,r.y,r.z,r.deg,r.v.w,r.v.d,r.v.h,r.open].join();if(it.out?.sig===sig)return it.out.box
  let box=null;if((r.y||0)<1.8&&it.root.children[0]){let b=new T.Box3(),q=new T.Box3();it.root.updateMatrixWorld(true);it.root.children[0].traverse(m=>{if(!m.isMesh||m.userData.beam||m.userData.view||!m.visible)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();q.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);if(q.min.y<1.8&&q.max.y>.05)b.union(q)});if(!b.isEmpty()&&Math.min(b.max.x-b.min.x,b.max.z-b.min.z)>.06)box=[b.min.x,b.max.x,b.min.z,b.max.z]}
  it.out={sig,box};return box
 }
 // beyond the walls of the room on show lie the other rooms of the home
 const beyond=(x,z)=>Math.abs(x)>RW/2-.05||Math.abs(z)>RD/2-.05||!!outline?.cut&&!outline.inside(x,z),home=()=>{let s=scene.userData.suite;return s?.list.length?s:null}
 // Walls are solid. behind: a place inside of a wall, a railing or a column gives the way back to the floor; walled: one of them
 // stands between two places
 const behind=(x,z,y)=>{if(!outline||outline.inside(x,z))return null;let h=home();return h?h.walled(x,z,y):behindSide(plan,outline,x,z,y)}
 const walled=(x0,z0,x1,z1)=>{let n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.045)||1;for(let i=0;i<=n;i++)if(behind(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n,.5))return true;return false}
 function solid(x,z,pad){
  // while someone walks through the room, people keep a step away from the viewer's eyes
  let eye=scene.userData.eye?.();if(eye&&RW*RD>=9&&Math.hypot(x-eye.x,z-eye.z)<.55+Math.max(0,pad))return true
  for(let o of crew.list)if(o!==me&&o.shown){let p=o.spot(),g=o.goal,r=(o.doing&&o.doing.action!=='walk'&&!o.goal?.36:.30)+Math.max(0,pad);if(Math.hypot(x-p.x,z-p.z)<r||g&&Math.hypot(x-g[0],z-g[1])<r||pad>.15&&o.exit&&Math.hypot(x-o.exit[0],z-o.exit[1])<r-.08)return true}
  // nobody stands closer to a wall than the back needs
  let gap=Math.max(.13*size,pad),far=beyond(x,z);if(home()&&(far||outline&&!outline.inside(x,z,gap))){if(home().blocked(x,z,gap))return true;if(far)return false}else if(outline&&!outline.inside(x,z,gap))return true
  if(!lead&&crew.pets?.near(x,z,Math.max(0,pad)-.1))return true
  for(let it of list()){
   let r=it.rec,v=r.v
   // things on the wall count when they reach out at body height, small things when they stand on the floor
   if(onWall(v)){let b=reachOut(it);if(b&&x>b[0]-pad&&x<b[1]+pad&&z>b[2]-pad&&z<b[3]+pad)return true;continue}
   if(it.uid==='shelf'||isProp(v)&&(r.on||(r.y||0)>.1||flatThing(v)))continue
   let {w,d}=dims(it)
   let a=-r.deg*pi/180,c=Math.cos(a),n=Math.sin(a),dx=x-r.x,dz=z-r.z
   if(Math.abs(dx*c+dz*n)<w/2+pad&&Math.abs(-dx*n+dz*c)<d/2+pad)return true
  }
  return false
 }
 // ---- how much of the body is inside of something right now. Only what stands on the floor, hangs or is stacked: small things on a
 // table and what is in use as a seat give way. parts: which bones to look at
 let probe=null
 const stiffThing=it=>{let v=it.rec.v;return !(isProp(v)&&(it.rec.on||flatThing(v)||v.h<26||products[v.id].group==='ผ้า'))}
 function stiffNear(skip){let at=root.position;return list().filter(it=>it!==skip&&stiffThing(it)&&(it.root.position.y<2)).map(it=>[it,solidCells(it,A.hands.leaf&&A.using===it.uid&&state.dk>.45?A.hands.leaf:null)]).filter(([it,g])=>g&&Math.hypot(it.root.position.x-at.x,it.root.position.z-at.z)<g.far+1.1)}
 const inQ=new T.Vector3(),inStiff=(near,p)=>!!behind(p.x,p.z,p.y)||near.some(([it,g])=>{inQ.copy(p);it.root.worldToLocal(inQ);return g.has(inQ.x,inQ.y,inQ.z)})
 function nearWall(){return !!outline&&!outline.inside(root.position.x,root.position.z,.85)}
 // whatever the body does, it stays on this side of the wall: a shoulder or a back that would go in moves the feet away from it
 function keepOut(){
  if(!nearWall()){kept.x*=.9;kept.z*=.9;return}
  probe??=bodyPoints(skinOf(),K);root.updateMatrixWorld(true);let p=new T.Vector3(),lo=[0,0],hi=[0,0],close=false;for(let {n,p:l} of probe){if(n[0]==='f'&&(n==='fore1'?state.gl:state.gr)>0&&Math.max(Math.abs(kept.x),Math.abs(kept.z))>.07)continue;p.copy(l).applyMatrix4(bones[n].matrixWorld);let q=behind(p.x,p.z,p.y);if(q)for(let i of [0,1]){let d=q[i]*(q[2]+.012);lo[i]=Math.min(lo[i],d);hi[i]=Math.max(hi[i],d)}else if(!close&&(kept.x||kept.z))close=!!behind(p.x-Math.sign(kept.x)*.03,p.z-Math.sign(kept.z)*.03,p.y)}
  let x=lo[0]+hi[0],z=lo[1]+hi[1],most=.34;if(x||z){kept.x=Math.max(-most,Math.min(most,kept.x+x));kept.z=Math.max(-most,Math.min(most,kept.z+z))}else if(!close){kept.x=Math.abs(kept.x)<.002?0:kept.x*.9;kept.z=Math.abs(kept.z)<.002?0:kept.z*.9}
 }
 function bodyHits(parts=/hip|spine|head|thigh|calf|arm/,skip){
  probe??=bodyPoints(skinOf(),K);let out=[],p=new T.Vector3(),q=new T.Vector3(),near=stiffNear(skip),edge=nearWall();if(!near.length&&!edge)return out
  root.updateMatrixWorld(true);for(let {n,p:l} of probe){if(!parts.test(n))continue;p.copy(l).applyMatrix4(bones[n].matrixWorld);if(edge&&behind(p.x,p.z,p.y)){out.push([n,'wall']);continue}for(let [it,g] of near){q.copy(p);it.root.worldToLocal(q);if(g.has(q.x,q.y,q.z)){out.push([n,it.uid]);break}}}
  return out
 }
 // the same for a stand that is only thought of
 function wouldHit(o,parts,skip){let keep={...state},f=frameOf,U=A.hands,u=[U.lean,U.dip,U.side,U.hold];U.lean=U.dip=U.side=0;U.hold=null;U.trial=true;let on=sit,off=lie;frameOf=null;sit=lie=null;Object.assign(state,{walk:0,reach:0,open:0,look:0,seat:0,recline:0,gr:0,gl:0,nod:0},o);pose();let h=bodyHits(parts,skip).length;frameOf=f;sit=on;lie=off;Object.assign(state,keep);[U.lean,U.dip,U.side,U.hold]=u;U.trial=false;pose();return h}
 function route(...a){if(home()&&(beyond(a[0],a[1])||beyond(a[2],a[3])))return farRoute(...a);return routeAt(.29,...a)||routeAt(.2,...a)||routeAt(.13,...a)}
 // from room to room, through the doors
 function farRoute(x0,z0,x1,z1){
  let s=home(),crowd=(x,z,r)=>crew.list.some(o=>{if(o===me||!o.shown)return false;let p=o.spot();return Math.hypot(p.x-x,p.z-z)<r&&Math.hypot(p.x-x0,p.z-z0)>.3})
  for(let w of [.24,.17,.1]){let l=gridWay(x0,z0,x1,z1,(x,z)=>Math.hypot(x-x0,z-z0)>.3&&(s.blocked(x,z,w)||crowd(x,z,.28+w))),e=l.at(-1);if(e&&Math.hypot(e[0]-x1,e[1]-z1)<.34){l.far=true;return l}}
  return null
 }
 // nothing stands between two near points
 const open2=(a,b,c,d)=>{let n=Math.ceil(Math.hypot(c-a,d-b)/.05);for(let i=1;i<n;i++)if(solid(a+(c-a)*i/n,b+(d-b)*i/n,.04))return false;return true}
 function routeAt(wide,x0,z0,x1,z1){
  const q=.1,nx=Math.max(1,Math.floor((RW-.4)/q)),nz=Math.max(1,Math.floor((RD-.4)/q)),X=i=>(i-(nx-1)/2)*q,N=nx*nz
  let free=new Uint8Array(N)
  // keep a full arm's swing away from things; squeeze past only when there is no other way
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)free[j*nx+i]=solid(X(i),(j-(nz-1)/2)*q,wide)?0:1
  const P=k=>[X(k%nx),(Math.floor(k/nx)-(nz-1)/2)*q]
  let s=-1,best=1e9
  for(let k=0;k<N;k++)if(free[k]){let [a,b]=P(k),d=Math.hypot(a-x0,b-z0);if(d<best&&(d<.12||d<.8&&open2(x0,z0,a,b))){best=d;s=k}}
  if(s<0)return null
  let cost=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),open=[[0,s]];cost[s]=0
  while(open.length){
   let m=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[m][0])m=i
   let [c,k]=open[m];open[m]=open[open.length-1];open.pop()
   if(c>cost[k]+1e-4)continue
   let i=k%nx,j=(k-i)/nx
   for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){
    let a=i+di,b=j+dj;if(!di&&!dj||a<0||b<0||a>=nx||b>=nz)continue
    let n=b*nx+a;if(!free[n]||di&&dj&&!(free[j*nx+a]&&free[b*nx+i]))continue
    let v=c+(di&&dj?1.414:1);if(v<cost[n]-1e-4){cost[n]=v;from[n]=k;open.push([v,n])}
   }
  }
  let e=-1;best=1e9
  for(let k=0;k<N;k++)if(cost[k]<1e9){let [a,b]=P(k),d=Math.hypot(a-x1,b-z1);if(d<best&&d<.62&&(d<.12||open2(a,b,x1,z1))){best=d;e=k}}
  if(e<0)return null
  let path=[];for(let k=e;k>=0;k=from[k])path.unshift(P(k))
  const clear=(a,b)=>{let d=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=0;t<=d;t+=.06){let u=d?t/d:0;if(solid(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,wide-.03))return false}return true}
  let out=[],at=path[0];if(best>=0&&Math.hypot(at[0]-x0,at[1]-z0)>.08)out.push(at)
  for(let i=0;i<path.length-1;){let j=path.length-1;while(j>i+1&&!clear(path[i],path[j]))j--;out.push(path[j]);i=j}
  let end=out[out.length-1]
  if(end&&clear(end,[x1,z1])&&out.length>1&&clear(out[out.length-2],[x1,z1]))out.pop()
  out.push([x1,z1]);return out
 }
 function* walk(x,z){
  let dx=x-state.x,dz=z-state.z,d=Math.hypot(dx,dz)
  if(d<.04)return
  let yaw=Math.atan2(dx,dz)
  yield tween(.12+Math.abs(angle(yaw-state.yaw))*.15,{yaw,look:0},{turn:true})
  yield tween(.3+d/(1.04*(K.pace||1)),{x,z},{d})
 }
 // when the other one stands in the way, look for a way round from here
 function* travel(path){
  let goal=path.at(-1);me.goal=goal
  if(path.far){ // a long way is walked in one go, and round whoever comes the other way
   for(let n=0;path&&n<8&&!pending;n++){let track=softTrack([[state.x,state.z],...path]),to=track.at(0).yaw;yield tween(.12+Math.abs(angle(to-state.yaw))*.15,{yaw:to,look:0},{turn:true});yield tween(.3+track.length/(1.04*(K.pace||1)),{},{d:track.length,far:true,track:track.at,inside:()=>true});if(!detour)break;detour=false;path=route(state.x,state.z,...goal)}
   me.goal=null;return}
  for(let i=0;i<path.length;i++){if(pending)break;yield* walk(...path[i]);if(!detour)continue;detour=false;let p=route(state.x,state.z,...goal);if(p){path=p;i=-1}else{yield tween(.7,{look:.2});i--}}
  me.goal=null
 }
 // first usable standing spot beside a piece: options are local [x,z,...extra]
 function reachSpot(item,options){
  // room for the shoulders at the standing spot, a tighter one only when nothing else is left
  for(let room of [.19,.10])for(let o of options){
   let [x,z]=spin(item.rec,o[0],o[1])
   if(!item.far&&(Math.abs(x)>RW/2-.1||Math.abs(z)>RD/2-.1)||solid(x,z,room)||walled(x,z,...[item.rec.x,item.rec.z].map((n,i)=>{let a=[x,z][i],d=Math.hypot(item.rec.x-x,item.rec.z-z);return a+(n-a)*Math.max(0,1-.1/(d||1))})))continue
   let path=route(state.x,state.z,x,z);if(path)return {o,path}
  }
 }
 // a second row of doors, above the one that is used first: overhead cabinets and the top of a high cupboard
 function topDoor(item){
  let p=products[item.rec.v.id];if(p.kid||!doorTypes.includes(p.type)||(item.rec.y||0)>.05)return -1;let g=item.root.children[0];if(!g||g.userData.base)return -1;if(g.userData.topDoor!=null)return g.userData.topDoor
  let main=mainDoor(item.rec.v),{g:f}=dims(item),inv=item.root.matrixWorld.clone().invert(),box=new Map();item.root.updateMatrixWorld(true);inv.copy(item.root.matrixWorld).invert()
  f?.traverse(m=>{let k=m.userData.part;if(!m.visible||!/^(door|pull):/.test(k||''))return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();let b=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld).applyMatrix4(inv);box.has(k)?box.get(k).union(b):box.set(k,b)})
  let y=n=>{let b=box.get('pull:'+n);return b?(b.min.y+b.max.y)/2:0},best=-1;for(let [k,b] of box){if(k[0]!=='d')continue;let n=+k.slice(5),q=box.get('pull:'+n);if(n===main||!q||y(n)<Math.max(1.1,main<0?0:box.get('door:'+main)?.max.y-.02)||q.min.x+q.max.x>=b.min.x+b.max.x-.03)continue;if(best<0||y(n)<y(best)-.01)best=n}
  return g.userData.topDoor=best}
 function doorOf(item,which){
  let g=item.root.children[0]
  if(g?.userData.base){
   let sx=item.rec.v.w/g.userData.base.w,sy=item.rec.v.h/g.userData.base.h,sz=item.rec.v.d/g.userData.base.d
   return {x:(hingeX-1.75)*sx,z:(hingeZ+2.3)*sz,grip:grip*sx,y:handleY*sy,door}
  }
  let {g:f}=dims(item),n=which??mainDoor(item.rec.v),kept=(item.hinges??={})[n];shutPart(item,'door:'+n);if(kept)return kept;let leaf=f?.children.filter(m=>m.userData.part==='door:'+n)||[],pull=f?.children.filter(m=>m.visible&&m.userData.part==='pull:'+n)||[];if(!leaf.length||!pull.length)return null
  item.root.updateMatrixWorld(true)
  let inv=item.root.matrixWorld.clone().invert(),box=l=>l.reduce((b,m)=>{m.geometry.computeBoundingBox();return b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld).applyMatrix4(inv))},new T.Box3())
  // measure in the piece's own frame: undo its turn first so boxes stay tight
  let turn=item.root.rotation.y;item.root.rotation.y=0;item.root.updateMatrixWorld(true);inv=item.root.matrixWorld.clone().invert()
  let a=box(leaf),b=box(pull),hinge=new T.Group()
  hinge.position.set(a.max.x,0,a.min.z);item.root.add(hinge);hinge.updateMatrixWorld(true);for(let m of [...leaf,...pull])hinge.attach(moving(m))
  item.root.rotation.y=turn;item.root.updateMatrixWorld(true);scene.backdrop=null
  return item.hinges[n]={x:a.max.x,z:a.min.z,grip:a.max.x-(b.min.x+b.max.x)/2,y:(b.min.y+b.max.y)/2,door:hinge}
 }
 // before standing up, wait until nobody stands there
 function* makeWay(item,x,z){let [a,b]=spin(item.rec,x,z);for(let n=0;n<16&&crew.list.some(o=>{let p=o.spot();return o!==me&&o.shown&&Math.hypot(p.x-a,p.z-b)<.5});n++)yield tween(.4,{look:.14})}
 const stay=()=>job?.ask?tween(1e9,{},{hold:true}):tween(job?.say?16:3.4,{look:job?.say?.03:-.18},{hold:true})
 // ---- who has which place. A sofa seats as many as fit side by side, a bed has a left and a right half; every place is a patch of
 // the piece, in its own directions, and nobody is given a patch that touches another's
 const patch=(x,z,yaw,side,back,front)=>{let c=Math.cos(yaw),n=Math.sin(yaw),X=[],Z=[];for(let [u,v] of [[-side,-back],[side,-back],[-side,front],[side,front]]){X.push(x+u*c+v*n);Z.push(z-u*n+v*c)}return [Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)]}
 let forAll=false;const others=uid=>crew.list.filter(o=>(forAll||o!==me)&&o.shown&&o.berth?.uid===uid),freePatch=(uid,b)=>!others(uid).some(({berth:{box:q}})=>b[0]<q[1]-.015&&q[0]<b[1]-.015&&b[2]<q[3]-.015&&q[2]<b[3]-.015)
 const seatPatch=(x,z,yaw)=>{let k=Math.max(.68,Math.min(1.06,size));return patch(x,z,yaw,.262*k,.24*k,.30*k)}
 const shares=['sit','edge','lie','nap']
 // [stand x, stand z, facing, seat x, seat z]
 function sitSpots(item){
  let {w,d}=dims(item),p=products[item.rec.v.id],type=p.type,two=w>=1.12&&type!=='sofa'?[.25,-.25]:[0],R=(p.bow||type==='bench'&&p.make?.bend||0)*(w*100/p.w),S=x=>R?R*(1-Math.cos(x/R)):0,E=S(w/2) // a seat bent round a centre: its ends come forward
  return type==='sofa'?(w<1.7?[.23,-.23]:w<1.86?[.277,-.277]:[.277,-.277,0]).map(k=>[k*w,d/2+.30,R?-k*w/R:0,k*w,d/2-.29-E+S(k*w)]):type==='chair'?(b=>[[0,d/2+.34,0,0,b],[w/2+.27,.05,0,0,b],[-w/2-.27,.05,0,0,b],[w/2+.24,-.12,0,0,b],[-w/2-.24,-.12,0,0,b]])(p.make?.back==='none'?0:Math.min(d/2-.34,-.04)):
   type==='bench'?[1,-1].flatMap(s=>two.map(k=>[k*w,s*(d/2+.34),(s>0?0:pi)-(R?k*w/R:0),k*w,S(k*w)-E/2])):[[0,d/2+.34,0],[0,-d/2-.34,pi],[w/2+.34,0,pi/2],[-w/2-.34,0,-pi/2]].map(o=>[...o,0,0])
 }
 // [stand x, stand z, facing, seat x, seat z, hips x, hips z, turn when flat]
 function bedSpots(item,action){
  let {w,d,sx,sy,sz}=dims(item),tall=headTop(),pz=-.61*sz
  if(action==='nap')return [.09*sz,d/2-.28,d/2-.22,d/2-.17].map(z=>[Math.min(.2,w*.1),d/2+.30,0,Math.min(.2,w*.1),d/2-.29,-w/2+.2+tall,z,pi/2])
  return [1,-1].map(s=>[s*(w/2+.335),pz+.6,s*pi/2,s*(w/2-.175),pz+.6,s*Math.min(.38*sx,w/2-.3),-d/2+.10+tall,0])
 }
 const lieBox=o=>{let k=.268*Math.max(.66,Math.min(1.06,size)),up=headTop(),down=.92*size;return o[7]?[o[5]-up,o[5]+down,o[6]-k,o[6]+k]:[o[5]-k,o[5]+k,o[6]-up,o[6]+down]}
 const boxOf=(action,o)=>action==='lie'||action==='nap'?lieBox(o):seatPatch(o[3],o[4],o[2])
 // is there a place left for this
 function fits(n){
  let it=scene.userData.items?.get(n.uid);if(!it||!shares.includes(n.action)||it.root.children[0]?.userData.base)return !others(n.uid).length;if(!others(n.uid).length)return true
  return (n.action==='sit'?sitSpots(it):bedSpots(it,n.action)).some(o=>freePatch(n.uid,boxOf(n.action,o)))
 }
 const narrow={lie:sayings.bed,edge:sayings.edge,sit:sayings.seat,nap:sayings.sofa}
 // no: a shake of the head and a few words
 function refuse(why){no=1.3;me.say?.(why)}
 function* visit(next){
  let {action,uid}=next,item=scene.userData.items?.get(uid);job=next;update()
  // one at a time: nobody uses a piece, or sleeps, while the other one does
  let other=action!=='walk'&&crew.list.find(o=>o!==me&&o.shown&&crew.clash(next,o.doing,me))
  if(other){if(!next.ask||next.soft){job=null;return}if(shares.includes(action)&&other.doing?.ask){refuse(narrow[action]);job=null;update();return}other.leave();let r=item?.rec,close=()=>{let p=other.spot();return r&&Math.hypot(p.x-r.x,p.z-r.z)<Math.max(r.v.w,r.v.d)/200+.75};for(let n=0;n<70&&other.shown&&(crew.clash(next,other.doing,me)||n<45&&close());n++){yield tween(.4,{look:.12});if(pending){job=null;return}}item=scene.userData.items?.get(uid)}
  me.doing=next
  const blocked=(why=sayings.way)=>{if(next.ask&&!next.soft)refuse(why);job=null;update()}
  if(action==='walk'){
   let all=home() // free to go into any room that is joined to this one
   if(all&&(beyond(state.x,state.z)||Math.random()<.5)){for(let i=0;i<12;i++){let [x,z]=all.somewhere(state.x,state.z);if(solid(x,z,.24))continue;let path=route(state.x,state.z,x,z);if(!path)continue;yield* travel(path);if(!pending)yield tween(1.4+Math.random()*2,{look:-.1},{hold:true});break}job=null;return}
   for(let i=0;i<14;i++){
    let x=(Math.random()-.5)*(RW-.8),z=(Math.random()-.5)*(RD-.8);if(solid(x,z,.24))continue
    let path=route(state.x,state.z,x,z);if(!path)continue
    yield* travel(path);yield tween(.58,{yaw:.6,look:.24});yield tween(1.2,{look:-.14},{hold:true});break
   }
   job=null;return
  }
  if(action==='work'){item=scene.userData.items.get('chair');action='sit'}
  if(!item)return blocked()
  if(useVerbs[action]){yield* useProp(A,item,action,next.ask,blocked);job=null;update();return}
  let baked=!!item.root.children[0]?.userData.base,{w,d,h,sx,sy,sz}=dims(item),type=products[item.rec.v.id].type
  if(action==='look'){
   let spots=[[0,d/2+.42,pi],[w/2+.42,0,-pi/2],[-w/2-.42,0,pi/2],[0,-d/2-.42,0]]
   if(item.uid==='shelf')spots=[[.9,1.25,pi+.6],[0,1.6,pi]]
   let go=reachSpot(item,spots);if(!go)return blocked()
   yield* travel(go.path);if(pending||!scene.userData.items.has(uid))return
   enter(item);yield tween(.5,{yaw:go.o[2],look:0});yield tween(.8,{look:.22,lean:h<.9?.2:.05});yield tween(next.ask?2.6:1.4,{look:-.2},{hold:true});yield tween(.5,{look:0,lean:0});leave()
  }
  if(action==='sit'){
   if(baked&&item.uid==='chair'){
    let go=reachSpot(item,[[.63*sx,0]]);if(!go)return blocked()
    yield* travel(go.path);if(pending)return;enter(item)
    let x=.63*sx,s=.04*sx,level=.525*sy;settle(item,{x:0,z:-.04,yaw:pi,level,seat:1,recline:0},'sit')
    yield tween(.67,{x,z:0,yaw:pi/2,swivel:1,level,look:-.19})
    yield tween(1.25,{x:s,seat:1,look:0},{bow:.34})
    yield tween(1.1,{swivel:0,yaw:pi,x:0,z:-.04,look:.02})
    me.exit=spin(item.rec,x,0);yield stay()
    yield* makeWay(item,x,0);yield tween(1,{swivel:1,yaw:pi/2,x:s,z:0})
    yield tween(1.2,{x,seat:0,look:0},{bow:.4});yield tween(.55,{swivel:0});leave()
   }else{
    // [stand x, stand z, facing, seat x, seat z]: the emptiest seat first
    let own=products[item.rec.v.id].seat,options=sitSpots(item)
    let level=baked?.4*sy:levelIn(item.rec.v,own||(type==='sofa'?.46:type==='bench'?.48:.41))
    if(baked)options=[[-w/2-.3,0,-pi/2,-.06,0],[0,-d/2-.3,pi,0,-.06],[0,d/2+.3,0,0,.06]]
    else options=options.filter(o=>freePatch(uid,boxOf('sit',o)));if(!options.length)return blocked(narrow.sit)
    let on=list().filter(t=>chain(t,uid)),R0=Math.hypot(w,d)/2+.1,F=fieldOf(on,item.rec.x,item.rec.z,R0,level+.5),F0=on.length>1?fieldOf([item],item.rec.x,item.rec.z,R0,level+.5):F
    options=options.map(o=>{let q=seatAt(item,F,o[3],o[4],o[2]),[a,b]=hipSpot(q,o[3],o[4],o[2]);return [...o.slice(0,3),a,b,{...q,clutter:seatAt(item,F,a,b,o[2],F0).clutter}]}).sort((a,b)=>Math.round((a[5].clutter-b[5].clutter)*20));if(options[0][5].clutter>.13)return blocked(sayings.onSeat)
    let go=reachSpot(item,options.filter(o=>o[5].clutter<=.13));if(!go)return blocked()
    me.berth={uid,box:seatPatch(go.o[3],go.o[4],go.o[2])}
    yield* travel(go.path);if(pending)return;enter(item)
    let [x,z,yaw,a,b,q]=go.o;level=q.level;{let [gx,gz]=local(item,settle(item,{x:a,z:b,yaw,level,seat:1,recline:0},'sit').go);a+=gx;b+=gz}
    yield tween(.5,{x,z,yaw,level,look:-.1})
    yield tween(1.3,{x:a,z:b,seat:1,look:0},{bow:.36})
    me.exit=spin(item.rec,x,z);satOn=uid;yield stay();yield* makeWay(item,x,z)
    yield tween(1.2,{x,z,seat:0,look:0},{bow:.42});leave()
   }
  }
  let toy=products[item.rec.v.id].kid;if(toy&&action!=='look'){if(gender!=='kid')return blocked(sayings.kids);if(action!=='kidlie')return yield* playWith(item,toy,next,blocked);action='lie'}
  if(action==='lie'||action==='edge'||action==='nap'){
   let sides,level,tall=headTop()
   if(baked){
    // sample-room bed: same layout as the others, with a thicker duvet to step around
    sides=[1,-1].map(s=>[s*1.28*sx,.19*sz,s*pi/2,s*.68*sx,.19*sz,s*.35*sx,-.83*sz+tall,0]);level=.578*sy
   }else if(toy){level=toy.y*sy;let ez=toy.side?d*.22:d*.12;sides=(toy.side?[1]:[1,-1]).map(s=>[s*(w/2+.27),ez,s*pi/2,s*(w/2-.20),ez,0,-d/2+.13+tall,0])
   }else if(action==='nap'){
    level=levelIn(item.rec.v,products[item.rec.v.id].seat||.46);sides=bedSpots(item,'nap')
   }else{
    level=item.rec.v.foam===0?bedOf[item.rec.v.id].rest:{bed:.53,slat:.61,draw:.5,head:.58}[type]*sy
    sides=bedSpots(item,action)
   }
   if(!baked&&!toy){let had=sides.length;sides=sides.filter(o=>freePatch(uid,boxOf(action,o)));if(!sides.length)return blocked(narrow[action])}
   // the emptier side first; nothing taller than a pillow may be where the body goes
   let F=fieldOf(list().filter(t=>chain(t,uid)&&!(action==='nap'&&leaning(t))),item.rec.x,item.rec.z,Math.hypot(w,d)/2+.15,level+.75),at=(x,z)=>{let [a,b]=spin(item.rec,x,z);return F(a,b)}
   if(action!=='edge')for(let o of sides){
    // the crown stays clear of the headboard or the armrest
    let [ux,uz]=[-Math.sin(o[7]),-Math.cos(o[7])],stop=9;for(let t=-.5;t<.45;t+=.015){let h=Math.max(...[-.1,0,.1].map(k=>at(o[5]+ux*(tall+t)+k*uz,o[6]+uz*(tall+t)+k*ux)));if(h>level+.36){stop=t;break}}
    if(stop<.03){o[5]-=ux*(.03-stop);o[6]-=uz*(.03-stop)}
    let bad=0;for(let t=-.75;t<tall-.32;t+=.06)for(let k of action==='nap'?[-.13,-.06,0,.06,.13]:[-.16,-.08,0,.08,.16])if(at(o[5]+ux*t+k*uz,o[6]+uz*t+k*ux)>level+.17)bad++
    o[8]=bad}
   if(action!=='edge'){sides.sort((a,b)=>a[8]-b[8]);if(sides[0][8]>3)return blocked(sayings.onBed);sides=sides.filter(o=>o[8]<=3)}
   let go=reachSpot(item,sides);if(!go)return blocked()
   if(!baked)me.berth={uid,box:boxOf(action,go.o)}
   yield* travel(go.path);if(pending)return;enter(item)
   let [x,z,yaw,ex,ez,lx,lz,flat]=go.o,q=seatAt(item,F,ex,ez,yaw);if(q.level<.15){leave();return blocked()}[ex,ez]=hipSpot(q,ex,ez,yaw);{let [gx,gz]=local(item,settle(item,{x:ex,z:ez,yaw,level:q.level,seat:1,recline:0},'sit').go);ex+=gx;ez+=gz}
   if(action==='edge')lie=null
   else{ // worked out in three short steps while standing still, so no single frame waits for it
    yield tween(.12,{yaw,look:.1});let [gx,gz]=local(item,settle(item,{x:lx,z:lz,yaw:flat,level,seat:1,recline:1},'lie').go);lx+=gx;lz+=gz;yield tween(.12,{yaw})
    clip=makeClip(item,{x:ex,z:ez,yaw,level:q.level,seat:1},{x:lx,z:lz,yaw:flat,level,seat:1},lie)}
   yield tween(.45,{x,z,yaw,level:q.level,look:.1})
   yield tween(1.3,{seat:1,x:ex,z:ez,look:0},{bow:.36});me.exit=spin(item.rec,x,z)
   if(action==='edge')yield stay()
   else{
    yield tween(.25,{lean:0,look:0});yield tween(3.1,{lay:1})
    yield stay()
    yield tween(2.8,{lay:0});clip=null;cleanDent()
   }
   yield* makeWay(item,x,z)
   yield tween(1.2,{x,z,seat:0,look:0},{bow:.42});leave()
  }
  if(action==='open'||action==='openup'){
   let g=doorOf(item,action==='openup'?topDoor(item):undefined);if(!g)return blocked();if(g.y>(K.hip+K.shoulder+toes+.93*(K.upper+K.lower))*size)return blocked(sayings.high)
   let x=g.x-g.grip-.208*size,z=g.z+.377,deep=Math.max(0,d/2-g.z),far=deep>.06?deep+.10:0,go=reachSpot(item,(far?[deep+.17,deep+.24,deep+.34,deep+.5]:[.497,.677,.797]).map(o=>[x,g.z+o]));if(!go)return blocked()
   yield* travel(go.path);if(pending)return;enter(item);H=g
   // as upright as the handle allows, with knees and head clear of the front
   let crouch=Math.max(0,Math.min(.42,(.84-g.y)*.78)),bend=crouch>.2?.42:.36
   {let l=[],arm=(K.upper+K.lower)*.97*size,turn=item.rec.deg*pi/180;for(let o of far?[far,far+.03,far+.06,far+.10,far+.14,far+.19,far+.24]:[.30,.34,.377,.42,.47,.52,.57,.62])for(let c of [0,.10,.20,.30,.42,-toes*.5,-toes])for(let e=.08;e<.95;e+=.04){let dz=o-.01-K.shoulder*Math.sin(e)*size,dy=(K.hip-c+K.shoulder*Math.cos(e))*size-g.y;if(Math.hypot(dz,dy)<arm&&dz>.10){l.push([Math.abs(e-(far?.1:.2))+(c<0?-c*(g.y>1.42*size?1.6:6):c*.6)+Math.abs(o-.4)*.3,o,c,e]);break}}
    l.sort((a,b)=>a[0]-b[0]);let best=null;for(let [,o,c,e] of l.slice(0,30)){let [X,Z]=spin(item.rec,x,g.z+o),n=wouldHit({x:X,z:Z,yaw:pi+turn,lean:e,crouch:c},/hip|spine|head|thigh|calf/);if(!best||n<best[0])best=[n,o,c,e];if(!n)break}
    if(!l.length||far&&best[0]>6){leave();return blocked(g.y>1.2*size?sayings.high:sayings.far)}
    g.off=.377;if(best){z=g.z+best[1];g.off=best[1];crouch=best[2];bend=Math.max(.12,best[3])}}
   yield tween(.58,{x,z,yaw:pi,look:-.1,crouch:Math.max(0,crouch)});if(crouch<0)yield tween(.35,{crouch})
   yield tween(.68,{lean:bend,reach:1})
   yield tween(1.22,{open:1,lean:bend-.03},{pull:true})
   yield tween(.35,{reach:0,lean:Math.min(.18,bend)})
   yield tween(next.ask?4.5:1.9,{look:.26,lean:Math.min(.30,bend)},{hold:true})
   yield tween(.53,{reach:1,look:0,lean:bend-.03})
   yield tween(1.11,{open:0,lean:bend},{pull:true})
   yield tween(.62,{reach:0,lean:0,crouch:0});leave();H={...H,door:null}
  }
  job=null;update()
 }
 // ---- the child's own things: walk up, get in or on, play, and come back the same way
 function* playWith(item,toy,next,blocked){
  let {w,d,sx,sy,sz}=dims(item),{act}=toy,x=toy.x*sx,z=toy.z*sz,y=toy.y*sy,long=()=>next.ask,front=d/2+.27
  let from=act==='ride'?[[w/2+.25,z,-pi/2],[-w/2-.25,z,pi/2]]:act==='slide'?[[0,-front,0]]:act==='stand'?[[w/2+.24,0,-pi/2],[-w/2-.24,0,pi/2]]:act==='in'?[[toy.over?x:toy.x*sx,front,pi]]:[[x,front,pi]]
  let go=reachSpot(item,from);if(!go)return blocked()
  yield* travel(go.path);if(pending)return;enter(item)
  let [ax,az,ayaw]=go.o,step2=(X,Z,o={},t)=>{let l=Math.hypot(X-state.x,Z-state.z);return tween(t||.35+l/.8,{x:X,z:Z,...o},{d:l})},sat=(X,Z,yaw,level)=>settle(item,{x:X,z:Z,yaw,level,seat:1,recline:0},'sit'),turns=function*(n){for(let i=0;!pending&&(long()||i<n);i++){yield tween(i?.86:.6,{sw:i%2?-1:i?1:.6},{});}yield tween(.7,{sw:0})}
  if(act==='in'){
   // under a low door or a roof one goes in with the head down
   let duck={lean:0,crouch:0};if(!toy.over)for(let [lean,crouch] of [[0,0],[.3,.12],[.5,.22],[.62,.36],[.70,.50]]){duck={lean,crouch};let turn=item.rec.deg*pi/180,n=0;for(let u of [.25,.5,.75,1]){let [X,Z]=spin(item.rec,ax+(x-ax)*u,az+(z-az)*u);n+=wouldHit({x:X,z:Z,yaw:ayaw+turn,lean,crouch},/head/)}if(!n)break}
   yield tween(.35,{x:ax,z:az,yaw:ayaw,look:0})
   if(toy.over){yield step2(x,d/2-.16,{up:y+.10},.75);yield step2(x,z,{up:y*.5},.7)}else{if(duck.lean)yield tween(.4,duck);yield step2(x,z,duck)}
   yield tween(.7,{yaw:pi*2,up:0,...(duck.lean?{lean:.12,crouch:.50}:{})});if(toy.deep)sit=null;else sat(x,z,0,y);yield tween(.9,{yaw:0,seat:1,level:y,out:1,look:0,lean:0,crouch:0},{bow:.3});me.exit=spin(item.rec,ax,az)
   if(long())while(!pending){yield tween(1.5,{look:.35});if(!pending)yield tween(1.7,{look:-.30})}else{yield tween(1.8,{look:.3});yield tween(1.6,{look:-.25})}
   yield* makeWay(item,ax,az);yield tween(.95,{seat:0,out:0,look:0,up:toy.over?y*.5:0,...duck},{bow:.4})
   if(toy.over){yield step2(x,d/2-.16,{up:y+.10},.7);yield step2(ax,az,{up:0},.7)}else yield step2(ax,az,duck);if(state.lean||state.crouch)yield tween(.4,{lean:0,crouch:0});leave()
  }
  if(act==='sit'){
   let q=sat(x,z,0,y),[gx,gz]=local(item,q.go);yield tween(.55,{x:ax,z:az,yaw:pi,look:0});yield tween(.6,{yaw:pi*2});yield step2(x+gx,z+gz+.24,{yaw:0},.6)
   yield tween(.95,{x:x+gx,z:z+gz,yaw:0,level:y,seat:1},{bow:.34});me.exit=spin(item.rec,ax,az);yield stay();yield* makeWay(item,ax,az);yield tween(.95,{x:x+gx,z:z+gz+.24,seat:0},{bow:.4});yield step2(ax,az,{},.6);leave()
  }
  if(act==='swing'){
   let q=sat(x,z,0,y),[gx,gz]=local(item,q.go);gz=Math.max(-.05,Math.min(.07,gz));yield tween(.4,{x:ax,z:az,yaw:pi,look:0});yield step2(x,z+.30,{});yield tween(.7,{yaw:pi*2})
   yield tween(.95,{x,z:z+gz,yaw:0,level:y,seat:1,hold:1},{bow:.3});me.exit=spin(item.rec,ax,az);yield* turns(9);yield tween(.9,{z:z+.30,seat:0,hold:0},{bow:.35});yield step2(ax,az,{});leave()
  }
  if(act==='ride'){
   sit=null;yield tween(.4,{x:ax,z:az,yaw:ayaw,look:0});yield tween(1.2,{x,z,yaw:0,level:y,seat:1,ride:1});me.exit=spin(item.rec,ax,az);yield* turns(9);yield tween(1.1,{x:ax,z:az,yaw:ayaw+pi,seat:0,ride:0});leave()
  }
  if(act==='stand'){
   yield tween(.4,{x:ax,z:az,yaw:ayaw,look:0});yield tween(.7,{x:0,z:0,yaw:pi/2,up:y},{d:.4});me.exit=spin(item.rec,ax,az);yield* turns(9);yield tween(.7,{x:ax,z:az,up:0},{d:.4});leave()
  }
  if(act==='slide'){
   // the same curve as in playroom.js
   let z1=-d/2+.32*sz,z2=z1+(products[item.rec.v.id].make.pl||.40)*sz,L=d/2-z2,Y0=y,run=t=>({y:Y0*(1-t)**1.35+.085*sy*t,z:z2+L*t}),top=z2-.13
   yield tween(.4,{x:0,z:az,yaw:0,look:0});yield tween(1.5,{z:-d/2+.16,up:Y0*.52},{d:.9});sat(0,top,0,Y0)
   yield tween(1.35,{z:top,up:0,seat:1,level:Y0,look:0},{bow:.35});me.exit=spin(item.rec,0,d/2+.27);yield tween(.45,{out:1,slope:0});yield tween(.45,{look:.25});yield tween(.4,{look:0,hold:0})
   let N=9;yield tween(.30,{z:z2,slope:.35},{flat:true});for(let i=1;i<=N;i++){let a=run((i-1)/N),b=run(Math.min(.94,i/N)),t=Math.atan2(a.y-b.y,b.z-a.z);yield tween(.20-.009*i,{z:b.z,up:b.y-Y0,slope:t*.95,lean:-.10},{flat:true})}
   yield tween(.25,{lean:.1,slope:0});yield tween(.85,{z:d/2+.27,seat:0,out:0,up:0,lean:0},{bow:.35});leave()
  }
  job=null;update()
 }
 // what use.js needs of this body
 let satOn=null
 const A={route:(...a)=>route(...a),state,K,who:gender,root,bones,get fingers(){return fingers},scene,hands:{reach:{}},tween,travel,reachSpot,enter,leave,dims,solid,walled,spin,hits:bodyHits,wouldHit,stiffNear,inStiff,nearWall,size:()=>size,floor:()=>ground(),age:()=>age,pending:()=>pending,alive:it=>it.far?!!scene.userData.suite?.list.includes(it.far)&&it.far.scene.userData.items?.get(it.real.uid)===it.real:scene.userData.items?.get(it.uid)===it,inside:it=>it?frameOf===it:!!frameOf,
  resume(){job=me.doing=A.job;update()},stopped(){if(pending?.action==='stop'){pending=null;A.quit=true}},say(s){if(job&&job.say!==s){job.say=s;update()}},tell(s,cannot){cannot?refuse(s):me.say(s)},
  // the best free seat, with whatever is in the hands; false when there is none
  *sitDown(say,cost){
   let mine=A.job=job,here=list().filter(t=>tasks(t).includes('sit')&&!crew.list.some(o=>o!==me&&o.shown&&crew.clash({action:'sit',uid:t.uid},o.doing,me))).map(t=>[t,cost(t.rec.x,t.rec.z,t.rec.deg*pi/180)]).filter(q=>q[1]<8).sort((a,b)=>a[1]-b[1])
   for(let [t] of here.slice(0,3)){satOn=null;yield* visit({uid:t.uid,action:'sit',ask:mine?.ask,say,soft:true});if(satOn)return true;if(pending)return false}
   return false}}
 function* sequence(){
  if(!pending)yield tween(2.8,{look:-.16},{hold:true})
  while(true){
   if(!pending&&!auto){yield tween(1,{look:.04},{hold:true,idle:true});continue}
   let next=pending
   if(!next&&home()&&beyond(state.x,state.z))next={action:'walk'}
   if(!next){
    let all=home()?[{action:'walk'},{action:'walk',uid:'1'},{action:'walk',uid:'2'}]:[{action:'walk'}]
    for(let it of list())for(let a of tasks(it))if(['sit','lie','open','openup',...useFree,...Object.values(playVerb)].includes(a)&&!crew.list.some(o=>o!==me&&o.shown&&crew.clash({action:a,uid:it.uid},o.doing,me)))all.push({action:a,uid:it.uid})
    let fresh=all.filter(a=>a.action+a.uid!==previous);next=(fresh.length?fresh:all)[Math.floor(Math.random()*(fresh.length||all.length))]
   }
   pending=null
   if(next.action!=='stop'){previous=next.action+next.uid;ui.dataset.action=next.action;yield* visit(next)}
   job=null;me.doing=me.goal=me.exit=me.berth=null;ui.dataset.action='idle';update()
   if(!pending)yield tween(1.1+Math.random()*1.6,{look:.08},{hold:true,idle:true})
  }
 }
 routine=sequence()
 // drop out of a pose at once when the piece under the character disappears
 function release(uid){
  if(job?.uid!==uid&&frameOf?.uid!==uid&&A.using!==uid&&!A.uses?.includes(uid))return
  useDrop(A);if(frameOf)leave()
  Object.assign(state,{seat:0,recline:0,reach:0,open:0,swivel:0,walk:0,lean:0,look:0,crouch:0,lay:0,...calmed});H={...H,door:null}
  job=pending=null;me.doing=me.goal=me.exit=me.berth=null;routine=sequence();stage=null;dirty=true;update()
 }
 const verbs={...useVerbs,lie:['นอน','กำลังนอน'],nap:['งีบ','กำลังงีบบนโซฟา'],edge:['นั่งริมเตียง','กำลังนั่งริมเตียง'],sit:['นั่ง','กำลังนั่ง'],work:['นั่งทำงาน','กำลังนั่งทำงาน'],open:['เปิดตู้','กำลังเปิดตู้'],openup:['เปิดบานบน','กำลังเปิดบานบน'],look:['ไปดู','กำลังเดินไปดู'],kidsit:['เด็กนั่ง','กำลังนั่ง'],kidlie:['เด็กนอน','กำลังนอน'],playin:['เด็กเข้าไปเล่น','กำลังเล่นอยู่ข้างใน'],slide:['เด็กเล่นสไลเดอร์','กำลังเล่นสไลเดอร์'],swing:['เด็กนั่งชิงช้า','กำลังแกว่งชิงช้า'],ride:['เด็กขี่ม้าโยก','กำลังขี่ม้าโยก'],rock:['เด็กเล่นกระดานโยก','กำลังทรงตัวบนกระดานโยก']}
 const api={
  tasks,verbs,release,busy:()=>job?.ask?job:pending?.ask?pending:null,
  go(uid,action){pending={uid,action,ask:true};if(!shown)crew.show(true);dirty=true;update()},
  stop(){pending={action:'stop'};update()},
  // run ahead without drawing (used by the checks in tools/)
  skip(t,dt=.05){for(;t>0;t-=dt)advance(dt);dirty=true;pose()},get state(){return state},get body(){return body},get bones(){return bones},get hands(){return A.hands},hits:bodyHits,get stage(){return stage},fieldOf,solid,route,groundAt,inside:Object.assign((x,z,p)=>Math.abs(x)<=RW/2-p&&Math.abs(z)<=RD/2-p&&!(outline?.cut&&!outline.inside(x,z,p)),{w:RW,d:RD}),get field(){return lastF},get skin(){return skinOf()}
 }
 // someone close in front while walking
 function inTheWay(){
  if(stage.track){let p=stage.track(Math.min(stage.d,elapsed/stage.time*stage.d+.5));return crew.list.some(o=>{if(o===me||!o.shown)return false;let q=o.spot();return Math.hypot(q.x-p.x,q.z-p.z)<.46})}
  let a=stage.to.x-state.x,b=stage.to.z-state.z,d=Math.hypot(a,b);if(d<.05)return false;a/=d;b/=d
  return crew.list.some(o=>{if(o===me||!o.shown)return false;let p=o.spot(),x=p.x-state.x,z=p.z-state.z,on=Math.min(d,1,x*a+z*b),going=o.api.state.walk>.12
   return on>.03&&Math.hypot(x-a*on,z-b*on)<(going?.50:.36)&&Math.hypot(x,z)<(going?1.15:.8)})
 }
 let lookAgain=0
 function advance(dt){
  age+=dt;if(no>0)no-=dt;if(lead){useTick(scene,dt,list());let w=scene.userData.farWash;if(w)useTick(scene,dt,[w]);crew.doors()}
  if(!placed&&scene.userData.items){placed=true;let o=crew.list.find(o=>o!==me).spot(),best=null;for(let i=0;i<40;i++)for(let j=0;j<40;j++){let x=(i/39-.5)*(RW-.8),z=(j/39-.5)*(RD-.8),far=Math.hypot(x-o.x,z-o.z);if(far<.8||solid(x,z,.24))continue;let c=Math.abs(far-1.15);if(!best||c<best[0])best=[c,x,z]}if(best){state.x=best[1];state.z=best[2];state.yaw=Math.atan2(o.x-best[1],o.z-best[2])}}
  rise+=(frameOf&&state.seat>.5?0:groundAt(...(({x,z})=>[x,z])(world()))-rise)*Math.min(1,dt*9)
  if((lookAgain-=dt)<0){lookAgain=.4
   if(!frameOf&&!me.entering&&!state.walk&&!(stage?.d)&&solid(state.x,state.z,.02)){let best=null;for(let k=1;k<60&&!best;k++)for(let i=0;i<16;i++){let a=i*pi/8,x=state.x+Math.cos(a)*k*.07,z=state.z+Math.sin(a)*k*.07;if(Math.abs(x)<RW/2-.25&&Math.abs(z)<RD/2-.25&&!solid(x,z,.3)){best=[x,z];break}}
    if(best){routine=(function*(){yield tween(.45,{x:best[0],z:best[1],lean:0,look:0});job=null;update();yield* sequence()})();stage=null}}
   // the bed or sofa was changed, or something was put on it, while it is in use
   let use=frameOf&&stage?.hold&&state.seat>.99&&(state.lay>.99?lie:state.lay<.01?sit:null),now=use&&sigOf(frameOf)
   if(now&&use.sig!==now){let s={...state},on=frameOf;if(s.lay>.99){let from=clip.at(0);settle(on,{x:s.x,z:s.z,yaw:s.yaw,level:s.level,seat:1,recline:1},'lie');clip=makeClip(on,{x:from.x,z:from.z,yaw:from.yaw,level:s.level,seat:1},{x:s.x,z:s.z,yaw:s.yaw,level:s.level,seat:1},lie)}else settle(on,s,'sit');use.sig=now;dirty=true}
  }
  if(!stage||elapsed>=stage.time||stage.hold&&(pending||auto&&stage.idle)){
   stage=routine.next().value;elapsed=0;stage.from={...state};update()
  }
  // on the way over from the next room, already inside, and asked for something: turn to that
  if(stage.track&&pending&&stage.inside(state)){stage=tween(.25,{walk:0});elapsed=0;stage.from={...state}}
  if(stage.d&&!stage.entry&&!frameOf&&inTheWay()){waiting+=dt;state.walk*=Math.max(0,1-dt*7);if(waiting<(lead?.45:1.2))return;waiting=0;detour=true;stage=routine.next().value;elapsed=0;stage.from={...state}}
  elapsed+=dt
  let t=clamp(elapsed/stage.time),f=stage.flat?t:ease(t),from=stage.from
  if(stage.d){
   const a=Math.min(.32,.24/stage.time)
   f=(t<a?t*t/(2*a):t>1-a?1-a-(1-t)**2/(2*a):t-a*.5)/(1-a)
   state.walk=Math.min(1,stage.d/.45)*ease(t/a)*ease((1-t)/a)
   step=(f*stage.d/(1.12*size))*2*pi+pi/2
  }
  if(stage.track){let p=stage.track(f*stage.d);state.x=p.x;state.z=p.z;state.yaw+=angle(p.yaw-state.yaw)*Math.min(1,dt*9)}
  for(let [k,v] of Object.entries(stage.to))state[k]=k==='yaw'?from[k]+angle(v-from[k])*f:mix(from[k],v,f)
  // bending forward while sitting down or getting up, in one flow
  if(stage.bow)state.lean=from.lean*(1-f)+stage.bow*Math.sin(pi*Math.min(1,t))**1.4
  if(clip&&'lay' in stage.to){state.recline=state.lay;if(state.lay>0){let k=clip.at(state.lay);state.x=k.x;state.z=k.z;state.yaw=k.yaw}else state.recline=0}
  if(stage.pull||state.open>0||state.reach>0){
   let th=state.open*1.13
   state.x=H.x-H.grip*Math.cos(th)+.033*Math.sin(th)-.208*size
   state.z=H.z+(H.off||.377)+H.grip*Math.sin(th);state.walk=stage.pull?.27*Math.sin(t*pi):0
   step=state.open*2*pi
  }
 }

 const ui=document.createElement('div')
 ui.className='resident'+(mini?'':' inside');ui.dataset.action='idle'
 ui.innerHTML='<button class="personToggle" aria-expanded="false" aria-label="ปรับตัวละคร 3 มิติ"><svg viewBox="0 0 24 24"><circle cx="12" cy="4" r="2.3"/><path d="M5.5 8.1 12 9l6.5-.9M12 9v5m-4 7 4-7 4 7"/></svg><span></span></button>'+
 '<section class="personTools" hidden><div class="row"><strong>ตัวละคร 3D</strong><button class="closePerson" aria-label="ปิดแผงตัวละคร">×</button></div>'+
 '<div class="gender"><span id="personGenderLabel">ใครอยู่ในห้อง</span><div class="seg who" role="group" aria-labelledby="personGenderLabel">'+Object.entries(people).map(([k,v])=>'<button data-gender="'+k+'" aria-pressed="false">'+whoIcon[k]+'<span>'+v.label+'</span></button>').join('')+'</div></div><div class="heights"></div>'+(renderer?'<div class="gender"><span id="petLabel">สัตว์เลี้ยง</span><div class="seg who pets" role="group" aria-labelledby="petLabel">'+Object.entries(petKinds).map(([k,v])=>'<button data-pet="'+k+'" aria-pressed="false">'+petIcon[k]+'<span>'+v.label+'</span></button>').join('')+'</div></div>':'')+
 '<div class="row"><button class="visibility"></button></div></section>'
 if(lead)(mini?$('controls'):$('hero')).prepend(ui)
 const hud=document.createElement('div');hud.id='personHud';hud.hidden=true
 hud.innerHTML='<span role="status"></span><button>หยุด</button>'
 hud.querySelector('button').onclick=()=>api.stop()
 if(mini)$('intro').append(hud)
 // what this one has to say (say.js); above the line that tells what it is doing
 const headNow=()=>{if(!shown||scene.userData.capturing)return null;let at=world();return new T.Vector3(at.x,mix(1.86*size,state.level+1.02-.12*state.recline,state.seat)+rise*(1-state.seat),at.z)},voice=speaker(scene,headNow,()=>mini?$('intro'):$('hero'),()=>hud.hidden||!hud.isConnected||innerWidth<=760?0:hud.offsetHeight+16)
 me.say=voice.say
 function float(){
  let cam=scene.userData.cam,c=$('space');if(hud.hidden||!cam||!c)return
  let at=world(),p=new T.Vector3(at.x,mix(2.02*size,state.level+1.12-.12*state.recline,state.seat),at.z).project(cam),host=$('intro')
  let half=hud.offsetWidth/2+8
  hud.style.left=Math.max(half,Math.min(host.clientWidth-half,(1+p.x)*c.clientWidth/2))+'px';hud.style.top=Math.max(48,(1-p.y)*c.clientHeight/2+c.getBoundingClientRect().top-host.getBoundingClientRect().top)+'px'
 }
 let get=s=>ui.querySelector(s),switcher=get('.personToggle'),tools=get('.personTools')
 function update(){
  if(!lead){crew.list[0].update();return bubble()}
  localStorage.setItem('tfw.show',crew.shown?'1':'0');get('.personToggle span').textContent='ตัวละคร'
  get('.visibility').textContent=crew.shown?(crew.want.length>1?'ซ่อนทุกคน':'ซ่อนคน'):'แสดงคน'
  for(let el of ui.querySelectorAll('[data-gender]'))el.setAttribute('aria-pressed',String(crew.shown&&crew.want.includes(el.dataset.gender)))
  for(let el of ui.querySelectorAll('[data-pet]'))el.setAttribute('aria-pressed',String(!!crew.pets?.has(el.dataset.pet)))
  let here=crew.want.map(k=>crew.list.find(o=>o.gender===k)).filter(Boolean),box=get('.heights'),key=here.map(o=>o.gender).join();if(box.dataset.key!==key){box.dataset.key=key;box.innerHTML=here.map(o=>{let [lo,hi]=heightsOf(o.gender);return '<label for="height-'+o.gender+'"><span>สูง'+(here.length>1?' '+people[o.gender].label:'')+'</span><input type="range" id="height-'+o.gender+'" data-of="'+o.gender+'" min="'+lo+'" max="'+hi+'" step="1"><output></output></label>'}).join('')}
  for(let el of box.querySelectorAll('input')){let o=crew.list.find(o=>o.gender===el.dataset.of);if(+el.value!==o.height)el.value=o.height;el.nextElementSibling.textContent=o.height+' ซม.'}
  bubble()
 }
 function bubble(){
  let doing=job?.ask&&!pending?job:pending?.ask?pending:null;hud.hidden=!doing||!shown
  if(doing){hud.firstChild.textContent=(crew.want.length>1?people[gender].label+' · ':'')+(me.doing===doing||pending===doing?doing.say||verbs[doing.action][1]:'รอให้อีกคนเสร็จก่อน');hud.lastChild.textContent=['lie','nap','edge','sit','work','kidsit','kidlie'].includes(doing.action)?'ลุกขึ้น':'หยุด'}
  scene.userData.onPerson?.()
 }
 function openPanel(open){tools.hidden=!open;switcher.setAttribute('aria-expanded',String(open))}
 switcher.onclick=()=>openPanel(tools.hidden)
 get('.closePerson').onclick=()=>openPanel(false)
 function outside(e){if(!ui.contains(e.target)||e.key==='Escape')openPanel(false)}
 document.addEventListener('pointerdown',outside);ui.onkeydown=outside
 get('.heights').oninput=e=>{let o=crew.list.find(o=>o.gender===e.target.dataset.of);o?.tall(+e.target.value)}
 get('.visibility').onclick=()=>crew.show(!crew.shown)
 for(let el of ui.querySelectorAll('[data-gender]'))el.onclick=async()=>{
  let key=el.dataset.gender;if(ui.dataset.loading)return
  ui.dataset.loading='1';el.setAttribute('aria-busy','true')
  let ok=await crew.toggle(key).then(()=>true,()=>false);delete ui.dataset.loading;el.removeAttribute('aria-busy');if(!ok&&typeof notify==='function')notify('โหลดตัวละครไม่สำเร็จ ลองอีกครั้ง')
 }
 for(let el of ui.querySelectorAll('[data-pet]'))el.onclick=async()=>{let on=!crew.pets.has(el.dataset.pet),p=crew.pets.toggle(el.dataset.pet);update();el.setAttribute('aria-busy','true');await p.catch(()=>{if(on&&typeof notify==='function')notify('โหลดสัตว์เลี้ยงไม่สำเร็จ ลองอีกครั้ง')});el.removeAttribute('aria-busy');update()}
 function frame(now){
  raf=requestAnimationFrame(frame);if(carry.on){last=now;return}
  let run=!scene.userData.capturing&&shown&&!paused&&!document.hidden&&!$('panel').open&&!document.body.classList.contains('configuring')
  if(!dirty&&!run){last=now;return}
  if(!dirty&&now-last<(renderer?22:60))return
  if(run)advance(Math.min(.17,(now-last)/1000))
  last=now;dirty=false;pose();float();voice.place();refresh()
 }
 // how high the hand has to go for the doors of a piece
 Object.assign(me,{roomFor(n){forAll=true;try{return fits(n)}finally{forAll=false}},handleAt:(it,a)=>a==='open'||a==='openup'?doorOf(it,a==='openup'?topDoor(it):undefined)?.y??0:0,saying:()=>job?verbs[job.action]?.[1]||'':'',fits,spot:()=>world(),leave(){pending={action:'walk'};update()},update,api,
  tall(n){height=n;size=height/174.835;dirty=true;if(!crew.shown)crew.show(true);update();try{localStorage.setItem('tfw.height.'+gender,n)}catch{}},
  see(on){shown=on;if(!on)voice.shut();dirty=true;update()},
  end(){me.entering?.clear();cancelAnimationFrame(raf);document.removeEventListener('pointerdown',outside);ui.remove();hud.remove();voice.shut();rig.dispose();owned.forEach(g=>g.dispose())}})
 Object.assign(me,{carry,nape,facing,draw:pose,idle:()=>!frameOf&&state.walk<.05&&!state.crouch,
  // a free place near where this one was last, facing the viewer
  land(yaw){carry.on=true;placed=true;if(frameOf)leave();reset();sit=lie=null;let near=(x,z)=>crew.list.some(o=>{if(o===me||!o.shown)return false;let p=o.spot();return Math.hypot(p.x-x,p.z-z)<.78}),bad=(x,z,pad)=>Math.abs(x)>RW/2-.3||Math.abs(z)>RD/2-.3||near(x,z)||solid(x,z,pad)
   if(bad(state.x,state.z,.22)){let best=null;for(let pad of [.26,.12,0]){for(let i=0;i<46;i++)for(let j=0;j<46;j++){let x=(i/45-.5)*(RW-.6),z=(j/45-.5)*(RD-.6),d=Math.hypot(x-state.x,z-state.z);if(best&&d>=best[0]||bad(x,z,pad))continue;best=[d,x,z]}if(best)break}if(best){state.x=best[1];state.z=best[2]}}
   state.yaw=yaw;rise=groundAt(state.x,state.z)},
  // comes in from the room next door. way: the middle of the doorway, which way is in, and a free spot to go to
  come({x,z,nx,nz,to,first}){
   if(frameOf)leave();reset();sit=lie=null;placed=true;let P=meshes.people[gender].material,plane=new T.Plane(new T.Vector3(nx,0,nz),-(x*nx+z*nz)),through=()=>(state.x-x)*nx+(state.z-z)*nz
   Object.assign(state,{x:x-nx*.62,z:z-nz*.62,yaw:Math.atan2(nx,nz),look:0});rise=0
   // what is still on the other side of the wall is not seen from here
   if(renderer){renderer.localClippingEnabled=true;P.clippingPlanes=[plane];P.needsUpdate=true}
   let clear=()=>{if(renderer&&P.clippingPlanes?.[0]===plane){P.clippingPlanes=null;P.needsUpdate=true}me.entering=null;dirty=true};me.entering={clear,through}
   job=me.doing={action:'walk',uid:'door'}
   routine=(function*(){
    let far=first+.62;yield tween(.25+far/(.95*(K.pace||1)),{x:x+nx*first,z:z+nz*first},{d:far,entry:true});me.entering?.clear()
    let path=pending?null:route(state.x,state.z,...to);if(path)yield* travel(path);if(!pending)yield tween(.6,{look:.2});job=null;me.doing=me.goal=null;update();yield* sequence()})()
   stage=null;pending=null;shown=true;dirty=true;pose();update()},
  // stays where it was when the customer goes on to work in another room
  stand({x,z,yaw}){if(frameOf)leave();reset();sit=lie=null;placed=true;Object.assign(state,{x,z,yaw,look:0});rise=0;pending=null;routine=(function*(){yield tween(.8+Math.random()*2.4,{look:.1},{hold:true,idle:true});yield* sequence()})();stage=null;shown=true;dirty=true;pose();update()},
  appear(){shown=true;update()},crouch(k){state.crouch=k},
  free(){state.crouch=0;carry.on=false;stage=null;dirty=true;update()},
  // stand still, let go of handles, then be lifted out of whatever pose this was
  freeze(){useDrop(A);carry.on=true;carry.hang=0;job=null;me.goal=null;me.was=null;me.lying=state.lay>.05;hud.hidden=true},
  calm(dt){age+=dt;let k=Math.max(0,1-dt*7);state.walk*=k;state.look*=k;if(!frameOf||!state.seat){state.lean*=k}},
  loosen(f){age+=.016;f=clamp(f);let w=me.was??={...state};if(w.lay>0&&clip){state.lay=state.recline=w.lay*(1-ease(f/.62));if(state.lay>0){let k=clip.at(state.lay);state.x=k.x;state.z=k.z;state.yaw=k.yaw}else{state.recline=0;clip=null;cleanDent()}}
   let g=1-ease(w.lay>0?(f-.45)/.55:f);for(let k of ['seat','reach','open','swivel','walk','lean','look','crouch'])state[k]=w[k]*g;if(!(w.lay>0))state.recline=w.recline*g},
  vanish(){me.entering?.clear();shown=false;clip=null;cleanDent();if(frameOf)leave();reset();sit=lie=null;carry.on=false;pose();dirty=true;update()}})
 function reset(){useDrop(A);Object.assign(state,{seat:0,recline:0,reach:0,open:0,swivel:0,walk:0,lean:0,look:0,crouch:0,lay:0});if(H.door)H.door.rotation.y=0;H={...H,door:null};job=null;if(!pending?.ask)pending=null;me.doing=me.goal=me.exit=me.berth=null;routine=sequence();stage=null}
 Object.defineProperties(me,{size:{get:()=>size},gender:{get:()=>gender},height:{get:()=>height},shown:{get:()=>shown}})
 crew.list.push(me);scene.userData.resident=true;pose();update();raf=requestAnimationFrame(frame);return me
}
// ---- up to three people in a room. They share the furniture and may do the same thing at the same time, each in a place of their own
// the faces of the menus
const figure=(w,p)=>'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="'+w[1]+'" r="'+w[0]+'"/><path d="'+p+'"/></svg>'
const whoIcon={man:figure([2.4,4.4],'M7.6 14V11a2.4 2.4 0 0 1 2.4-2.4h4a2.4 2.4 0 0 1 2.4 2.4v3M10 13v8M14 13v8M10 16.5h4'),woman:figure([2.4,4.4],'M12 8.6c-1.6 0-2.4.9-2.8 2.3L7 17.4h10l-2.2-6.5c-.4-1.4-1.2-2.3-2.8-2.3zM10.3 17.4V21M13.7 17.4V21'),kid:figure([2.7,9],'M8 17.4v-1.6A2.2 2.2 0 0 1 10.2 13.6h3.6A2.2 2.2 0 0 1 16 15.8v1.6M10.4 16.8V21M13.6 16.8V21M10.4 6.2 12 5l1.7 1')}
const petIcon={dog:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9 4.500 4 9 6.200h6L19.500 4 18 9c.6 1.200.7 2.600.4 4-.7 3.500-3.400 6-6.400 6s-5.700-2.500-6.400-6c-.3-1.400-.2-2.800.4-4zM9.500 11h.01M14.500 11h.01M10.600 14.200h2.800L12 15.700zM12 15.700v1.100"/></svg>',cat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 11 5 4l4.200 3a8 8 0 0 1 5.600 0L19 4l-.5 7c.3.8.5 1.600.5 2.500 0 3.300-3.100 5.500-7 5.500s-7-2.200-7-5.500c0-.9.2-1.700.5-2.500zM9 12v1M15 12v1M11.200 15h1.600l-.8.8zM2.500 13.500l3 .4M2.800 16.500l3-.7M21.500 13.500l-3 .4M21.200 16.500l-3-.7"/></svg>'}
// a way with round corners: at(s) is the place and the direction after s metres
function softTrack(path){
 let P=[path[0]];for(let i=1;i<path.length;i++){let [a,b]=[path[i-1],path[i]],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05));for(let k=1;k<=n;k++)P.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}
 for(let r=0;r<14;r++)P=P.map((p,i)=>i&&i<P.length-1?[(P[i-1][0]+p[0]*2+P[i+1][0])/4,(P[i-1][1]+p[1]*2+P[i+1][1])/4]:p)
 let S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));let L=S.at(-1),place=s=>{s=Math.max(0,Math.min(L,s));let i=1;while(i<S.length-1&&S[i]<s)i++;let k=S.length<2?0:(s-S[i-1])/((S[i]-S[i-1])||1),a=P[i-1]||P[0],b=P[i]||a;return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}
 return {length:L,at(s){let [x,z]=place(s),a=place(s-.08),b=place(s+.16);return {x,z,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])}}}
}
// which room was on the screen last, when, and where everybody stood: whoever was in it walks over when the next one is joined to it by a door
let roomBefore=null
const verbs1=o=>o.saying()||'กำลังทำอย่างอื่นอยู่'
function addResident(scene,refresh,layout,mini=true){
 let want=savedWho().filter(k=>meshes.people?.[k]?.g);if(!want.length)want=['man']
 const place=n=>{let u=n.uid==='chair'?'Aki':n.uid,it=scene.userData.items?.get(u);for(let k=0;it?.rec.on&&k<5;k++)it=scene.userData.items.get(u=it.rec.on);return u}
 // want: who belongs in the room, kept while everybody is hidden. list: who has been in it; the first one carries the menus and stays in the list, seen or not
 let crew={list:[],want,turn:new Map(),parts:null,shown:localStorage.getItem('tfw.show')!=='0',
  // only the very same thing is for one at a time, and even that is shared where there is a place left: seats, both halves of a bed,
  // a film, music, or just looking. who: the one who asks
  clash(a,b,who){
   if(!b||b.action==='walk'||b.action==='stop')return false;if(a.uid!==b.uid)return [a.uid,b.uid].includes('chair')&&place(a)===place(b)
   if(a.action==='look'||b.action==='look'||a.action===b.action&&['watch','dance'].includes(a.action))return false
   let seat=/^(sit|edge|lie|nap)$/;return !(seat.test(a.action)&&seat.test(b.action)&&who?.fits(a))},
  wanted:k=>crew.shown&&crew.want.includes(k),
  bring(k,seen){let on=crew.shown;crew.shown=seen;try{return addPerson(scene,refresh,layout,mini,crew,k)}finally{crew.shown=on}},
  now(){for(let k of crew.want)if(crew.shown&&!crew.list.some(o=>o.gender===k))crew.bring(k,true);crew.list.forEach(o=>o.see(crew.wanted(o.gender)));refresh()},
  go(){if(!handOver(scene,mini))return crew.now();crew.list.forEach(o=>o.update());crew.work()},
  show(on){crew.shown=on;crew.go()},
  // a name puts one person in the room or takes that one out again
  toggle(k){let l=crew.shown?crew.want:[];return crew.set(l.includes(k)?l.filter(q=>q!==k):[...l,k])},
  async set(l){
   l=everybody([l].flat());await Promise.all(l.map(loadPerson));if(!scene.userData.person||!crew.list.length)return
   if(l.length)crew.want=l;crew.shown=!!l.length;try{localStorage.setItem('tfw.who',crew.want.join())}catch{}
   crew.go()
  },
  // one after the other through the door that leads back to the room they were in
  async arrive(uid,before){
   crew.running=true;let wait=ms=>new Promise(ok=>setTimeout(ok,ms)),alive=()=>crew.list.length>0,quiet=async()=>{while(alive()&&(scene.userData.capturing||document.hidden))await wait(200)}
   try{
    for(let n=0;n<250&&alive()&&!scene.userData.items;n++)await wait(16)
    if(await crew.across(before))return
    let it=scene.userData.items?.get(uid);if(!it)throw Error('door')
    let t=it.rec.deg*Math.PI/180,nx=Math.sin(t),nz=Math.cos(t),off=.046-it.rec.v.d/200,x=it.root.position.x+nx*off,z=it.root.position.z+nz*off,api=crew.list[0].api,at=k=>[x+nx*k,z+nz*k],first=[1.15,1.3,1.0,.85,.7,.55].find(k=>api.inside(...at(k),.12)&&!api.solid(...at(k),.12))
    // furniture stands in front of the door: nobody can come in that way
    if(!first||[.45,.7].some(k=>k<first&&scene.userData.stands(...at(k))))throw Error('door')
    if(!scene.userData.suite?.list.some(r=>r.doorA===it))scene.userData.showWall?.(it);await wait(350);let shut=scene.userData.swingDoor?.(it,1);await wait(450)
    let spots=[],free=(X,Z)=>api.inside(X,Z,.3)&&!api.solid(X,Z,.24)&&spots.every(s=>Math.hypot(s[0]-X,s[1]-Z)>.8)&&Math.hypot(X-x,Z-z)>1.2
    let todo=crew.want.filter(k=>crew.wanted(k)).map(k=>crew.list.find(o=>o.gender===k)).filter(Boolean)
    for(let o of todo){
     await quiet();if(!alive())return;if(o.shown||!crew.wanted(o.gender))continue
     let best=null;for(let i=0;i<34;i++)for(let j=0;j<34;j++){let X=(i/33-.5)*(api.inside.w-.7),Z=(j/33-.5)*(api.inside.d-.7);if(!free(X,Z))continue;let c=Math.abs(Math.hypot(X-x,Z-z)-1.9)+Math.random()*.25;if(!best||c<best[0])best=[c,X,Z]}
     let to=best?best.slice(1):at(first);spots.push(to);o.come({x,z,nx,nz,to,first})
     for(let n=0;n<40&&alive()&&o.entering;n++)await wait(120)
     await wait(250)
    }
    if(!alive())return
    for(let n=0;n<20&&!crew.pets;n++)await wait(50)
    await crew.pets?.arrive({x,z,nx,nz,first},()=>{let c=null;for(let n=0;n<160;n++){let X=(Math.random()-.5)*(api.inside.w-.6),Z=(Math.random()-.5)*(api.inside.d-.6),far=Math.hypot(X-x,Z-z);if(far<.9||!api.inside(X,Z,.2)||api.solid(X,Z,.16)||spots.some(s=>Math.hypot(s[0]-X,s[1]-Z)<.5))continue;let v=Math.abs(far-1.5);if(!c||v<c[0])c=[v,X,Z]}let s=c?c.slice(1):at(first);spots.push(s);return s})
    if(!alive())return;await wait(500);shut?.()
   }catch(e){if(alive()&&e.message!=='door')console.error(e);crew.list.forEach(o=>o.see(crew.wanted(o.gender)))}
   finally{crew.running=false;crew.pets?.release();if(alive()){crew.list.forEach(o=>o.update());if(crew.want.some(k=>crew.wanted(k)!==crew.list.some(o=>o.shown&&o.gender===k)))crew.go();refresh()}}
  },
  // doors between the rooms open for whoever comes near, and close again
  doors(){let s=scene.userData.suite,eye=scene.userData.eye?.();for(let r of s?.list||[]){let near=d=>crew.list.some(o=>{if(!o.shown)return false;let p=o.spot(),[u,n]=s.through(r,p.x,p.z);return Math.hypot(u,n+r.thick/2)<d}),you=()=>{if(!eye)return false;let [u,n]=s.through(r,eye.x,eye.z);return Math.hypot(u,n+r.thick/2)<2.1}
   if(r.kept&&near(.8)&&!r.doorA.aim&&Math.max(...r.doorA.root.children[0].userData.leafAt())<.3)r.kept=null // shut in front of somebody who is on the way through
   if(!r.kept&&near(1.15))r.kept=[r.up.scene.userData.swingDoor?.(r.doorA,1),r.scene.userData.swingDoor?.(r.doorB,1)];else if(r.kept&&!near(1.7)&&!you()){r.kept.forEach(f=>f?.());r.kept=null}}},
  // a free place in the room on show
  spare(near=0){let api=crew.list[0].api,s=scene.userData.suite,best=null;for(let i=0;i<34;i++)for(let j=0;j<34;j++){let X=(i/33-.5)*(api.inside.w-.7),Z=(j/33-.5)*(api.inside.d-.7);if(!api.inside(X,Z,.24)||api.solid(X,Z,.24)||s?.blocked(X,Z,.24)||crew.list.some(o=>o.shown&&Math.hypot(o.spot().x-X,o.spot().z-Z)<.8))continue;let c=Math.abs(Math.hypot(X,Z)-near)+Math.random()*.4;if(!best||c<best[0])best=[c,X,Z]}return best&&{x:best[1],z:best[2],yaw:.6}},
  // nobody is left in a room that has just been taken out of the picture
  rescue(){let s=scene.userData.suite;for(let o of crew.list){if(!o.shown||o.entering)continue;let p=o.spot();if(!s?.adrift(p.x,p.z))continue;let q=crew.spare();if(q)o.stand(q)}},
  // the room they were in is part of the same model: everybody goes on from where they stood
  async across(before){
   let suite=scene.userData.suite,r=suite?.list.find(r=>r.v.id===before?.id&&r.k===1);if(!r)return false
   let wait=ms=>new Promise(ok=>setTimeout(ok,ms)),alive=()=>crew.list.length>0,V=new T.Vector3(),doors=[];for(let q=r;q!==suite.here;q=q.up)doors.push(q)
   if(doors.some(suite.unseen))return false // nobody comes walking out of a room that is not shown
   let gate=doors.at(-1),[x,z]=suite.spotAt(gate,0,0),api=crew.list[0].api,ends=[],off=(a,b,w)=>suite.blocked(a,b,w)
   let there=p=>{V.set(p.x,0,p.z).applyMatrix4(r.at);let q={x:V.x,z:V.z,yaw:p.yaw+r.turn};for(let w of [.2,.12])for(let d=0;d<2.4;d+=.1)for(let i=0,n=d?Math.ceil(d*20):1;i<n;i++){let a=i/n*6.2832,X=q.x+Math.cos(a)*d,Z=q.z+Math.sin(a)*d;if(!off(X,Z,w))return {...q,x:X,z:Z}}return null}
   let end=(near,room,pad)=>{let best=null;for(let i=0;i<34;i++)for(let j=0;j<34;j++){let X=(i/33-.5)*(api.inside.w-.7),Z=(j/33-.5)*(api.inside.d-.7);if(!api.inside(X,Z,pad)||api.solid(X,Z,pad)||off(X,Z,pad)||ends.some(s=>Math.hypot(s[0]-X,s[1]-Z)<room))continue;let c=Math.abs(Math.hypot(X-x,Z-z)-near)+Math.random()*.25;if(!best||c<best[0])best=[c,X,Z]}return best&&best.slice(1)}
   let way=(p,to,wides)=>{for(let w of wides){let l=gridWay(p.x,p.z,...to,(a,b)=>off(a,b,w)),e=l.at(-1);if(e&&Math.hypot(e[0]-to[0],e[1]-to[1])<.3)return l}return null},long=(p,l)=>l.reduce(([s,q],n)=>[s+Math.hypot(n[0]-q[0],n[1]-q[1]),n],[0,[p.x,p.z]])[0]
   // people keep their own place: they walk over only when they feel like it, or when they are asked to
   let stood=0;for(let o of crew.list){let p=crew.wanted(o.gender)&&!o.shown&&before.people?.[o.gender];if(!p||!(p=there(p)))continue;o.stand(p);stood++}
   if(!stood)return false;refresh();crew.list.forEach(o=>o.update());if(!Object.keys(before.pets||{}).length)return true
   let shut=doors.flatMap(q=>[q.up.scene.userData.swingDoor?.(q.doorA,1),q.scene.userData.swingDoor?.(q.doorB,1)]),clock=-9
   await crew.pets?.across((k)=>{let p=before.pets?.[k];if(!p||!(p=there(p)))return null;let to=end(1.5,.5,.16),path=to&&way(p,to,[.16,.1]);if(!path)return null;ends.push(to);clock+=.9;return {...p,path,wait:Math.max(.3,clock-long(p,path)/1.1)}})
   for(let n=0;n<400&&alive()&&crew.pets?.list.some(o=>o.entering);n++)await wait(100)
   if(alive()){await wait(400);shut.forEach(f=>f?.());refresh()}
   return true
  },
  // brings the room to what was last asked for, one person at a time. Asking again on the way simply changes the goal
  async work(){
   if(crew.running)return;crew.running=true
   try{
    if(!handData)await Promise.race([loadHand(),new Promise((_,no)=>setTimeout(()=>no(Error('slow')),4000))])
    crew.hand??=bigHand(scene,refresh,crew)
    for(let n=0;n<30&&crew.list.length;n++){
     let out=[...crew.list].reverse().find(o=>o.shown&&!crew.wanted(o.gender))
     if(out){await crew.hand.take(out);continue}
     let k=crew.want.find(k=>crew.wanted(k)&&!crew.list.some(o=>o.shown&&o.gender===k));if(!k)break
     let next=crew.list.find(o=>o.gender===k)||crew.bring(k,false);if(!next)break
     await crew.hand.place(next)
    }
   }catch(e){if(crew.list.length&&e.message!=='gone'){crew.hand?.end();crew.hand=null;crew.list.forEach(o=>{if(o.carry.on)o.vanish()});crew.now()}}
   finally{crew.running=false;crew.list.forEach(o=>o.update());refresh()}
  }}
 let came=roomBefore&&layout?.id&&roomBefore.id!==layout.id&&performance.now()-roomBefore.at<4000&&crew.shown&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&(linkTo(layout,roomBefore.id)||plans.includes(layout)&&houseOf(layout).some(v=>v.id===roomBefore.id)&&'far'),before=came&&roomBefore
 let lead=null;for(let k of want){let o=came?crew.bring(k,false):addPerson(scene,refresh,layout,mini,crew,k);lead??=o;if(!lead)return ()=>{}}
 if(came)crew.arrive(came,before)
 // what the room's menus talk to
 let all=()=>crew.list.map(o=>o.api),api=lead.api
 scene.userData.person=Object.defineProperties({
  crew,verbs:api.verbs,tasks:it=>[...new Set((crew.pets?.tasks(it)||[]).map(t=>'pets:'+t[2])),...api.tasks(it,true)],petTask:id=>petVerbs[id]||null,release:uid=>all().forEach(p=>p.release(uid)),
  busy:uid=>all().map(p=>p.busy()).find(b=>b&&(uid==null||b.uid===uid))||uid!=null&&crew.pets?.busy(uid)||null,
  // what somebody else can do there as well, while it is in use
  more:it=>{let l=crew.list.filter(o=>o.shown&&crew.want.includes(o.gender)),free=l.filter(o=>o.doing?.uid!==it.uid);return l.length>free.length?api.tasks(it).filter(a=>/^(sit|edge|lie|nap|watch|dance)$/.test(a)&&free.some(o=>!l.some(q=>q!==o&&crew.clash({action:a,uid:it.uid},q.doing,o)))):[]},
  stop:uid=>{crew.pets?.stop(uid);all().forEach(p=>{let b=p.busy();if(uid==null||b?.uid===uid)p.stop()})},
  // who can do this here, in the room or not: people by what the thing is for and how high they reach, pets by their own plans.
  // [name, label, in the room, what they are at]
  who(it,action){
   if(action.startsWith('pets:'))return (crew.pets?.tasks(it)||[]).filter(t=>t[2]===action.slice(5)).map(t=>{let k=t[0].slice(4),o=crew.pets.list.find(o=>o.kind===k&&o.on);return [k,petKinds[k].label,!!o,o?.use?.uid===it.uid?'อยู่ตรงนี้แล้ว':''] })
   let own=products[it.rec.v.id],toy=own.kid&&action!=='look',fire=!!useVerbs[action]&&!!useGrown(it),at=!useVerbs[action]?crew.list[0].handleAt(it,action):action==='watch'||action==='dance'||action.startsWith('cool')?0:it.root.getWorldPosition(new T.Vector3()).y
   return Object.keys(people).filter(k=>!(toy&&k!=='kid')&&!(fire&&k==='kid')&&meshes.people?.[k]!==null).filter(k=>{let P=people[k],size=savedHeight(k)/174.835;return at<=(P.hip+P.shoulder+.065+.93*(P.upper+P.lower))*size}).map(k=>{
    let o=crew.list.find(o=>o.gender===k&&o.shown&&crew.wanted(k)),same=o?.doing?.ask&&o.doing.uid===it.uid&&o.doing.action===action
    if(same)return null;if(/^(sit|edge|lie|nap)$/.test(action)&&!(o?o.fits({action,uid:it.uid}):crew.list[0].roomFor({action,uid:it.uid})))return null
    return [k,people[k].label,!!o,o&&o.api.busy()?(verbs1(o)):'']}).filter(Boolean)
  },
  // somebody who is there says that the other one is on the way; the one who was called says so on arrival
  calling(who){let o=crew.list.find(o=>o.shown&&!o.carry.on);o?.say(sayings.call);let n=0,wait=()=>{let k=crew.list.find(o=>o.gender===who&&o.shown);if(k)return k.say(sayings.came);if(n++<60&&crew.list.length)setTimeout(wait,200)};setTimeout(wait,300)},
  // the one who is free goes; when both are, the nearer one. who: exactly this one, called into the room first when it is elsewhere
  go(uid,action,who){
   if(action.startsWith('pet:'))return crew.pets.go(uid,action.slice(4))
   if(action.startsWith('pets:'))return crew.pets.go(uid,who)
   if(who){
    let here=()=>crew.list.find(o=>o.gender===who&&o.shown&&!o.carry.on&&crew.wanted(who)),n=0,wait=()=>{let k=here();if(k)return k.api.go(uid,action);if(n++<80&&crew.list.length&&scene.userData.items.has(uid))setTimeout(wait,250)}
    if(!crew.wanted(who)){scene.userData.person.calling(who);crew.toggle(who).catch(()=>notify('โหลดตัวละครไม่สำเร็จ ลองอีกครั้ง'))}
    return wait()}
   // only the child plays with children's things; it is called in when it is not in the room
   if(action!=='look'&&products[scene.userData.items.get(uid)?.rec.v.id]?.kid){
    let kid=()=>crew.list.find(o=>o.gender==='kid'&&o.shown&&!o.carry.on&&crew.wanted('kid')),n=0,wait=()=>{let k=kid();if(k)return k.api.go(uid,action);if(n++<60&&crew.list.length&&scene.userData.items.has(uid))setTimeout(wait,250)}
    if(!crew.wanted('kid')){scene.userData.person.calling('kid');crew.toggle('kid').catch(()=>notify('โหลดตัวละครเด็กไม่สำเร็จ ลองอีกครั้ง'))}
    return wait()}
   let r=scene.userData.items.get(uid)?.rec,score=o=>(o.api.busy()?4:0)+(o.doing&&o.doing.uid!==uid?1:0)+(r?Math.hypot(o.spot().x-r.x,o.spot().z-r.z)*.2:0)-(o.doing?.uid===uid?/^(sit|edge|lie|nap|watch|dance|look)$/.test(action)&&crew.want.length>1?-6:9:0);let l=crew.list.filter(o=>crew.want.includes(o.gender)),grown=l.filter(o=>o.gender!=='kid');if(useVerbs[action]&&grown.length&&useGrown(scene.userData.items.get(uid)))l=grown;(l.length?l:[...crew.list]).sort((a,b)=>score(a)-score(b))[0].api.go(uid,action)},
 },Object.fromEntries(['skip','state','body','bones','stage','fieldOf','solid','field','skin'].map(k=>[k,{get:()=>crew.list[0].api[k]}])))
 if(handOver({userData:{cam:1}},mini))setTimeout(()=>{if(crew.list.length)loadHand().catch(()=>{})},2500)
 crew.pets=addPets(scene,refresh,crew,!!came);lead.update()
 return ()=>{if(layout?.id&&crew.list.some(o=>o.shown||came))roomBefore={id:layout.id,at:performance.now(),people:Object.fromEntries(crew.list.filter(o=>o.shown).map(o=>{let p=o.spot();return [o.gender,{x:p.x,z:p.z,yaw:p.yaw||0}]})),pets:Object.fromEntries((crew.pets?.list||[]).filter(o=>o.on).map(o=>[o.kind,{x:o.x,z:o.z,yaw:o.yaw}]))};crew.pets?.end();let l=crew.list;crew.list=[];crew.hand?.end();for(let o of l)o.end()}
}
