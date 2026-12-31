// What a window or door looks out on. Every one keeps its own choice in rec.view: nothing (the garden), {kind:'city'}, or
// {kind:'room',room:<plan id>,door:<uid>} – another room of the customer, seen through that door. garden.js draws the places;
// here are the choice itself, the rooms behind the doors and the card where the customer picks. Two doors that are joined
// always point at each other, so the way back is right as well.
const viewKinds=[['garden','ธรรมชาติ','M12 21v-7M12 14c-4.5 0-7-2.4-7-5.6S8 3 12 3s7 2.200 7 5.400-2.500 5.600-7 5.600zM12 11l3-2.500M4 21h16'],['city','เมืองตึก','M3 21h18M5 21V9h6v12M11 21V4h8v17M7.500 12.500h1M7.500 16h1M14 8h2M14 12h2M14 16h2'],['room','ห้องอื่น','M5 21V3h10v18M3 21h18M15 6l4 2v13M12 12v1.500']]
viewKinds.unshift(['yard','หลังบ้าน','M3 21h18M4 21v-8h16v8M8 13v8M12 13v8M16 13v8M6 10l5-5 5 5M14.500 8.500V5M18.500 13V9.500']);viewKinds.splice(3,0,['sea','ทะเล','M3 14c2 0 2-1.500 4.500-1.500S10 14 12 14s2.500-1.500 4.500-1.500S19 14 21 14M3 18.500c2 0 2-1.500 4.500-1.500s2.500 1.500 4.500 1.500 2.500-1.500 4.500-1.500 2.500 1.500 4.500 1.500M12 9.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z'],['hill','ภูเขา','M2 20l7-12 4.500 7.500M11 11.500 15 6l7 14zM13.200 8.500l1.800 1.500 1.700-1.300'])
viewKinds.splice(viewKinds.length-1,0,['none','ไม่มีวิว','M4 4h16v16H4zM4 20 20 4'])
const viewPlace=v=>v?.kind||'garden'
function doorsIn(v){
 return Object.entries(readLayout(layoutKey(v))).filter(([,r])=>r?.added&&!r.removed&&r.v&&products[r.v.id]&&isDoor(r.v)&&!asleep(v,r)).map(([uid,r],i)=>({uid,r,name:'ประตู '+(i+1),about:products[r.v.id].kind+' · '+(sideNames[r.wall]||sideNames.B)+' · '+r.v.w+'\u00a0×\u00a0'+r.v.h+'\u00a0ซม.'}))
}
// a door may have been taken away since, or its room deleted: then the garden is back
function viewNow(view){
 if(/^(yard|city|sea|hill|none)$/.test(view?.kind))return {kind:view.kind}
 if(view?.kind!=='room')return null
 let v=plans.find(p=>p.id===view.room);return v&&doorsIn(v).some(d=>d.uid===view.door)?{kind:'room',room:view.room,door:view.door}:null
}
function dressView(it){
 let now=viewNow(it.rec.view);it.where=now
 it.root.traverse(m=>{if(!m.userData.scenery)return;m.userData.where=now;m.userData.checked=false
  if(!renderer){m.userData.plain??=m.material;m.material=now?paintedView(now):m.userData.plain}})
}
// ---- rooms behind doors, kept while nothing in them changes
const annexes=new Map();let annexCount=0
function annexOf({room,door},check){
 let a=annexes.get(room)
 if(!a||check){
  let {v,sig}=shotState(room);if(!v)return null
  if(a?.sig!==sig){
   a?.free();annexes.delete(room);while(annexes.size>2){let [k,old]=annexes.entries().next().value;old.free();annexes.delete(k)}
   try{a={...previewPlan('annex',v),sig,serial:++annexCount,fresh:true}}catch(e){console.error(e);return null}
   a.leafy=[...a.scene.userData.items.values()].some(t=>isWindow(t.rec.v)&&!t.where);annexes.set(room,a)
  }
 }
 let it=a.scene.userData.items.get(door);if(!it)return null
 // the opening lies in the wall, just in front of its skirting board
 let turn=it.rec.deg*Math.PI/180,off=-it.rec.v.d/200+.026
 return Object.assign(a,{gate:{uid:door,x:it.root.position.x+Math.sin(turn)*off,z:it.root.position.z+Math.cos(turn)*off,turn}})
}
// a small painted picture of every kind of view, for the cards and for browsers without 3D hardware
function viewArt(kind,v){
 let c=document.createElement('canvas');c.width=c.height=256;let x=c.getContext('2d')
 if(v){x.fillStyle=v.wall;x.fillRect(0,0,256,256);x.fillStyle='#00000014';x.fillRect(0,0,60,190);x.fillStyle=v.floor;x.beginPath();x.moveTo(0,216);x.lineTo(60,184);x.lineTo(256,184);x.lineTo(256,256);x.lineTo(0,256);x.fill()}
 else if(kind==='none'){x.fillStyle='#000';x.fillRect(0,0,256,256)}
 else if(kind!=='city'){let g=x.createLinearGradient(0,0,0,256),sea=kind==='sea';for(let [t,k] of sea?[[0,'#7fb8ea'],[.55,'#e3f1f8'],[.56,'#2f7fa3'],[.8,'#4fb6b4'],[.84,'#e6d3ab'],[1,'#d8c197']]:kind==='yard'?[[0,'#8dbbe6'],[.45,'#e6eff6'],[.46,'#d6cfc2'],[.72,'#c9c1b2'],[.73,'#7f9c55'],[1,'#6f9148']]:[[0,'#8dbbe6'],[.7,'#e6eff6'],[1,'#8fa860']])g.addColorStop(t,k);x.fillStyle=g;x.fillRect(0,0,256,256);if(kind==='garden')for(let [y,k,r] of [[150,'#a9c190',30],[176,'#7fa067',34],[206,'#5d8350',38]]){x.fillStyle=k;for(let i=0;i<8;i++){x.beginPath();x.arc(i*37+9*Math.sin(i*7+y),y+11*Math.sin(i*3+y),r,0,7);x.fill()}x.fillRect(0,y,256,256)}if(kind==='hill')for(let [y,k] of [[95,'#8fa9bf'],[140,'#5f8468'],[185,'#3f6a3d']]){x.fillStyle=k;x.beginPath();x.moveTo(0,256);for(let i=0;i<=16;i++)x.lineTo(i*16,y+Math.sin(i*1.1+y)*22+Math.sin(i*2.7+y)*9);x.lineTo(256,256);x.fill()}}
 else{let g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#8dbbe6');g.addColorStop(1,'#e6eff6');x.fillStyle=g;x.fillRect(0,0,256,256);for(let [y,col,n] of [[90,'#a9bccd',11],[130,'#8597a8',8],[170,'#5f6d7a',6]])for(let i=0;i<n;i++){let w=256/n,t=y+34*Math.sin(i*5.3+y);x.fillStyle=col;x.fillRect(i*w+2,t,w-4,256);x.fillStyle='#ffffff38';for(let a=i*w+7;a<(i+1)*w-8;a+=9)for(let b=t+8;b<250;b+=12)x.fillRect(a,b,4,6)}}
 return c
}
const viewPics={},viewPic=k=>viewPics[k]??=(()=>{let c=viewArt(k),q=document.createElement('canvas');q.width=132;q.height=84;q.getContext('2d').drawImage(c,0,40,256,163,0,0,132,84);return q.toDataURL('image/webp',.82)})()
// one tile of a card with views: the picture and its name
const viewTile=([k,n],on,attr,more='')=>'<button type="button" class="viewTile" data-'+attr+'="'+k+'" '+on+'><i style="background-image:url('+viewPic(k)+')"></i><span>'+n+'</span>'+more+'</button>'
const paintedViews=new Map()
function paintedView(q){
 let v=q.kind==='room'&&plans.find(p=>p.id===q.room),key=v?v.wall+v.floor:q.kind;if(paintedViews.has(key))return paintedViews.get(key)
 let c=viewArt(q.kind,v)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let m=new T.MeshBasicMaterial({map:t});m.userData.noSun=true
 let f=document.createElement('canvas');f.width=f.height=256;let r=f.getContext('2d');r.translate(0,256);r.scale(1,-1);r.drawImage(c,0,0);m.pixels=r.getImageData(0,0,256,256);paintedViews.set(key,m);return m
}
// ---- joining two doors. mine(uid) gives the record of a door in the room that is on the screen
function joinView(here,uid,rec,view,mine){
 let change=(room,door,f)=>{if(room===here.id){let r=mine(door);if(r)f(r);return}let v=plans.find(p=>p.id===room);if(!v)return;let k=layoutKey(v),data=readLayout(k);if(!data[door])return;f(data[door]);persist(k,data)}
 let us=q=>q?.kind==='room'&&q.room===here.id&&q.door===uid,letGo=q=>{if(q?.kind==='room')change(q.room,q.door,r=>{if(us(r.view))delete r.view})}
 letGo(rec.view)
 if(view?.kind==='room'&&isDoor(rec.v))change(view.room,view.door,r=>{
  let old=r.view;r.view={kind:'room',room:here.id,door:uid}
  sameDoor(r,rec) // the door on the screen becomes the chosen one
  if(old?.kind==='room'&&!us(old))change(old.room,old.door,q=>{if(q.view?.kind==='room'&&q.view.room===view.room&&q.view.door===view.door)delete q.view})})
 if(view&&view.kind!=='garden')rec.view=view;else delete rec.view
}
// ---- two joined doors are one and the same door, seen from either side: its make, size, colours, extras and how far it stands
// open are always equal. Only the place on the wall belongs to each room.
function otherSide(rec){
 if(rec?.view?.kind!=='room'||!isDoor(rec.v))return null
 let v=plans.find(p=>p.id===rec.view.room);if(!v)return null;let k=layoutKey(v),data=readLayout(k),r=data[rec.view.door]
 return r&&!r.removed&&r.v&&products[r.v.id]&&isDoor(r.v)?{v,k,data,r}:null
}
// what opens into one room opens out of the other, and its hinges are on the other hand there
const sameDoor=(from,to)=>{if(from.out)delete to.out;else to.out=1;if(from.right)delete to.right;else to.right=1;to.v=JSON.parse(JSON.stringify(from.v));sameOpen(from,to)}
// how far it stands open; the panels of a sliding door are counted from the left, so from the other side they come the other way round
const sameOpen=(from,to)=>{if(from.open===undefined)delete to.open;else to.open=from.open;if(from.leaf)to.leaf=styleOf(from.v)==='Shoji'?[...from.leaf].reverse():[...from.leaf];else delete to.leaf}
// after a change on this side; onlyOpen: the door was only opened or closed. Gives back the room on the other side
function tellTwin(rec,onlyOpen){
 let q=otherSide(rec);if(!q)return null
 if(onlyOpen){let was=JSON.stringify([q.r.open,q.r.leaf]);sameOpen(rec,q.r);if(JSON.stringify([q.r.open,q.r.leaf])===was)return q.v}else sameDoor(rec,q.r)
 persist(q.k,q.data);return q.v
}
// doors that were joined before this rule may still differ: both rooms then follow the same one of the two
function evenDoors(here,data){
 for(let [uid,r] of Object.entries(data)){if(r?.removed||!r?.v||!products[r.v.id])continue;let q=otherSide(r);if(q&&q.r.view?.room===here.id&&q.r.view.door===uid&&q.v.id+q.r.view.door<here.id+r.view.door)sameDoor(q.r,r)}
}
// ---- the card: three kinds of view, and for a room which one and which of its doors
function viewCard(box,here,uid,rec,{pick,back,shut,fit}){
 let now=viewNow(rec.view),tab=viewPlace(now),others=plans.filter(p=>p.id!==here.id),room=others.find(p=>p.id===now?.room)||others.find(p=>doorsIn(p).length)||others[0],door=isDoor(rec.v)
 let show=()=>{
  now=viewNow(rec.view)
  let list=tab==='room'&&room?doorsIn(room):[],html='<i class="tip"></i><div class="cardHead"><button type="button" class="shutCard backCard" aria-label="กลับ"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div><b>'+(door?'วิวหลังประตู':'วิวนอกหน้าต่าง')+'</b></div><button type="button" class="shutCard endCard" aria-label="ปิดเมนู"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'+
  '<div class="views" role="group" aria-label="ชนิดวิว">'+outViews().map(q=>viewTile(q,'aria-pressed="'+(tab===q[0])+'"','view')).join('')+'<button type="button" class="viewJoin" data-view="room" aria-pressed="'+(tab==='room')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+viewKinds.at(-1)[2]+'"/></svg><span><b>เชื่อมกับห้องอื่น</b><small>'+(door?'ต่อเป็นบ้านเดียวกัน เดินทะลุได้':'มองเห็นห้องอื่นผ่านหน้าต่าง')+'</small></span></button></div>'
  if(tab==='room'){
   if(!room)html+='<p class="viewNote">ยังมีห้องเดียว สร้างอีกห้องก่อน แล้วค่อยเชื่อมถึงกัน</p><button type="button" class="viewGo" data-go="new">สร้างห้องใหม่</button>'
   else html+='<label class="viewRoom"><span>ห้อง'+tipDot('join')+'</span><select aria-label="เลือกห้อง">'+others.map(p=>'<option value="'+esc(p.id)+'"'+(p===room?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select></label>'+
    (list.length?'<div class="viewDoors" role="group" aria-label="ประตูในห้องนี้">'+list.map(d=>{let on=now?.room===room.id&&now.door===d.uid,to=viewNow(d.r.view),busy=!on&&to?.kind==='room'&&!(to.room===here.id&&to.door===uid)&&plans.find(p=>p.id===to.room);return '<button type="button" data-door="'+esc(d.uid)+'" aria-pressed="'+on+'">'+thumb(d.r.v)+'<span><b>'+d.name+'</b><small>'+esc(d.about)+'</small>'+(busy?'<small class="busy">เชื่อมกับ '+esc(busy.name)+' อยู่</small>':'')+'</span></button>'}).join('')+'</div>'
    :'<p class="viewNote">ห้องนี้ยังไม่มีประตู</p><button type="button" class="viewGo" data-go="door">ไปเพิ่มประตูในห้องนี้</button>')
  }
  if(tab==='room'&&door&&now?.kind==='room'&&now.room===room?.id)html+='<p class="viewNote twin">เป็นประตูบานเดียวกันแล้ว ปรับแต่งหรือเปิดปิดฝั่งไหน อีกฝั่งเปลี่ยนตาม</p>'
  let top=box.querySelector('.viewDoors')?.scrollTop||0;box.innerHTML=html;if(top&&box.querySelector('.viewDoors'))box.querySelector('.viewDoors').scrollTop=top
  box.querySelector('.backCard').onclick=back;box.querySelector('.endCard').onclick=shut
  box.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{let k=b.dataset.view;tab=k;if(k!=='room')pick(k==='garden'?null:{kind:k});show();box.querySelector('[data-view='+k+']').focus({preventScroll:true})})
  box.querySelectorAll('[data-door]').forEach(b=>b.onclick=()=>{pick({kind:'room',room:room.id,door:b.dataset.door});show()})
  let s=box.querySelector('select');if(s)s.onchange=()=>{room=others.find(p=>p.id===s.value);show()}
  let go=box.querySelector('[data-go]');if(go)go.onclick=()=>{shut();if(go.dataset.go==='new')editRoom(-1);else{decor=true;filterRoom=0;propMode=false;location.hash='home/'+room.id}}
  fit()
 }
 show()
}
// the door of this room that is joined to that other one
function linkTo(v,room){return doorsIn(v).find(d=>{let q=viewNow(d.r.view);return q?.kind==='room'&&q.room===room})?.uid||null}
