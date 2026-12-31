// Rooms that are joined by a door stand next to each other as one model on the front page: the room on the screen, the room behind
// its door, the rooms behind that one… Each is the customer's own room with everything in it, set down so that the two doors are one
// door in one shared wall. A room that has just been joined rises and fades in. rooms.js owns the stage and calls mountSuite().
let lastSuite=new Set()
// walk: the same rooms from inside, with ceilings, for the walk-through (walk.js)
// ghost: while a room is being edited its neighbours stand beside it, faint, so it is clear that they do not change
// parts of the home that are kept while numbers are typed in the room form
const partBank=new Map(),emptyBank=()=>{for(let b of partBank.values())b.free();partBank.clear()}
// the place on its wall of everything that hangs in a room which is only planned
function planHang(v,r){let s=roomShape(v),w=sideAt([...s.walls,...s.open],r);if(!w)return null;let m=Math.max(0,w.len/2-r.v.w/200-.03),mid=(w.a+w.b)/2,u=Math.max(mid-m,Math.min(mid+m,r.u)),n=wallWay[w.k],off=r.v.d/200;return {w,m,mid,u,x:alongX(w.k)?u:w.p+n[0]*off,z:alongX(w.k)?w.p+n[1]*off:u,deg:n[2]}}
function doorMarks(scene,v){
 let items=new Map();for(let [uid,r] of Object.entries(readLayout(layoutKey(v)))){if(!r?.added||r.removed||!r.v||!products[r.v.id]||!isWindow(r.v)||asleep(v,r))continue;let q=planHang(v,r);if(!q)continue;let root=new T.Group();root.position.set(q.x,isDoor(r.v)?0:Math.max(.05,Math.min(wallHigh(v)-r.v.h/100-.06,r.y||1)),q.z);root.rotation.y=q.deg*Math.PI/180;items.set(uid,{uid,root,rec:{...r,wall:q.w.k,line:q.w.p,u:q.u,deg:q.deg}})}
 scene.userData.items=items
}
// how deep doors and windows are set into the wall: two centimetres stand out
const sinkOf=v=>Math.max(0,Math.min(.1,v.d/100-.02))
function wallHoles(scene){
 let walls=scene.userData.walls;if(!walls)return;for(let q of walls)q.holes=[]
 for(let it of scene.userData.items?.values()||[]){let r=it.rec;if(!isWindow(r.v)||r.removed)continue;let n=wallWay[r.wall];if(!n)continue;let p=it.root.position,off=r.v.d/200,u=alongX(r.wall)?p.x:p.z,line=alongX(r.wall)?p.z-n[1]*off:p.x-n[0]*off,W=r.v.w/200-.012,q=walls.find(q=>q.kind==='wall'&&q.w.k===r.wall&&Math.abs(q.w.p-line)<.06&&u>q.w.a-.05&&u<q.w.b+.05);if(q)q.holes.push([+(u-W).toFixed(3),+(u+W).toFixed(3),+(p.y+r.v.h/100-.012).toFixed(3),isDoor(r.v)?0:+(p.y+.012).toFixed(3)])}
}
function mountSuite(scene,here,key,refresh,walk=false,ghost=false){
 const most=[3,5,9][gfx.level],half=new T.Matrix4().makeRotationY(Math.PI),V=new T.Vector3(),still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const top={v:here,scene,at:new T.Matrix4(),back:new T.Matrix4(),turn:0,shape:roomShape(here),k:1},list=[] // list: the other rooms, nearest first
 let told=new Set(),queue=[],timer=0,alive=true,hidden=false,tmp=null,chips=document.createElement('div'),sun=scene.userData.sun,own=sun&&sun.windows
 chips.className='suiteNames';if(!walk&&!ghost)$('intro')?.append(chips)
 // rooms the customer has left out of the picture keep their place, so what lies behind them stays where it is
 const leftOut=r=>r!==top&&!walk&&!ghost&&hiddenRooms.has(r.v.id),linked=r=>!leftOut(r)&&!leftOut(r.up),shown=()=>all().filter(r=>!leftOut(r))
 if(!walk&&!ghost&&hiddenRooms.delete(here.id))keepHidden()
 const all=()=>[top,...list],angle=a=>Math.atan2(Math.sin(a),Math.cos(a)),ease=t=>1-(1-t)**3
 // the opening of a door on its wall, in the coordinates of its room
 const gate=(s,uid)=>{let it=s.userData.items?.get(uid);if(!it)return null;let r=it.rec,a=r.deg*Math.PI/180,o=-r.v.d/200;let W=r.v.w/100;return {it,turn:a,iw:W-2*Math.min(.06,W*.08),high:r.v.h/100-Math.min(.06,W*.08),m:new T.Matrix4().makeRotationY(a).setPosition(it.root.position.x+Math.sin(a)*o,0,it.root.position.z+Math.cos(a)*o)}}
 const thickOf=(r,g)=>{let k=Object.keys(wallWay).find(k=>Math.abs(angle(wallWay[k][2]*Math.PI/180-g.turn))<.1),q=wallsOf(r).filter(q=>q.w.k===k).sort((a,b)=>Math.abs(line(a,g))-Math.abs(line(b,g)))[0];return q?.t||.115}
 const wallsOf=r=>r.scene.userData.walls.filter(q=>q.kind==='wall')
 const line=(q,g)=>q.w.p-(alongX(q.w.k)?g.m.elements[14]:g.m.elements[12])
 function place(r){ // false: one of the two doors is gone
  let a=gate(r.up.scene,r.from),b=gate(r.scene,r.to);if(!a||!b)return false
  r.thick=thickOf(r.up,a);r.at.copy(r.up.at).multiply(a.m).multiply(new T.Matrix4().makeTranslation(0,0,-r.thick)).multiply(half).multiply(b.m.clone().invert())
  r.turn=angle(r.up.turn+a.turn+Math.PI-b.turn);r.back.copy(r.at).invert();r.scene.userData.roomU?.seat.value.copy(r.back);r.doorA=a.it;r.doorB=b.it;r.a=a;r.b=b;r.gate=new T.Matrix4().copy(r.up.at).multiply(a.m);r.gateBack=r.gate.clone().invert()
  // the sill: floor runs on through the wall
  let w=Math.max(a.it.rec.v.w,b.it.rec.v.w)/100;r.sill.position.setFromMatrixPosition(new T.Matrix4().copy(r.up.at).multiply(a.m).multiply(new T.Matrix4().makeTranslation(0,-.086,-r.thick/2)));r.sill.rotation.y=r.up.turn+a.turn;r.sill.scale.set(Math.max(w+.02,.5),.18,r.thick+.004)
  return true
 }
 // the walls stand open where a joined door is: no wall and no skirting board in the doorway
 function openings(){
  for(let r of all()){wallHoles(r.scene);for(let q of wallsOf(r))q.cuts=[]}share()
  if(!hidden)for(let r of list)if(r.body.visible&&linked(r))for(let [o,g] of [[r.up,r.a],[r,r.b]])for(let q of wallsOf(o)){if(Math.abs(angle(wallWay[q.w.k][2]*Math.PI/180-g.turn))>.1||Math.abs(line(q,g))>.12)continue;let u=alongX(q.w.k)?g.m.elements[12]:g.m.elements[14];if(u>q.w.a-.1&&u<q.w.b+.1)q.cuts.push([+(u-g.iw/2).toFixed(4),+(u+g.iw/2).toFixed(4),+g.high.toFixed(4)])}
 }
 // Where two rooms stand back to back their two walls are one wall: as high as the higher of the two, open where either has a door or
 // a window, and standing from every side. Only the walls nearest to the viewer, with no room before them, are left out of the picture
 function share(){
  let W=[];for(let r of all())for(let q of wallsOf(r)){q.mate=null;q.tall=0;q.thin=0;q.through=[];if(hidden||ghost||r!==top&&!r.body.visible)continue
   let k=q.w.k,f=alongX(k),p=u=>V.set(f?u:q.w.p,0,f?q.w.p:u).applyMatrix4(r.at).toArray(),A=p(q.w.a),B=p(q.w.b),n=wallWay[k],c=Math.cos(r.turn),s=Math.sin(r.turn),N=[n[0]*c+n[1]*s,-n[0]*s+n[1]*c],x=Math.abs(N[1])>.99;if(!x&&Math.abs(N[0])<.99)continue
   let i=x?0:2,j=x?2:0;W.push({r,q,x,at:A[j],out:-Math.sign(N[x?1:0]),a:A[i],dir:B[i]>A[i]?1:-1,lo:Math.min(A[i],B[i]),hi:Math.max(A[i],B[i])})}
  for(let m of W){let most=.1;for(let o of W){if(o.r===m.r||o.x!==m.x||o.out===m.out)continue;let d=(o.at-m.at)*m.out,l=Math.min(o.hi,m.hi)-Math.max(o.lo,m.lo);if(d<-.045||d>.2||l<.1)continue
   if(d<m.q.t-.004)m.q.thin=Math.min(m.q.thin||1,Math.max(.02,d)) // no deeper than the space that is left: the furniture of the next room begins there
   if(l>most){most=l;m.q.mate=o.q}if(l>(m.hi-m.lo)*.9)m.q.tall=Math.max(m.q.tall,wallHigh(o.r.v))
   let to=u=>m.q.w.a+(o.a+(u-o.q.w.a)*o.dir-m.a)*m.dir;for(let [p,q,y1,y0] of o.q.holes){let [l,h]=[to(p),to(q)].sort((a,b)=>a-b);if(h>m.q.w.a&&l<m.q.w.b)m.q.through.push([+l.toFixed(3),+h.toFixed(3),y1,y0])}}}
  // a window that looks into the next room shows that room, not the garden
  for(let r of all())for(let it of r.scene.userData.items?.values()||[]){if(!isWindow(it.rec.v)||it.where?.kind==='room'||list.some(o=>o.doorA===it||o.doorB===it))continue;let k=it.rec.wall,f=alongX(k),u=f?it.root.position.x:it.root.position.z,p=f?it.root.position.z:it.root.position.x,m=W.find(m=>m.r===r&&m.q.w.k===k&&Math.abs(m.q.w.p-p)<.3&&u>m.q.w.a&&u<m.q.w.b),into=false
   if(m){let c=m.a+(u-m.q.w.a)*m.dir;into=W.some(o=>o.r!==r&&o.x===m.x&&o.out!==m.out&&(o.at-m.at)*m.out>-.02&&(o.at-m.at)*m.out<.2&&c>o.lo&&c<o.hi)}
   if(into!==!!it.into){it.into=into;scene.backdrop=null;it.root.traverse(q=>{if(q.userData.scenery)q.visible=!into})}}
 }
 const cellsOf=r=>r.shape.cells.map(c=>{let a=V.set(c.x0,0,c.z0).applyMatrix4(r.at).toArray(),b=V.set(c.x1,0,c.z1).applyMatrix4(r.at).toArray();return [Math.min(a[0],b[0]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[2],b[2])]})
 const clash=(r,others,wall=0)=>{let e=wall?.005:.04,A=cellsOf(r).map(c=>[c[0]-wall,c[1]-wall,c[2]+wall,c[3]+wall]);return others.some(o=>cellsOf(o).some(b=>A.some(a=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>e&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>e)))}
 const bounds=rs=>{let b=[1e9,1e9,-1e9,-1e9],h=0;for(let r of rs){for(let c of cellsOf(r)){b[0]=Math.min(b[0],c[0]);b[1]=Math.min(b[1],c[1]);b[2]=Math.max(b[2],c[2]);b[3]=Math.max(b[3],c[3])}h=Math.max(h,wallHigh(r.v))}return {x:(b[0]+b[2])/2,z:(b[1]+b[3])/2,w:b[2]-b[0],d:b[3]-b[1],h}}
 // which rooms belong to it, from what the customer has joined
 function wanted(){
  let out=[],seen=new Set([here.id]),todo=[{v:here}]
  while(todo.length&&out.length<most){let r=todo.shift();for(let d of doorsIn(r.v)){let q=viewNow(d.r.view);if(q?.kind!=='room'||seen.has(q.room)||out.length>=most)continue;let v=plans.find(p=>p.id===q.room);seen.add(q.room);let n={v,up:r.v.id,from:d.uid,to:q.door,sig:shotState(q.room).sig};out.push(n);todo.push(n)}}
  return out
 }
 function build(n){
  let up=n.up===here.id?top:list.find(r=>r.v.id===n.up);if(!up)return null
  let kept=ghost&&partBank.get(n.v.id);if(kept){partBank.delete(n.v.id);if(kept.sig!==n.sig){kept.free();kept=null}}
  let {scene:s,free}=kept||previewPlan('part',n.v,walk),r={...n,up,scene:s,free,shape:roomShape(n.v),at:new T.Matrix4(),back:new T.Matrix4(),turn:0,k:0}
  for(let l of s.children.filter(q=>q.isLight))s.remove(l);s.background=null;s.environment=null
  for(let b of s.userData.sun?.beams||[])b.visible=false
  if(walk){let lids=[];closeRoom(s,n.v,r.shape,m=>(lids.push(m),m));s.background=null;let end=r.free;r.free=()=>{end();for(let m of lids)m.dispose()}}
  r.body=new T.Group();r.body.userData.beam=true;r.body.matrixAutoUpdate=false;r.sill=new T.Mesh(new T.BoxGeometry(1,1,1),shine()?madeOf({color:'#a3764c',map:tx.wood,normalMap:tx['wood-n'],roughnessMap:tx['wood-m'],roughness:.9,envMap:shine()}):new T.MeshStandardMaterial({color:'#8d6a4a'}));r.sill.receiveShadow=true;r.sill.userData.beam=true
  if(!place(r)){drop(r);return null}
  if(clash(r,all(),.1))makeRoom(r,.1) // place for a wall between them: the door moves by a hand
  if(clash(r,all())&&!makeRoom(r)&&!ghost){drop(r);if(!told.has(n.v.id)){told.add(n.v.id);notify('ห้อง '+n.v.name+' ทับกับห้องอื่น จึงต่อกันไม่ได้ ลองย้ายประตูไปอีกด้าน')}return null} // two rooms cannot stand in one place: that one stays a view through the door
  r.body.add(s);scene.add(r.body,r.sill);return r
 }
 function drop(r){r.body?.removeFromParent();r.sill?.removeFromParent();r.sill?.geometry.dispose();r.sill?.material.dispose();if(ghost&&!r.slid&&alive!==null){r.scene.removeFromParent();partBank.get(r.v.id)?.free();partBank.set(r.v.id,{sig:r.sig,scene:r.scene,free:r.free})}else r.free()}
 // A room that has grown may run into another room of the home. The door between them then slides along its wall, first in the
 // room that is being added, then in both, as little as possible, until there is place; the new place is kept
 function makeRoom(r,wall=0){
  let mine=r.doorB,theirs=r.doorA,A=planHang(r.v,mine.rec),B=planHang(r.up.v,theirs.rec),others=all();if(!A||!B)return false
  let ways=q=>{let out=[0];for(let d=.05;d<=(wall?.2:2*q.m+.05);d+=.05)for(let s of [d,-d]){let u=q.u+s;if(u>=q.mid-q.m-.001&&u<=q.mid+q.m+.001)out.push(+s.toFixed(3))}return out},taken=(sc,it,q,s)=>[...sc.userData.items.values()].some(t=>t!==it&&onWall(t.rec.v)&&t.rec.wall===it.rec.wall&&Math.abs((t.rec.u??1e3)-q.u-s)<(t.rec.v.w+it.rec.v.w)/200-.01&&(t.rec.y||0)<it.rec.v.h/100)
  let slide=(it,k,d)=>{if(!d)return;it.rec.u+=d;if(alongX(k))it.root.position.x+=d;else it.root.position.z+=d}
  let tryAll=(la,lb,polite)=>{let pairs=[];for(let a of la)for(let b of lb)if(a||b)pairs.push([a,b]);pairs.sort((p,q)=>Math.abs(p[0])+Math.abs(p[1])*1.2-Math.abs(q[0])-Math.abs(q[1])*1.2);for(let [a,b] of pairs){if(polite&&(taken(r.scene,mine,A,a)||taken(r.up.scene,theirs,B,b)))continue;slide(mine,A.w.k,a);slide(theirs,B.w.k,b);place(r);if(!clash(r,others,wall))return [a,b];slide(mine,A.w.k,-a);slide(theirs,B.w.k,-b)}place(r);return null}
  let got=wall?tryAll(ways(A),ways(B),true):tryAll(ways(A),[0],true)||tryAll(ways(A).filter((_,i)=>i%3===0),ways(B).filter((_,i)=>i%3===0),true)||tryAll(ways(A),[0],false)||tryAll(ways(A).filter((_,i)=>i%3===0),ways(B).filter((_,i)=>i%3===0),false);if(!got)return false
  r.slid=true;if(ghost)return true
  for(let [v,uid,it,d] of [[r.v,r.to,mine,got[0]],[r.up.v,r.from,theirs,got[1]]])if(d){let k=layoutKey(v),data=readLayout(k);if(data[uid]){data[uid].u=it.rec.u;persist(k,data)}}
  r.sig=shotState(r.v.id).sig;if(r.up!==top)r.up.sig=shotState(r.up.v.id).sig;return true
 }
 function sync(now){
  if(!alive)return;let want=wanted(),gone=list.filter(r=>{let n=want.find(n=>n.v.id===r.v.id);return !n||n.sig!==r.sig||n.up!==r.up.v.id||n.from!==r.from||n.to!==r.to})
  for(let more=true;more;){more=false;for(let r of list)if(!gone.includes(r)&&gone.includes(r.up)){gone.push(r);more=true}} // what hangs on a room that goes, goes too
  let stay=new Set(gone.map(r=>r.v.id));if(gone.length){for(let r of gone){list.splice(list.indexOf(r),1);panes(r,true);drop(r)}}
  queue=want.filter(n=>!list.some(r=>r.v.id===n.v.id));names();light();clearTimeout(timer)
  if(now){while(queue.length)next(true)}else if(queue.length)timer=setTimeout(()=>next(false,stay),gone.length?0:420);refresh()
 }
 function next(now,stay){
  let n=queue.shift();if(!n||!alive)return;if(scene.userData.capturing){queue.unshift(n);timer=setTimeout(()=>next(now,stay),500);return}
  let r=null;try{r=build(n)}catch(e){console.error(e)}
  if(!r){if(!now)timer=setTimeout(()=>next(now,stay),30);return}
  list.push(r);if(now||still||ghost||leftOut(r)||stay?.has(n.v.id))r.k=1;else{r.t0=0;r.soon=stay}
  names();light();refresh();if(r.k===1&&!now)timer=setTimeout(()=>next(now,stay),30)
 }
 // the painted view in a joined door makes room for the room itself
 function panes(r,on){for(let it of [r.doorA,r.doorB])it?.root.traverse(m=>{if(m.userData.scenery&&m.visible!==on)m.visible=on})}
 function light(){let b=bounds(shown()),R=Math.max(4.7,Math.hypot(b.w,b.d)/2+.7);key.target.position.set(b.x,0,b.z);if(!key.target.parent)scene.add(key.target);key.position.set(b.x,0,b.z).addScaledVector(V.set(-2,6,3).normalize(),R+3);Object.assign(key.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:.15,far:2*R+7});key.shadow.camera.updateProjectionMatrix();scene.userData.shadeFit=[9.4/(2*R),(2*R+7)/17.85];if(sun)sun.reach=[b.x,b.z,Math.hypot(b.w,b.d,3)/2+.2]}
 // every room of the home keeps its own size, walls and colours: its name opens them
 function names(){if(ghost)return;chips.replaceChildren(...(shown().length>1?shown():[]).map(r=>{let a=document.createElement('button');a.type='button';a.innerHTML=glyph(penPath)+'<span>'+esc(r.v.name)+'</span>';a.title='แก้ไขขนาด ผนัง และสีของห้องนี้';a.setAttribute('aria-label','แก้ไขห้อง '+r.v.name);a.onclick=()=>{let i=plans.findIndex(p=>p.id===r.v.id);if(i>=0)editRoom(i)};r.chip=a;return a}))}
 // daylight of windows in the other rooms, as far as they face the sun
 if(sun)sun.windows=()=>{let out=own();if(hidden)return out;for(let r of list)if(!leftOut(r))for(let it of r.scene.userData.items.values()){if(!isWindow(it.rec.v)||it===r.doorB||it.where?.kind==='room')continue
  let a=it.rec.deg*Math.PI/180+r.turn,x=Math.sin(a),z=Math.cos(a),left=x>.9;if(!left&&z<.9)continue;let p=V.set(it.root.position.x,0,it.root.position.z).applyMatrix4(r.at),f=isDoor(it.rec.v)?2.2:1,open=it.rec.open??restOpen(it.rec.v)
  out.push({open:open*r.k,door:isDoor(it.rec.v),left,plane:(left?p.x:p.z)-it.rec.v.d/200,u:left?p.z:p.x,y:it.root.position.y+it.rec.v.h/200,hw:Math.max(.02,it.rec.v.w/200-.06),hh:it.rec.v.h/200-.06})}return out}
 scene.userData.fxMore=()=>{let occ=[],lamps=[];if(hidden)return {occ,lamps};for(let r of list){let f=r.scene.userData.fx;if(!f||leftOut(r))continue;let c=Math.cos(r.turn),s=Math.sin(r.turn),mv=o=>{let p=V.set(o.x,0,o.z).applyMatrix4(r.at);return {...o,x:p.x,z:p.z,a:(o.a||0)+r.turn}};for(let o of f.occ)occ.push(mv(o));for(let l of f.lamps)lamps.push({...mv(l),power:l.power*r.k,host:l.host&&l.host.hx>0?mv(l.host):null})}return {occ,lamps}}
 const cutAll=()=>{for(let r of all())for(let q of wallsOf(r))q.refit()}
 const me={
  list,sync,here:top,all,hide(on){hidden=on;for(let r of list){r.body.visible=!on&&!leftOut(r);r.sill.visible=!on&&linked(r);panes(r,on||!linked(r))}openings()},
  // whether a room is left out of the picture
  unseen:leftOut,
  // the floors in the picture, for the sheet they stand on
  plots:()=>(ghost?[top]:shown()).map(r=>({cells:cellsOf(r).map(c=>c.slice(0,4).map(n=>Math.round(n*100)/100)),high:wallHigh(r.v)})),
  // the customer chose other rooms to look at
  filter(){me.hide(false);chips.replaceChildren();names();light();scene.backdrop=null;scene.userData.person?.crew.rescue();refresh()},
  // a window in a shared wall belongs to both rooms: it stays while the wall is seen from the other side
  settle(){if(walk||ghost)return;for(let r of all())for(let it of r.scene.userData.items?.values()||[]){if(!isWindow(it.rec.v)||list.some(o=>o.doorA===it||o.doorB===it))continue;let k=it.rec.wall,f=alongX(k),p=(f?it.root.position.z:it.root.position.x),u=f?it.root.position.x:it.root.position.z,q=wallsOf(r).filter(q=>q.w.k===k&&Math.abs(q.w.p-p)<.3&&u>q.w.a&&u<q.w.b)[0];if(!q||q.shown)continue;let on=!!q.mate?.shown;if(it.root.visible!==on){it.root.visible=on;scene.backdrop=null}}},
  // how far away the first solid wall under the pointer is
  wallFar(ray){let best=1e9;if(!list.length)return best;for(let r of shown()){let q=ray.clone().applyMatrix4(r.back),H=wallHigh(r.v);for(let w of wallsOf(r)){if(!w.shown||w.ghost)continue;let f=alongX(w.w.k),p=q.intersectPlane(f?new T.Plane(new T.Vector3(0,0,1),-w.w.p):new T.Plane(new T.Vector3(1,0,0),-w.w.p),new T.Vector3());if(!p)continue;let u=f?p.x:p.z;if(u<w.w.a||u>w.w.b||p.y<0||p.y>Math.max(H,w.tall||0)||[...w.cuts,...w.holes,...w.through].some(c=>u>c[0]&&u<c[1]&&p.y<c[2]&&p.y>(c[3]||0)))continue;best=Math.min(best,p.distanceTo(q.origin))}}return best+.3},
  // which of the other rooms has this place on its floor
  roomAt:(x,z)=>list.find(r=>r.k===1&&!leftOut(r)&&(V.set(x,0,z).applyMatrix4(r.back),r.shape.inside(V.x,V.z)))||null,
  // the thing in another room under the pointer
  hit(ray){let best=null;for(let r of list)if(!leftOut(r))for(let h of ray.intersectObjects([...r.scene.userData.items.values()].map(t=>t.root).filter(m=>m.visible),true)){let m=h.object;if(!m.visible)continue;while(m&&!m.userData.uid)m=m.parent;if(m&&(!best||h.distance<best.distance))best={r,uid:m.userData.uid,distance:h.distance};break}return best},
  // the wall of another room under the pointer
  wallAt(ray){let best=null;for(let r of list){if(leftOut(r))continue;let q=ray.clone().applyMatrix4(r.back);for(let w of wallsOf(r)){if(!w.shown||w.ghost||w.low>.5)continue;let along=alongX(w.w.k),p=q.intersectPlane(along?new T.Plane(new T.Vector3(0,0,1),-w.w.p):new T.Plane(new T.Vector3(1,0,0),-w.w.p),new T.Vector3());if(!p)continue;let u=along?p.x:p.z;if(u<w.w.a||u>w.w.b||p.y<0||p.y>wallHigh(r.v))continue;let far=p.distanceTo(q.origin);if(!best||far<best.far)best={r,q:w,u,y:p.y,far}}}return best},
  // behind a wall of the home: the way back to the floor, or null on a floor and in a doorway
  walled(x,z,y){
   let l=shown().map(r=>r===top?[r,x,z]:(V.set(x,0,z).applyMatrix4(r.back),[r,V.x,V.z]));if(l.some(([r,a,b])=>r.shape.inside(a,b)))return null
   if(list.some(r=>{if(!linked(r))return false;let [u,n]=me.through(r,x,z);return Math.abs(u)<r.a.iw/2&&n<.03&&n>-r.thick-.03&&y<r.a.high}))return null
   let best=null;for(let [r,a,b] of l){let q=behindSide(r.v,r.shape,a,b,y);if(q&&(!best||q[2]<best[2])){let c=Math.cos(r.turn),s=Math.sin(r.turn);best=[q[0]*c+q[1]*s,-q[0]*s+q[1]*c,q[2]]}}return best},
  // no place to walk on, anywhere in the home: wide is half the width of whoever walks. Doorways lead from room to room
  blocked(x,z,wide=.2){
   let floor=list.some(r=>{if(!linked(r))return false;let [u,n]=me.through(r,x,z);return Math.abs(u)<Math.max(.08,r.a.iw/2-.2)&&n<.42&&n>-r.thick-.42}),here=[]
   for(let r of shown()){let p=r===top?[x,z]:(V.set(x,0,z).applyMatrix4(r.back),[V.x,V.z]);here.push([r,p]);floor=floor||r.shape.inside(p[0],p[1],Math.min(.24,wide))}
   if(!floor)return true
   for(let [r,[a,b]] of here)for(let {rec:q} of r.scene.userData.items?.values()||[]){if(onWall(q.v)||q.on||(q.y||0)>.1||q.v.h<=4||products[q.v.id].drape)continue;let t=-q.deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t),dx=a-q.x,dz=b-q.z;if(Math.abs(dx*c+dz*s)<q.v.w/200+wide&&Math.abs(-dx*s+dz*c)<q.v.d/200+wide)return true}
   return false},
  // a place somewhere in the home for whoever is at x, z: often in the same room, sometimes in another
  somewhere(x,z){let l=shown(),at=r=>{V.set(x,0,z).applyMatrix4(r.back);return r.shape.inside(V.x,V.z)},now=l.find(at),r=now&&Math.random()<.45?now:l[Math.floor(Math.random()*l.length)],n=r.shape.cells,c=n[Math.floor(Math.random()*n.length)];V.set(c.x0+(c.x1-c.x0)*(.12+Math.random()*.76),0,c.z0+(c.z1-c.z0)*(.12+Math.random()*.76)).applyMatrix4(r.at);return [V.x,V.z]},
  adrift:(x,z)=>!shown().some(r=>{V.set(x,0,z).applyMatrix4(r.back);return r.shape.inside(V.x,V.z,-.1)}),
  // the doorways: [across, along the way through] of a place seen from the door of r
  through(r,x,z){V.set(x,0,z).applyMatrix4(r.gateBack);return [V.x,V.z]},
  spotAt(r,u,n){V.set(u,0,n).applyMatrix4(r.gate);return [V.x,V.z]},
  // middle and half height of the picture that shows every room. The size is that of the four corners and the home turns about its own
  // middle, so nothing grows, shrinks or slides while it is turned. alone: the same for the room by itself
  frame(az,el,ratio,alone){
   let sheet=scene.userData.paper,of=rs=>{if(rs.length<2&&!sheet)return alone;let q9=rs.flatMap(cellsOf),m9=sheet?sheet.margin(Math.max(Math.max(...q9.map(c=>c[2]))-Math.min(...q9.map(c=>c[0])),Math.max(...q9.map(c=>c[3]))-Math.min(...q9.map(c=>c[1])))):.12,X9=(Math.min(...q9.map(c=>c[0]))+Math.max(...q9.map(c=>c[2])))/2,Z9=(Math.min(...q9.map(c=>c[1]))+Math.max(...q9.map(c=>c[3])))/2,ce=Math.cos(el),se=Math.sin(el),wide=0,b=1e9,t=-1e9;for(let turn=0;turn<4;turn++){let ca=Math.cos(.768+turn*Math.PI/2),sa=Math.sin(.768+turn*Math.PI/2);for(let q of rs)for(let c of cellsOf(q))for(let y of [-.18,wallHigh(q.v)])for(let m of [y<0?m9:.12])for(let x of [c[0]-m,c[2]+m])for(let z of [c[1]-m,c[3]+m]){let u=(x-X9)*ca-(z-Z9)*sa,v=y*ce-((x-X9)*sa+(z-Z9)*ca)*se;wide=Math.max(wide,Math.abs(u));b=Math.min(b,v);t=Math.max(t,v)}}let ca=Math.cos(az),sa=Math.sin(az);return [X9*ca-Z9*sa,(b+t)/2-(X9*sa+Z9*ca)*se,Math.max(wide/ratio,(t-b)/2)*(ratio<1?sheet?1.1:1.12:sheet?1.1:1.2)]}
   let b=of(shown());if(ghost)return b.map((n,i)=>alone[i]+(n-alone[i])*.55);let r=list.find(r=>r.k<1);if(!r||leftOut(r)||!list.length)return b;let a=of(shown().filter(q=>q!==r)),f=ease(r.k);return b.map((n,i)=>a[i]+(n-a[i])*f)
  },
  // before a picture is drawn: everything in its place, seen from az, el
  pose(az,el){
   for(let r of [...list])if(!place(r)){queue=[];setTimeout(()=>sync(),0);r.lost=true}
   if(!walk&&!ghost&&!hidden)for(let r of list){r.body.visible=!leftOut(r);r.sill.visible=linked(r)}
   openings();if(walk){for(let r of list){r.scene.userData.ghosts('in',1.5);r.body.matrix.copy(r.at);r.body.matrixWorldNeedsUpdate=true;panes(r,false);r.doorB.root.children[0].children.forEach(m=>{if(m.isGroup&&m.visible)m.visible=false})}return} // one leaf in the doorway, not two
   for(let r of list){
    r.scene.userData.blocks=ghost?q=>q.kind==='wall'?1:0:null;for(let m of r.doorB.root.children[0]?.children||[])if(m.isGroup)m.visible=!(r.doorA.root.visible&&linked(r));r.scene.userData.ghosts(angle(az-r.turn),el);let up=(1-ease(r.k))*-.75;r.body.matrix.copy(r.at);r.body.matrix.elements[13]=up;r.body.matrixWorldNeedsUpdate=true
    panes(r,!linked(r));for(let q of r.scene.userData.items.values())if(onWall(q.rec.v)&&!isDoor(q.rec.v)&&q.root.visible){let k=q.rec.wall,w=r.scene.userData.walls.filter(w=>w.w.k===k&&w.low>.5);if(w.some(w=>Math.abs((alongX(k)?q.root.position.z:q.root.position.x)-w.w.p)<.3))q.root.visible=false}else if(onWall(q.rec.v)&&!q.root.visible&&wallFaces(q.rec.wall||'L',angle(az-r.turn),el))q.root.visible=!r.scene.userData.walls.some(w=>w.w.k===q.rec.wall&&w.low>.5&&Math.abs((alongX(w.w.k)?q.root.position.z:q.root.position.x)-w.w.p)<.3)||isDoor(q.rec.v)
    let over=el>1.4;if(over&&linked(r)||!r.doorB.root.visible)r.doorB.root.visible=false;r.sill.visible=!hidden&&(ghost||linked(r))}
  },
  // fading: once without the new room, then once more with it on top, a little stronger every time
  draw(canvas,cam,w,h,paint){
   if(ghost){let show=on=>{for(let r of list)r.body.visible=r.sill.visible=on;openings();cutAll()};if(!list.length)return paint(canvas);show(false);paint(canvas);show(true);tmp??=document.createElement('canvas');paint(tmp);let q=canvas.getContext('2d');q.save();q.globalAlpha=.34;q.drawImage(tmp,0,0);q.restore();return}
   let r=list.find(r=>r.k<1);if(!r||hidden){paint(canvas);return label(cam,canvas)}
   let now=performance.now();r.t0||=now;let k=Math.min(1,(now-r.t0)/1250)
   if(k<.98){r.body.visible=r.sill.visible=false;panes(r,true);openings();cutAll();paint(canvas);r.body.visible=r.sill.visible=true;panes(r,false);openings();cutAll();tmp??=document.createElement('canvas');let sheet=scene.userData.paper;sheet?.show(false);paint(tmp);sheet?.show(true);let q=canvas.getContext('2d');q.save();q.globalAlpha=k*k*(3-2*k);q.drawImage(tmp,0,0);q.restore()}
   else{k=1;paint(canvas)}
   r.k=k;label(cam,canvas);scene.userData.anchor?.();if(k===1){tmp=null;lastSuite=new Set(all().map(q=>q.v.id));clearTimeout(timer);timer=setTimeout(()=>next(false,r.soon),120)}refresh()
  },
  end(){alive=false;clearTimeout(timer);chips.remove();for(let r of list)drop(r);list.length=0;if(sun)sun.windows=own}
 }
 // the name stands beside its room, at the corner that lies furthest out
 function label(cam,canvas){
  let sign=$('roomTitle')?.getBoundingClientRect(),o=canvas.getBoundingClientRect(),host=chips.getBoundingClientRect(),dx0=o.left-host.left,dy0=o.top-host.top,under=sign?.height?[sign.right-o.left+8,sign.bottom-o.top+30]:[0,0]
  let W=canvas.clientWidth,H=canvas.clientHeight,at=(x,y,z)=>{let p=V.set(x,y,z).project(cam);return [(p.x+1)/2*W,(1-p.y)/2*H]},all_=bounds(shown()),mid=at(all_.x,all_.h*.4,all_.z),spots=[],keep=(scene.userData.paper?.texts||[]).map(([x,z])=>at(x,-.18,z))
  for(let r of shown()){if(!r.chip)continue;let b=bounds([r]),best=null;for(let x of [-1,1])for(let z of [-1,1])for(let y of [0,wallHigh(r.v)]){let [u,v]=at(b.x+x*b.w/2,y,b.z+z*b.d/2),du=u-mid[0],dv=v-mid[1],d=Math.hypot(du*.55,dv),half=r.chip.offsetWidth/2+(W<760?34:58);for(let [p,q] of keep)if(Math.abs(u+Math.sign(du)*Math.min(46,Math.abs(du)*.25)-p)<half&&Math.abs(v+Math.sign(dv)*Math.min(30,Math.abs(dv)*.4)-q)<(W<760?48:62))d*=.45;if(!best||d>best.d)best={d,u:u+Math.sign(du)*Math.min(46,Math.abs(du)*.25),v:v+Math.sign(dv)*Math.min(30,Math.abs(dv)*.4)}}
   let w=r.chip.offsetWidth/2+8,u=Math.max(w,Math.min(W-w,best.u)),v=Math.max(u-w<under[0]?under[1]:30,Math.min(H-96,best.v));for(let i=0;i<4;i++){let hit=spots.find(s=>Math.abs(s[0]-u)<s[2]+w-8&&Math.abs(s[1]-v)<48);if(!hit)break;v=hit[1]+(hit[1]>H/2?-50:50)}spots.push([u,v,w]);r.chip.style.transform='translate(-50%,-50%) translate('+(u+dx0).toFixed(1)+'px,'+(v+dy0).toFixed(1)+'px)';r.chip.style.opacity=hidden?0:r.k}}
 scene.userData.suite=me;me.refit=light
 let whole=walk||ghost&&partBank.size||lastSuite.has(here.id)&&!ghost;if(whole)sync(true);else sync();if(!walk&&!ghost)lastSuite=new Set(all().map(q=>q.v.id));return me
}
