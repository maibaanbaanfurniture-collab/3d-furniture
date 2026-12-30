// The big hand. People do not just appear in a room: a hand comes down, sets them on the floor one at a time and leaves; to hide
// them it comes back, takes them by the collar and lifts them out. The hand comes from tools/hand/pose.py (MakeHuman, CC0) in
// two poses, pinching and open. Only over the open rooms seen from outside; elsewhere people come and go at once, as before.
let handData=null,handLoad=null
const handPath='./models/hand/'
function loadHand(){
 return handLoad??=(async()=>{
  let r=await fetch(handPath+'hand.bin'+modelsV);if(!r.ok)throw Error('hand')
  let b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),[n,m]=new Uint32Array(b,0,2),grab=new Float32Array(b,8,3),at=20
  let points=()=>{let p=Float32Array.from(new Int16Array(b,at,n*3),x=>x/1600);at+=n*6;return p},pinch=points(),open=points(),tone=Float32Array.from(new Uint8Array(b,at,n*3),x=>(x/255)**2.2);at=Math.ceil((at+n*3)/4)*4
  let index=new T.BufferAttribute(new Uint16Array(b,at,m),1),normals=p=>{let g=new T.BufferGeometry();g.setIndex(index);g.setAttribute('position',new T.BufferAttribute(p,3));g.computeVertexNormals();return g.attributes.normal.array}
  let g=new T.BufferGeometry(),a=normals(pinch),o=normals(open),less=(p,q)=>new T.BufferAttribute(p.map((v,i)=>v-q[i]),3)
  g.setIndex(index);g.setAttribute('position',new T.BufferAttribute(pinch,3));g.setAttribute('normal',new T.BufferAttribute(a,3));g.setAttribute('color',new T.BufferAttribute(tone,3))
  g.morphTargetsRelative=true;g.morphAttributes.position=[less(open,pinch)];g.morphAttributes.normal=[less(o,a)]
  return handData={g,grab:new T.Vector3(...grab)}
 })().catch(e=>{handLoad=null;throw e})
}
const handOver=(scene,mini)=>mini&&!!renderer&&!!scene.userData.cam&&!matchMedia('(prefers-reduced-motion: reduce)').matches
function bigHand(scene,refresh,crew){
 const cm=.071,ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,own=[],up=new T.Vector3(0,1,0)
 let keep=q=>{own.push(q);return q},group=new T.Group(),arm=new T.Group(),alive=true,raf=0;group.visible=false;group.userData.person=true
 let skin=new T.Mesh(handData.g,keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.5,emissive:'#5a2414',emissiveIntensity:.16})));skin.material.userData.noSun=true;group.add(skin,arm)
 // the sleeve: a white cuff, an orange edge and a dark jacket, bent at the wrist so that the arm comes from above
 function tube(rings,color,weave){
  let P=[],U=[],I=[],n=40;rings.forEach(([y,r,wave=0],k)=>{for(let i=0;i<=n;i++){let t=i/n*6.2832,q=r*.82*(1+wave*(.6*Math.sin(t*2+y*.55)+.4*Math.sin(t*3-y*.9)));P.push(Math.cos(t)*q,y,Math.sin(t)*q*.86);U.push(i/n*3,y/24)}})
  for(let k=0;k<rings.length-1;k++)for(let i=0;i<n;i++){let a=k*(n+1)+i,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1)}
  let g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals()
  // the seam of the tube takes one normal
  let q=g.attributes.normal;for(let k=0;k<rings.length;k++){let a=k*(n+1),b=a+n,x=q.getX(a)+q.getX(b),y=q.getY(a)+q.getY(b),z=q.getZ(a)+q.getZ(b),l=Math.hypot(x,y,z)||1;q.setXYZ(a,x/l,y/l,z/l);q.setXYZ(b,x/l,y/l,z/l)}
  let s=weave&&surfaceMap('fabric'),m=keep(new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.92,...(s?.bump?{bumpMap:s.bump,bumpScale:.8}:s?{normalMap:s.normalMap}:{})})),mesh=new T.Mesh(g,m);arm.add(mesh);return mesh
 }
 tube([[1.6,3.55],[1.75,3.75],[1.6,3.95],[-1,4.05],[-4,4.15]],'#f4f1ea')
 tube([[-.75,4.35],[-.55,4.62],[-.75,4.86],[-1.35,4.9]],'#ff6a2b')
 let rings=[[-1.3,4.88]];for(let y=-2;y>-46;y-=1.1)rings.push([y,4.95+Math.min(2.2,-y*.055),.012+.016*Math.min(1,-y/14)]);tube(rings,'#262321',true)
 let far=tube([[-45,7.15],[-46,7.2]],'#262321');far.visible=false
 {let g=keep(new T.SphereGeometry(.34,16,10)),m=keep(new T.MeshStandardMaterial({color:'#b08d57',roughness:.35,metalness:.4}));for(let y of [-3.2,-5,-6.8]){let q=new T.Mesh(g,m);q.scale.set(1,1,.45);q.position.set(1.1,y,3.4);arm.add(q)}}
 let long=arm.children[2],ringsAt=long.geometry.attributes.position.array.slice()
 group.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.userData.beam=m.userData.view=true;m.raycast=()=>{}}})
 // a wide soft shadow on the floor under the hand
 let mark=new T.Mesh(keep(new T.CircleGeometry(1,40)),keep(new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x1c120c,opacity:0})));mark.rotation.x=-Math.PI/2;mark.userData.beam=true;mark.visible=false;mark.renderOrder=2
 scene.add(group,mark)
 // how it is held against the view: thumb and fingers close from the sides, seen a little from the back of the hand
 let view={az:0,el:.5,up:new T.Vector3(),way:new T.Vector3(),deep:new T.Vector3()},behind=0,basis=new T.Matrix4(),X=new T.Vector3(),O=new T.Vector3(),D=new T.Vector3(),Q=new T.Quaternion(),tmp=new T.Vector3(),tilt=52*Math.PI/180
 function look(){
  let cam=scene.userData.cam,p=cam.position;view.az=Math.atan2(p.x,p.z);view.el=Math.atan2(p.y-1.2,Math.hypot(p.x,p.z));view.up.set(0,1,0).applyQuaternion(cam.quaternion)
  cam.getWorldDirection(view.deep);let s=ease((view.el-.85)/.6);view.way.set(-Math.sin(view.az)*s,1-s*.75,-Math.cos(view.az)*s).normalize()
 }
 // someone who looks at us is held from behind: the hand goes further away, which changes nothing but what covers what
 function side(o,dt){let f=o.facing(tmp),to=.34*ease(.35-(f.x*view.deep.x+f.z*view.deep.z)*1.3);behind=dt?mix(behind,to,Math.min(1,dt*4)):to}
 // from a point on the floor to just out of sight, along the way the hand takes
 function away(p,low){let cam=scene.userData.cam,y=tmp.copy(p).sub(cam.position).dot(view.up)-low*view.up.y;return Math.max(2.4,Math.min(60,(cam.top/cam.zoom-y)/Math.max(.2,view.way.dot(view.up))+.25))}
 function hold(p,open,turn=0,nod=0){
  let a=view.az-.42+turn,c=Math.cos(tilt+nod),n=Math.sin(tilt+nod)
  X.set(Math.sin(a),0,Math.cos(a));O.set(Math.cos(a),0,-Math.sin(a))
  // rows: where the hand's own x, y and z point in the room
  D.copy(up).negate();let Y=tmp.copy(O).multiplyScalar(n).addScaledVector(D,c).clone(),Z=tmp.copy(O).multiplyScalar(c).addScaledVector(D,-n).clone()
  basis.makeBasis(X,Y,Z);group.quaternion.setFromRotationMatrix(basis);group.scale.setScalar(cm)
  group.position.copy(handData.grab).multiplyScalar(cm).applyQuaternion(group.quaternion).negate().add(p).addScaledVector(view.deep,behind)
  skin.morphTargetInfluences[0]=open
  // the forearm: up and a little to the side the hand comes from
  let to=tmp.copy(view.way).multiplyScalar(1).addScaledVector(O,-.30).addScaledVector(X,-.10).normalize();to.applyQuaternion(Q.copy(group.quaternion).invert())
  arm.position.set(-.15,-2.5,-.05);arm.quaternion.setFromUnitVectors(up,to.negate())
  mark.position.set(p.x,.03,p.z)
 }
 function reach(len){let cmLen=len/cm,a=long.geometry.attributes.position,k=Math.max(1,(cmLen-6)/40);for(let i=1;i<a.array.length;i+=3){let y=ringsAt[i];a.array[i]=y>-6?y:-6+(y+6)*k}a.needsUpdate=true}
 // plays fn(t in 0..1) over some seconds
 let play=(time,fn)=>new Promise((ok,no)=>{let t=0,last=0;let tick=now=>{if(!alive)return no(Error('gone'));raf=requestAnimationFrame(tick);if(scene.userData.capturing){last=now;return}let dt=last?Math.min(.05,(now-last)/1000):0;last=now;t+=dt;let q=Math.min(1,t/time);fn(q,dt,t);refresh();if(q===1){cancelAnimationFrame(raf);ok()}};raf=requestAnimationFrame(tick)})
 let P=new T.Vector3(),N=new T.Vector3(),clock=0
 const show=(on,depth=0)=>{group.visible=on;$('space')?.classList.toggle('handy',on);mark.visible=on;mark.scale.setScalar(.55);mark.material.opacity=on?.15*Math.max(0,1-depth/2.2):0}
 return {
  async place(o){
   look();o.land(view.az+(crew.list.indexOf(o)?-.5:.38));let b=o.carry;b.hang=0;b.at=null;o.draw();o.nape(N);side(o)
   let far=away(N,1.62*o.size),time=1.05+Math.min(1,far*.055);reach(far+3);b.at=P
   await play(time,(t,dt)=>{ // quick through the air, soft at the floor; the legs swing until they touch
    clock+=dt;let q=1-(1-t)**2.6,h=far*(1-q),s=ease(h/.9);b.hang=ease((h-.02)/.42);b.sway=[.10*Math.sin(clock*5.1)*s,.17*Math.sin(clock*4.2+.6)*s]
    P.copy(N).addScaledVector(view.way,h).addScaledVector(X.set(Math.cos(view.az),0,-Math.sin(view.az)),.10*Math.sin(clock*2.1)*s);hold(P,0,.05*Math.sin(clock*2.3)*s);show(true,h);o.shown||o.appear();o.draw()})
   b.sway=[0,0];b.hang=0;b.at=null
   // the knees give a little, the fingers let go
   await play(.34,t=>{o.crouch(.13*Math.sin(Math.PI*Math.min(1,t*1.15)));o.draw();o.nape(P);hold(P,ease((t-.25)/.75)*.85);show(true)})
   o.free();let from=P.clone()
   await play(.8,t=>{let h=far*(.10*t+.90*t**2.4);P.copy(from).addScaledVector(view.way,h).addScaledVector(X.set(Math.sin(view.az),0,Math.cos(view.az)),-.22*ease(t*2.4));hold(P,mix(.85,1,t),0,-.12*ease(t*2));show(true,h)})
   show(false)
  },
  async take(o){
   look();o.freeze();let b=o.carry;b.at=null;o.draw();o.nape(N);side(o);let far=away(N,1.62*o.size);reach(far+3)
   await play(.85+Math.min(.7,far*.04),(t,dt)=>{clock+=dt;o.calm(dt);o.draw();o.nape(N);side(o,dt);let q=1-(1-t)**2.4,h=far*(1-q);P.copy(N).addScaledVector(view.way,h).addScaledVector(X.set(Math.sin(view.az),0,Math.cos(view.az)),-.20*ease(h*1.4));hold(P,1,0,-.12*ease(h*2));show(true,h)})
   await play(.24,(t,dt)=>{o.calm(dt);o.draw();o.nape(P);hold(P,1-ease(t));show(true)})
   N.copy(P);b.at=P
   await play(1.15+Math.min(.8,far*.05),(t,dt)=>{clock+=dt;let h=.16*ease(t*3.2)+far*Math.max(0,(t-.12)/.88)**2.5,s=ease(h/.5);o.loosen(t>.98?1:(h-.14)/(o.lying?.95:.5));b.hang=o.lying&&h<1?0:ease((h-(o.lying?1:0))/.3);b.sway=[.09*Math.sin(clock*5.3)*s,.20*Math.sin(clock*4.4)*s]
    P.copy(N).addScaledVector(view.way,h);hold(P,0,.05*Math.sin(clock*2.3)*s);show(true,h);o.draw()})
   b.at=null;b.hang=0;b.sway=[0,0];o.vanish();show(false);refresh()
  },
  end(){alive=false;cancelAnimationFrame(raf);group.removeFromParent();mark.removeFromParent();own.forEach(q=>q.dispose())}
 }
}
