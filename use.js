// Putting the set dressing to use: people walk up, reach out with a real hand, and open, switch on, pick up, drink, read or load
// what stands there. actor.js owns the body and calls this with A, the few things of the body that are needed here.
const useKinds={tablelamp:'light',floorlamp:'light',candle:'flame',tv:'tv',computer:'screen',laptop:'screen',speaker:'music',aircon:'cool',airtower:'cool',mug:'drink',glass:'drink',teapot:'pour',fruit:'eat',smallplant:'water',bigplant:'water',flowers:'water',bookrow:'read',bookstack:'read',photo:'admire',deskclock:'admire',frontwasher:'wash',topwasher:'wash'}
const useOf=v=>{let p=products[v.id];return p.prop?p.prop.startsWith('fridge')||p.prop==='freezer_chest'?'fridge':useKinds[p.prop]||'':p.type==='wall'&&styleOf(v)==='Akari'&&!v.opt?'light':''}
const useOn=it=>it.rec.power!==0
// what can be asked for right now
function useTasks(it){
 let k=useOf(it.rec.v),on=useOn(it),y=(it.rec.y||0)+(k==='water'?it.rec.v.h/100*(products[it.rec.v.id].prop==='bigplant'?.24:1)+.25:0)
 if(y>1.75&&k!=='cool'||k==='screen'&&y>1.25||k==='eat'&&!fruitLeft(it))return []
 if(k==='screen'&&y<.35)return [on?'poweroff':'poweron']
 return {light:[on?'lightoff':'lighton'],flame:[on?'flameoff':'flameon'],tv:['watch',on?'poweroff':'poweron'],screen:['type',on?'poweroff':'poweron'],cool:[on?'cooloff':'coolon'],music:['dance'],wash:[it.wash?'washoff':'wash']}[k]||(k?[k]:[])
}
// what is not for a child: fire, a hot pot, and what stands too high; the reason is told
function useGrown(it){let p=products[it.rec.v.id].prop;return p==='candle'?'เรื่องไฟให้ผู้ใหญ่ทำนะ':p==='teapot'?'กาน้ำร้อน ให้ผู้ใหญ่รินนะ':/^(topwasher|freezer_chest|fridge_two_l|fridge_low|fridge_side|fridge_four|fridge_glass)$/.test(p)?'สูงเกินไปสำหรับเด็ก ให้ผู้ใหญ่ใช้แทน':''}
const useVerbs={fridge:['เปิดตู้เย็น','กำลังหยิบของในตู้เย็น'],wash:['ซักผ้า','กำลังเอาผ้าไปซัก'],washoff:['หยุดเครื่อง','กำลังหยุดเครื่องซักผ้า'],read:['หยิบมาอ่าน','กำลังอ่านหนังสือ'],lighton:['เปิดไฟ','กำลังไปเปิดไฟ'],lightoff:['ปิดไฟ','กำลังไปปิดไฟ'],flameon:['จุดเทียน','กำลังไปจุดเทียน'],flameoff:['ดับเทียน','กำลังไปดับเทียน'],watch:['ดูทีวี','กำลังดูทีวี'],poweron:['เปิดเครื่อง','กำลังไปเปิดเครื่อง'],poweroff:['ปิดเครื่อง','กำลังไปปิดเครื่อง'],type:['ใช้คอม','กำลังใช้คอม'],coolon:['เปิดแอร์','กำลังเปิดแอร์'],cooloff:['ปิดแอร์','กำลังปิดแอร์'],dance:['เปิดเพลงเต้น','กำลังเต้น'],drink:['หยิบมาดื่ม','กำลังดื่ม'],pour:['รินชา','กำลังรินชา'],eat:['หยิบผลไม้กิน','กำลังกินผลไม้'],water:['รดน้ำ','กำลังรดน้ำต้นไม้'],admire:['หยิบมาดู','กำลังหยิบมาดู']}
// what somebody may do of their own accord; switches and laundry are left to the visitor
const useFree=['fridge','read','drink','eat','water','admire','type']
// ---- how a thing looks when it is off
let offShade,offGlass
function dressPower(it){
 let g=it.root.children[0],on=useOn(it),k=useOf(it.rec.v)||(products[it.rec.v.id].lamp?'light':'');if(!g||!k||(g.userData.power??true)===on)return;g.userData.power=on
 g.traverse(m=>{if(!m.isMesh)return
  if(k==='light'){if(m.userData.beam)return void(m.visible=on);let l=m.userData.lit;if(!l&&m.material.emissiveIntensity>0&&m.material.emissive?.getHex())l=m.userData.lit=m.material;if(l)m.material=on?l:offShade??=new T.MeshStandardMaterial({color:'#d9cdb8',roughness:.9,side:T.DoubleSide})}
  if(k==='flame'&&m.userData.tex==='glow')m.visible=on
  if((k==='tv'||k==='screen')&&m.userData.screen){m.userData.lit??=m.material;m.material=on?m.userData.lit:offGlass??=partMat('#0c0e10','glass')}
  if(k==='cool'&&m.userData.use==='show')m.visible=on})
}
// ---- pieces that swing. move(k): 0 shut, 1 open; grip() is where the hand goes, in the world
const leafCuts=new WeakMap()
function cutLeaf(g,inside){ // [the triangles inside, the rest]
 if(leafCuts.has(g))return leafCuts.get(g);let p=g.attributes.position,idx=g.index?.array||Array.from({length:p.count},(_,i)=>i),a=[],b=[]
 for(let i=0;i<idx.length;i+=3){let c=k=>(p.getComponent(idx[i],k)+p.getComponent(idx[i+1],k)+p.getComponent(idx[i+2],k))/3;(inside(c(0),c(1),c(2))?a:b).push(idx[i],idx[i+1],idx[i+2])}
 let r=[a,b].map(l=>{let q=g.clone();q.setIndex(l);return q});leafCuts.set(g,r);return r
}
function leafOf(it){
 let g=it.root.children[0];if(!g)return null;if(g.userData.leaf)return g.userData.leaf
 let key=products[it.rec.v.id].prop,list=[],shut=[],inner=null,box=g,pivot,axis='y',far,grip
 let take=(m,f)=>{let [a,b]=cutLeaf(m.geometry,f);if(!a.index.count)return;if(!b.index.count)return list.push(m);let q=m.clone();q.geometry=a;m.geometry=b;m.parent.add(q);list.push(q)}
 if(key==='frontwasher'){
  for(let m of [...g.children]){let c=m.userData.col;if(['#46565d','#8c9295','#2c3033'].includes(c))list.push(m);else if(c==='#c4c8ca')take(m,(x,y)=>y<.65)}
  pivot=[-.205,0,.266];far=-1.95;grip=[.186,.395,.305]
 }else if(key==='topwasher'){
  for(let m of [...g.children]){let c=m.userData.col;if(c==='#29343a')list.push(m);else if(c==='#c4c8ca')take(m,(x,y,z)=>z>-.09&&Math.abs(x)<.25)}
  pivot=[0,.893,-.088];axis='x';far=-1.25;grip=[0,.905,.20];inner=new T.Group();let hole=(r,y,m)=>{let q=new T.Mesh(new T.CircleGeometry(r,40),m);q.rotation.x=-Math.PI/2;q.position.set(0,y,.07);inner.add(q)};hole(.150,.9040,partMat('#9aa0a3','metal'));hole(.134,.9046,coolMat('well',{color:'#0f1213',roughness:.7}));g.add(inner)
 }else{
  let q=fridgeKinds[key],s=fridgeLeaf(q);if(!s)return null;box=g.children.find(c=>c.isGroup)||g
  for(let m of box.children){if(m.userData.use==='leaf')list.push(m);if(m.userData.use==='shut')shut.push(m)}
  inner=new T.Group();if(!q.glass)fridgeInside(q,s,(geo,m,leaf)=>{let n=new T.Mesh(geo,m==='skin'?shut[0].material:m);n.castShadow=n.receiveShadow=!leaf;if(leaf){n.visible=false;n.userData.back=true;list.push(n);box.add(n)}else inner.add(n)});box.add(inner)
  pivot=s.pivot;axis=s.axis;far=s.far;grip=s.grip
 }
 for(let m of list){m.userData.resident=true;m.userData.p0=m.position.clone()}
 let v=new T.Vector3(),ax=new T.Vector3(axis==='x'?1:0,axis==='y'?1:0,0),o=new T.Vector3(...pivot),now=0
 let leaf={pivot,parts:list,far:k=>{let n=now;leaf.move(k);let p=leaf.at();leaf.move(n);return p},side:Math.sign(grip[0]-pivot[0])||1,grip,k:()=>now,
  move(k){if(k===now)return;now=k;for(let m of list){m.quaternion.setFromAxisAngle(ax,far*k);m.position.copy(m.userData.p0).sub(o).applyAxisAngle(ax,far*k).add(o);if(m.userData.back)m.visible=k>0}for(let m of shut)m.visible=k===0;if(inner)inner.visible=k>0},
  at:()=>{box.updateWorldMatrix(true,false);return v.set(...grip).sub(o).applyAxisAngle(ax,far*now).add(o).applyMatrix4(box.matrixWorld).clone()},
  on:(x,y,z)=>{box.updateWorldMatrix(true,false);return new T.Vector3(x,y,z).sub(o).applyAxisAngle(ax,far*now).add(o).applyMatrix4(box.matrixWorld)},
  way:(x,y,z)=>{box.updateWorldMatrix(true,false);return new T.Vector3(x,y,z).applyAxisAngle(ax,far*now).transformDirection(box.matrixWorld)},
  spot:(x,y,z)=>{box.updateWorldMatrix(true,false);return new T.Vector3(x,y,z).applyMatrix4(box.matrixWorld)}}
 if(inner)inner.visible=false;return g.userData.leaf=leaf
}
// ---- things to hold. up is +y, the holder looks along +z and has +x on the left
const heldKept={}
const heldPart=(g,m)=>{let q=new T.Mesh(g,m);q.castShadow=true;q.userData.resident=true;return q}
function heldThing(kind,item,turn=0){
 let G=new T.Group();G.userData.person=true;let put=(g,m)=>{let q=heldPart(g,m);G.add(q);return q},lathe=(l,n=20)=>crease(new T.LatheGeometry(l.map(p=>new T.Vector2(...p)),n))
 if(kind==='bottle'){put(heldKept.bottle??=lathe([[0,0],[.030,0],[.032,.03],[.032,.12],[.014,.165],[.013,.19],[0,.19]]),partMat('#7fb7c9','glassjar'));put(heldKept.label??=lathe([[.0325,.045],[.0325,.10]]),partMat('#ff6a2b','plain'));put(heldKept.cap??=lathe([[.0145,.183],[.0145,.195],[.009,.195],[.009,.183]]),partMat('#f4f2ec','plain'))}
 if(kind==='cream'){put(heldKept.cone??=lathe([[0,0],[.022,.10],[0,.10]]),partMat('#c9924f','cane'));put(heldKept.scoop??=(()=>{let g=new T.SphereGeometry(.031,18,14);g.translate(0,.116,0);return g})(),partMat('#f3cdbf','plain'))}
 if(kind==='remote'){put(heldKept.remote??=bars([[0,0,.03,.042,.014,.15,.005]]),partMat('#1e2022','plain'));put(heldKept.keys??=bars([[0,.0075,.085,.012,.003,.012,.001],...[-1,0,1].flatMap(i=>[0,1,2].map(j=>[i*.011,.0075,.062-j*.014,.007,.002,.007,.0005]))]),partMat('#ff6a2b','plain'))}
 if(kind==='lighter'){put(heldKept.lighter??=bars([[0,0,0,.022,.075,.012,.003]]),partMat('#c8402f','plain'));put(heldKept.lightcap??=bars([[0,.045,0,.021,.016,.011,.002]]),partMat('#b9bec1','metal'));let f=put(heldKept.flame??=(()=>{let g=new T.SphereGeometry(.0055,10,8);g.scale(1,2.2,1);g.translate(0,.066,0);return g})(),partMat('#ffdf9a','glow'));f.castShadow=false;f.visible=false;G.userData.fire=f}
 if(kind==='cloth')for(let [x,y,z,r,c,n] of [[0,0,0,.125,'#e8dfd0',1],[.09,.035,.03,.085,'#a9552f',2],[-.09,.03,.02,.09,'#7b8a86',3],[.02,.075,-.01,.075,'#d9b98e',4]]){let g=heldKept['cloth'+n]??=(()=>{let g=new T.IcosahedronGeometry(r,5),p=g.attributes.position;for(let i=0;i<p.count;i++){let a=p.getX(i),b=p.getY(i),d=p.getZ(i),k=1+.13*Math.sin(a*52+n*3+b*31)*Math.sin(d*47+b*39+n)+.05*Math.sin(b*95+d*60);p.setXYZ(i,a*k*1.1,b*k*.72,d*k*.9)}g.computeVertexNormals();return g})(),q=put(g,partMat(c,'knit'));q.position.set(x,y,z)}
 if(kind==='book'){
  let cover=partMat('#3f4a44','fabric'),half=[-1,1].map(s=>{let h=new T.Group();let c=heldPart(heldKept['cover'+s]??=bars([[s*.078,-.004,0,.156,.005,.222,.001]]),cover),p=heldPart(heldKept['pages'+s]??=bars([[s*.074,.005,0,.146,.013,.210,.001]]),partMat('#efe8d9','plain')),f=heldPart(new T.PlaneGeometry(.142,.206),bookPage(s));f.geometry.rotateX(-Math.PI/2);f.geometry.rotateY(Math.PI);f.position.set(s*.074,.0125,0);h.add(c,p,f);G.add(h);return h})
  let leaf=new T.Group(),f=heldPart(new T.PlaneGeometry(.142,.206),bookPage(0));f.geometry.rotateX(-Math.PI/2);f.geometry.rotateY(Math.PI);f.position.set(.074,.0135,0);leaf.add(f);G.add(leaf);G.userData.book={half,leaf}}
 if(kind==='copy'){let c=propUnit(item.rec.v);c.rotation.y=turn;G.add(c);G.userData.copy=c}
 if(kind==='fruit'){let q=put(item.geometry,item.material);item.geometry.computeBoundingBox();item.geometry.boundingBox.getCenter(q.position).negate()}
 return G
}
// thin falling water or tea, always straight down, from a point of the vessel
function pourLine(G,at,r,col){let q=heldPart(heldKept['line'+r]??=mergeAll(Array.from({length:r>.004?9:3},(_,i)=>{let g=new T.CylinderGeometry(.0011,.0015,1,5);g.translate(Math.cos(i*2.4)*r*(i/8)**.5,-.5,Math.sin(i*2.4)*r*(i/8)**.5);return g})),partMat(col,'glassjar'));q.castShadow=false;q.visible=false;q.position.set(...at);G.add(q);return G.userData.line=q}
function mergeAll(l){let P=[],N=[],U=[];for(let g of l){g=g.index?g.toNonIndexed():g;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g}
function bookPage(n){
 return heldKept['page'+n]??=(()=>{let c=document.createElement('canvas');c.width=180;c.height=260;let x=c.getContext('2d'),r=i=>{let v=Math.sin(i*37.7+n*9)*4375.8;return v-Math.floor(v)};x.fillStyle='#f6f0e3';x.fillRect(0,0,180,260);x.fillStyle='#6b6257'
  let y=24;if(n===1){x.fillStyle='#c98a5a';x.fillRect(20,22,140,78);x.fillStyle='#5f7053';x.beginPath();x.moveTo(20,100);x.lineTo(70,52);x.lineTo(112,84);x.lineTo(136,64);x.lineTo(160,100);x.fill();x.fillStyle='#f6e3b8';x.beginPath();x.arc(130,46,10,0,7);x.fill();y=116;x.fillStyle='#6b6257'}
  for(let i=0;y<240;i++,y+=10)x.fillRect(20,y,i%7===6?60+r(i)*50:128+r(i)*12,2.4);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshStandardMaterial({map:t,roughness:.9,side:T.DoubleSide})})()
}
// a can for watering: a thing of the room like any other, and the only thing plants are watered with
const canSpout=[0,.160,.144],canGrip=[0,.183,-.099]
coolMakers.wateringcan=(add,skin)=>{let t=g=>{g.translate(0,.17,-.099);return g}
 let a=new T.CylinderGeometry(.062,.072,.14,30);a.translate(0,-.10,0);add(crease(t(a)),skin);let b=new T.CylinderGeometry(.011,.017,.21,14);b.rotateX(.95);b.translate(0,-.085,.140);add(t(b),skin);let c=new T.CylinderGeometry(.028,.012,.03,18);c.rotateX(.95);c.translate(0,-.018,.232);add(crease(t(c)),skin)
 let d=new T.TorusGeometry(.058,.0065,10,28,Math.PI);d.rotateY(Math.PI/2);d.translate(0,-.045,0);add(t(d),partMat('#b9976b','wood'));let e=new T.CircleGeometry(.056,28);e.rotateX(-Math.PI/2);e.translate(0,-.032,0);add(t(e),coolMat('well',{color:'#0f1213',roughness:.7}))}
// ---- hands. In the hand's own directions f runs to the finger tips, n out of the palm, t to the thumb. What is held crosses the
// palm at f, n in front of the bones; hook is where the fingers alone carry something thin
const palms={man:{f:.086,n:.017,hook:.104},woman:{f:.080,n:.015,hook:.096},kid:{f:.092,n:.020,hook:.110}}
function handAxes(A,s){let L=A.K.layout,h=L['hand'+s][1],f=L['fore'+s][1],F=new T.Vector3(h[0]-f[0],h[1]-f[1],h[2]-f[2]).normalize(),Th=new T.Vector3(0,0,1).addScaledVector(F,-F.z).normalize(),N=new T.Vector3().crossVectors(Th,F).multiplyScalar(-s);return {F,Th,N}}
// what the fingers do about it: a shape, or null to let them hang
function curlHand(A,s,shape,w=1){setFingers(A.fingers,s,shape,w)}
const armV=Array.from({length:6},()=>new T.Vector3()),armQ=Array.from({length:4},()=>new T.Quaternion()),armX=new T.Vector3(1,0,0)
// the wrist is brought to a point; the elbow hangs low, swung out by sw
function armTo(b,s,goal,w,sw=0,ext=1){
 let a=b['arm'+s],f=b['fore'+s],h=b['hand'+s],[t,tip,pole,elb,dir]=armV,[q,turn]=armQ
 t.copy(goal);a.parent.worldToLocal(t).sub(a.position);let d=t.length(),lo=.03,hi=2.6,end=e=>tip.copy(h.position).multiplyScalar(ext).applyAxisAngle(armX,-e).add(f.position)
 for(let k=0;k<22;k++){let e=(lo+hi)/2;end(e).length()>d?lo=e:hi=e}
 dir.copy(t).normalize();end(lo);q.setFromUnitVectors(tip.normalize(),dir)
 elb.copy(f.position).applyQuaternion(q);elb.addScaledVector(dir,-elb.dot(dir)).normalize();pole.set(s*(.42+sw),-1,-.45);pole.addScaledVector(dir,-pole.dot(dir)).normalize()
 let ang=Math.atan2(armV[5].crossVectors(elb,pole).dot(dir),elb.dot(pole));turn.setFromAxisAngle(dir,ang);q.premultiply(turn)
 a.quaternion.slerp(q,w);f.quaternion.slerp(turn.setFromAxisAngle(armX,-lo),w);h.quaternion.slerp(turn.identity(),w)
}
// g: p the middle of what is held, r its radius, t where the thumb points along it, f where the fingers point (all in the world);
// with tip the finger tips go to p; with p alone the hand just goes there
const handM=[new T.Matrix4(),new T.Matrix4()]
function gripWith(A,s,g,w){
 let b=A.bones,z=A.size(),M=palms[A.who];if(!g.f){armTo(b,s,g.p,w,g.sw||0,1.28);curlHand(A,s,null);return -.1}
 let F=g.f.clone().normalize(),Tw=(g.t||new T.Vector3(0,1,0)).clone();Tw.addScaledVector(F,-Tw.dot(F)).normalize();let N=new T.Vector3().crossVectors(Tw,F).multiplyScalar(-s),own=handAxes(A,s)
 let Q=new T.Quaternion().setFromRotationMatrix(handM[0].makeBasis(F,N,new T.Vector3().crossVectors(F,N)).multiply(handM[1].makeBasis(own.F,own.N,new T.Vector3().crossVectors(own.F,own.N)).transpose()))
 // where in the hand the thing sits: at a finger tip, in the crook of the fingers or in the palm
 let shape,at,r=(g.r||0)/z;if(g.tip){shape=handShapes[g.tip===2?'type':'point'];let W=palmWay(A.who),f=g.tip===2?2:1,q=fingerAt(A.who,f,shape[f])[3];at=[q.dot(W.f)+.002,q.dot(W.n)+.004,q.dot(W.t)]}
 else{let f=g.hook?M.hook:M.f,n=M.n+r+(g.hook?.006:0),d=(g.axis||Tw).clone().normalize();shape=closeRound(A.who,r,f,n,g.only??4,[d.dot(F),d.dot(N),d.dot(Tw)],g.up||0);at=[f,n,g.up||0]}
 let wrist=g.p.clone().addScaledVector(F,-at[0]*z).addScaledVector(N,-at[1]*z).addScaledVector(Tw,-at[2]*z),a=b['arm'+s],f=b['fore'+s],h=b['hand'+s],keep=[a,f,h].map(q=>q.quaternion.clone()),L=new T.Quaternion(),fq=new T.Quaternion(),best=null,near=A.hands.trial?[]:A.stiffNear(),el=new T.Vector3(),mid=new T.Vector3()
 // the elbow swings until the wrist is bent the least and it is clear of what stands there
 for(let sw=-.35;sw<=2.3;sw+=.15){armTo(b,s,wrist,1,sw);a.updateWorldMatrix(false,true);f.getWorldQuaternion(fq);L.copy(fq).invert().multiply(Q);let bend=2*Math.acos(Math.min(1,Math.abs(L.w))),cost=bend+.22*Math.abs(sw);if(near.length){f.getWorldPosition(el);if(A.inStiff(near,el))cost+=1.6;if(A.inStiff(near,mid.setFromMatrixPosition(a.matrixWorld).lerp(el,.6)))cost+=1;if(A.inStiff(near,mid.copy(wrist).lerp(el,.6)))cost+=1}if(!best||cost<best[0])best=[cost,sw];[a,f,h].forEach((q,i)=>q.quaternion.copy(keep[i]))}
 let U=A.hands,k='sw'+s;U[k]=U[k]==null||w<.15?best[1]:U[k]+(best[1]-U[k])*.2
 armTo(b,s,wrist,w,U[k]);a.updateWorldMatrix(false,true);f.getWorldQuaternion(fq);L.copy(fq).invert().multiply(Q);if(L.w<0)L.set(-L.x,-L.y,-L.z,-L.w);let bend=2*Math.acos(Math.min(1,L.w)),most=1.55;if(bend>most)L.slerp(new T.Quaternion(),1-most/bend)
 if(w>.99){let at=h.getWorldPosition(new T.Vector3()),e=at.distanceTo(wrist);U.slip=at.sub(wrist);if(e>(U.miss||0)){U.miss=e;let S=A.state;U.missAt=['gr','gl','rc','tk','dk','lean','crouch'].map(k=>k+S[k].toFixed(1)).join()+' L'+(U.lean||0).toFixed(2)+' D'+(U.dip||0).toFixed(2)+' s'+s}}
 // on the way the hand is open, it closes when it is there
 h.quaternion.copy(keep[2]).slerp(L,w);let c=Math.max(0,Math.min(1,(w-.72)/.28));if(g.tip)curlHand(A,s,shape,w);else curlHand(A,s,shape.map((q,i)=>q.map((v,k)=>handShapes.flat[i][k]*.55*Math.min(1,w*1.6)*(1-c)+v*c)))
 return a.getWorldPosition(new T.Vector3()).distanceTo(wrist)-(f.position.length()+h.position.length())*z*.992
}
// ---- what is held rules, the hands follow: H.pose() places the thing, every grip on it is a place for a hand
const useE=new T.Euler(0,0,0,'YXZ'),turned=(y,x=0)=>new T.Quaternion().setFromEuler(useE.set(x,y,0))
function useHands(A){
 let {state:S,bones:b,root}=A,U=A.hands,leaf=U.leaf;U.turn?.();if(leaf)leaf.move(S.dk)
 if(!S.gr&&!S.gl&&!U.hold){U.lean=Math.max(0,(U.lean||0)-.04);U.dip=Math.max(0,(U.dip||0)-.03);U.side=(U.side||0)*.8;b.spine.rotation.x+=U.lean;b.spine.rotation.y+=U.side;if(U.bent){curlHand(A,-1,null);curlHand(A,1,null);U.bent=false}return}
 // the body follows the hands: it leans, turns a shoulder and bends the knees until both arms reach
 U.lean??=0;U.dip??=0;U.side??=0;b.spine.rotation.x+=U.lean;b.spine.rotation.y+=U.side
 U.bent=true;root.updateMatrixWorld(true);let H=U.hold,yaw=root.rotation.y,grips={}
 if(H){
  let G=H.G,place=o=>{let q=o.q||turned(o.yaw??yaw,o.x||0),p=o.o?o.o.clone():o.at.clone().sub(new T.Vector3(...(o.of||(typeof H.grips[0].at==='function'?H.grips[0].at():H.grips[0].at))).applyQuaternion(q));return {p,q}},P=place(H.home?.()||H.carry()),mix=(o,w)=>{if(w<=0)return;let c=place(o);P.p.lerp(c.p,w);P.q.slerp(c.q,w)}
  if(H.home&&S.rc>0){// up off the table first, then to the body; back over the edge, then down
   let c=place(H.carry()),k=S.rc,up=c.p.y>P.p.y,a=up?1-(1-k)**2:k**3,b=up?k**2*(3-2*k):1-(1-k)**2;P.p.set(P.p.x+(c.p.x-P.p.x)*b,P.p.y+(c.p.y-P.p.y)*a+.07*Math.sin(Math.PI*Math.min(1,k*1.0)),P.p.z+(c.p.z-P.p.z)*b);P.q.slerp(c.q,k)}
  if(H.work)mix(H.work(),S.tk);if(H.mouth)mix(H.mouth(),S.rm)
  G.position.copy(P.p);G.quaternion.copy(P.q);H.extra?.(G,P);G.updateMatrixWorld(true)
  for(let g of H.grips){let l=typeof g.f==='function'?g.f():g.f,q=P.q;grips[g.s]={p:new T.Vector3(...(typeof g.at==='function'?g.at():g.at)).applyMatrix4(G.matrixWorld),r:g.r,hook:g.hook,only:g.only,up:g.up,axis:g.axis&&new T.Vector3(...g.axis).applyQuaternion(q),t:g.t&&new T.Vector3(...(typeof g.t==='function'?g.t():g.t)).applyQuaternion(q),f:l&&new T.Vector3(...l).applyQuaternion(q)}}
 }
 let short=-9,arm=0,moved=false;for(let [s,w] of [[-1,S.gr],[1,S.gl]]){if(w<=.001){curlHand(A,s,null);continue}let g=(H&&!(U.free===s)&&grips[s])||U.reach?.[s]?.();if(g){let gap=gripWith(A,s,g,w)*w;if(H&&g===grips[s]&&w>.99&&(S.rc>0||S.tk>0||S.rm>0)&&!moved){moved=true;H.G.position.add(U.slip)}if(H&&g===grips[s]){if(!H.home||S.rm>0)gap=-.1;else gap*=H.work&&S.tk>0?S.tk:1-S.rc}if(gap>short){short=gap;arm=s}}}
 let need=Math.max(0,short);U.lean=need>.002?Math.min(.16,U.lean+Math.min(.03,need*.6+.002)):short<-.05||short===-9?Math.max(0,U.lean-.035):U.lean
 U.dip=need>.002&&U.lean>.10&&U.low?Math.min(.12,U.dip+Math.min(.015,need*.3)):short<-.07||short===-9?Math.max(0,U.dip-.02):U.dip;let turn=S.gr>.3&&S.gl>.3?0:-arm*Math.min(.38,U.lean*1.1);U.side+=(turn-U.side)*.12
 if(U.lean>.01&&!U.trial&&A.hits(/hip|spine|head/).length){U.lean=Math.max(0,U.lean-.06);U.dip=Math.max(0,U.dip-.03)}
}
const inChest=(A,p)=>new T.Vector3(...p).applyMatrix4(A.bones.spine.matrixWorld)
const mouthOf=A=>A.who==='man'?new T.Vector3(0,.048,.118).applyMatrix4(A.bones.head.matrixWorld):inChest(A,A.who==='woman'?[0,.613,.106]:[0,.570,.152])
// lets go of everything at once, whatever was going on
function useDrop(A){
 let U=A.hands,H=U.hold;if(H){H.G.removeFromParent();if(H.back)H.back();U.hold=null}if(U.leaf){U.leaf.move(0);U.leaf=null}
 U.reach={};U.turn=null;U.low=false;U.free=0;U['sw-1']=U.sw1=null;for(let k of ['gr','gl','rc','lc','rm','tp','dk','nod','tk','bk'])A.state[k]=0;curlHand(A,-1,null);curlHand(A,1,null);A.using=null
}
// something to water with, a basket with laundry, a cup next to the pot: what a deed needs has to be in the room
const nearThing=(A,test,at,far=99)=>[...(A.scene.userData.items?.values()||[])].filter(t=>isProp(t.rec.v)&&test(products[t.rec.v.id].prop,t)).map(t=>[t,at?t.root.getWorldPosition(new T.Vector3()).distanceTo(at):0]).filter(q=>q[1]<far).sort((a,b)=>a[1]-b[1])[0]?.[0]
const fruitLeft=it=>it.root.children[0]?.children.filter(m=>m.visible&&['#8fa04a','#e0b23f'].includes(m.userData.col))[0]
// ---- doing it. A plan runs step by step inside the person's own routine; every step may be cut short, the last ones tidy up
function* useProp(A,item,action,ask,blocked){
 let S=A.state,U=A.hands,K=A.K,z=A.size(),t=A.tween,k=useOf(item.rec.v),v=item.rec.v,{w,d,h}=A.dims(item),V=(...a)=>new T.Vector3(...a),stop=()=>A.pending(),toes=.065,reach=(K.hip+K.shoulder+toes+.52)*z,shoulder=(K.hip+K.shoulder)*z
 if(A.who==='kid'&&useGrown(item))return blocked(useGrown(item))
 useDrop(A);A.using=item.uid;let hold=H=>{if(U.hold)U.hold.G.removeFromParent();U.hold=H;if(H)A.scene.add(H.G);return H}
 let base=item.root.children[0],Yof=it=>it.root.getWorldPosition(V()).y,Y=()=>Yof(item),worldYaw=()=>A.root.rotation.y,ahead=(turn=0)=>V(Math.sin(worldYaw()+turn),0,Math.cos(worldYaw()+turn))
 let around=(front,far=[.42,.48,.56,.64,.74,.86,.98])=>far.flatMap(D=>(front?[0,.35,-.35]:[0,.5,-.5,1,-1,1.57,-1.57,2.2,-2.2,Math.PI]).map(a=>[Math.sin(a)*D,Math.cos(a)*D,a+Math.PI,D]))
 let low=y=>Math.max(0,Math.min(y<.36*z?.56:.42,(.80*z-y)*.80/z)),flip=p=>{if(p)delete item.rec.power;else item.rec.power=0;dressPower(item);A.scene.backdrop=null;A.scene.userData.keep?.(item)}
 // after a call to stop the thing in the hand is still taken back; another order lets go at once
 let off=()=>{let p=stop();if(!p)return false;if(p.action==='stop'){A.stopped();return false}useDrop(A);if(A.inside())A.leave();return true}
 function* walkTo(it,spots){for(let n=0;n<3;n++){let go=A.reachSpot(it,spots);if(!go)return null;yield* A.travel(go.path);if(!A.alive(it))return null;if(stop()){if(U.hold&&stop().action==='stop'){A.stopped();continue}return null}return go.o}return null}
 // Walk to where a point can be reached; returns the lean that is needed. Every stand is tried in thought first, with the bend of
 // back and knees it takes: only one where no part of the body ends up in a piece of furniture is used. want: a way to look that is liked
 let stoop=0
 function plan(it,y,front,far,near=0,want){
  let l=[],r=it.rec,turn=r.deg*Math.PI/180,at=it.root.position;for(let o of around(front,far)){let [x,q]=A.spin(r,o[0],o[1]);if(A.solid(x,q,.04+.07*z))continue;let tight=A.solid(x,q,.17)?.06:0
   for(let c of new Set([0,.10,.20,.30,low(y)*.5,low(y)].filter(c=>c<=.31||c===low(y)).concat(y>shoulder-.12||A.who==='kid'&&it.rec.on?[-.03,-toes]:[]))){let a=bend(o[3]-near,y,c);if(a!=null&&it.rec.on&&y>.55*z&&y<shoulder-.04&&(K.hip-c+K.shoulder*Math.cos(a))*z<y+.005)a=null   // the shoulder stays above the table
    if(a!=null)l.push({o:[...o,a,c],s:{x,z:q,yaw:o[2]+turn,lean:a,crouch:c},cost:a+Math.abs(c)*(c<0?(y>shoulder+.06?1.4:5):y>.72*z?2.6:.6)+Math.abs(o[2]-Math.PI)*.05+tight+(want?want(o[2]+turn):0)})}}
  l.sort((a,b)=>a.cost-b.cost);let good=[],near2=[];for(let q of l.slice(0,90)){let n=A.wouldHit(q.s,/hip|spine|head|thigh|calf|arm/);if(!n){good.push(q.o);if(good.length>5)break}else if(n<3)near2.push(q.o)}
  return good.length?good:near2.slice(0,3)
 }
 function* come(it,y,front,far=[.30,.36,.42,.48,.54,.60,.66,.74,.82,.90,.98],near=0,want){
  if(y>reach){blocked('อยู่สูงเกินไป '+K.label+'เขย่งแล้วยังเอื้อมไม่ถึง');return null}
  let l=plan(it,y,front,far,near,want);if(!l.length){if(A.inside())A.leave();if(!stop())blocked(y>shoulder?K.label+'เขย่งแล้วยังเอื้อมไม่ถึง ลองวางให้ต่ำลงหรือใกล้ขอบขึ้น':K.label+'เอื้อมไม่ถึง ขยับของให้ใกล้ขอบโต๊ะก่อน');return null}
  let o=yield* walkTo(it,l);if(!o){if(!stop())blocked();return null}A.enter(it);stoop=o[5];U.low=stoop>.05;yield t(.55,{x:o[0],z:o[1],yaw:o[2],look:0,crouch:stoop});return o[4]
 }
 // how far to lean so that the arm reaches a point D away at the height y
 const span=(()=>{let L=K.layout,d=(a,b)=>Math.hypot(...L[a][1].map((v,i)=>v-L[b][1][i]))/100;return (d('arm1','fore1')+d('fore1','hand1')+palms[A.who].f-.022)*z})(),tipOn=.07*z
 function bend(D,y,c=stoop){let arm=span,s=K.shoulder*z,hip=(K.hip-c)*z;for(let a=.04;a<(c>.4?1.16:1);a+=.02){let dy=hip+s*Math.cos(a)-y,dx=D-s*Math.sin(a);if(Math.hypot(dx,dy)<arm)return a}return null}
 // at the thing itself, facing it: how close, how low and how far over to reach a point (in the room) from the place x along its front
 function fit(p,x,outs,cs=[0,.12,.24,.36,.46],near=0){
  let q=item.root.worldToLocal(p.clone()),turn=item.rec.deg*Math.PI/180,l=[];for(let o of outs)for(let c of cs){let a=bend(Math.hypot(q.x-x,q.z-o)-near,p.y,c);if(a!=null)l.push([a+c*.6,o,a,c])}
  l.sort((a,b)=>a[0]-b[0]);let best=null;for(let [,o,a,c] of l.slice(0,90)){let [X,Z]=A.spin(item.rec,x,o),n=A.wouldHit({x:X,z:Z,yaw:turn+Math.PI,lean:a,crouch:c},/hip|spine|head|thigh|calf/);if(!best||n<best.n)best={n,z:o,lean:a,crouch:c};if(!n)break}
  return best||{z:outs[0],lean:.4,crouch:cs[0]}
 }
 let done=function*(){yield t(.4,{lean:0,crouch:0,look:0,nod:0});useDrop(A);if(A.inside())A.leave()}
 // a round thing is held from the side: thumb up, fingers round the front
 let round=(y,r,s=-1)=>({s,at:[0,y,0],r,t:[0,1,0],f:()=>[-s*(.42+.5*S.rm),0,.9-.45*S.rm]})
 // takes a thing of the room up from where it stands: the hand closes on it first, then it moves
 function* pick(it,H,lean){let b=it.root.children[0];H.G.visible=false;hold(H);S.rc=0;yield t(.65,{gr:1,...(H.grips[1]?{gl:1}:{}),lean});H.G.visible=true;b.visible=false;A.scene.backdrop=null;H.back=()=>{b.visible=true;A.scene.backdrop=null};yield t(.12,{});yield t(.65,{rc:1,lean:0,crouch:0})}
 function* put(lean,y){yield t(.7,{rc:0,tk:0,rm:0,lean,crouch:stoop,nod:0});yield t(.12,{});let H=U.hold;H.G.visible=false;H.back?.();H.back=null;yield t(.5,{gr:0,gl:0,lean:0});hold(null)}
 let homeOf=(it,turn=0)=>()=>{let p=it.root.getWorldPosition(V());return {o:p,yaw:it.root.rotation.y+turn}}
 let sip=function*(n,tilt){for(let i=0;i<n&&!stop();i++){yield t(.85,{rm:1,tp:.12,nod:-.03});yield t(.5,{tp:tilt,nod:-.12});yield t(.9,{look:.02});yield t(.4,{tp:.12,nod:0});yield t(.65,{rm:0,tp:0});yield t(.9,{look:i%2?.18:-.16})}yield t(.2,{look:0})}
 let lips=(top,r)=>()=>({at:mouthOf(A),of:[0,top,-r],x:-S.tp})
 // a small thing out of the trouser pocket, and back
 function* pocket(H){H.home=()=>({at:inChest(A,[-.19,-.06,.03]),yaw:worldYaw(),x:.9});H.G.visible=false;hold(H);S.rc=0;yield t(.5,{gr:1});H.G.visible=true;yield t(.6,{rc:1})}
 function* unpocket(){yield t(.6,{rc:0,tk:0});U.hold.G.visible=false;yield t(.4,{gr:0});hold(null)}
 let press=(p,s=-1)=>()=>{let q=p();return {p:q,tip:1,f:q.clone().sub(inChest(A,[s*.17,.34,0])),t:V(0,1,0)}}
 let local=(it,x,y,q)=>()=>{it.root.updateWorldMatrix(true,false);return V(x,y,q).applyMatrix4(it.root.matrixWorld)}

 if(k==='light'||k==='flame'&&action==='flameoff'){
  let wall=products[v.id].type==='wall',p=k==='flame'?[0,h,0]:wall?[0,h*.30,d+.01]:products[v.id].prop==='floorlamp'?[0,h*.74,.012]:[0,h*.50,.03],lean=yield* come(item,Y()+p[1],wall,undefined,k==='flame'?0:tipOn);if(lean==null)return
  if(k==='flame'){yield t(.7,{lean:.42,nod:.12});yield t(.35,{lean:.46});flip(false);yield t(.6,{lean:0,nod:0});yield* done();return}
  U.reach[-1]=press(local(item,...p));yield t(.65,{gr:1,lean});yield t(.18,{});flip(!useOn(item));yield t(.35,{});yield t(.5,{gr:0,lean:0});yield* done();return
 }
 if(k==='flame'){
  let lean=yield* come(item,Y()+h);if(lean==null)return;let G=heldThing('lighter');yield* pocket({G,grips:[{s:-1,at:[0,-.01,0],r:.010,t:[0,1,0],f:[.5,0,.85]}],carry:()=>({at:inChest(A,[-.12,.16,.28])}),work:()=>({at:local(item,0,h+.004,0)(),of:[0,.07,0],x:.9})})
  G.userData.fire.visible=true;yield t(.8,{tk:1,lean});yield t(.4,{});flip(true);yield t(.3,{});G.userData.fire.visible=false;yield t(.6,{tk:0,lean:0});yield* unpocket();yield* done();return
 }
 if(k==='cool'||k==='tv'){
  let o=yield* walkTo(item,[1.7,1.4,2.0,1.1,.8].flatMap(D=>[0,.35,-.35,.7,-.7].map(x=>[x,d/2+D,Math.PI+Math.atan2(x,D)])));if(!o)return stop()||blocked();A.enter(item);let want=action==='watch'?true:!useOn(item);yield t(.4,{x:o[0],z:o[1],yaw:o[2],look:0})
  if(want!==useOn(item)){let to=local(item,0,h*.5,0),aim=()=>{let p=inChest(A,[-.13,.26,.40]),q=to().sub(p);return {at:p,yaw:Math.atan2(q.x,q.z),x:-Math.atan2(q.y,Math.hypot(q.x,q.z))}}
   yield* pocket({G:heldThing('remote'),grips:[{s:-1,at:[0,-.004,0],r:.012,t:[-.45,.9,0],f:[0,0,1]}],carry:aim});yield t(.35,{});flip(want);yield t(.45,{});yield* unpocket()}
  if(action!=='watch'){yield* done();return}
  A.leave();let r=item.rec,sat=!stop()&&(yield* A.sitDown('กำลังดูทีวี',(x,q,yaw)=>{let a=Math.atan2(r.x-x,r.z-q),turn=Math.abs(Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw)));return turn>1.1?9:turn*2+Math.abs(Math.hypot(r.x-x,r.z-q)-2)}))
  if(!sat&&!stop()){A.resume();yield t(ask?1e9:6,{look:.02},{hold:true})}
  useDrop(A);return
 }
 if(k==='screen'){
  let pc=products[v.id].prop==='computer',kb=pc?[.085,.030,.10]:[.065,.022,-.02],lean=yield* come(item,Y()+.08,true,undefined,action==='type'?kb[2]+.10:tipOn);if(lean==null)return
  if(action!=='type'){U.reach[-1]=press(local(item,pc?.24:.12,pc?.13:.018,pc?.01:-.07));yield t(.6,{gr:1,lean});yield t(.2,{});flip(!useOn(item));yield t(.35,{});yield t(.45,{gr:0,lean:0});yield* done();return}
  if(!useOn(item))flip(true)
  // both hands over the keys: finger tips down, wrists a little higher
  // each hand on its own side, from whichever side somebody stands at it
  let same=()=>Math.cos(item.root.rotation.y-worldYaw())<0?-1:1,tap=s=>()=>{let a=A.age()*11+s,p=local(item,s*same()*(kb[0]+.022*Math.sin(a*.37)),kb[1]+.012*Math.max(0,Math.sin(a+s*1.7)),kb[2]+.012*Math.sin(a*.23))();return {p,tip:2,f:ahead().add(V(0,-.42,0)).add(ahead(-s*Math.PI/2).multiplyScalar(.12)),t:ahead(-s*Math.PI/2)}}
  U.reach={[-1]:tap(-1),1:tap(1)};yield t(.7,{gr:1,gl:1,lean:lean+.03,nod:.12})
  for(let i=0;!stop()&&(ask||i<3);i++)yield t(1.8,{look:i%2?.08:-.06});yield t(.5,{gr:0,gl:0,lean:0,nod:0});yield* done();return
 }
 if(k==='drink'){
  let mug=products[v.id].prop==='mug',r=w*(mug?.373:.5),y=h*(mug?.52:.48),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
  if(mug){
   // a mug is held by its handle and nowhere else. side: how far the handle points to the front (+) or the back (-) of the right hand side
   let bar=base.scale.x*.0625,side=yaw=>wrap(item.root.rotation.y-yaw+Math.PI),lean=yield* come(item,Y()+y,false,undefined,0,yaw=>Math.max(0,Math.abs(side(yaw)-.2)-.5)*.10);if(lean==null)return
   let yaw0=worldYaw(),s0=side(yaw0),ear=()=>{let q=item.root.rotation.y;return item.root.getWorldPosition(V()).add(V(Math.cos(q)*(bar+.004),y,-Math.sin(q)*(bar+.004)))}
   if(s0>.75||s0<-.95){// it points the wrong way: a finger tip on the handle turns the mug round first
    let to=s0>.75?.35:-.45,r0=item.root.rotation.y,by=wrap(to-s0),n=Math.max(1,Math.abs(by)/1.2);U.reach[-1]=press(ear);yield t(.7,{gr:1,lean});let go=()=>{item.root.rotation.y=r0+by*S.bk;A.scene.backdrop=null};U.turn=go;yield t(.5+n*.45,{bk:1});go();U.turn=null;S.bk=0
    A.leave();item.rec.deg=wrap(r0+by)*180/Math.PI;if(item.rec.da!=null)item.rec.da+=by*180/Math.PI;A.enter(item);A.scene.userData.keep?.(item);yield t(.45,{gr:.25});U.reach={};if(off())return;s0=side(yaw0)}
   // e: where the handle points now, in the person's own frame; it comes to the side and a little to the front on the way to the mouth
   let e=()=>s0+(.30-s0)*S.rc+.25*S.rm,G=heldThing('copy',item,0),out=()=>[-Math.cos(e()),0,Math.sin(e())],lay=.5
   yield* pick(item,{G,grips:[{s:-1,at:()=>{let o=out();return [o[0]*bar,y,o[2]*bar]},r:.0065*base.scale.x,axis:[0,1,0],t:()=>{let o=out();return [-o[0]*Math.sin(lay),Math.cos(lay),-o[2]*Math.sin(lay)]},f:()=>{let o=out();return [o[2],0,-o[0]]},hook:1,only:2,up:.013}],home:()=>({o:item.root.getWorldPosition(V()),yaw:yaw0}),carry:()=>({at:inChest(A,[-.17,.22,.25])}),mouth:lips(h,r),extra:()=>{G.userData.copy.rotation.y=e()+Math.PI}},lean)
   yield* sip(ask?4:2,.80);if(off())return;yield* put(lean,Y()+y);yield* done();return
  }
  let lean=yield* come(item,Y()+y);if(lean==null)return;let yaw0=worldYaw(),turn=item.root.rotation.y-yaw0,G=heldThing('copy',item,turn),fix=wrap(turn)
  yield* pick(item,{G,grips:[round(y,r)],home:()=>({o:item.root.getWorldPosition(V()),yaw:yaw0}),carry:()=>({at:inChest(A,[-.10,.24,.27])}),mouth:lips(h,r),extra:()=>{G.userData.copy.rotation.y=fix*(1-S.rc)-.25*S.rc}},lean)
  yield* sip(ask?4:2,.80);if(off())return;yield* put(lean,Y()+y);yield* done();return
 }
 if(k==='admire'){
  let clock=products[v.id].prop==='deskclock',lean=yield* come(item,Y()+h*.4,true);if(lean==null)return;let G=heldThing('copy',item,Math.PI)
  yield* pick(item,{G,grips:clock?[-1,1].map(s=>({s,at:[s*w*.5,h*.42,0],r:.004,t:[0,1,0],f:[0,0,1]})):[{s:-1,at:[-w*.5+.006,h*.36,-.002],r:.010,t:[0,1,0],f:[1,0,.12]},{s:1,at:[w*.5-.006,h*.36,-.002],r:.010,t:[0,1,0],f:[-1,0,.12]}],home:homeOf(item,Math.PI),carry:()=>({at:inChest(A,[0,.34,.36]),of:[0,h*.45,0],x:.12})},lean)
  yield t(.4,{nod:.10});for(let i=0;!stop()&&i<(ask?5:2);i++)yield t(1.4,{look:i%2?.05:-.05});if(off())return;yield* put(lean,Y()+h*.4);yield* done();return
 }
 if(k==='pour'){
  let cup=nearThing(A,(p,q)=>(p==='mug'||p==='glass')&&Math.abs(Yof(q)-Y())<.35,item.root.getWorldPosition(V()),1.6);if(!cup)return blocked('ต้องมีแก้ววางอยู่ใกล้กาน้ำชาก่อน เพิ่มแก้วได้จากพล็อพ')
  let lean=yield* come(item,Y()+h);if(lean==null)return;let ch=cup.rec.v.h/100,sx=w/.20,sy=h/.19,tip=[0,.098*sy,.124*sx],G=heldThing('copy',item,-Math.PI/2),line=pourLine(G,tip,.002,'#a8703a')
  yield* pick(item,{G,grips:[{s:-1,at:[0,.183*sy,0],r:.006,t:[0,0,1],f:[0,-1,0],hook:1}],home:homeOf(item,Math.PI/2),carry:()=>({at:inChest(A,[-.10,.20,.34])}),extra:(G,P)=>{line.quaternion.copy(P.q).invert()},
   work:()=>{let p=cup.root.getWorldPosition(V()),me=A.root.position,yaw=Math.atan2(p.x-me.x,p.z-me.z);return {at:p.clone().add(V(0,ch+.05+.03*(1-S.tp),0)),of:tip,yaw,x:.75*S.tp}}},lean)
  A.leave();if(off())return;let l1=yield* come(cup,Yof(cup)+ch);if(l1==null){if(!off())useDrop(A);return}
  yield t(.8,{tk:1,lean:l1});yield t(.6,{tp:1});line.scale.y=.05+ch*.8;line.visible=true;yield t(1.8,{nod:.08});line.visible=false;yield t(.5,{tp:0,nod:0});yield t(.6,{tk:0,lean:0,crouch:0});A.leave();if(off())return;let l2=yield* come(item,Y()+h);if(l2==null){useDrop(A);if(A.inside())A.leave();return}yield* put(l2,Y()+h);yield* done();return
 }
 if(k==='eat'){
  let src=fruitLeft(item);if(!src)return blocked('ผลไม้ที่หยิบได้หมดแล้ว');src.geometry.computeBoundingBox();let c=src.geometry.boundingBox.getCenter(V()),sc=base.scale,at=[c.x*sc.x,c.y*sc.y,c.z*sc.z],r=.034,lean=yield* come(item,Y()+at[1]);if(lean==null)return
  let G=heldThing('fruit',src),H={G,grips:[round(0,r)],home:()=>({o:local(item,...at)(),yaw:worldYaw()}),carry:()=>({at:inChest(A,[-.10,.26,.26])}),mouth:()=>({at:mouthOf(A),of:[0,0,-r*G.scale.x]})};G.visible=false;hold(H);S.rc=0;yield t(.65,{gr:1,lean});G.visible=true;src.visible=false;A.scene.backdrop=null
  yield t(.6,{rc:1,lean:0,crouch:0});for(let i=0;i<5;i++){yield t(.65,{rm:1});G.scale.multiplyScalar(.84);H.grips[0].r=r*G.scale.x;yield t(.25,{nod:.04});if(i===4)break;yield t(.55,{rm:0,nod:0});yield t(.7,{look:i%2?.14:-.12})}
  hold(null);yield t(.5,{gr:0,rm:0,nod:0});yield* done();return
 }
 if(k==='water'){
  let can=nearThing(A,p=>p==='wateringcan',item.root.getWorldPosition(V()));let big=products[v.id].prop==='bigplant',vase=products[v.id].prop==='flowers',rim=big?h*.235+.09:vase?h*.57:h,top=Y()+rim+.27;if(top>shoulder+.27*z)return blocked('ต้นไม้อยู่สูงเกินไป '+K.label+'รดน้ำไม่ถึง');if(!can)return blocked('ต้องมีบัวรดน้ำในห้องก่อน เพิ่มได้จากพล็อพ หมวดต้นไม้')
  let ring=big?[.52,.58,.64,.70,.77,.85,.94]:[.40,.47,.54,.60,.68,.78,.90];if(!plan(item,top,false,ring,big?w*.2+.11:.13).length)return blocked('รอบต้นไม้มีของขวาง ขยับออกก่อนแล้วลองอีกครั้ง')
  let sc=(q,s)=>q.map((x,i)=>x*[can.rec.v.w/15,can.rec.v.h/19,can.rec.v.d/35][i]),grip=sc(canGrip),rose=sc(canSpout),cy=()=>Yof(can)+grip[1],lean=yield* come(can,cy());if(lean==null)return
  let G=heldThing('copy',can),rain=pourLine(G,rose,.022,'#a9cbd2')
  // the rose hangs over the pot, on this side of the leaves; the water falls on the soil
  let soil=()=>{let p=item.root.getWorldPosition(V()),me=A.root.position,a=me.x-p.x,b=me.z-p.z,l=Math.hypot(a,b)||1,o=big?w*.20:vase?.05:.012;return p.add(V(a/l*o,0,b/l*o))}
  yield* pick(can,{G,grips:[{s:-1,at:grip,r:.0065,t:[0,0,1],f:[0,-1,0],hook:1}],home:homeOf(can),carry:()=>({at:inChest(A,[-.27,-.07,.06])}),extra:(G,P)=>{rain.quaternion.copy(P.q).invert()},work:()=>{let p=soil();p.y+=rim+.055+.05*(1-S.tp);return {at:p,of:rose,x:.95*S.tp}}},lean);A.leave()
  if(off())return
  let lean2=yield* come(item,top,false,ring,big?w*.2+.11:.13);if(lean2==null){if(off())return}
  else{yield t(.9,{tk:1,lean:lean2});yield t(.7,{tp:1,nod:.10});rain.scale.y=big?.055+.09+h*.02:vase?.075:.055+h*.62;rain.visible=true;for(let i=0;i<(ask?3:2)&&!stop();i++)yield t(1.0,{look:i%2?.05:-.05});rain.visible=false;yield t(.6,{tp:0,nod:0,look:0});yield t(.7,{tk:0,lean:0,crouch:0});A.leave();if(off())return}
  let back=yield* come(can,cy());if(back==null){useDrop(A);if(A.inside())A.leave();return}yield* put(back,cy());yield* done();return
 }
 if(k==='read'){
  let row=products[v.id].prop==='bookrow',top=h*(row?.55:.9),lean=yield* come(item,Y()+top,true);if(lean==null)return;let G=heldThing('book'),b=G.userData.book,gapped=null
  let spot=local(item,row?-.066*w/.27:0,h*(row?.02:.86),row?d*.35:0),H={G,grips:[{s:-1,at:()=>[-.012-.098*S.bk,-.009,-.045],r:.002,f:[.72,0,.7]},{s:1,at:()=>[.012+.098*S.bk,-.009,-.045],r:.002,f:[-.72,0,.7]}],
   home:()=>({o:spot(),yaw:worldYaw()}),carry:()=>({at:inChest(A,[-.10*(1-S.bk),.19,.27]),of:[0,0,0],x:-.62*S.bk-.12}),extra:()=>{let o=S.bk;b.half[0].rotation.z=-(1-o)*1.45-.10*o;b.half[1].rotation.z=(1-o)*1.45+.10*o;let p=(A.age()%6)/1.1;b.leaf.visible=o>.98&&p<1&&S.tk>0;b.leaf.rotation.z=.10+Math.PI*.94*Math.min(1,p)}}
  H.grips[0].t=[-.70,0,.72];H.grips[1].t=[.70,0,.72];G.visible=false;hold(H);S.rc=S.bk=0;yield t(.65,{gr:1,lean});gapped=pullBook(base,row);H.back=()=>{gapped();A.scene.backdrop=null};G.visible=true;A.scene.backdrop=null
  yield t(.7,{rc:1,lean:0,crouch:0});yield t(.5,{gl:1});yield t(.6,{bk:1,nod:.16});S.tk=1;A.leave();let sat=!stop()&&(yield* A.sitDown('กำลังอ่านหนังสือ',(x,q)=>Math.hypot(S.x-x,S.z-q)))
  if(!sat&&!stop()){A.resume();yield t(ask?1e9:9,{look:.03},{hold:true})}
  if(off())return;A.resume();S.tk=0;yield t(.5,{bk:0,nod:0});yield t(.35,{gl:0});if(!A.alive(item)){useDrop(A);return}let l2=yield* come(item,Y()+top,true);if(l2==null){useDrop(A);if(A.inside())A.leave();return}yield* put(l2,Y()+top);yield* done();return
 }
 if(k==='music'){
  let lean=yield* come(item,Y()+h*.5,true,undefined,tipOn);if(lean==null)return;U.reach[-1]=press(local(item,0,h*.5,d*.5));yield t(.6,{gr:1,lean});item.play=true;yield t(.2,{});yield t(.4,{gr:0,lean:0});yield t(.5,{yaw:S.yaw+Math.PI,crouch:0});let y0=S.yaw,a=[-.27,.46,.20],b=[.27,.46,.20],now=[[...a],[...b]],to=[a,b]
  let glide=i=>()=>{for(let k=0;k<3;k++)now[i][k]+=(to[i][k]-now[i][k])*.12;return {p:inChest(A,now[i])}};U.reach={[-1]:glide(0),1:glide(1)}
  for(let i=0;!stop()&&(ask?i<44:i<16);i++){let q=i%8,s=i%2?1:-1;to=[[-.27,q<4?.30+.22*(i%2):.62,.22],[.27,q<4?.52-.22*(i%2):.62,.22]];yield t(.42,{gr:.92,gl:.92,crouch:i%2?.02:.085,yaw:y0+s*(q<4?.34:.18)+(q>5?(q-5)*2.09:0),look:s*.16,lean:.05*s,walk:.28});if(q===7)S.yaw=y0+s*.18}
  yield t(.5,{gr:0,gl:0,walk:0,crouch:0,yaw:y0});item.play=false;yield* done();return
 }
 let leaf=leafOf(item);if(!leaf)return blocked();let P0=products[v.id],Hd=leaf.grip,L=leaf.side>0,gx=Hd[0]*w/(P0.w/100),face=d/2
 // an upright bar on a door, or the front edge of a lid, taken from below
 let bar=s=>()=>{let p=leaf.at(),q=p.clone().sub(inChest(A,[s*.17,.3,0]));q.y=0;q.normalize();return {p,r:.009,t:V(0,1,0),f:q.add(ahead(-s*Math.PI/2).multiplyScalar(.35))}},edge=s=>()=>({p:leaf.at(),r:.008,f:leaf.way(0,.12,-1),t:leaf.way(-s*-1,0,0)})
 let inside=(s,x,y)=>()=>{let p=leaf.on(x,y,leaf.pivot[2]-.004);return {p,tip:1,f:p.clone().sub(inChest(A,[s*.17,.30,0])),t:V(0,1,0)}}
 let step=q=>.26+(q-.26)*z; if(k==='fridge'){
  let q=fridgeKinds[P0.prop],chest=!!q.chest,hy=Hd[1]*h/(P0.h/100),stand=chest?0:Math.max(-w/2+.1,Math.min(w/2-.05,gx-(L?1:-1)*.12)),out=step(chest?.36:.60),s=L||chest?-1:1,g=s<0?'gr':'gl'
  let o=yield* walkTo(item,[[stand,face+out],[stand,face+out+.12],[stand+(L?.15:-.15),face+out]]);if(!o)return stop()||blocked();A.enter(item);U.leaf=leaf;let c=low(hy),mid=(L?1:-1)*(chest?0:.06)
  // a bottle has its own place on the shelf at the height of the hand
  let H=null,b=null,r=.032;if(!chest){b=fridgeBottle(q,.98*z*q.h/h);let G=heldThing('bottle');H={G,grips:[round(.075,r)],home:()=>({o:leaf.spot(...b),yaw:worldYaw()}),carry:()=>({at:inChest(A,[-.11,.22,.27])}),mouth:lips(.195,.013)};hold(H);U.free=-1}
  U.reach[s]=chest?edge(-1):bar(s);yield t(.5,{x:o[0],z:face+out,yaw:Math.PI,look:0,crouch:c});let cs=chest?[0,.12]:[0,.1,.2,.3,.42],outs=[.02,-.06,-.14,-.20,-.26].map(o=>face+out+o*z),grab=fit(leaf.at(),stand,outs,cs),pull=chest?null:fit(leaf.far(.42),stand,[.14,.08,.02,.22].map(o=>face+out+o*z),[grab.crouch]);c=grab.crouch;yield t(.6,{[g]:1,z:grab.z,lean:grab.lean,crouch:c})
  if(chest){yield t(.9,{dk:.6,lean:.05});yield t(.5,{dk:1,gr:0})}else{yield t(1.0,{dk:.42,lean:pull.lean,z:pull.z});yield t(.8,{dk:1,[g]:0,x:mid,lean:.04,z:face+step(.52)})}
  if(chest){
   yield t(.5,{gr:0,lean:.3,nod:.14,look:.12});let G=heldThing('cream');H={G,grips:[round(.055,.014)],home:()=>({o:leaf.spot(.05,q.h-.21,q.d*.24),yaw:worldYaw()}),carry:()=>({at:inChest(A,[-.10,.24,.27])}),mouth:()=>({at:mouthOf(A),of:[0,.118,-.026]})};U.reach={};hold(H)
   let dip=fit(leaf.spot(.05,q.h-.15,q.d*.24),stand,[.44,.38,.32,.28].map(o=>face+step(o)),[0,.10]);yield t(.75,{gr:1,look:0,lean:dip.lean,z:dip.z});yield t(.7,{rc:1,lean:.05,nod:0});U.reach[1]=()=>({p:leaf.on(-.12,q.h-.01,q.d/2-.05),tip:1,f:leaf.on(-.12,q.h-.01,q.d/2-.05).sub(inChest(A,[.17,.34,0])),t:ahead(-Math.PI/2)});yield t(.6,{gl:1,lean:.15,dk:.85});yield t(1.0,{dk:0,lean:.2});yield t(.45,{gl:0,lean:0,crouch:0});yield t(.7,{z:face+out+.10,yaw:Math.PI*1.25})
   for(let i=0;i<5;i++){yield t(.65,{rm:1});let sc=G.children[1];sc.scale.multiplyScalar(.8);sc.position.y=.116*(1-sc.scale.y);if(i>2)G.scale.multiplyScalar(.8);yield t(.3,{nod:.04});if(i===4)break;yield t(.5,{rm:0,nod:0});yield t(.7,{look:i%2?.14:-.12})}
   hold(null);yield t(.5,{gr:0,rm:0,nod:0,look:0});yield* done();return}
  let by=b[1]*h/q.h,c2=low(by+.07),get=fit(leaf.spot(...b).add(V(0,.075,0)),mid,[.68,.60,.54,.48,.42,.36,.32].map(o=>face+step(o)),[0,.1,.2,.3,.4,.5,.58]);c2=get.crouch;yield t(.6,{crouch:c2,lean:.12,look:.14,nod:.10});yield t(.4,{look:-.10});U.free=0;S.rc=0;yield t(.75,{gr:1,look:0,lean:get.lean,z:get.z,x:mid});yield t(.7,{rc:1,lean:.02,z:face+step(.60),nod:0,crouch:0})
  yield* sip(ask?3:2,1.05);yield t(.8,{rc:0,lean:get.lean,z:get.z,crouch:c2,rm:0,tp:0});yield t(.12,{});U.free=-1;yield t(.5,{gr:0,lean:.08,z:face+step(.58)})
  // shut it: the open door is pushed at its edge
  let g2=L?'gl':'gr',s2=L?1:-1;U.reach[s2]=inside(s2,Hd[0]-Math.sign(Hd[0]-leaf.pivot[0])*.03,Math.min(Hd[1],1.05));yield t(.6,{[g2]:1,x:mid+(L?.06:-.06),z:face+step(.60),crouch:c});yield t(.85,{dk:.30,lean:.12,x:stand});yield t(.45,{dk:0,[g2]:0,lean:0,crouch:0});yield* done();return
 }
 if(k==='wash'){
  let front=P0.prop==='frontwasher',btn=front?[.03,.77,.287]:[.17,.978,-.166],push=press(()=>leaf.spot(...btn)),x=front?.02*w:0,out=step(front?.46:.40)
  if(action==='washoff'){let lean=yield* come(item,Y()+btn[1]*h/(P0.h/100),true,[d/2+.30,d/2+.36,d/2+.42,d/2+.5]);if(lean==null)return;U.reach[-1]=push;yield t(.6,{gr:1,lean:fit(leaf.spot(...btn),S.x,[S.z],[stoop]).lean});yield t(.2,{});item.wash=null;yield t(.3,{});yield t(.45,{gr:0,lean:0});yield* done();return}
  // laundry is fetched from a basket, when there is one; the drum is never quite empty
  let bin=nearThing(A,p=>p==='basket'),drum=front?[0,.395,.12]:[0,.80,.07],H=null
  if(bin&&Yof(bin)<.5&&plan(bin,Yof(bin)+bin.rec.v.h/100).length){let by=Yof(bin)+bin.rec.v.h/100,lean=yield* come(bin,by);if(lean==null){if(off()||stop())return}else{let G=heldThing('cloth');H={G,grips:[-1,1].map(s=>({s,at:[s*.10,-.075,-.02],r:.01,f:[-s*.35,0,.95],t:[s,0,0]})),home:()=>({o:bin.root.getWorldPosition(V()).add(V(0,bin.rec.v.h/100-.04,0)),yaw:worldYaw()}),carry:()=>({at:inChest(A,[0,.15,.265]),of:[0,0,0]}),work:()=>({o:leaf.spot(...drum),yaw:worldYaw()}),extra:G=>G.scale.setScalar(.95-.4*S.tk)};G.scale.setScalar(.5);yield* pickCloth(lean);A.leave();if(off())return}}
  function* pickCloth(lean){H.G.visible=false;hold(H);S.rc=0;yield t(.8,{gr:1,gl:1,lean});H.G.visible=true;yield t(.8,{rc:1,lean:0,crouch:0})}
  let o=yield* walkTo(item,[[x,face+out],[x,face+out+.12],[x+.15,face+out]]);if(!o){useDrop(A);return stop()||blocked()}
  A.enter(item);U.leaf=leaf;let outs=[0,.05,.10,.15].map(o=>face+out-o),grab=fit(leaf.at(),o[0],outs,front?[.12,.24,.36,.44]:[0]),c=grab.crouch;U.reach[-1]=front?bar(-1):edge(-1);yield t(.6,{x:o[0],z:face+out,yaw:Math.PI,look:0,crouch:c,...(H?{gr:0}:{})});U.free=-1;yield t(.6,{gr:1,lean:grab.lean,z:grab.z});if(front){let pull=fit(leaf.far(.5),S.x,[0,.08,.16,-.06].map(o=>face+out+o),[c]);yield t(.8,{dk:.5,lean:pull.lean,z:pull.z});yield t(.6,{dk:1,gr:0,lean:.12,z:face+out})}else{yield t(.8,{dk:.6,lean:.05});yield t(.4,{dk:1,gr:0})}
  if(H){yield t(.35,{gr:0});U.free=0;yield t(.4,{gr:1});let put=fit(leaf.spot(drum[0],drum[1],drum[2]+(front?.10:0)),S.x,outs,front?[.12,.24,.36,.44]:[0]);yield t(1.0,{tk:1,lean:put.lean,z:put.z,crouch:put.crouch});hold(null);U.reach={};yield t(.6,{gr:0,gl:0,lean:.12,z:face+out})}else{yield t(.5,{gr:0});yield t(.9,{nod:.12,look:.12})}
  U.free=0;if(front){U.reach={1:inside(1,.17,.395)};yield t(.6,{gl:1,lean:.2,nod:0,look:0,crouch:c});yield t(.85,{dk:.30,lean:grab.lean*.7});yield t(.4,{dk:0,gl:0})}
  else{U.reach={[-1]:()=>({p:leaf.on(0,.91,.17),tip:1,f:leaf.on(0,.91,.17).sub(inChest(A,[-.17,.34,0])),t:ahead(Math.PI/2)})};yield t(.6,{gr:1,lean:.14,nod:0,look:0});yield t(1.0,{dk:0,lean:.16});yield t(.3,{gr:0})}
  U.reach[-1]=push;let tap=fit(leaf.spot(...btn),S.x,outs,front?[.06,.12]:[0]);yield t(.6,{gr:1,crouch:tap.crouch,lean:tap.lean,z:tap.z});yield t(.2,{});item.wash={t:60,a:0};yield t(.3,{});yield t(.5,{gr:0,lean:0,crouch:0});yield t(1.2,{nod:.10,look:.05});yield* done();return
 }
}
// one book leaves the shelf: its cover and its pages. Returns what puts it back
function pullBook(g,row){
 let inside=row?(x=>x>-.0848&&x<-.0468):((x,y)=>y>.0588),hidden=[]
 for(let m of [...g.children]){if(!m.isMesh)continue;let full=m.geometry,[a,b]=cutLeaf(full,inside);if(!a.index.count)continue;if(!b.index.count){m.visible=false;hidden.push(()=>m.visible=true)}else{m.geometry=b;hidden.push(()=>m.geometry=full)}}
 return ()=>hidden.forEach(f=>f())
}
// ---- machines that run on: the drum turns and the washer hums, music floats out of the speaker
let noteMats
function useTick(scene,dt,items){
 for(let it of items){
  let g=it.root.children[0];if(!g)continue
  if(it.wash||g.userData.hum){
   let W=it.wash;if(W){W.t-=dt;W.a+=dt*(W.t<14?Math.min(16,4+(14-W.t)*3):3.4*Math.sin(W.t*.7));if(W.t<=0){it.wash=null;if(typeof notify==='function')notify('ซักผ้าเสร็จแล้ว')}}
   let on=!!it.wash,shake=on?(W.t<14?.0022:.0009):0;g.userData.hum=on;g.position.set(shake*Math.sin(W?W.t*61:0),0,shake*.6*Math.sin(W?W.t*47:0));scene.backdrop=null
   if(products[it.rec.v.id].prop==='frontwasher')for(let m of g.children)if(m.userData.tex==='knit'||m.userData.col==='#23282b'||m.userData.col==='#4b5256'){m.userData.resident=true;let a=on?W.a:0;m.rotation.z=a;m.position.set(.395*Math.sin(a),.395*(1-Math.cos(a)),0)}
  }
  if(it.play||it.notes){
   noteMats??=['♪','♫','♩'].map((n,i)=>{let c=document.createElement('canvas');c.width=c.height=64;let x=c.getContext('2d');x.font='bold 54px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=['#ff6a2b','#ffffff','#ff9b5c'][i];x.strokeStyle='#14141455';x.lineWidth=3;x.strokeText(n,32,34);x.fillText(n,32,34);return new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})})
   if(!it.notes){it.notes=new T.Group();it.notes.userData.person=true;it.notes.t=0;for(let i=0;i<6;i++){let s=new T.Sprite(noteMats[i%3].clone());it.notes.add(s)}scene.add(it.notes)}
   let N=it.notes;N.t+=dt;let p=it.root.getWorldPosition(new T.Vector3()),any=false;N.children.forEach((s,i)=>{let f=(N.t*.42+i/6)%1;s.position.set(p.x+.16*Math.sin(N.t*1.7+i*2.1)+.1*Math.sin(i*5),p.y+it.rec.v.h/100+.05+f*.75,p.z+.1*Math.cos(i*3));s.scale.setScalar(.13*Math.min(1,f*5));s.material.opacity=Math.min(1,(1-f)*2.4);s.visible=!!it.play;any||=s.visible})
   if(!any){scene.remove(N);it.notes=null}
  }
 }
}
