// Walking through a room the customer has made, at eye height: #room/<id>. rooms.js draws the room (previewPlan with a walker);
// here are the eyes, the steps, what stands in the way, the four viewpoints and the buttons on the screen.
// the way between two places round everything that is blocked(x,z), over a grid of 14 cm, as few corners as possible. It ends as near as it gets
function gridWay(x,z,X,Z,blocked){
  const q=.14,free=new Map(),name=(i,j)=>i*4096+j,at=(i,j)=>[x+i*q,z+j*q],ok=(i,j)=>{let k=name(i,j),f=free.get(k);if(f===undefined)free.set(k,f=!blocked(...at(i,j)));return f}
  let gi=Math.round((X-x)/q),gj=Math.round((Z-z)/q),far=(i,j)=>Math.hypot(i-gi,j-gj),open=[[far(0,0),0,0,0,null]],done=new Map(),best=null
  for(let n=0;open.length&&n<9000;n++){
   let m=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[m][0])m=i;let c=open[m];open[m]=open.at(-1);open.pop();let [,g,i,j]=c,k=name(i,j);if(done.has(k))continue;done.set(k,c);let d=far(i,j);if(!best||d<best.d-.01)best={d,c};if(d<.8)break
   for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b||done.has(name(i+a,j+b))||!ok(i+a,j+b)||a&&b&&!(ok(i+a,j)&&ok(i,j+b)))continue;let G=g+Math.hypot(a,b);open.push([G+far(i+a,j+b),G,i+a,j+b,c])}}
  let l=[];for(let c=best.c;c;c=c[4])l.unshift(at(c[2],c[3]));if(best.d<1.5&&!blocked(X,Z))l.push([X,Z])
  let clear=(a,b)=>{let n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.07);for(let i=1;i<=n;i++)if(blocked(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true},out=[],p=l[0]
  for(let i=1;i<l.length;i++)if(i===l.length-1||!clear(p,l[i+1]))out.push(p=l[i]);return out
}
const walkHash=v=>'#room/'+v.id
function walkIn(v){
 app.innerHTML='<section id="hero"><canvas id="space" tabindex="0" aria-label="เดินชมห้อง '+esc(v.name)+' ลากเพื่อมองรอบ เดินด้วย W A S D หรือปุ่มลูกศร คลิกประตู บาน หรือลิ้นชักเพื่อเปิด-ปิด"></canvas><a class="exitRoom" href="#home/'+esc(v.id)+'">'+glyph('M15 5l-7 7 7 7')+'<span>ออกจากห้อง</span></a>'+
 '<p class="walkHint" role="status"><span class="byHand">ลากเพื่อมองรอบ · แตะประตู บาน ลิ้นชักเพื่อเปิด-ปิด</span><span class="byKeys">ลากเมาส์เพื่อมองรอบ · คลิกประตู บาน หรือลิ้นชักเพื่อเปิด-ปิด</span></p><div class="walkWhere" role="status" hidden></div>'+
 '<div class="walkKeys" aria-hidden="true"><div>'+['W','A','S','D'].map(k=>'<kbd data-key="'+k.toLowerCase()+'">'+k+'</kbd>').join('')+'</div><small>เดิน</small></div>'+
 '<footer id="walkbar"><div class="row"><button aria-label="มุมก่อนหน้า" id="prev">‹</button><button id="resetCam"></button><button aria-label="มุมถัดไป" id="next">›</button></div>'+
 '<div class="row"><span class="moves"><button aria-label="ซ้าย" data-dir="a">←</button><button aria-label="เดินหน้า" data-dir="w">↑</button><button aria-label="ถอยหลัง" data-dir="s">↓</button><button aria-label="ขวา" data-dir="d">→</button></span><button onclick="expand()" aria-label="เต็มจอ">⛶</button></div></footer></section>'
 previewPlan(walker(v))
}
// under the open sky: a lawn, and a floor without a single wall
const hasRoof=v=>{let s=roomShape(v);return v.kind!=='garden'&&!isGrass(v.pattern)&&[...s.walls,...s.open].some(w=>isWall(v,w))}
// the ceiling stays open above stairs that reach it
const stairWells=v=>Object.values(readLayout(layoutKey(v))).filter(r=>r?.added&&!r.removed&&r.v&&products[r.v.id]?.stairs&&r.v.h/100>wallHigh(v)-.45).map(r=>{let a=r.deg*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),x=(r.v.w*c+r.v.d*s)/200,z=(r.v.w*s+r.v.d*c)/200;return {x0:r.x-x,x1:r.x+x,z0:r.z-z,z1:r.z+z}})
function openCells(cells,holes){for(let h of holes)cells=cells.flatMap(c=>{let x0=Math.max(c.x0,h.x0),x1=Math.min(c.x1,h.x1),z0=Math.max(c.z0,h.z0),z1=Math.min(c.z1,h.z1);if(x1<=x0||z1<=z0)return [c];return [{x0:c.x0,x1:c.x1,z0:c.z0,z1:z0},{x0:c.x0,x1:c.x1,z0:z1,z1:c.z1},{x0:c.x0,x1:x0,z0,z1},{x0:x1,x1:c.x1,z0,z1}].filter(q=>q.x1-q.x0>.005&&q.z1-q.z0>.005)});return cells}
// a ceiling, and what is seen where there is none
function closeRoom(s,v,shape,own){
 let tall=wallHigh(v);if(hasRoof(v)){let m=own(shine()?new T.MeshStandardMaterial({color:'#f4f0e8',roughness:.95,envMap:shine(),envMapIntensity:.4,emissive:'#f4f0e8',emissiveIntensity:.4}):new T.MeshBasicMaterial({color:'#efe9dd'}));for(let q of openCells(shape.cells,stairWells(v))){let lid=new T.Mesh(own(new T.BoxGeometry(q.x1-q.x0,.06,q.z1-q.z0)),m);lid.position.set((q.x0+q.x1)/2,tall+.03,(q.z0+q.z1)/2);lid.userData.exterior='wall';s.add(lid)}}
 if(v.kind==='garden')yardBeds(s,v,own)
 s.background=new T.Color(outView(v)==='none'?'#000000':isGrass(v.pattern)||openRoom(v)?'#bcd3de':'#d9d2c4')
}
function walker(v){
 const c=$('space'),shape=roomShape(v),room=shape.main,tall=wallHigh(v),high=Math.min(1.45,tall-.35),pad=Math.min(.24,Math.min(room.w,room.d)*.2)
 const cam=new T.PerspectiveCamera(64,1,.04,120),cap=(n,a,b)=>Math.min(b,Math.max(a,n)),turnBy=a=>Math.atan2(Math.sin(a),Math.cos(a))
 let suite=null,V=new T.Vector3(),wide=v,busyTill=0,x=0,z=0,yaw=0,pitch=-.16,view=0,hold={},finger=null,goal=null,glide=null,scene=null,refresh=()=>{},frame=0,last=0,alive=true
 cam.rotation.order='YXZ'
 // furniture on the floor is walked round; rugs, things on the wall and things on other things are not in the way
 // every room of the home that is on show; joined doors lead from one to the next
 const top={v,shape,at:null},homes=()=>[top,...suite?.list||[]],itemsOf=h=>(h===top?scene:h.scene)?.userData.items?.values()||[]
 const into=(h,a,b)=>{if(h===top)return [a,b];V.set(a,0,b).applyMatrix4(h.back);return [V.x,V.z]},out=(h,a,b)=>{if(h===top)return [a,b];V.set(a,0,b).applyMatrix4(h.at);return [V.x,V.z]}
 const roomOf=(a,b)=>homes().find(h=>h.shape.inside(...into(h,a,b)))
 const doorway=(a,b,any)=>(suite?.list||[]).some(r=>{if(!any&&barred(r))return false;let [u,n]=suite.through(r,a,b);return Math.abs(u)<Math.max(.1,r.a.iw/2-.17)&&n<.45&&n>-r.thick-.45})
 const onFloor=(a,b,p,any)=>homes().some(h=>h.shape.inside(...into(h,a,b),p))||doorway(a,b,any)
 function inTheWay(X0,Z0,room=.2){
  if(!onFloor(X0,Z0,pad))return true
  for(let h of homes()){let [a,b]=into(h,X0,Z0);for(let {rec:r} of itemsOf(h)){
   if(onWall(r.v)||r.on||(r.y||0)>.1||r.v.h<=4||products[r.v.id].drape)continue
   let t=-r.deg*Math.PI/180,k=Math.cos(t),n=Math.sin(t),dx=a-r.x,dz=b-r.z;if(Math.abs(dx*k+dz*n)<r.v.w/200+room&&Math.abs(-dx*n+dz*k)<r.v.d/200+room)return true}}
  return false
 }
 function step(dx,dz){ // along things instead of stopping at them; whoever stands inside something can always get out
  let stuck=inTheWay(x,z),free=(a,b)=>stuck?onFloor(a,b,Math.min(pad,.05),true):!inTheWay(a,b),X=x+dx,Z=z+dz,from=[x,z]
  if(free(X,z))x=X;if(free(x,Z))z=Z
  // against the jamb of a doorway: slide towards its middle
  let far=Math.hypot(dx,dz),got=Math.hypot(x-from[0],z-from[1]);if(got<far*.75)for(let r of suite?.list||[]){let [u,n]=suite.through(r,x,z);if(Math.abs(u)>r.a.iw/2+.2||n>.85||n<-r.thick-.85)continue;let to=suite.spotAt(r,u-Math.sign(u)*Math.min(Math.abs(u),far*.8),n);if(free(...to)){[x,z]=to;break}}
  got=Math.hypot(x-from[0],z-from[1]);if(got<far*.3&&far>0)for(let r of suite?.list||[]){if(!barred(r))continue;let [u,n]=suite.through(r,x+dx/far*.2,z+dz/far*.2);if(Math.abs(u)<r.a.iw/2&&n<.5&&n>-r.thick-.5)tell('ประตูปิดอยู่ คลิกที่ประตูเพื่อเปิด')}
  return got
 }
 const ahead=(f,s)=>step(-Math.sin(yaw)*f+Math.cos(yaw)*s,-Math.cos(yaw)*f-Math.sin(yaw)*s)
 // the free spot nearest to a corner of the room, looking across it
 function spot(n9){
  let h=homes()[n9>>2]||top,i=n9&3,room=h.shape.main,inTheWay_=(a,b,m)=>inTheWay(...out(h,a,b),m)
  let sx=[0,1,1,-1][i],sz=[1,1,-1,1][i],cx=room.x+sx*room.w/2,cz=(room.z0+room.d/2)+sz*room.d/2,best=null,n=26
  for(let a=0;a<=n;a++)for(let b=0;b<=n;b++){let X=room.x+(a/n-.5)*room.w,Z=room.z0+b/n*room.d;if(inTheWay_(X,Z,.3)&&!(best===null&&a===n/2&&b===n/2))continue;let d=Math.hypot(X-cx,Z-cz)+(inTheWay_(X,Z)?99:0);if(!best||d<best[0])best=[d,X,Z]}
  let mx=room.x,mz=room.z0+room.d/2;if(i===0)mz=room.z0;if(best&&Math.hypot(best[1]-mx,best[2]-mz)<.3)mz-=1
  let [,X,Z]=best||[0,mx,mz+.1],[p,q]=out(h,X,Z);return {x:p,z:q,yaw:Math.atan2(X-mx,Z-mz)+(h.turn||0),pitch:-.16}
 }
 function look(i,now){
  let all=homes().length*4;view=(i+all)%all;$('resetCam').textContent=view?'มุมที่ '+(view+1):'มุมเริ่มต้น';let to=spot(view);goal=null
  if(now||matchMedia('(prefers-reduced-motion: reduce)').matches){x=to.x;z=to.z;yaw=to.yaw;pitch=to.pitch;where();return refresh()}
  // a view in another room is walked to, through the doors
  if(roomOf(x,z)!==roomOf(to.x,to.z)){for(let r of suite?.list||[])if(barred(r))r.mine=false;walkTo(to.x,to.z);let end=goal.path.at(-1);if(end&&Math.hypot(end[0]-to.x,end[1]-to.z)<.4){goal.view=to;hint();return go()}goal=null}
  hint();glide={from:{x,z,yaw,pitch},to,t:0};go()
 }
 function tick(now){
  frame=0;if(!alive)return;let dt=last?Math.min(.05,(now-last)/1000):.016;last=now
  if(panel.open||scene?.userData.capturing){hold={};goal=null}
  if(glide){glide.t+=dt/.75;let k=cap(glide.t,0,1),f=k*k*(3-2*k),{from,to}=glide;x=from.x+(to.x-from.x)*f;z=from.z+(to.z-from.z)*f;yaw=from.yaw+turnBy(to.yaw-from.yaw)*f;pitch=from.pitch+(to.pitch-from.pitch)*f;if(k===1)glide=null}
  let f=(hold.w?1:0)-(hold.s?1:0),s=(hold.d?1:0)-(hold.a?1:0);if(hold.q)yaw+=dt*1.7;if(hold.e)yaw-=dt*1.7
  if(f||s){goal=null;let k=dt*1.8/Math.hypot(f,s);ahead(f*k,s*k)}
  // the way was found free, so it is followed exactly
  if(goal){let ahead=goal.path[0],left=dt*(goal.view?3:2);if(ahead&&!finger&&Math.hypot(ahead[0]-x,ahead[1]-z)>.5)yaw+=turnBy(Math.atan2(x-ahead[0],z-ahead[1])-yaw)*Math.min(1,dt*2.4);while(goal&&left>0){let to=goal.path[0];if(!to){let v=goal.view;goal=null;if(v)glide={from:{x,z,yaw,pitch},to:v,t:0};break}let dx=to[0]-x,dz=to[1]-z,d=Math.hypot(dx,dz);if(d<=left){[x,z]=to;left-=d;goal.path.shift()}else{x+=dx/d*left;z+=dz/d*left;left=0}}}
  where();refresh();if(glide||goal||Object.keys(hold).length||now<busyTill)go();else last=0
 }
 // doors between the rooms open for whoever comes near and close again behind them
 let inRoom=null
 function where(){
  for(let r of suite?.list||[]){let [u,n]=suite.through(r,x,z),far=Math.hypot(u,n+r.thick/2);if(r.mine)continue;if(far<1.35&&!r.shut){r.shut=r.up.scene.userData.swingDoor(r.doorA,1);wake()}else if(far>2.1&&r.shut){r.shut();r.shut=null;wake()}}
  let now=roomOf(x,z);if(!now||now===inRoom)return;let first=!inRoom;inRoom=now;let a=document.querySelector('.exitRoom'),sign=document.querySelector('.walkWhere');if(a)a.href='#home/'+now.v.id
  if(sign&&suite?.list.length){sign.hidden=false;sign.textContent=now.v.name;if(!first){sign.classList.remove('new');void sign.offsetWidth;sign.classList.add('new')}}
 }
 const wake=(ms=1100)=>{busyTill=Math.max(busyTill,performance.now()+ms);go()}
 // ---- a click opens or shuts what is under it (opens.js)
 let empty=0,sayTimer=0;const eyes=new T.Raycaster(),sceneOf=h=>h===top?scene:h.scene,tell=t=>{let e=document.querySelector('.walkHint');if(!e)return;e.textContent=t;e.classList.remove('gone');clearTimeout(sayTimer);sayTimer=setTimeout(hint,2400)}
 // a joined door hangs in both rooms, only the leaf of the first is drawn
 const oneDoor=q=>{let r=suite?.list.find(r=>r.doorA===q.it||r.doorB===q.it);if(!r)return q;return {it:r.doorA,h:r.up===suite.here?top:r.up,gate:r,part:{kind:'sash',i:leafNear(r.doorA,r.doorA.root.worldToLocal(q.at.clone()))}}}
 function pick(px,py,touch){
  let r=c.getBoundingClientRect(),every=homes().flatMap(h=>[...itemsOf(h)].map(it=>({h,it}))),of=new Map(every.map(q=>[q.it.root,q])),roots=[...of.keys()],faces=homes().flatMap(h=>sceneOf(h).userData.walls.filter(q=>q.kind==='wall').map(q=>q.face));for(let {it} of every)if(isProp(it.rec.v)&&isWashing(it))leafOf(it)
  let shoot=(dx,dy)=>{eyes.setFromCamera(new T.Vector2((px+dx-r.left)*2/r.width-1,1-(py+dy-r.top)*2/r.height),cam);let wall=eyes.intersectObjects(faces,false)[0]?.distance??1e9,hit=eyes.intersectObjects(roots,true).find(h=>drawnSeen(h.object)&&!h.object.userData.beam);if(hit?.distance>wall+.02)hit=null;return {wall,hit}}
  for(let [dx,dy] of touch?[[0,0],[0,-9],[0,9],[-9,0],[9,0]]:[[0,0]]){let {hit}=shoot(dx,dy);if(!hit)continue;let m=hit.object;while(m&&!of.has(m))m=m.parent;let q=of.get(m),part=q&&openAt(q.it,hit);if(part)return part.kind==='sash'?oneDoor({...q,part,at:hit.point}):{...q,part}}
  // nothing that opens: the doorway or the window that is looked through
  let {wall,hit}=shoot(0,0),best=null,p=new T.Vector3(),n=new T.Vector3();for(let q of every){let v=q.it.rec.v;if(!isWindow(v)||!drawnSeen(q.it.root)||!q.it.root.children[0]?.userData.leafHubs)continue;let M=q.it.root.matrixWorld;n.setFromMatrixColumn(M,2);if(!eyes.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(n.normalize(),p.setFromMatrixPosition(M)),p))continue;let d=p.distanceTo(eyes.ray.origin),l=q.it.root.worldToLocal(p.clone());if(Math.abs(l.x)<v.w/200&&l.y>0&&l.y<v.h/100&&d<Math.min(wall,hit?.distance??1e9)&&!(best?.d<d))best={...q,d,at:p.clone(),part:{kind:'sash',i:leafNear(q.it,l)}}}
  return best&&oneDoor(best)
 }
 function toggle({h,it,part,gate}){
  let crew=scene.userData.person?.crew;hint()
  if(part.kind==='sash'){
   let u=it.root.children[0].userData,shut=(it.aim||u.leafAt())[part.i]>.05;if(gate&&shut){let [a,b]=suite.through(gate,x,z);if(Math.abs(a)<gate.a.iw/2+.12&&b<.35&&b>-gate.thick-.35)return tell('ถอยออกจากช่องประตูก่อนจึงปิดได้')}
   sceneOf(h).userData.turnLeaf(it,part.i);if(gate){sameOpenLater(it,gate.doorB);gate.mine=true;gate.shut=null}return wake(1300)}
  // not out of the hands of somebody who is using it
  if(part.kind==='cool'||hingeOf(it,part.mv)){let who=crew?.list.find(o=>o.shown&&o.berth?.uid===it.uid);if(who)return who.say(sayings.busy)}
  if(it.wash?.t>0)return tell('เครื่องกำลังซักอยู่ เปิดได้เมื่อซักเสร็จ')
  turnPart(it,part,refresh)
 }
 // the other side of the same door is told as well, so that neither room forgets it
 const sameOpenLater=(a,b)=>{sameOpen({...a.rec,...(l=>{let r={};keepAjar(r,l);return r})(a.aim||leafNow(a))},b.rec)}
 // a joined door that was shut by hand stays shut, and nobody walks through it
 const barred=r=>r.mine&&Math.max(...(r.doorA.aim||r.doorA.root.children[0].userData.leafAt()))<.3
 // the way to another viewpoint: round the furniture and through the doors, over a grid of 14 cm
 const wayTo=(X,Z)=>gridWay(x,z,X,Z,inTheWay)
 const walkTo=(a,b)=>{let path=wayTo(a,b),end=path.at(-1)||[x,z];goal={x:end[0],z:end[1],path}}
 function go(){if(alive&&!frame)frame=requestAnimationFrame(tick)}
 // by the place of the key, so it works with a Thai keyboard as well
 const keys={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'q',ArrowRight:'e'},press=()=>document.querySelectorAll('.walkKeys kbd').forEach(k=>k.classList.toggle('on',!!hold[k.dataset.key]))
 function down(e){let k=keys[e.code];if(!k||e.ctrlKey||e.metaKey||e.altKey||panel.open||scene?.userData.capturing||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;e.preventDefault();glide=null;hold[k]=1;press();hint();go()}
 function up(e){delete hold[keys[e.code]];press()}
 const letGo=()=>{hold={};press()},hint=()=>document.querySelector('.walkHint')?.classList.add('gone')
 addEventListener('keydown',down);addEventListener('keyup',up);addEventListener('blur',letGo)
 c.onpointerdown=e=>{finger=[e.clientX,e.clientY,yaw,pitch];glide=null;c.setPointerCapture(e.pointerId)}
 // a hand over everything that opens
 let looked=0;c.onpointermove=e=>{if(!finger){if(e.pointerType==='mouse'&&e.timeStamp-looked>70){looked=e.timeStamp;c.style.cursor=pick(e.clientX,e.clientY)?'pointer':''}return}let dx=e.clientX-finger[0],dy=e.clientY-finger[1];if(Math.hypot(dx,dy)>6)hint();yaw=finger[2]+dx*.005;pitch=cap(finger[3]+dy*.005,-1.2,1.1);refresh()}
 c.onpointercancel=()=>finger=null
 c.onpointerup=e=>{
  if(!finger)return;let tap=Math.hypot(e.clientX-finger[0],e.clientY-finger[1])<6;finger=null;if(!tap)return
  let q=pick(e.clientX,e.clientY,e.pointerType!=='mouse');if(!q){if(empty++<3)tell('คลิกหรือแตะประตู บาน หรือลิ้นชักเพื่อเปิด-ปิด');return}
  toggle(q)}
 c.onwheel=e=>{e.preventDefault();glide=goal=null;ahead(-cap(e.deltaY*.003,-.32,.32),0);refresh()}
 $('prev').onclick=()=>look(view-1);$('next').onclick=()=>look(view+1);$('resetCam').onclick=()=>look(0)
 for(let b of document.querySelectorAll('[data-dir]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);glide=null;hold[b.dataset.dir]=1;hint();go()};b.onpointerup=b.onpointercancel=()=>{delete hold[b.dataset.dir]}
  b.onclick=e=>{if(e.detail)return;let d=b.dataset.dir;ahead(d==='w'?.25:d==='s'?-.25:0,d==='d'?.25:d==='a'?-.25:0);refresh()}}
 return {v,cam,
  // the room is ready: a ceiling closes it, and every wall is seen from inside
  enter(s,again,own){scene=s;refresh=again;s.userData.walkCam=cam;s.userData.eye=()=>alive?{x,z}:null
   closeRoom(s,v,shape,own)},
  start(rooms){suite=rooms||null;look(0,true);if(matchMedia('(pointer:fine)').matches)c.focus({preventScroll:true})},
  aim(W,H){cam.aspect=W/H;cam.fov=cam.aspect<.85?82:64;cam.position.set(x,high,z);cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateProjectionMatrix();cam.updateMatrixWorld()},
  get at(){return {x,z,yaw,view,goal,room:inRoom?.v.name}},
  end(){alive=false;cancelAnimationFrame(frame);removeEventListener('keydown',down);removeEventListener('keyup',up);removeEventListener('blur',letGo)}}
}
