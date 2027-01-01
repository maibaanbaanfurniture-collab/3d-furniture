let propMode=false,propGroup=0,roomEdit,decor=false,azimuth=44,overhead=false,studio,filterRoom=0,filterKind=''
// the room is seen from four fixed corners
const overs=new Map(),homeTurn=44,homeTilt=45,corners=[44,134,224,314];let roomTilt=homeTilt
const glyph=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
function roomHash(){return chosen?'#home/'+chosen.id:'#home'}
const cornersHTML=now=>'<div class="corners" role="radiogroup" aria-label="มุมมองห้อง">'+corners.map((a,i)=>'<button type="button" role="radio" data-turn="'+a+'" aria-checked="'+(a===now)+'" aria-label="มุมที่ '+(i+1)+'" title="มุมที่ '+(i+1)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 21 12 12 20 3 12z"/><circle cx="'+[12,20.5,12,3.5][i]+'" cy="'+[19.5,12,4.5,12][i]+'" r="3.4"/></svg></button>').join('')+'</div>'
// nobody has made a room yet: an outline waiting to be filled in, and one thing to do
function firstRoomHTML(){
return '<section id="intro" class="noRoom"><div class="maquette"><canvas id="space" aria-label="โมเดลห้อง 3 มิติ"></canvas></div><div class="firstRoom"><svg viewBox="0 0 360 250" aria-hidden="true"><path class="fl" d="M180 128 332 204 180 240 28 204z"/><path class="wl" d="M28 92 180 16V128L28 204z"/><path class="wr" d="M180 16 332 92V204L180 128z"/><path class="gl" d="M78 179v-52l44-22v52zM232 154l52 26M232 154v-36l52 26v36"/><g class="plus"><circle cx="180" cy="186" r="19"/><path d="M180 178v16M172 186h16"/></g></svg><h1>เริ่มจากห้องของคุณ</h1><p>ใส่ขนาดจริง เลือกสีผนังและพื้น แล้ววางเฟอร์นิเจอร์หรือเดินชมข้างในได้ทันที</p><button class="cta" id="firstRoom" onclick="editRoom(-1)">'+(user?'สร้างห้องแรก':'เข้าสู่ระบบเพื่อสร้างห้อง')+'</button><a href="#design">ดูเฟอร์นิเจอร์ก่อน</a>'+(user?'<small id="emptySync" role="status">'+esc(cloudStatus)+'</small><button type="button" onclick="syncCloud()">ซิงก์ตอนนี้</button>':'<small>มีห้องในบัญชีอยู่แล้ว? <button type="button" onclick="login(()=>{})">เข้าสู่ระบบ</button></small>')+'</div></section>'
}
// Rooms that are joined by doors are one home: one entry on the front page, until the door is taken away again
function houses(){
let left=new Set(plans),out=[]
for(let v of plans){if(!left.delete(v))continue;let home=[v],todo=[v];while(todo.length)for(let d of doorsIn(todo.pop())){let q=viewNow(d.r.view),p=q?.kind==='room'&&plans.find(p=>p.id===q.room);if(p&&left.delete(p)){home.push(p);todo.push(p)}}
out.push(home.sort((a,b)=>plans.indexOf(a)-plans.indexOf(b)))}
return out
}
const houseOf=(v,list=houses())=>list.find(h=>h.some(p=>p.id===v?.id))||[v]
const houseName=h=>h.slice(0,2).map(v=>v.name).join(' + ')+(h.length>2?' และอีก '+(h.length-2)+' ห้อง':'')
const areaText=h=>h.reduce((a,v)=>a+roomShape(v).area,0).toLocaleString('th-TH',{maximumFractionDigits:2})+' ตร.ม.'
const penPath='M3 21l1-5L17 3l4 4L8 20zM14 6l4 4'
// what the furniture of these rooms comes to: pieces of the shop only, so no props, doors or windows
function roomSum(h){
let sum=0,n=0;for(let v of h)for(let r of v.set&&v===chosen&&studio?.pieces?.()||Object.values(readLayout(layoutKey(v)))){if(!r?.v||r.removed||!products[r.v.id]||isProp(r.v)||isWindow(r.v)||asleep(v,r))continue;let q=full(r.v);sum+=cost(q)*(q.qty||1);n++}
return {sum,n}
}
const sumHTML=h=>{let {sum,n}=roomSum(h);return n?'<span class="roomSum" title="ราคาประเมินรวม ไม่รวมประตู หน้าต่าง และพล็อพ">รวมเฟอร์นิเจอร์ <b>'+money(sum)+'</b><i>'+n+' ชิ้น</i></span>':''}
function titleHTML(list=houses()){
let h=houseOf(chosen,list),n=list.indexOf(h)
return '<small>'+String(n+1).padStart(2,'0')+'　/　'+String(list.length).padStart(2,'0')+'</small><strong>'+esc(houseName(h))+'</strong><span class="roomSize">'+(h.length>1?h.length+' ห้องเชื่อมกัน · '+areaText(shownOf(h)):sizeText(chosen))+'</span>'+sumHTML(shownOf(h))+'<a href="'+walkHash(chosen)+'">'+(h.length>1?'<span>เดินชม<span class="wideOnly">ทุกห้อง</span> ↗</span>':'เดินชมห้อง ↗')+'</a>'+(h.length>1?pickButton(h)+editButton():'')
}
const slidesHTML=n=>(n>1?[-1,1]:[]).map(n=>'<button class="slideBtn glass" aria-label="'+(n<0?'ห้องก่อนหน้า':'ห้องถัดไป')+'" onclick="slideRoom('+n+')">'+glyph(n<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'</button>').join('')
// a door was joined or taken away: the counter, the names and the arrows follow
function retitle(){let box=$('roomTitle');if(!box||!chosen)return;let list=houses(),html=titleHTML(list);if(box.last===html)return;box.last=html;box.innerHTML=html;document.querySelectorAll('.slideBtn').forEach(b=>b.remove());box.insertAdjacentHTML('afterend',slidesHTML(list.length))}
// Going on in another room of the same home: the picture stays as it is, only the room that is worked on changes.
// turn: how that room is turned in the picture; uid: a thing in it whose menu opens
let openNext=null,landed=null
function enterRoom(id,turn=0,uid=null){
let v=plans.find(p=>p.id===id),c=$('space'),zoom=studio?.zoom?.();if(!v||!c)return
let old=document.createElement('canvas');old.width=c.width;old.height=c.height;old.getContext('2d').drawImage(c,0,0);old.className='carryOver'
azimuth=((Math.round(azimuth-turn*180/Math.PI)%360)+360)%360;lastSuite=new Set([chosen.id,...studio?.suiteIds?.()||[]]);zoomKept=zoom||null;openNext=uid
chosen=v;if(hiddenRooms.delete(id))keepHidden();history.replaceState(null,'',roomHash());refreshIntro();$('space').after(old);if(pickOpen)pickCard();let t0=performance.now(),off=()=>{if(performance.now()-t0<1200&&!studio?.settled?.())return requestAnimationFrame(off);requestAnimationFrame(()=>{old.classList.add('gone');setTimeout(()=>old.remove(),320)})};requestAnimationFrame(()=>requestAnimationFrame(off)) // until everybody stands in the new picture as well
}
function studioHTML(){
let list=houses()
return '<section id="intro"><div class="maquette"><canvas id="space" aria-label="โมเดลห้อง 3 มิติ"></canvas></div><div id="roomTitle">'+titleHTML(list)+'</div>'+slidesHTML(list.length)+
'<div id="orbit" class="glass">'+cornersHTML(azimuth)+'<button id="resetTurn" aria-label="รีเซตมุมกล้อง" title="รีเซตมุมกล้อง">'+glyph('M4 12a8 8 0 1 0 3-6.2M4 4v5h5')+'<span>รีเซตมุมกล้อง</span></button></div>'+
'<div id="controls"><button id="decorate" class="glass">'+glyph('M3 21l1-5L17 3q2-2 4 0t0 4L8 20zM14 6l4 4M4 16l4 4')+'ตกแต่งห้อง</button><button class="glass" id="perspective"></button><button class="glass" onclick="location.hash=\'myrooms\'">'+glyph('M2 11L12 3l10 8M5 9v12h14V9M10 21v-8h4v8')+'ห้อง</button></div><div id="wheel" hidden></div></section>'
}
function slideRoom(step){
let list=houses(),at=list.indexOf(houseOf(chosen,list));if(working||studio?.moving||$('roomDock')||list.length<2)return
let c=$('space'),old=document.createElement('canvas'),b=c.getBoundingClientRect()
old.width=c.width;old.height=c.height;old.getContext('2d').drawImage(c,0,0)
old.style.cssText='position:absolute;pointer-events:none;left:0;top:'+c.offsetTop+'px;width:'+b.width+'px;height:'+b.height+'px'
chosen=list[(at+step+list.length)%list.length][0];history.replaceState(null,'',roomHash());refreshIntro()
let host=$('intro'),stage=host.firstElementChild;stage.append(old);old.style.top='0'
let opts={duration:530,easing:'cubic-bezier(.22,.72,.22,1)',fill:'both'}
old.animate([{transform:'translateX(0)'},{transform:'translateX('+(-step*100)+'%)'}],opts).onfinish=()=>old.remove()
$('space').animate([{transform:'translateX('+(step*100)+'%)'},{transform:'translateX(0)'}],opts)
}
function readLayout(key){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
let sumWait=0
function persist(key,data){try{localStorage.setItem(key,JSON.stringify(data));touchSaves();clearTimeout(sumWait);sumWait=setTimeout(retitle,90);return true}catch{notify('บันทึกผังห้องไม่สำเร็จ');return false}}
function applyPiece(){
let {key,uid,rec,back}=roomEdit,data=readLayout(key)
data[uid]={...rec,v:{...o}}
if(persist(key,data)){let twin=tellTwin(data[uid]);decor=true;location.hash=back;if(twin)notify('ปรับประตูฝั่ง '+twin.name+' ให้ตรงกันแล้ว')}
}
function splitPart(m,test,name,owned){
let g=m.geometry,a=g.attributes.position,idx=g.index.array,keep=[],part=[]
for(let i=0;i<idx.length;i+=3){
let p=idx[i],q=idx[i+1],r=idx[i+2],mean=k=>(a.array[p*3+k]+a.array[q*3+k]+a.array[r*3+k])/3
;(test(mean(0),mean(1),mean(2),p)?part:keep).push(p,q,r)
}
if(!part.length)return
let n=new T.Mesh(g.clone().setIndex(part),m.material);n.userData.piece=name;m.parent.add(n);m.geometry=g.clone().setIndex(keep);owned.push(m.geometry,n.geometry)
}
function bakedStyle(root,v,base){
root.scale.set(v.w/base.w,v.h/base.h,v.d/base.d)
root.traverse(m=>{if(!m.material||m.ppLayer)return
let src=m.originalMat||m.material;m.originalMat=src
if(m.material!==src)m.material.dispose()
m.material=src
if(ppBaked(m,v,base))return
if(v.color===base.color&&v.finish===base.finish&&v.surface===base.surface&&v.mat===base.mat)return
let t=m.material=src.clone();t.pixels=src.pixels
let tint=new T.Color(v.color).convertLinearToSRGB(),factor=[1,.92,1.08][v.finish]*[1,.99,1.02,.96,.99][v.surface]
t.color.setRGB(...tint.toArray().map(x=>(.32+x*.99)*factor)).convertSRGBToLinear();t.tinted=true
})
}
// ---- things that came with a room or a piece of furniture, as [prop, label]
// what a piece brings along when it is set down: single things from the list of props, nothing else. [prop, x,y,z in metres on the
// piece, turn, and what differs from the usual size or colour]
const comesWith={
Hana:{books1:[['bookstack',-.08,.375,.03,6]],vase1:[['candle',.15,.375,.02]]},
Haru:{books1:[['bookrow',-.22,1.495,-.045,0,{w:24,d:14,h:22}]],bowl1:[['deskclock',.24,1.495,-.03,-6]],books2:[['bookrow',.15,1.80,-.045,0,{w:22,d:14,h:19}]],vase2:[['photo',-.22,1.80,-.02,8,{w:13,d:9,h:17}]]},
Ito:{books1:[['bookrow',-.22,.495,0,0,{h:23}]],vase1:[['photo',.22,.495,.02,-8]],books2:[['bookrow',.17,.795,0,0,{h:23}]],vase2:[['deskclock',-.24,.795,.02,6]],basket1:[['basket',-.20,.195,0,0,{w:28,d:25,h:19}]],basket2:[['basket',.21,.195,0,0,{w:28,d:25,h:19}]],plant1:[['smallplant',.21,1.075,0]],books3:[['bookstack',-.21,1.075,0,4]]},
Nami:{cushion1:[['cushion',-.70,.455,-.045,0,{color:'#a9552f'}]],cushion2:[['cushion',.72,.455,-.045,0,{color:'#e9dfce'}]],cushion4:[['cushion',.42,.455,.10,0]]},
Sumi:{pot1:[['teapot',-.74,.905,.06,20]],cups1:[['mug',-.47,1.495,-.05,25],['mug',-.35,1.495,-.05,-15],['mug',-.23,1.495,-.05,30],['mug',-.11,1.495,-.05,10]],plates1:[['plates',.32,1.495,-.055]],jars1:[['glass',-.44,1.805,-.07],['glass',-.33,1.805,-.07],['glass',-.22,1.805,-.07]],boards1:[['mug',-.06,.905,.06,40]]},
Umi:{soap1:[['glass',-.37,.675,-.04]],towels1:[['folded',.35,.675,0,0,{w:24,d:18,h:7,color:'#efe7da'}]]},
Yume:{books1:[['bookrow',-.72,.785,-.94,0,{d:14,h:21}]],vase1:[['candle',-.42,.785,-.94]],vase2:[['glass',0,.785,-.94]],books2:[['bookrow',.42,.785,-.94,0,{w:20,d:14,h:20}]],lamp1:[['candle',.73,.785,-.93]]}}
// sample rooms: [name, host, prop, label, mesh, box low, box high, first vertex, last vertex]
const sampleThings={bedroom:[
['monitor','Aki','computer','จอคอมพิวเตอร์','Work',[-1.07,.785,-2.4],[.26,1.49,-2.16]],['keyboard','Aki','computer','คีย์บอร์ดและเมาส์','Work',[-.9,.785,-2.1],[.06,.84,-1.745]],
['pc','Aki','speaker','ลำโพงใหญ่','Work',[-1.69,.785,-2.43],[-1.41,1.275,-1.92]],['speakerL','Aki','speaker','ลำโพง','Work',[-1.275,.785,-2.3],[-1.105,1.115,-2.08]],['speakerR','Aki','speaker','ลำโพง','Work',[.305,.785,-2.3],[.475,1.115,-2.08]],
['shelfPlant','shelf','smallplant','กระถางต้นไม้','Work',[-1.7,1.977,-2.5],[-1.365,2.44,-2.185]],['shelfBooks1','shelf','bookrow','หนังสือ','Work',[-1.305,1.974,-2.47],[-.955,2.24,-2.31]],['shelfBox','shelf','bookstack','กล่องเก็บของ','Work',[-.63,1.977,-2.53],[-.31,2.145,-2.33]],['shelfBooks2','shelf','bookrow','หนังสือ','Work',[.395,1.974,-2.47],[.7,2.235,-2.31]],
['rack1','Ito','bookrow','หนังสือ','Ito',[1.895,.049,-2.25],[2.33,.325,-2.088]],['rack2','Ito','smallplant','กระถางต้นไม้','Ito',[1.935,.549,-2.37],[2.29,1,-2.07]],['rack3','Ito','bookrow','หนังสือ','Ito',[1.125,1.049,-2.23],[1.545,1.325,-2.07]],['rack4','Ito','bookrow','หนังสือ','Ito',[1.895,1.049,-2.25],[2.345,1.32,-2.088]],['rack5','Ito','bookrow','หนังสือ','Ito',[1.125,1.549,-2.23],[1.507,1.808,-2.07]],['rack6','Ito','smallplant','กระถางต้นไม้','Ito',[1.96,1.549,-2.36],[2.248,2.01,-2.025]],['rack7','Ito','bookrow','หนังสือ','Ito',[1.895,2.049,-2.25],[2.33,2.322,-2.088]],['rack8','Ito','bookrow','หนังสือ','Ito',[1.125,2.549,-2.23],[1.586,2.811,-2.07]],['rack9','Ito','smallplant','กระถางต้นไม้','Ito',[1.97,2.549,-2.363],[2.287,3.003,-2.049]],
['lamp','Hana','tablelamp','โคมไฟ','Hana',[-2.48,.625,.265],[-2.1,1.06,.635]],['cup','tea','mug','แก้วกาแฟ','Lounge',[1.09,.495,1.39],[1.31,.61,1.61],4864,5087],['loungePillow','Lounge','pillow','หมอน','Lounge',[1.5,.3,.55],[2.1,.65,1.15],3712,4383],
['pillow1','Kumo','pillow','หมอนหนุน','Kumo',[-2.6,.4,.8],[-1.8,.9,2.4],12024,12695],['pillow2','Kumo','pillow','หมอนหนุน','Kumo',[-2.6,.4,.8],[-1.8,.9,2.4],12696,13367],['pillow3','Kumo','cushion','หมอนอิง','Kumo',[-2.6,.4,.8],[-1.8,.9,2.4],13368,14039],['throw','Kumo','folded','ผ้าคลุมเตียง','Kumo',[-1.3,.1,.7],[-.6,.7,2.5],7992,12023],
['sill1','window0','smallplant','กระถางต้นไม้','Architecture',[-2.56,1.035,-.93],[-2.375,1.33,-.75]],['sill2','window0','smallplant','กระถางต้นไม้','Architecture',[-2.555,1.035,-1.3],[-2.32,1.445,-1.055]]
],living:[
['bigplant',0,'bigplant','ต้นไม้ใหญ่',0,[-3.2,-.01,-1.1],[-1.7,1.8,.4]],['cornerplant',0,'bigplant','ต้นไม้','',[2,-.01,1],[3.1,1.4,1.95]],['floorlamp',0,'floorlamp','โคมไฟตั้งพื้น',0,[1.36,0,-1.5],[2.06,1.87,-.79]],
['tablebooks','stock3','bookstack','หนังสือ',0,[-.2,.39,-.36],[.15,.48,-.05]],['tablevase','stock3','flowers','แจกัน',0,[.2,.39,-.5],[.5,.63,-.2]],['vaseL','livingLeft','flowers','แจกัน',0,[-2.42,1.09,-2.3],[-2.05,1.42,-1.93]],['vaseR','livingRight','flowers','แจกัน',0,[2.05,1.09,-2.28],[2.35,1.38,-1.95]],['booksR','livingRight','bookrow','หนังสือ',0,[2.5,1.07,-2.2],[2.8,1.34,-2]]
]}
// bounds of the triangles a mesh really uses, in the space given by matrix
function usedBox(m,matrix,box=new T.Box3()){
let a=m.geometry.attributes.position,I=m.geometry.index?.array,p=new T.Vector3(),n=I?I.length:a.count
for(let i=0;i<n;i++)box.expandByPoint(p.fromBufferAttribute(a,I?I[i]:i).applyMatrix4(matrix));return box
}
// cut several named things out of one mesh in a single pass, each into its own compact geometry
function cutOut(m,wants,owned){
let g=m.geometry,A=g.attributes,a=A.position,I=g.index.array,keep=[],bins=wants.map(()=>[]),inside=(v,w)=>{let [,,,,,lo,hi,from=0,to=1e9]=w,x=a.getX(v),y=a.getY(v),z=a.getZ(v);return v>=from&&v<=to&&x>=lo[0]&&x<=hi[0]&&y>=lo[1]&&y<=hi[1]&&z>=lo[2]&&z<=hi[2]}
for(let i=0;i<I.length;i+=3){let t=[I[i],I[i+1],I[i+2]],k=wants.findIndex(w=>t.every(v=>inside(v,w)));(k<0?keep:bins[k]).push(...t)}
let made=bins.map(list=>{let map=new Map(),order=[],index=list.map(v=>{if(!map.has(v)){map.set(v,order.length);order.push(v)}return map.get(v)}),h=new T.BufferGeometry()
for(let [name,b] of Object.entries(A)){let arr=new b.array.constructor(order.length*b.itemSize);order.forEach((v,j)=>{for(let q=0;q<b.itemSize;q++)arr[j*b.itemSize+q]=b.array[v*b.itemSize+q]});h.setAttribute(name,new T.BufferAttribute(arr,b.itemSize,b.normalized))}
h.setIndex(index);owned.push(h);return new T.Mesh(h,m.material)})
m.geometry=g.clone().setIndex(keep);owned.push(m.geometry);return made
}
// screen area covered by a piece, as fractions of the picture: [left, top, right, bottom]
function screenBox(root,cam){
let b=[1,1,0,0],p=new T.Vector3(),any=false;root.updateMatrixWorld(true);cam.updateMatrixWorld()
root.traverse(m=>{if(!m.isMesh||!m.visible||m.userData.beam)return;let g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();let span=g.index&&g.index.count<g.attributes.position.count?m.userData.span?.g===g?m.userData.span.box:(m.userData.span={g,box:usedBox(m,new T.Matrix4())}).box:g.boundingBox;if(span.isEmpty())return;let {min,max}=span
for(let i=0;i<8;i++){p.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z).applyMatrix4(m.matrixWorld).project(cam);let x=(1+p.x)/2,y=(1-p.y)/2;b=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)];any=true}})
return any?b:null
}
// a glowing line round the chosen piece. It is drawn on top of the finished picture, so it also shows where the piece is hidden
let glowKept=null,glowFlat=null
function glowPicked(canvas,scene,cam,w,h){
let root=scene.userData.picked;if(!root?.parent)return
let b=screenBox(root,cam);if(!b)return
let k=Math.max(1,w/Math.max(1,canvas.clientWidth||w)),pad=Math.ceil(13*k),x=Math.max(0,Math.floor(b[0]*w)-pad),y=Math.max(0,Math.floor(b[1]*h)-pad),W=Math.min(w,Math.ceil(b[2]*w)+pad)-x,H=Math.min(h,Math.ceil(b[3]*h)+pad)-y;if(W<2||H<2)return
let sum=0;root.traverse(m=>{let e=m.matrixWorld.elements;for(let i=0;i<16;i++)sum+=e[i]*(i*.37+1);sum+=m.id*(m.visible?.001:0)})
let key=[root.id,w,h,x,y,W,H,sum.toFixed(3),...cam.matrixWorldInverse.elements.map(q=>q.toFixed(3))].join();
if(glowKept?.key!==key){
let sheet=()=>{let c=document.createElement('canvas');c.width=W;c.height=H;return c},mask=sheet(),q=mask.getContext('2d')
if(renderer){
let hidden=[],hide=m=>{if(m.visible&&!m.isLight){m.visible=false;hidden.push(m)}},keep=[scene.background,scene.overrideMaterial,renderer.shadowMap.autoUpdate],own=new Set();root.traverse(m=>{if(!m.userData.beam)own.add(m)});scene.traverse(m=>{if(m.isMesh&&!own.has(m))hide(m)})
glowFlat??=new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide});scene.background=null;scene.overrideMaterial=glowFlat;renderer.shadowMap.autoUpdate=false
try{renderer.render(scene,cam);q.drawImage(renderer.domElement,x,y,W,H,0,0,W,H)}finally{[scene.background,scene.overrideMaterial,renderer.shadowMap.autoUpdate]=keep;for(let m of hidden)m.visible=true}
}else{q.fillStyle='#fff';let r=Math.min(18*k,W/4);q.beginPath();q.roundRect?.(pad,pad,W-2*pad,H-2*pad,r);q.fill()}
let tint=c=>{let t=sheet(),g=t.getContext('2d');g.drawImage(mask,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,W,H);return t},hot=tint('#ff6a2b'),core=tint('#ffa273'),out=sheet(),g=out.getContext('2d')
for(let [R,a,src,n] of [[10*k,.13,hot,20],[6*k,.26,hot,18],[3*k,1,hot,16],[1.5*k,.9,core,10]]){let t=sheet(),e=t.getContext('2d');for(let i=0;i<n;i++)e.drawImage(src,Math.cos(i*6.2832/n)*R,Math.sin(i*6.2832/n)*R);g.globalAlpha=a;g.drawImage(t,0,0)}
g.globalAlpha=1;g.globalCompositeOperation='destination-out';g.drawImage(mask,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=.13;g.drawImage(hot,0,0);glowKept={key,c:out}
}
canvas.getContext('2d').drawImage(glowKept.c,x,y)
}
// the bean bag's shadow is painted on the side table: that half takes the picture of the opposite, clean half
function cleanTea(m){
if(!m)return;let g=m.geometry,p=g.attributes.position,uv=g.attributes.uv.clone(),I=g.index.array,box=new T.Box3(),v=new T.Vector3();for(let i of I)box.expandByPoint(v.fromBufferAttribute(p,i))
let cx=(box.min.x+box.max.x)/2,cz=(box.min.z+box.max.z)/2,from=g.attributes.uv,tris=[],gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),to=[]
for(let i=0;i<I.length;i+=3)tris.push([0,1,2].map(j=>v.fromBufferAttribute(p,I[i+j]).toArray()))
tris.forEach((t,i)=>{let x=t.reduce((a,q)=>a+q[0],0)/3-cx,z=t.reduce((a,q)=>a+q[2],0)/3-cz;if(x*.5-z*.866<=0||t.some(q=>q[1]<box.max.y-.004))return
let far=t.map(q=>[2*cx-q[0],q[1],2*cz-q[2]]),best=null;tris.forEach((o,j)=>{for(let k=0;k<3;k++){let d=far.reduce((a,q,n)=>a+gap(q,o[(n+k)%3]),0);if(!best||d<best[0])best=[d,j,k]}})
if(best[0]<.05)for(let n=0;n<3;n++){let k=I[best[1]*3+(n+best[2])%3];to.push([I[i*3+n],from.getX(k),from.getY(k)])}})
for(let [i,x,y] of to)uv.setXY(i,x,y);g.setAttribute('uv',uv)
}
function mountStudio(scene,cam,mode,mini,refresh,view,pins=[]){
let bed=mode==='bedroom',custom=typeof mode==='object',W=custom?mode.w:bed?5.2:6.4,D=custom?mode.d:5.2
let key='tfw.layout.2.'+(user?.id||user?.email||'guest')+'.'+(custom?mode.id+'.'+mode.set:mode),data=readLayout(key),owned=[],items=new Map(),groups={},c=$('space')
if(custom)evenDoors(mode,data)
// both sample rooms: lift the old window out of the wall and put a movable one in its place
let wallX=-W/2,wallZ=custom||bed?-D/2:-D/2+.06,roomH=custom?wallHigh(mode):bed?2.88:3.05,extras=new T.Group(),firstWindow=null
// every wall things can hang on: B walls run along x at z=p, L walls run along z at x=p. Rooms with pieces cut away have several of each
let shape=custom?roomShape(mode):null,walls=shape?[...shape.walls,...shape.open].filter(w=>isWall(mode,w)):[{k:'B',p:wallZ,a:-W/2,b:W/2},{k:'L',p:wallX,a:-D/2,b:D/2},{k:'F',p:D/2,a:-W/2,b:W/2},{k:'R',p:W/2,a:-D/2,b:D/2}],way={az:homeTurn*Math.PI/180,el:.54};walls.forEach(w=>{w.len=w.b-w.a;w.mid=(w.a+w.b)/2})
// 0 in plain view, 1 drawn as glass, 2 left out because it stands in front
let ghostly=w=>!wallFaces(w.k,way.az,way.el)?2:(q=>q&&(q.ghost||q.low>.5))(scene.userData.walls?.find(q=>q.w===w))?1:0
const wallOf=r=>sideAt(walls,r)||walls[0]
// source meshes of everything that can be picked up: name -> {list, c: bottom centre, size}
let things=new Map(),sample=custom?[]:sampleThings[mode],hostPose={}
function remember(name,list){let box=new T.Box3();for(let m of list){m.updateMatrixWorld(true);usedBox(m,m.matrixWorld,box)}let s=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());c.y=box.min.y;things.set(name,{list,c,s})}
if(bed)for(let name of Object.keys(clothParts)){let m=scene.children.find(q=>q.name===name);if(m&&clothe(m))owned.push(m.geometry)}
if(bed)for(let name of new Set(sample.map(w=>w[4]))){let m=scene.children.find(q=>q.name===name);if(!m)continue
let wants=sample.filter(w=>w[4]===name);cutOut(m,wants,owned).forEach((q,i)=>{if(!q.geometry.index.count)return;if(renderer&&clothParts[name]&&isCloth(name,wants[i][7]))q.material=clothMaterial();remember(wants[i][0],wants[i][0]==='monitor'?[q,...scene.children.filter(k=>k.userData.piece==='Aki'&&k.position.z===-2.229)]:[q])})}
else for(let w of sample){let box=new T.Box3(new T.Vector3(...w[5]),new T.Vector3(...w[6])),list=scene.children.filter(m=>m.isMesh&&!m.userData.piece&&box.containsBox(usedBox(m,(m.updateMatrixWorld(true),m.matrixWorld))));if(list.length)remember(w[0],list)}
if(bed&&renderer)for(let name of Object.keys(clothParts)){let m=scene.children.find(q=>q.name===name);if(!m)continue
splitPart(m,(x,y,z,p)=>isCloth(name,p),'cloth',owned);let q=scene.children.find(k=>k.userData.piece==='cloth');if(q){q.userData.piece=name;q.material=name==='Architecture'?wallMaterial():clothMaterial()}}
for(let t of things.values())for(let m of t.list)scene.remove(m)
if(bed){
for(let m of [...scene.children])if(m.name==='Architecture'){
let inHole=(x,y,z,p)=>p>=2688&&x<-2.3&&y>.99&&y<2.5&&z>-1.65&&z<.35
splitPart(m,(x,y,z,p)=>inHole(x,y,z,p)&&x>-2.6&&y>1.045&&y<1.585,'sill',owned);splitPart(m,inHole,'oldWindow',owned)
}
for(let m of [...scene.children]){if(m.userData.piece==='oldWindow')scene.remove(m);if(m.userData.piece==='sill')extras.add(m)}
extras.children.forEach(m=>{m.userData.shift=[.65,-.98,2.6]})
scene.add(renderer?plainPatch(wallPatch()):wallPatch());firstWindow={v:{...products[21],w:198,h:152,color:'#6f4a30'},wall:'L',u:-.65,y:.99,open:.55}
}else if(!custom){
for(let m of [...scene.children]){
if(!m.isMesh||m.userData.uid)continue
m.geometry.computeBoundingBox();let b=m.geometry.boundingBox
if(b.max.x<-3&&b.min.x>-3.33&&b.min.z>-1.7&&b.max.z<1.7&&m.position.lengthSq()===0){
if(b.min.y>.3&&b.max.y<2.8&&m.material.color.getHexString()!=='eee4d2')scene.remove(m)
else if(b.min.y<.1&&b.max.y>2.9){extras.add(m);m.userData.shift=[0,-.36,3.2]}
}}
let fill=new T.Mesh(new T.BoxGeometry(.118,2.38,2.58),mat('#eee4d2'));fill.position.set(-3.26,1.56,0);fill.receiveShadow=true;owned.push(fill.geometry);scene.add(fill)
firstWindow={v:{...products[19],w:262,h:240},wall:'L',u:0,y:.36,open:1}
}
let defs={shelf:[15,-.49,-2.43,240,34,235,0,'ชั้นติดผนัง'],Kumo:[4,-1.51,1.61,165,210,95,90],Aki:[13,-.49,-2.1,274,90,148],Ito:[15,1.75,-2.3,145,54,262],Hana:[9,-2.3,.45,56,54,82],chair:[1,-.54,-1.16,64,64,113,0,'เก้าอี้ทำงาน'],Lounge:[1,1.6,.76,116,108,78,0,'บีนแบ็ก'],tea:[3,1.19,1.48,55,55,47,0,'โต๊ะข้าง'],plant:[15,2,-.36,65,65,118,0,'ต้นไม้']}
if(bed)for(let m of [...scene.children]){
if(m.name==='Work'){splitPart(m,(x,y,z)=>y>1.8,'shelf',owned);m.userData.piece='Aki'}
if(m.name==='Hana')splitPart(m,(x,y,z)=>z>1.08,'fixed',owned)
if(m.name==='Lounge'){splitPart(m,(x,y,z,p)=>p>=5080&&z<.07,'plant',owned);splitPart(m,(x,y,z,p)=>p>=4380&&z>1.13,'tea',owned);cleanTea(scene.children.find(q=>q.userData.piece==='tea'))}
}
for(let m of [...scene.children]){
let id=m.userData.piece||m.name
if(!defs[id]&&!m.userData.stock&&!['livingRight','livingLeft'].includes(id))continue
;(groups[id]??=[]).push(m)
}
// a picked-up thing is drawn from its original meshes, so it looks exactly as it did on the furniture
function thingOf(src){
if(things.has(src))return things.get(src)
let [name,tag]=src.split('/'),list=(meshes[name]||[]).filter(q=>q.part==='deco:'+tag).map(q=>{let m=new T.Mesh(q.g,partMat(q.col,q.tex,0));m.castShadow=q.tex!=='glow';m.receiveShadow=true;return m})
if(!list.length)return null
let box=new T.Box3();for(let m of list)usedBox(m,m.matrixWorld,box);let s=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());c.y=box.min.y;let t={list,c,s};things.set(src,t);return t
}
function thingBase(src,key,label,s=1){let t=thingOf(src),p=props.find(q=>q.prop===key),cm=x=>Math.max(2,Math.round(x*s*100));return {...p,kind:label,floor:0,drape:0,w:cm(t.s.x),d:cm(t.s.z),h:cm(t.s.y)}}
function thingGroup(rec){
let t=thingOf(rec.src);if(!t)return null
let group=new T.Group(),inner=new T.Group(),s=rec.s||1,p=props.find(q=>q.id===rec.v.id);inner.scale.setScalar(s);inner.position.copy(t.c).multiplyScalar(-s)
for(let m of t.list){let q=new T.Mesh(m.geometry,m.material);q.applyMatrix4(m.matrixWorld);q.castShadow=m.castShadow;q.receiveShadow=m.receiveShadow;q.userData.product=rec.v.id;inner.add(q)}
group.add(inner);group.userData.base=thingBase(rec.src,p.prop,rec.v.kind,s);bakedStyle(group,rec.v,group.userData.base);return group
}
// put what a host carries by default on it, unless the customer has already moved it or taken it away
function setOut(h,name,src,key,label,at,da,s){
if(items.has(name))return
let old=data[name];if(old){if(!old.removed)put(name,old);return}
if(!thingOf(src))return
h.root.updateMatrixWorld(true);let p=at.clone().applyMatrix4(h.root.matrixWorld),v=h.rec.v
put(name,{x:p.x,y:p.y,z:p.z,deg:((h.rec.deg+da)%360+360)%360,on:h.uid,home:h.uid,at:at.toArray(),da,hs:[v.w,v.h,v.d],src,s,v:thingBase(src,key,label,s)})
}
function unpack(it){
if(isProp(it.rec.v)||onWall(it.rec.v))return
let name=products[it.rec.v.id].name,found=[],holder;it.root.traverse(m=>{if(m.userData.part?.startsWith('deco:'))found.push(m)});if(!found.length)return
holder=found[0].parent;let tags=new Set(found.map(m=>m.userData.part.slice(5))),v0=it.rec.v;for(let m of found)m.removeFromParent()
it.root.updateMatrixWorld(true);holder.updateMatrixWorld(true);let local=it.root.matrixWorld.clone().invert().multiply(holder.matrixWorld),k=new T.Vector3().setFromMatrixScale(local),s=Math.min(1,k.x,k.y,k.z)
for(let tag of tags){let id=it.uid+'/'+tag,old=data[id];delete data[id]
// rooms saved before: what was taken away stays away, lumps become single things
;(comesWith[name]?.[tag]||[]).forEach(([key,x,y,z,da=0,own={}],i)=>{let uid=id+'.'+i,was=data[uid];if(items.has(uid))return;if(was){if(!was.removed)put(uid,was);return}if(old?.removed){data[uid]={...old,removed:true};return}
let p=props.find(q=>q.prop===key),o={...p,...own},at=new T.Vector3(x,y,z).applyMatrix4(local),w=at.clone().applyMatrix4(it.root.matrixWorld),cm=q=>Math.max(2,Math.round(q*s));for(let k of ['w','d','h'])o[k]=cm(o[k])
put(uid,{x:w.x,y:w.y,z:w.z,deg:((it.rec.deg+da)%360+360)%360,on:it.uid,home:it.uid,at:at.toArray(),da,hs:[v0.w,v0.h,v0.d],v:o});let t=items.get(uid);if(t&&key!=='cushion'){let y0=t.rec.y;land(t,y0+.05,[it.root]);if(t.rec.on!==it.uid||Math.abs(t.rec.y-y0)>.12){discard(t);return}tie(t);position(t)}})}
}
// rec.bare: set down without the things that show how it is used; rec.dress: the customer wants to see them
function bareOf(rec,g){if(rec.bare&&!rec.dress&&canDress(rec.v)){let l=[];g.traverse(m=>{if(exampleOnly(m.userData.part))l.push(m)});for(let m of l)m.removeFromParent()}return g}
const canSim=it=>!isProp(it.rec.v)&&!onWall(it.rec.v)&&!it.rec.src&&!it.root.children[0]?.userData.base&&canDress(it.rec.v)&&(isBed(it.rec.v)||exampleSets(it.rec.v).length>0)
const simmed=it=>!!it.rec.dress||!it.rec.bare&&(isBed(it.rec.v)||[...items.values()].some(t=>t.rec.home===it.uid))
function simulate(it,on){
let r=it.rec,mine=k=>k.startsWith(it.uid+'/');scene.userData.person?.release(it.uid)
for(let t of [...items.values()])if(t.rec.home===it.uid)discard(t);for(let k of Object.keys(data))if(mine(k))delete data[k]
r.bare=true;if(on)r.dress=true;else delete r.dress
it.root.clear();it.root.add(bareOf(r,furniture(r.v)));delete it.hinges;delete it.out;if(renderer)sunBlocks(it.root);unpack(it)
if(on){it.root.updateMatrixWorld(true)
exampleSets(r.v).forEach(([v,x,z,y,da],i)=>{if([...items.values()].some(t=>t.rec.home===it.uid&&t.rec.v.id===v.id&&Math.hypot(t.rec.at[0]-x,t.rec.at[2]-z)<.06&&Math.abs(t.rec.at[1]-y)<.06))return
let w=new T.Vector3(x,y,z).applyMatrix4(it.root.matrixWorld),uid=it.uid+'/ex.'+i;v={...v,w:Math.max(2,Math.round(v.w)),d:Math.max(2,Math.round(v.d)),h:Math.max(2,Math.round(v.h))}
put(uid,{x:w.x,y:w.y,z:w.z,deg:((r.deg+da)%360+360)%360,on:it.uid,home:it.uid,at:[x,y,z],da,hs:[r.v.w,r.v.h,r.v.d],v})
let t=items.get(uid);if(!t)return;let y0=t.rec.y;land(t,y0+.05,[it.root]);if(t.rec.on!==it.uid||Math.abs(t.rec.y-y0)>.12)return discard(t);tie(t);position(t);data[uid]=t.rec})}
for(let t of items.values())if(t.rec.home===it.uid)data[t.uid]=t.rec
scene.backdrop=null
}
// the sample room's own things, placed relative to where their furniture stood originally
function unpackSample(it){
let pose=hostPose[it.uid];if(!pose)return
let v=it.rec.v,k=[v.w/pose.w,v.h/pose.h,v.d/pose.d],s=Math.min(1,...k),turn=new T.Matrix4().makeRotationY(-pose.deg*Math.PI/180)
for(let w of sample)if(w[1]===it.uid&&things.has(w[0]))setOut(it,w[0],w[0],w[2],w[3],things.get(w[0]).c.clone().sub(new T.Vector3(pose.x,pose.y||0,pose.z)).applyMatrix4(turn).multiply(new T.Vector3(...k)),-pose.deg,s)
}
function put(uid,rec,group){
if(custom&&(isSlat(rec.v)||isDoor(rec.v)&&rec.view?.kind==='room')&&rec.v.h>roomH*100)rec.v={...rec.v,h:Math.floor(roomH*100-1)} // panels never rise above walls that were made lower
if(rec.removed||custom&&asleep(mode,rec))return
if(rec.src){group=thingGroup(rec);if(!group)return}
let root=new T.Group();root.userData.uid=uid;root.add(group||bareOf(rec,furniture(isWindow(rec.v)?{...rec.v,open:rec.open??restOpen(rec.v)}:rec.v)));scene.add(root)
if(renderer&&!isSlat(rec.v))sunBlocks(root)
if(custom&&onWall(rec.v))root.traverse(m=>{m.castShadow=false}) // the walls take no such shadow, so it would only fall on tables in front
let item={uid,root,rec};items.set(uid,item);if(isWindow(rec.v))dressView(item);position(item);unpack(item);if(ready)untangle(null,family(item))
}
// windows hang on the left (L) or back (B) wall: u runs along the wall, y is the sill height
function hang(r){
let on=wallOf(r),X=Math.max(0,on.len/2-r.v.w/200-.03);if(shape?.cut)r.line=on.p
r.u=Math.max(on.mid-X,Math.min(on.mid+X,r.u));let low=isDecor(r.v)?.005:.05;if(isDoor(r.v))r.y=0;else r.y=Math.max(low,Math.min(Math.max(low,roomH-r.v.h/100-(low<.05?.005:.06)),r.y))
// anything hung over a slat panel rests on the slats, not inside them
let off=r.v.d/200+(isSlat(r.v)?0:Math.max(0,...[...items.values()].map(t=>t.rec).filter(t=>isSlat(t.v)&&t!==r&&wallOf(t)===on&&Math.abs(t.u-r.u)<(t.v.w+r.v.w)/200-.01&&t.y<r.y+r.v.h/100-.01&&t.y+t.v.h/100>r.y+.01).map(t=>t.v.d/100)));let n=wallWay[on.k];r.wall=on.k;r.x=alongX(on.k)?r.u:on.p+n[0]*off;r.z=alongX(on.k)?on.p+n[1]*off:r.u;r.deg=n[2]
}
function wallAt(e,only){
let q=ray(e).ray,best=null,held=active&&prior&&onWall(active.rec.v)?wallOf(active.rec):null
for(let w of only?[only]:walls.filter(w=>ghostly(w)<2)){
let p=q.intersectPlane(alongX(w.k)?new T.Plane(new T.Vector3(0,0,1),-w.p):new T.Plane(new T.Vector3(1,0,0),-w.p),new T.Vector3());if(!p)continue
let u=alongX(w.k)?p.x:p.z,out=Math.max(0,w.a-u,u-w.b)+Math.max(0,-p.y,p.y-roomH)
// several walls may lie under the pointer: the nearest solid one counts, never one behind it
let score=out*10+(shape?.cut?(ghostly(w)&&w!==held?2:1)+p.distanceTo(q.origin)*.001:0)
if(!best||score<best.score-.001)best={wall:w.k,line:w.p,u,y:p.y,out,score,far:p.distanceTo(q.origin)}
}
return best
}
// what hangs on a wall comes and goes with it
function show1({root,rec}){let w=wallOf(rec),on=way.az===null||wallFaces(w.k,way.az,way.el);if(root.visible!==on){root.visible=on;scene.backdrop=null}}
scene.userData.hung=(az,el)=>{if(way.az===az&&way.el===el)return;way.az=az;way.el=el;for(let t of items.values())if(onWall(t.rec.v))show1(t)}
function position({root,rec}){if(custom&&isWindow(rec.v)&&root.children[0]){root.children[0].position.z=-sinkOf(rec.v);root.children[0].userData.hand?.(rec.out,rec.right);if(rec.leaf)root.children[0].userData.setLeaves(leafNow({root,rec}))}if(onWall(rec.v)){hang(rec);root.children[0]?.userData.side?.((rec.u>wallOf(rec).mid?-1:1)*(rec.wall==='B'||rec.wall==='R'?1:-1));show1({root,rec});if(isSlat(rec.v))for(let t of items.values())if(onWall(t.rec.v)&&!isSlat(t.rec.v))position(t);root.position.set(rec.x,rec.y,rec.z);root.rotation.y=rec.deg*Math.PI/180;root.updateMatrixWorld(true);sunShape();follow(root.userData.uid);return}
if(products[rec.v.id].ceil){rec.y=roomH-rec.v.h/100-.002;delete rec.on}
root.position.set(rec.x,isLoose(rec.v)||rec.on?Math.max(.002,rec.y||0):.001,rec.z);root.rotation.y=rec.deg*Math.PI/180;root.updateMatrixWorld(true);follow(root.userData.uid)}
// ---- props rest on whatever is under them and travel with it
function follow(uid){let h=items.get(uid);if(!h)return
for(let t of items.values())if(t.rec.on===uid&&t!==h){let r=t.rec,p=new T.Vector3(...r.at).applyMatrix4(h.root.matrixWorld);r.x=p.x;r.y=p.y;r.z=p.z;r.deg=((h.rec.deg+r.da)%360+360)%360;position(t)}}
function tie(it){
let r=it.rec,h=items.get(r.on);if(!h){delete r.on;return}
h.root.updateMatrixWorld(true);r.at=h.root.worldToLocal(new T.Vector3(r.x,r.y,r.z)).toArray();r.da=r.deg-h.rec.deg;r.hs=[h.rec.v.w,h.rec.v.h,h.rec.v.d]
}
function around(it){
let skip=new Set([it.root]),more=true;while(more){more=false;for(let t of items.values())if(!skip.has(t.root)&&t.rec.on&&skip.has(items.get(t.rec.on)?.root)){skip.add(t.root);more=true}}
let glass=new Set((scene.userData.walls||[]).filter(q=>q.ghost).flatMap(q=>[q.face,q.top]))
return scene.children.filter(m=>m.visible&&!m.isLight&&!skip.has(m)&&!glass.has(m)&&!m.userData.person&&!m.userData.beam)
}
// ---- nothing may stand inside anything else (solid.js): pieces slide to the nearest free place, small things rest on what is below
function solidOf(it){let sig=JSON.stringify([it.rec.v,it.rec.s,it.rec.open,it.rec.leaf,it.rec.wall]),g=it.root.children[0];if(it.solid?.sig!==sig||it.solid.g!==g)it.solid={sig,g,k:columnsOf(it.root)};return it.solid.k}
// a door or a window needs the room that its leaves sweep through, however far they stand open just now
function sweepOf(it){
if(!isWindow(it.rec.v))return solidOf(it);let g=it.root.children[0],sig=JSON.stringify([it.rec.v,it.rec.out,it.rec.right,it.rec.wall,it.rec.u>wallOf(it.rec).mid]);if(!g?.userData.setOpen)return solidOf(it)
if(it.sweep?.sig!==sig||it.sweep.g!==g){let now=leafNow(it),all=new T.Group();for(let o of [0,.17,.34,.5,.67,.84,1]){g.userData.setOpen(o);all.add(g.clone(true))}g.userData.setLeaves(now);it.sweep={sig,g,k:columnsOf(all)}}
return it.sweep.k
}
const poseOf=it=>({x:it.root.position.x,y:it.root.position.y,z:it.root.position.z,deg:it.rec.deg})
const softFlat=v=>!!products[v.id].drape||!!products[v.id].ceil||isLoose(v)&&v.h<4,cushiony=v=>isProp(v)?products[v.id].group==='ผ้า':upholstered(v)||['bed','slat','draw','head','sofa','pouf'].includes(products[v.id].type)
function family(it){let out=new Set([it]),more=true;while(more){more=false;for(let t of items.values())if(!out.has(t)&&t.rec.on&&out.has(items.get(t.rec.on))){out.add(t);more=true}}return out}
function obstacles(it){let skip=family(it),flat=onWall(it.rec.v);return [...items.values()].filter(t=>!skip.has(t)&&!softFlat(t.rec.v)&&!(flat&&isSlat(t.rec.v))&&solidOf(t))}
// columns that may touch before it counts: cloth on cloth presses in a little, everything else not at all
const pressed=(a,b)=>cushiony(a.rec.v)&&cushiony(b.rec.v)?[5,.014]:[1,.006]
function meets(it,at,list){let k=sweepOf(it);return k?list.find(t=>{let [n,slack]=pressed(it,t),K=sweepOf(t),p=poseOf(t);return clash(k,at,K,p,n,slack)>=n||clash(K,p,k,at,n,slack)>=n}):null}
// everything that stands on a piece goes along with it and has to fit too
function blockedBy(it,at,list,crew){
let hit=meets(it,at,list);if(hit)return hit
let dx=at.x-it.root.position.x,dy=at.y-it.root.position.y,dz=at.z-it.root.position.z;for(let t of crew){let p=poseOf(t);if(hit=meets(t,{...p,x:p.x+dx,y:p.y+dy,z:p.z+dz},list))return hit}
}
// places around a point, the nearest first; then back towards the point as far as it stays free
function nearest(x,z,far,test){
if(test(x,z))return [x,z]
for(let d=.03;d<=far;d+=d<.36?.03:.06){let n=d<.1?8:16;for(let i=0;i<n;i++){let a=(i%2?-1:1)*Math.ceil(i/2)*2*Math.PI/n,c=Math.sin(a),s=Math.cos(a);if(!test(x+c*d,z+s*d))continue
let lo=Math.max(0,d-.06),hi=d;for(let k=0;k<4;k++){let m=(lo+hi)/2;test(x+c*m,z+s*m)?hi=m:lo=m}test(x+c*hi,z+s*hi);return [x+c*hi,z+s*hi]}}
return null
}
// the height at which a thing lies on what is under it, starting from the surface that was touched
function restOn(it,x,z,y0,list){
let k=solidOf(it),r=it.rec,t=r.deg*Math.PI/180,c=Math.cos(t),n=Math.sin(t),up=Math.min(.13,Math.max(.03,r.v.h/250)),y=y0,on=null,by=new Map()
for(let o of list){let K=solidOf(o),p=poseOf(o);if(Math.hypot(p.x-x,p.z-z)>3.4)continue;let give=pressed(it,o)[1]-.006,top=-9
for(let q of k.cells){let s=solidAt(K,p,x+q.x*c+q.z*n,z-q.x*n+q.z*c);if(!s)continue;for(let [,H] of s){let h=H+p.y;if(h<=y0+up)top=Math.max(top,h-q.s[0][0]-give)}}
if(top>-9){by.set(o,top);if(top>y)y=top}}
for(let [o,top] of by)if(top>y-.015&&(!on||top>by.get(on)))on=o
return {y:y+.0005,on:y>.008?on?.uid:undefined}
}
const flatTop=v=>{let m=products[v.id].make;return !cushiony(v)&&!onWall(v)&&!isProp(v)&&!(m&&(m.f==='play'||m.f==='pet'||m.f==='slope'||m.f==='chair'||m.soil||/^(rail|frame|tree|ladder|rungs|trellis|arch|house|lounger)$/.test(m.kind)||m.f==='crate'&&!m.lid))}
// put a piece as close to a place as nothing else allows; false when there is no room at all
function fit(it,x,z,far=2.2){
let r=it.rec,k=solidOf(it),v=r.v;if(!k||softFlat(v))return true
let list=obstacles(it),crew=[...family(it)].filter(t=>t!==it&&!softFlat(t.rec.v)&&solidOf(t))
if(onWall(v)){
if(isSlat(v))return true
let u0=r.u,y0=r.y,door=isDoor(v),ok=(u,y)=>{r.u=u;if(!door)r.y=y;hang(r);return !meets(it,r,list)}
let got=nearest(u0,y0,2.6,(u,y)=>door&&Math.abs(y-y0)>.001?false:ok(u,y));if(!got){r.u=u0;r.y=y0;hang(r)}return !!got
}
if(isLoose(v)&&!products[v.id].solid&&!(products[v.id].floor&&!r.src)){
let y0=r.y||0,put=(X,Z)=>{bound(r,X,Z);let q=restOn(it,r.x,r.z,y0,list);if(blockedBy(it,{x:r.x,y:q.y,z:r.z,deg:r.deg},list,crew))return false;if(y0>.05&&q.y<y0-.14)return false;r.y=q.y;if(q.on)r.on=q.on;else delete r.on;return true}
return !!nearest(x,z,Math.min(far,.7),put)
}
// a small piece dropped on a table or cabinet stands on it
let floorY=isLoose(v)?.002:.001,under=!isLoose(v)&&!cushiony(v)&&v.h<=110&&list.filter(t=>flatTop(t.rec.v)&&!t.rec.on&&v.w*v.d<t.rec.v.w*t.rec.v.d*.8&&solidAt(solidOf(t),poseOf(t),x,z)).sort((a,b)=>b.rec.v.h-a.rec.v.h)[0]
bound(r,x,z)
if(under){let K=solidOf(under),p=poseOf(under),top=K.box.max.y+p.y,t=r.deg*Math.PI/180,c=Math.cos(t),n=Math.sin(t),held=0;for(let q of k.cells){let s=solidAt(K,p,r.x+q.x*c+q.z*n,r.z-q.x*n+q.z*c);if(s&&s.at(-1)[1]+p.y>top-.02)held++}
if(held>k.cells.length*.75&&top+v.h/100<roomH&&!blockedBy(it,{x:r.x,y:top+.0005,z:r.z,deg:r.deg},list.filter(t=>t!==under),crew)){r.y=top+.0005;r.on=under.uid;return true}}
delete r.on;delete r.at;delete r.da;delete r.hs;if(!isLoose(v))delete r.y
return !!nearest(x,z,far,(X,Z)=>{bound(r,X,Z);return !blockedBy(it,{x:r.x,y:floorY,z:r.z,deg:r.deg},list,crew)})
}
// whatever already stands inside something else is moved out: the smaller piece gives way
let ready=false
function untangle(only,some){
let size=t=>t.rec.v.w*t.rec.v.d,all=[...some||items.values()].filter(t=>!softFlat(t.rec.v)&&solidOf(t)),floorOnes=all.filter(t=>!onWall(t.rec.v)&&!(isLoose(t.rec.v)&&t.rec.on)).sort((a,b)=>size(a)-size(b)),small=all.filter(t=>isLoose(t.rec.v)&&t.rec.on).sort((a,b)=>(a.rec.y||0)-(b.rec.y||0)),moved=0
for(let it of floorOnes){if(it===only||some)continue;let list=obstacles(it);if(!meets(it,poseOf(it),list))continue;let old={...it.rec};if(it.rec.on?!fit(it,it.rec.x,it.rec.z):!fit(it,it.rec.x,it.rec.z,3)){Object.assign(it.rec,old);continue}if(it.rec.on)tie(it);position(it);moved++}
for(let it of small){let h=items.get(it.rec.on);if(!h)continue;let list=obstacles(it);if(!meets(it,poseOf(it),list))continue;let old={...it.rec};if(!fit(it,it.rec.x,it.rec.z)){Object.assign(it.rec,old);continue}tie(it);position(it);moved++}
return moved
}
function touch(caster,list){
for(let h of caster.intersectObjects(list,true)){let m=h.object;if(!m.visible||m.userData.beam||m.userData.view||!h.face)continue
let n=h.face.normal.clone().transformDirection(m.matrixWorld);if(n.dot(caster.ray.direction)>0)n.negate();while(m&&!m.userData.uid)m=m.parent
return {p:h.point,n,uid:m?.userData.uid}}
}
function land(it,top,list=around(it)){
let r=it.rec,h=touch(new T.Raycaster(new T.Vector3(r.x,top,r.z),new T.Vector3(0,-1,0)),list);r.y=h?Math.max(0,h.p.y):0;if(h?.uid)r.on=h.uid;else delete r.on
}
// drop a prop where the pointer touches: table top, bed, shelf, window sill or floor
function lay(it,e){
let r=it.rec,list=around(it),c=ray(e),h=products[r.v.id].floor&&!r.src?null:touch(c,list),y=null,x,z
if(h){x=h.p.x;z=h.p.z;if(h.n.y>.5&&h.p.y<roomH-.15)y=h.p.y;else{x-=h.n.x*.1;z-=h.n.z*.1}}
else{let p=c.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());if(!p)return;x=p.x;z=p.z;y=0}
bound(r,x,z)
if(products[r.v.id].floor&&!r.src){r.y=.004;delete r.on}
else if(y!==null&&Math.hypot(r.x-x,r.z-z)<.002){r.y=y;if(h?.uid)r.on=h.uid;else delete r.on}
else land(it,(y??(h?.uid&&onWall(items.get(h.uid).rec.v)?h.p.y:roomH-.25))+.06,list)
tie(it)
}
// the sample bedroom has its shadows painted into the surfaces. When something leaves its place, the dark mark under it
// is covered with the surface's own colours, carried across row by row from either side so wood grain stays straight
let healed=new Map(),pixelsOf=new Map()
function readPixel(m,uv){
let t=m.map;if(!t?.image)return null
let d=pixelsOf.get(t);if(!d){let c=document.createElement('canvas');c.width=t.image.width;c.height=t.image.height;let x=c.getContext('2d',{willReadFrequently:true});x.drawImage(t.image,0,0);d=x.getImageData(0,0,c.width,c.height);pixelsOf.set(t,d)}
let u=((uv.x%1)+1)%1,v=((uv.y%1)+1)%1;if(t.flipY)v=1-v
let i=(Math.min(d.height-1,v*d.height|0)*d.width+Math.min(d.width-1,u*d.width|0))*4;return [d.data[i],d.data[i+1],d.data[i+2]]
}
function heal(name,h){
let pose=hostPose[h.uid],t=things.get(name),v=h.rec.v,k=[v.w/pose.w,v.h/pose.h,v.d/pose.d],turn=new T.Matrix4().makeRotationY(-pose.deg*Math.PI/180),body=h.root.children[0],mat0=null
let toLocal=(x,y,z)=>new T.Vector3(x-pose.x,y-(pose.y||0),z-pose.z).applyMatrix4(turn).multiply(new T.Vector3(...k))
h.root.updateMatrixWorld(true)
let probe=(x,z)=>{let o=toLocal(x,t.c.y+.012,z).applyMatrix4(h.root.matrixWorld),r=new T.Raycaster(o,new T.Vector3(0,-1,0),0,.03),q=r.intersectObject(body,true)[0];if(!q?.uv)return null;let c=readPixel(q.object.material,q.uv);if(c)mat0=q.object.material;return c}
let X=t.s.x/2+.035,Z=t.s.z/2+.035,rows=56,cols=48,c=document.createElement('canvas');c.width=cols;c.height=rows;let g=c.getContext('2d'),img=g.createImageData(cols,rows),any=false
for(let j=0;j<rows;j++){
let z=t.c.z+Z*(2*(j+.5)/rows-1),side=s=>{let sum=null,n=0;for(let e of [0,.012,.024]){let q=probe(t.c.x+s*(X+e),z);if(q){sum=sum?sum.map((a,i)=>a+q[i]):q.slice();n++}}return sum&&sum.map(a=>a/n)},L=side(-1),R=side(1);L=L||R;R=R||L
for(let i=0;i<cols;i++){let f=i/(cols-1),e=(j*cols+i)*4;if(!L){img.data[e+3]=0;continue}any=true
let edge=Math.min(1,Math.min(j,rows-1-j)/5,(Math.min(i,cols-1-i)+1)/3);for(let q=0;q<3;q++)img.data[e+q]=L[q]*(1-f)+R[q]*f+(Math.sin(j*12.9+i*.7)*1.6);img.data[e+3]=255*edge}
}
if(!any||!mat0)return null
g.putImageData(img,0,0);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
let geo=new T.BufferGeometry(),P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>toLocal(t.c.x+a*X,t.c.y+.0018,t.c.z+b*Z))
geo.setFromPoints(P);geo.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));geo.setIndex([0,2,1,0,3,2]);geo.computeVertexNormals();owned.push(geo,tex)
let m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,color:mat0.color,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));owned.push(m.material);m.userData.beam=true;h.root.add(m);return m
}
// shadows and lamp light for whatever is no longer where the picture was painted
let fx=scene.userData.fx={occ:[],lamps:[],gain:bed?1:.42}
const lampKinds={tablelamp:[.72,1],floorlamp:[.9,1.25],candle:[1.1,.22]}
function followLight(atHome){
fx.occ=[];fx.lamps=[];fx.clothOcc=[];fx.clothLamps=[];fx.wallOcc=bed?[{x:-2.57,y:1.59,z:1.59,hx:.03,hy:.575,hz:.43,a:0,reach:.09,dark:.5}]:[];fx.wallLamps=[]
let soft=['Kumo','Lounge'].map(k=>items.get(k)?.rec).filter(Boolean),byCloth=(x,z)=>Math.min(9,...soft.map(q=>Math.hypot(q.x-x,q.z-z)))
for(let it of items.values()){
let r=it.rec,v=r.v,p=products[v.id],home=bed&&!r.added&&atHome(it.uid),w=v.w/200,d=v.d/200,h=v.h/100,a=r.deg*Math.PI/180,y=onWall(v)||isLoose(v)?r.y||0:0
dressPower(it);dressLaundry(it);let lamp=it.rec.power===0?null:p.lamp||lampKinds[p.prop]||(p.type==='wall'&&styleOf(v)==='Akari'&&!v.opt?[.55,.8]:null)
if(lamp&&(!home||soft.length)){let t=items.get(r.on),host=t&&!onWall(t.rec.v)&&y>.15?{x:t.rec.x,z:t.rec.z,hx:t.rec.v.w/200,hz:t.rec.v.d/200,a:t.rec.deg*Math.PI/180,top:y}:null,off=p.type==='wall'&&styleOf(v)==='Akari'?.06:0,L={x:r.x+Math.sin(a)*off,y:y+h*lamp[0],z:r.z+Math.cos(a)*off,power:lamp[1],host};fx.clothLamps.push(L);fx.wallLamps.push(L);if(!home)fx.lamps.push(L)}
if(bed&&it.uid==='shelf')for(let q of [-.66,0,.66])(home?[fx.wallLamps]:[fx.wallLamps,fx.lamps]).forEach(l=>l.push({x:r.x+Math.cos(a)*w*q+Math.sin(a)*d*.2,y:(r.y||0)+h*.80,z:r.z-Math.sin(a)*w*q+Math.cos(a)*d*.2,power:.42,host:{x:0,z:0,hx:-1,hz:0,a:0,top:0}}))
let painted=home||bed&&things.has(it.uid)&&!r.added&&atHome(it.uid,1);if(!bed&&(isLoose(v)&&v.w*v.d<900||onWall(v))||it.uid==='window0'||isWindow(v)||isSlat(v)||v.h<3||p.drape&&!r.src)continue
let key=p.prop||'',type=p.type,slab=!r.src&&['desk','table','bench'].includes(type)&&it.uid!=='tea'||it.uid==='shelf',thin=/plant|lamp|flowers/i.test(key)||it.uid==='plant'?.42:1,round=thin<1||/^(mug|glass|plates|teapot|fruit|candle|basket|rug)$/.test(key)||['Lounge','tea','chair'].includes(it.uid),size=Math.min(Math.max(w,d)*2*thin,h)
let o={x:r.x,z:r.z,y:y+h/2,hx:w*thin,hy:h/2,hz:d*thin,a,round,reach:Math.min(.46,.07+size*.55),dark:it.uid==='chair'?.45:.74}
if(slab){o.hy=.035;o.y=y+h-.035;o.reach=.34;o.dark=.5}
if(it.uid==='shelf'){o.y=y+h*.829;o.hy=.03;o.reach=.12;o.dark=.25}
if(it.uid==='tea'){o.hx*=.6;o.hz*=.6}
if(!bed)o.dark*=.62
if(!painted)fx.occ.push(o)
else if(it.uid==='Lounge')fx.occ.push({...o,y:.1,hy:.1,hx:o.hx*.86,hz:o.hz*.86,reach:.12,dark:.7})
let gap=Math.min(o.x+2.6-Math.min(o.hx,o.hz),o.z+2.6-Math.min(o.hx,o.hz))
if(bed&&gap<.5&&!(items.get(r.on)?.uid==='Ito'&&y<2.4))fx.wallOcc.push({...o,reach:Math.min(o.reach,isLoose(v)?.16:.30),dark:o.dark*(isLoose(v)?.6:.8)})
if(!['Kumo','Lounge'].includes(it.uid)&&byCloth(o.x,o.z)<2.2){let q={...o};if(it.uid==='throw')Object.assign(q,{reach:.09,dark:.45});else if(['pillow','cushion'].includes(p.prop))Object.assign(q,{reach:.16,dark:.7});fx.clothOcc.push(q)}
}
let near=o=>o.hx*o.hz,wide=o=>o.hy*(o.hx+o.hz);fx.wallOcc.sort((p,q)=>wide(q)-wide(p));fx.occ.sort((p,q)=>near(q)-near(p));fx.clothOcc.sort((p,q)=>byCloth(p.x,p.z)-byCloth(q.x,q.z))
}
// the backs of the bookcase and the headboard were never painted; they get a board with the grain of a painted side
const boards=new Map()
// picture corners (low left, low right, high right, high left) of a four-point side panel, between two heights
function panelUv(name,first,lo,hi){
let g=meshes.QuietHours.find(q=>q.tag===name).g.attributes,V=[0,1,2,3].map(k=>first+k).map(v=>({y:g.position.getY(v),s:g.position.getX(v)+g.position.getZ(v),u:[g.uv.getX(v),g.uv.getY(v)]})),side=V.reduce((a,v)=>a+v.s,0)/4,at=(right,y)=>{let c=V.filter(v=>v.s>side===right).sort((a,b)=>a.y-b.y),f=(y-c[0].y)/(c[1].y-c[0].y);return [0,1].map(k=>c[0].u[k]*(1-f)+c[1].u[k]*f)}
return [at(false,lo),at(true,lo),at(true,hi),at(false,hi)]
}
function backBoards(atPose){
for(let [id,first,lo,hi,n,W0,H0] of [['Ito',32,.02,2.52,3,1.51,2.545]]){
let h=items.get(id),b=boards.get(id),show=!!h&&!atPose(id);if(!show){if(b)b.visible=false;continue}
if(!b||b.parent!==h.root){
let q=panelUv(id,first,lo,hi),m0=meshes.QuietHours[0].baked,y0=0,P=[],V=[],I=[]
for(let i=0;i<n;i++){let x0=-W0/2+W0*i/n,x1=-W0/2+W0*(i+1)/n,f=i%2;P.push(x1,y0,0,x0,y0,0,x0,y0+H0,0,x1,y0+H0,0);let [A,B,C,D]=q,e=f?[B,A,D,C]:[A,B,C,D];V.push(...e.flat());I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setIndex(I);g.computeVertexNormals();owned.push(g)
b=new T.Mesh(g,m0);let pose=hostPose[id];b.position.z=-pose.d/200-.012;b.userData.beam=true;h.root.add(b);boards.set(id,b)}
b.visible=true;let t;h.root.children[0].traverse(k=>{if(!t&&k.isMesh&&k.material?.tinted)t=k.material});b.material=t||meshes.QuietHours[0].baked
b.scale.set(h.rec.v.w/hostPose[id].w,h.rec.v.h/hostPose[id].h,1)
}
}
function healMarks(){
if(!renderer)return
if(!bed)return followLight()
let atPose=id=>{let it=items.get(id),p=hostPose[id];return !!it&&!!p&&Math.hypot(it.rec.x-p.x,it.rec.z-p.z)<.03&&(it.rec.deg-p.deg)%360===0}
let atHome=(id,host)=>{
if(!things.has(id))return atPose(id)
let it=items.get(id),w=sample.find(q=>q[0]===id),c=things.get(id).c;if(!it||it.rec.s&&it.rec.s<.98)return false
if(!host)return Math.hypot(it.rec.x-c.x,it.rec.z-c.z)<.03&&Math.abs(it.rec.y-c.y)<.03
let pose=hostPose[w[1]],h=items.get(w[1]);if(!h||it.rec.on!==h.uid||!it.rec.at)return false
let v=h.rec.v,a=new T.Vector3(c.x-pose.x,0,c.z-pose.z).applyMatrix4(new T.Matrix4().makeRotationY(-pose.deg*Math.PI/180));return Math.hypot(a.x*v.w/pose.w-it.rec.at[0],a.z*v.d/pose.d-it.rec.at[2])<.03
}
paintShadows(meshes.QuietHours[0].baked.map,(id,host)=>atHome(id,host)&&(id!=='lamp'||atPose('Hana')))
backBoards(atPose)
followLight((id,near)=>things.has(id)?atHome(id,near?sample.find(q=>q[0]===id)[1]:0)&&(near?true:(()=>{let w=sample.find(q=>q[0]===id);return !w[1]||w[1]==='window0'||atPose(w[1])})()):atPose(id)||!hostPose[id])
for(let w of sample){let h=items.get(w[1]);if(!h||!things.has(w[0])||w[1]!=='tea')continue
let it=items.get(w[0]),pose=hostPose[w[1]],v=h.rec.v,home=false
if(it&&it.rec.on===h.uid&&it.rec.at){let c=things.get(w[0]).c,a=new T.Vector3(c.x-pose.x,c.y,c.z-pose.z).applyMatrix4(new T.Matrix4().makeRotationY(-pose.deg*Math.PI/180));home=Math.hypot(a.x*v.w/pose.w-it.rec.at[0],a.z*v.d/pose.d-it.rec.at[2])<.03}
let old=healed.get(w[0]);if(home){if(old)old.visible=false;continue}
if(old===undefined||old&&old.parent!==h.root){old=heal(w[0],h);healed.set(w[0],old)}
if(old)old.visible=true}
}
function drape(it){
let r=it.rec;if(!products[r.v.id].drape)return
if(r.src){ // the sample throw: lift every point that lies under a fold of the bed cover
let h=items.get(r.on),K=h&&cushiony(h.rec.v)&&solidOf(h);if(!K)return;let p=poseOf(h),v=new T.Vector3();it.root.updateMatrixWorld(true)
it.root.traverse(m=>{if(!m.isMesh||m.userData.beam)return;if(!it.cloth?.has(m)){let g=m.geometry.clone();owned.push(g);m.geometry=g;(it.cloth??=new Map()).set(m,g.attributes.position.array.slice())}
let a=m.geometry.attributes.position,from=it.cloth.get(m),inv=m.matrixWorld.clone().invert(),I=m.geometry.index?.array,used=I?new Set(I):null
for(let i=0;i<a.count;i++){if(used&&!used.has(i))continue;v.set(from[i*3],from[i*3+1],from[i*3+2]).applyMatrix4(m.matrixWorld);let top=-9;for(let x=-.05;x<.06;x+=.025)for(let z=-.05;z<.06;z+=.025){let s=solidAt(K,p,v.x+x,v.z+z);if(s){let H=s.at(-1)[1]+p.y-Math.hypot(x,z)*.35;if(H<v.y+.14)top=Math.max(top,H)}}
if(top+.008>v.y)v.y=top+.008;v.applyMatrix4(inv);a.setXYZ(i,v.x,v.y,v.z)}a.needsUpdate=true})
return}
it.root.updateMatrixWorld(true);let group=it.root.children[0],m=group.children[0],g=drapeOver(it.root,r.v,items.get(r.on)?.root,-r.y+.004)
owned.push(g);group.scale.set(1,1,1);m.geometry=g;if(renderer)m.layers.enable(5)
}
for(let [uid,list] of Object.entries(groups)){
let f=list.find(m=>m.userData.stock),def=defs[uid],base,x,z,deg=0,group=new T.Group()
if(def){
let [id,X,Z,w,d,h,rot,label]=def;x=X;z=Z;deg=rot||0;base={...products[id],w,d,h,kind:label||products[id].kind};hostPose[uid]={x,z,deg,w,h,d}
}else{
if(!f)continue
x=f.position.x;z=f.position.z;base=products[f.userData.stock-1];hostPose[uid]={x,z,deg,w:base.w,h:base.h,d:base.d}
}
group.position.set(x,0,z);group.rotation.y=deg*Math.PI/180;scene.add(group)
for(let m of list)group.attach(m)
scene.remove(group);group.position.set(0,0,0);group.rotation.y=0
let rec=data[uid]||{x,z,deg,v:base};if(custom&&data[uid])bound(rec,rec.x,rec.z)
if(def){group.userData.base=base;bakedStyle(group,rec.v,base)}
else if(data[uid]&&!rec.removed&&JSON.stringify(rec.v)!==JSON.stringify(base)){
group.remove(f);let fresh=furniture(rec.v);fresh.scale.multiply(f.scale);group.add(fresh)
}
put(uid,rec,group)
}
let beams=[]
// in a room with several walls the sun must not shine through the ones without a window: a hidden copy with holes blocks it
let blocks=null
function blockSun(){
if(!renderer||!shape?.cut)return
let P=[],I=[],e=.04
for(let w of walls)if(w.k==='B'||w.k==='L'){let holes=[...items.values()].filter(t=>isWindow(t.rec.v)&&wallOf(t.rec)===w).map(t=>[t.rec.u-t.rec.v.w/200-e,t.rec.y-e,t.rec.u+t.rec.v.w/200+e,t.rec.y+t.rec.v.h/100+e]),cut=(lo,hi,i)=>[lo,hi,...holes.flatMap(h=>[h[i],h[i+2]]).filter(q=>q>lo&&q<hi)].sort((a,b)=>a-b),us=cut(w.a,w.b,0),ys=cut(0,roomH,1),p=w.p-.05
for(let i=0;i<us.length-1;i++)for(let j=0;j<ys.length-1;j++){let u=(us[i]+us[i+1])/2,y=(ys[j]+ys[j+1])/2;if(us[i+1]-us[i]<1e-4||ys[j+1]-ys[j]<1e-4||holes.some(h=>u>h[0]&&u<h[2]&&y>h[1]&&y<h[3]))continue
let n=P.length/3;for(let [a,b] of [[us[i],ys[j]],[us[i+1],ys[j]],[us[i+1],ys[j+1]],[us[i],ys[j+1]]])w.k==='B'?P.push(a,b,p):P.push(p,b,a);I.push(n,n+1,n+2,n,n+2,n+3)}}
if(!blocks){blocks=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide}));blocks.layers.set(5);blocks.frustumCulled=false;blocks.userData.beam=true;owned.push(blocks.geometry,blocks.material);scene.add(blocks)}
blocks.geometry.setAttribute('position',new T.Float32BufferAttribute(P,3));blocks.geometry.setIndex(I)
}
function sunShape(){for(let b of beams)b.userData.shape();blockSun()}
function lightOf(it){
let r=it.rec,unit=it.root.children[0].userData,k=Math.max(r.open??restOpen(r.v),unit.clear||0),g=unit.opening(Math.max(.02,k)),soft=k<.02?0:Math.min(1,k*1.6)
if(r.wall==='F'||r.wall==='R'||it.where?.kind==='room')soft=0 // the sun stands behind the left and the back wall, and never in another room
return {hide:!it.root.visible,left:r.wall!=='B',u:r.u,y:r.y+g.cy,hw:g.hw,hh:g.hh,plane:wallOf(r).p+.02,open:soft,door:isDoor(r.v)||it.where?.kind==='room'}
}
// daylight through sides without a wall
let airy=custom?shape.walls.filter(w=>!isWall(mode,w)).map(w=>({hide:false,left:w.k==='L',u:(w.a+w.b)/2,y:roomH/2,hw:Math.max(.02,(w.b-w.a)/2-.03),hh:roomH/2-.03,plane:w.p+.02,open:1,door:true})):[]
function addBeam(it){if(!renderer)return;let b=sunBeam(()=>lightOf(it));it.beam=b;b.userData.shape();beams.push(b);scene.add(b)}
scene.userData.sun=renderer&&{W,D,beams,windows:()=>[...[...items.values()].filter(t=>isWindow(t.rec.v)).map(lightOf),...airy]}
if(firstWindow){
let r=data.window0||firstWindow
put('window0',r);let it=items.get('window0'),W0=firstWindow;hostPose.window0={x:wallX+W0.v.d/200,y:W0.y,z:W0.u,deg:90,w:W0.v.w,h:W0.v.h,d:W0.v.d}
if(it&&r.v.w===firstWindow.v.w&&r.v.h===firstWindow.v.h){let old=firstWindow.v
for(let m of [...extras.children]){let [a,b,c]=m.userData.shift,holder=new T.Group();holder.rotation.y=-Math.PI/2;m.position.set(c,b,a);holder.add(m);holder.position.z=-old.d/200;it.root.add(holder);m.layers.enable(5)}}
}
for(let [id,r] of Object.entries(data))if(r.added){if(custom&&!onWall(r.v))bound(r,r.x,r.z);put(id,r)}
for(let it of items.values())if(isWindow(it.rec.v))addBeam(it)
for(let it of [...items.values()])if(!it.rec.src)unpackSample(it)
if(mini&&landed?.room===mode.id){ // a piece that was carried over from the room next door finds its place first
let it=items.get(landed.uid);landed=null
if(it){let r=it.rec;if(isLoose(r.v)&&!products[r.v.id].floor)land(it,(r.y||0)+.06);if(!fit(it,r.x,r.z,Math.hypot(W,D)))notify('ห้องนี้แน่นมาก ย้ายของบางชิ้นออกก่อน');if(r.on)tie(it);position(it);data[it.uid]=r;persist(key,data)}}
untangle();ready=true
for(let w of sample)if(!w[1]&&things.has(w[0])&&!items.has(w[0])&&!data[w[0]]){let c=things.get(w[0]).c;put(w[0],{x:c.x,y:Math.max(0,c.y),z:c.z,deg:0,src:w[0],s:1,v:thingBase(w[0],w[2],w[3])})}
// things that were moved off furniture which has since been taken away
for(let [id,r] of Object.entries(data)){if(r.src?.includes('/')){delete data[id];continue}if((r.src||r.home)&&!r.added&&!r.removed&&!items.has(id))put(id,r)}
for(let it of items.values())if(isLoose(it.rec.v)&&it.rec.on){let r=it.rec,h=items.get(r.on),v=h?.rec.v
if(!h){land(it,(r.y||0)+.05);tie(it);position(it)}
else if(r.hs&&(r.hs[0]!==v.w||r.hs[1]!==v.h||r.hs[2]!==v.d)){r.at=[r.at[0]*v.w/r.hs[0],r.at[1]*v.h/r.hs[1],r.at[2]*v.d/r.hs[2]];follow(r.on);land(it,r.y+.12);tie(it);position(it)}}
for(let it of items.values())if(isLoose(it.rec.v))drape(it)
healMarks()
scene.userData.edited=!!Object.keys(data).length;scene.userData.changes=data
for(let [b,p] of pins){let id=(bed?['Kumo','Aki','Ito','Hana']:['stock0','stock1','livingRight','stock3']).find(k=>items.get(k)?.rec.v.name===b.getAttribute('aria-label').split(' ').pop()||data[k]?.v.name===b.getAttribute('aria-label').split(' ').pop())
if(id&&data[id]){let r=data[id];if(r.removed)b.remove();else p.set(r.x,r.v.h/180,r.z)}}
scene.userData.items=items;scene.userData.cam=mini?cam:null;blockSun()
if(mini&&!custom)sampleWalls()
// the sample rooms were modelled with two walls: sort everything that belongs to those by side, and add plain ones opposite
function sampleWalls(){
let sides={B:[],L:[],F:[],R:[]},x0=wallX+.02,z0=-D/2+.2,H=bed?2.88:3.1,twins=[]
for(let m of [...scene.children])if(m.isMesh&&(m.name==='Architecture'||m.userData.piece==='Architecture')&&m.geometry.index){
for(let [k,test] of [['B',(x,y,z)=>z<z0-.1&&y>.01],['L',(x,y,z)=>x<x0+.08&&y>.01]]){let had=scene.children.length;splitPart(m,test,'wall'+k,owned);if(scene.children.length>had){let n=scene.children.at(-1);n.receiveShadow=m.receiveShadow;sides[k].push(n);twins.push([n,m])}}}
let b=new T.Box3();for(let m of scene.children){if(!m.isMesh||m.userData.beam||m.userData.resident||m.userData.uid||/^wall/.test(m.userData.piece||'')||m.name==='Architecture'||m.userData.piece==='Architecture')continue
b.makeEmpty();usedBox(m,(m.updateMatrixWorld(true),m.matrixWorld),b);if(b.max.y<.05)continue;if(b.max.x<=x0+.06)sides.L.push(m);else if(b.max.z<=z0+.1)sides.B.push(m)}
let t=.12,paint=mat('#eee4d2'),foot=mat(bed?'#3a322d':'#d6c1a2'),add=(k,w,h,d,x,y,z,m)=>{let q=new T.Mesh(new T.BoxGeometry(w,h,d),m);owned.push(q.geometry);q.position.set(x,y,z);q.receiveShadow=!bed;q.visible=false;scene.add(q);sides[k].push(q)}
if(bed){let c=document.createElement('canvas');c.width=8;c.height=256;let g=c.getContext('2d'),f=g.createLinearGradient(0,0,0,256);f.addColorStop(0,'#756a62');f.addColorStop(.6,'#665b54');f.addColorStop(1,'#4d443e');g.fillStyle=f;g.fillRect(0,0,8,256);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;owned.push(tex);paint=new T.MeshBasicMaterial({map:tex});owned.push(paint);if(!renderer){let u=document.createElement('canvas');u.width=8;u.height=256;let q=u.getContext('2d');q.translate(0,256);q.scale(1,-1);q.drawImage(c,0,0);paint.pixels=q.getImageData(0,0,8,256)}}
let cap=mat(bed?'#8d8076':'#f3ead9')
add('F',W+2*t,H,t,0,H/2,D/2+t/2,paint);add('F',W,.1,.02,0,.05,D/2-.01,foot);add('F',W+2*t,.02,t,0,H+.01,D/2+t/2,cap)
add('R',t,H,D,W/2+t/2,H/2,0,paint);add('R',.02,.1,D,W/2-.01,.05,0,foot);add('R',t,.02,D,W/2+t/2,H+.01,0,cap)
scene.userData.ghosts=(az,el)=>{for(let [n,m] of twins)n.material=m.material;for(let k in sides){let on=wallFaces(k,az,el);for(let m of sides[k])if(m.visible!==on){m.visible=on;scene.backdrop=null}}scene.userData.hung(az,el)}
}
let ro,side,active,drag,prior,ghost,apiState={moving:false}
// to: how far each leaf is to stand open. It is kept with the room, and the other side of a joined door is told
function turnLeaves(it,to){
let from=it.root.children[0].userData.leafAt(),t0=performance.now(),run=it.run=(it.run||0)+1;keepAjar(it.rec,to);it.aim=to
data[it.uid]=it.rec;persist(key,data);tellTwin(it.rec,true)
let step=t=>{if(it.run!==run||!it.root.parent)return
let k=Math.max(0,Math.min(1,(t-t0)/1100)),q=k<1?from.map((n,i)=>n+(to[i]-n)*k*k*(3-2*k)):to;keepAjar(it.rec,q);it.root.children[0].userData.setLeaves(q);it.beam?.userData.shape();scene.backdrop=null
if(k<1)requestAnimationFrame(step);else it.aim=null
refresh()}
requestAnimationFrame(step)
}
const openWindow=(it,to)=>turnLeaves(it,it.root.children[0].userData.leafAt().map(()=>to))
// somebody comes through: the door stands wide open for a while, and goes back to how the customer left it. Nothing is saved
scene.userData.swingDoor=(it,to)=>{let home=leafNow(it),shut=Math.min(...home)<.75,unit=()=>it.root.children[0].userData,go=goal=>{let from=unit().leafAt(),t0=performance.now(),run=it.run=(it.run||0)+1;it.aim=goal;let step=t=>{if(it.run!==run||!it.root.parent)return;let k=Math.min(1,Math.max(0,(t-t0)/900));unit().setLeaves(from.map((n,i)=>n+(goal[i]-n)*k*k*(3-2*k)));scene.backdrop=null;refresh();if(k<1)requestAnimationFrame(step);else it.aim=null};requestAnimationFrame(step)}
if(shut)go(home.map(()=>to));return ()=>{if(shut&&leafNow(it).join()===home.join())go(home)}}
scene.userData.stands=(x,z)=>[...items.values()].some(t=>{let r=t.rec,v=r.v;if(onWall(v)||r.on||(r.y||0)>.1||v.h<=4||products[v.id].drape)return false;let a=-r.deg*Math.PI/180,c=Math.cos(a),n=Math.sin(a),dx=x-r.x,dz=z-r.z;return Math.abs(dx*c+dz*n)<v.w/200+.16&&Math.abs(-dx*n+dz*c)<v.d/200+.16})
// clicked during the walk-through: that leaf opens or closes, the others stay as they are
scene.userData.turnLeaf=(it,i)=>{let l=it.aim||it.root.children[0].userData.leafAt();turnLeaves(it,l.map((k,n)=>n===i?k>.05?0:1:k))}
function clean(){scene.userData.sun=null;beams.forEach(b=>b.geometry.dispose());ro?.disconnect();side?.remove();ghost?.remove();owned.forEach(g=>g.dispose());if(studio===apiState)studio=null}
if(!mini)return clean
studio=apiState
let wheel=$('wheel'),host=$('intro'),range=$('orbit'),aimed=corners.reduce((a,b)=>Math.abs(((b-azimuth)%360+540)%360-180)<Math.abs(((a-azimuth)%360+540)%360-180)?b:a);azimuth=aimed
// look straight at the wall from inside the room: a spot is free when nothing stands or hangs in front of it
function byChoice(first){return [...walls].sort((a,b)=>ghostly(a)-ghostly(b)||(a.k===first?0:1)-(b.k===first?0:1)||b.len-a.len)}
function findSpot(r){
let roots=[...scene.children].filter(m=>m.visible&&!m.isLight&&!m.isSprite&&m!==scene.userData.person?.root),low=r.y,w=r.v.w/200-.02,h=r.v.h/100,t=new T.Raycaster(),slat=isSlat(r.v)
let clear=(wall,u,y,count)=>{let hits=0;for(let [a,b] of slat?[[0,.6],[-1,.75],[1,.75]]:[[0,.5],[-1,1],[1,0],[1,1],[-1,0]]){
let q=u+a*w,z=y+h*Math.min(.97,Math.max(.03,b));let n=wallWay[wall.k];t.set(alongX(wall.k)?new T.Vector3(q,z,wall.p+n[1]*.7):new T.Vector3(wall.p+n[0]*.7,z,q),new T.Vector3(-n[0],0,-n[1]));t.far=.7-.045
if(t.intersectObjects(roots,true).some(k=>!k.object.userData.beam&&k.object.visible)){if(!count)return false;hits++}}return count?hits:true}
// first a place that can be seen, not one behind a wall of the next room
let home=scene.userData.suite,seen=(wall,u,y)=>{if(!home?.list.length)return true;let n=wallWay[wall.k],p=new T.Vector3(alongX(wall.k)?u:wall.p+n[0]*.05,y+h/2,alongX(wall.k)?wall.p+n[1]*.05:u);cam.updateMatrixWorld();t.setFromCamera(p.clone().project(cam),cam);return home.wallFar(t.ray)>=t.ray.origin.distanceTo(p)}
for(let sight of home?.list.length?[1,0]:[0])for(let up of slat||isDoor(r.v)?[0]:[0,.3,-.3,.6])for(let wall of byChoice('B'))for(let k=0;k<=30;k++){let u=wall.mid+(k%2?-1:1)*Math.ceil(k/2)*.17,y=low+up;if(Math.abs(u-wall.mid)+r.v.w/200>wall.len/2-.03||y<0||y+h>roomH-.05)continue
if([...items.values()].some(t=>onWall(t.rec.v)&&(slat?isSlat(t.rec.v):!isSlat(t.rec.v))&&wallOf(t.rec)===wall&&Math.abs(t.rec.u-u)<(t.rec.v.w+r.v.w)/200+(slat?-.01:.06)&&t.rec.y<y+h+.15&&t.rec.y+t.rec.v.h/100>y-.15))continue
if((!sight||seen(wall,u,y))&&clear(wall,u,y)){r.wall=wall.k;r.line=wall.p;r.u=u;r.y=y;return}}
if(isDoor(r.v)){ // no free stretch: take the place that gets in the way of the least, never on top of another door or window
let best=null;for(let wall of byChoice('B'))for(let k=0;k<=40;k++){let u=wall.mid+(k%2?-1:1)*Math.ceil(k/2)*.13;if(Math.abs(u-wall.mid)+r.v.w/200>wall.len/2)continue
let cost=clear(wall,u,0,true)+ghostly(wall)*20;for(let t of items.values())if(onWall(t.rec.v)&&!isSlat(t.rec.v)&&wallOf(t.rec)===wall){let o=(t.rec.v.w+r.v.w)/200-Math.abs(t.rec.u-u);if(o>0)cost+=(isWindow(t.rec.v)?12:3)*(1+o)}
if(!best||cost<best.cost)best={cost,wall,u}}
if(best){r.wall=best.wall.k;r.line=best.wall.p;r.u=best.u}}
notify('ผนังค่อนข้างเต็ม กด “ย้าย” เพื่อเลือกตำแหน่งเอง')
}
// ---- the room turns a quarter at a time: with the four corner buttons or by swiping it
const tiltLeast=22,tiltMost=74
function camera(near){if(active)close();view(azimuth,overhead,roomTilt*Math.PI/180,near===true);$('resetTurn').classList.toggle('idle',azimuth===homeTurn&&roomTilt===homeTilt&&!overhead);mark4();$('perspective').innerHTML=glyph(overhead?'M3 20h18V9L12 3 3 9z':'M3 3h18v18H3zM3 13h9V3M12 10h9')+(overhead?'ด้านหน้า':'ด้านบน')}
function mark4(){for(let b of range.querySelectorAll('[data-turn]'))b.setAttribute('aria-checked',+b.dataset.turn===aimed)}
let gliding=0
function glide(to,up=roomTilt,near=false){ // the short way round
aimed=to;mark4();let from=azimuth,t0=performance.now(),run=++gliding,turn=((to-from)%360+540)%360-180,was=roomTilt;if(matchMedia('(prefers-reduced-motion: reduce)').matches)t0=-1e6
let step=t=>{if(run!==gliding||!range.isConnected)return;let k=Math.max(0,Math.min(1,(t-t0)/460)),f=k*k*(3-2*k);azimuth=Math.round(((from+turn*f)%360+360)%360)%360;roomTilt=was+(up-was)*f;if(k===1){azimuth=to;roomTilt=up}camera(near&&k===1);if(k<1)requestAnimationFrame(step)}
requestAnimationFrame(step)
}
// a wall item placed on a side that is not in view: turn that side to the back
function turnTo(it){let n=wallWay[wallOf(it.rec).k];gliding++;azimuth=Math.round((Math.atan2(n[0],n[1])*180/Math.PI+(n[0]?-46:44)+360)%360);view(azimuth,overhead,roomTilt*Math.PI/180);way.az=azimuth*Math.PI/180;for(let t of items.values())if(onWall(t.rec.v))show1(t);aimed=azimuth;mark4()}
// a wall that is not in view comes into view by a quarter turn or two
scene.userData.showWall=it=>{let k=wallOf(it.rec).k,rad=v=>v*Math.PI/180;if(overhead||wallFaces(k,rad(azimuth),rad(roomTilt)))return;let far=b=>Math.abs(((b-azimuth)%360+540)%360-180),to=corners.filter(b=>wallFaces(k,rad(b),rad(roomTilt))).sort((a,b)=>far(a)-far(b))[0];if(to!=null)glide(to)}
range.querySelector('.corners').onclick=e=>{let b=e.target.closest('[data-turn]');if(b&&+b.dataset.turn!==aimed)glide(+b.dataset.turn)}
$('resetTurn').onclick=()=>{overhead=false;glide(homeTurn,homeTilt,true)}
$('perspective').onclick=()=>{gliding++;azimuth=aimed;overhead=!overhead;camera()}
apiState.pieces=()=>[...items.values()].map(t=>t.rec);apiState.settled=()=>{let q=scene.userData.person?.crew;return !q||!q.shown||q.list.some(o=>o.shown)&&(!q.pets||!q.pets.want.length||q.pets.list.some(o=>o.on))};apiState.zoom=()=>scene.userData.zoom?.();apiState.suiteIds=()=>scene.userData.suite?.list.map(r=>r.v.id)||[];apiState.refilter=()=>{close();scene.userData.suite?.filter()};apiState.suiteTurns=()=>Object.fromEntries((scene.userData.suite?.list||[]).map(r=>[r.v.id,r.turn]));apiState.open=uid=>{let it=items.get(uid);if(it)menu(it)}
scene.userData.anchor=()=>{if(active&&(prior||!apiState.moving))anchor()};camera();ro=new ResizeObserver(()=>{stageResize();if(active)anchor()});ro.observe(c)
let joinWait=0;function joinSoon(){clearTimeout(joinWait);joinWait=setTimeout(()=>{scene.userData.suite?.sync();retitle()},60)}
function repaint(){healMarks();scene.backdrop=null;refresh()}
scene.userData.keep=it=>{data[it.uid]=it.rec;scene.userData.edited=true;persist(key,data);repaint()}
function save(){if(active.guest)return moveOver(active);data[active.uid]=active.rec;if((isLoose(active.rec.v)||active.rec.on)&&items.has(active.uid)){tie(active);position(active);drape(active)}scene.userData.edited=true;persist(key,data);repaint();joinSoon()}
const keepRoom=()=>persist(key,data)
function commit(it){let keep=active;active=it;if(it.guest)return save();save();active=keep}
function discard(it){if(it.beam){beams.splice(beams.indexOf(it.beam),1);it.beam.removeFromParent()}it.root.removeFromParent();items.delete(it.uid);for(let t of [...items.values()])if(t.rec.on===it.uid&&t.rec.home===it.uid){discard(t);if(data[t.uid])data[t.uid]={...t.rec,removed:true}}
for(let t of [...items.values()])if(t.rec.on===it.uid){land(t,t.rec.y+.02);tie(t);position(t);drape(t)}
if(isSlat(it.rec.v))for(let t of items.values())if(onWall(t.rec.v))position(t)}
// orange outline on the floor under the piece being dragged
let mark
function footprint(it){
if(!it&&!prior)showGaps()
if(!it||onWall(it.rec.v)){mark?.removeFromParent();return}
if(!mark){mark=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#ff6a2b',transparent:true,opacity:.34,depthWrite:false}));mark.geometry.rotateX(-Math.PI/2);owned.push(mark.geometry);mark.userData.beam=true}
let r=it.rec,p=it.root.position;mark.scale.set(r.v.w/100+.1,1,r.v.d/100+.1);mark.position.set(p.x,isLoose(r.v)||r.on?p.y+.006:.03,p.z);mark.rotation.y=it.root.rotation.y;scene.add(mark)
}
// ---- into the next room of the same home. While the pointer is over it the piece is shown there; let go, and it belongs to that room
function visit(it,x,z,e){
let s=scene.userData.suite,r=it.rec,V=new T.Vector3(),was=it.guest;it.guest=null;if(!s?.list.length||r.view?.kind==='room')return false
let q=null,n=null,seat=(dx,dy,dz,deg)=>{V.set(dx,dy,dz).applyMatrix4(q.at);it.root.position.copy(V);it.root.rotation.y=deg*Math.PI/180+q.turn}
if(onWall(r.v)){
if(!e)return false;let here=wallAt(e),best=s.wallAt(ray(e).ray);if(!best||here&&here.out<=0&&here.far<best.far+.02)return false // the wall in front counts, whichever room it belongs to
q=best.r;let w=best.q.w,m=Math.max(0,(w.b-w.a)/2-r.v.w/200-.03),mid=(w.a+w.b)/2,way=wallWay[w.k],H=wallHigh(q.v),u=Math.max(mid-m,Math.min(mid+m,best.u)),y=isDoor(r.v)?0:Math.max(.05,Math.min(Math.max(.05,H-r.v.h/100-.06),best.y-r.v.h/200)),off=r.v.d/200
n={...r,wall:w.k,line:w.p,u,y,x:alongX(w.k)?u:w.p+way[0]*off,z:alongX(w.k)?w.p+way[1]*off:u,deg:way[2]};seat(n.x,y,n.z,n.deg);it.root.visible=true
}else{
let h=null;if(isLoose(r.v)&&e&&!(products[r.v.id].floor&&!r.src)){h=touch(ray(e),[...around(it).filter(m=>!m.userData.beam),...s.list.map(q=>q.body)]);if(h){x=h.p.x;z=h.p.z}}
if(shape?.inside(x,z,-.02)||!(q=s.roomAt(x,z)))return false
V.set(x,0,z).applyMatrix4(q.back);let deg=((r.deg-Math.round(q.turn*180/Math.PI))%360+360)%360,a=deg*Math.PI/180,sn=Math.abs(Math.sin(a)),cs=Math.abs(Math.cos(a)),hx=isLoose(r.v)?.08:(r.v.w*cs+r.v.d*sn)/200,hz=isLoose(r.v)?.08:(r.v.w*sn+r.v.d*cs)/200,X=Math.max(0,q.v.w/2-hx),Z=Math.max(0,q.v.d/2-hz)
let at=[Math.max(-X,Math.min(X,V.x)),Math.max(-Z,Math.min(Z,V.z))];if(q.shape.cut)at=q.shape.fit(...at,hx,hz)
n={...r,x:at[0],z:at[1],deg};if(isLoose(r.v))n.y=h&&h.n.y>.5?h.p.y+.002:.004;else delete n.y;seat(n.x,n.y??.001,n.z,deg)}
for(let k of ['on','at','da','hs','home'])delete n[k]
it.guest={q,rec:n};it.root.updateMatrixWorld(true);follow(it.uid);footprint(it);repaint();return true
}
function moveOver(it){
let {q,rec}=it.guest,to=q.v.id,k=layoutKey(plans.find(p=>p.id===to)),there=readLayout(k),name=it.uid;it.guest=null
if(!it.rec.added){name=crypto.randomUUID();data[it.uid]={...it.rec,removed:true}}
for(let t of family(it)){let n=t===it?{...rec}:{...t.rec},id=t===it?name:t.uid,mine=t.uid+'/'
if(t!==it){let p=t.root.position.clone().applyMatrix4(q.back);Object.assign(n,{x:p.x,y:p.y,z:p.z,deg:((n.deg-Math.round(q.turn*180/Math.PI))%360+360)%360});if(n.on===it.uid)n.on=name;if(n.home===it.uid)n.home=name}
scene.userData.person?.release(t.uid);n.added=true;delete n.removed;there[id]=n;if(t!==it||it.rec.added)delete data[t.uid]
for(let w of Object.keys(data))if(w.startsWith(mine)&&!items.has(w)){there[name===id?id+'/'+w.slice(mine.length):w]=data[w];delete data[w]}}
persist(k,there);persist(key,data);landed={room:to,uid:name};prior=active=null;enterRoom(to,q.turn,name);notify('ย้ายไป '+q.v.name+' แล้ว')
}
// ---- how far the piece in hand is from what stands around it (gaps.js)
function showGaps(it){try{drawAround(it)}catch(e){console.warn('gaps',e)}} // moving goes on even if it cannot be told
function drawAround(it){
let layer=$('gaps'),pad=prior&&wheel.querySelector('.mvWays');if(!it||it.guest||!it.root.visible){if(layer){layer.innerHTML='';layer.key=null}if(pad){fillPad(pad,[],[],()=>0);if(it?.guest)wheel.querySelector('.mvHead small').textContent='กด “วาง” เพื่อย้ายไป'+it.guest.q.v.name}return}
if(pad)wheel.querySelector('.mvHead small').textContent=padHint
let k=solidOf(it);if(!k){if(pad)padOf(it,pad,[]);return}if(!layer){layer=document.createElement('div');layer.id='gaps';layer.setAttribute('aria-hidden','true');host.append(layer)}
let own=family(it),flat=onWall(it.rec.v),others=[...items.values()].filter(t=>!own.has(t)&&!products[t.rec.v.id].drape&&!(isLoose(t.rec.v)&&t.rec.v.h<4)&&!(flat&&isSlat(t.rec.v))&&solidOf(t)).map(t=>({k:solidOf(t),at:poseOf(t),name:t.rec.v.kind}))
let sides=(shape?[...shape.walls,...shape.open]:walls).map(w=>({k:w.k,p:w.p,a:w.a,b:w.b,name:custom?(q=>q==='wall'?'ผนัง':q==='open'||q==='none'?'ขอบห้อง':'ราวกันตก')(sideOf(mode,w.key)):'ผนัง'})),blocks=(custom&&mode.posts||[]).map(p=>[p.x-W/2-p.w/2,p.x-W/2+p.w/2,p.z-D/2-p.d/2,p.z-D/2+p.d/2,'เสา'])
let q=c.getBoundingClientRect(),o=host.getBoundingClientRect(),V=new T.Vector3(),X=q.left-o.left,Y=q.top-o.top,pal=$('decorDock')?.getBoundingClientRect(),free=[Math.max(6,X+4),Math.max(6,Y+4),Math.min(o.width-6,X+q.width-4),Math.min(o.height-6,Y+q.height-4)],b=wheel.hidden?null:wheel.getBoundingClientRect()
if(pal?.width){if(pal.width>q.width*.7)free[3]=Math.min(free[3],pal.top-o.top-4);else if(pal.left>q.left+q.width/2)free[2]=Math.min(free[2],pal.left-o.left-6);else free[0]=Math.max(free[0],pal.right-o.left+6)}
cam.updateMatrixWorld();let list=gapsOf({k,at:poseOf(it),hung:flat},others,{walls:sides,blocks,H:roomH});if(pad)padOf(it,pad,list);drawGaps(layer,list,p=>{V.set(...p).project(cam);return [X+(V.x+1)/2*q.width,Y+(1-V.y)/2*q.height]},free,b?.width?[[b.left-o.left-4,b.top-o.top-4,b.right-o.left+4,b.bottom-o.top+4]]:[],!!pad)
}
// the panel for moving on a phone: which way every side lies on the screen, and one step that way
function padOf(it,pad,list){
let v=it.rec.v,way=gapWays(it.rec.deg),at=it.root.position.clone(),V=new T.Vector3(),q=c.getBoundingClientRect(),px=(d,n)=>{V.copy(at).add(new T.Vector3(...way[d]).multiplyScalar(n)).project(cam);return [V.x*q.width,-V.y*q.height]};it.gaps=list;cam.updateMatrixWorld()
fillPad(pad,list,onWall(v)?isDoor(v)?['L','R']:['L','R','U','D']:['L','R','F','B'],d=>{let [x0,y0]=px(d,0),[x1,y1]=px(d,1);return Math.hypot(x1-x0,y1-y0)<2?(d==='D'?90:-90):Math.atan2(y1-y0,x1-x0)*180/Math.PI})
}
function push(it,dir){
let r=it.rec,v=r.v,n=gapStep(it.gaps?.find(g=>g.dir===dir)?.d),d=gapWays(r.deg)[dir].map(k=>k*n),was={...r},back=()=>{Object.assign(r,was);for(let k of ['on','at','da','hs'])if(was[k]===undefined)delete r[k];return false};if(it.guest||n<.0004)return false
if(onWall(v)){r.u+=alongX(wallOf(r).k)?d[0]:d[2];if(!isDoor(v))r.y+=d[1];hang(r);if(!isSlat(v)&&meets(it,r,obstacles(it))){back();hang(r);return false}}
else if(softFlat(v))bound(r,r.x+d[0],r.z+d[2])
else if(!fit(it,r.x+d[0],r.z+d[2],0))return back()
if(r.on)tie(it);it.good={x:r.x,y:r.y,z:r.z,on:r.on,u:r.u,wall:r.wall,line:r.line};position(it);footprint(it);anchor();repaint();return true
}
// put the middle of a piece under the pointer
function carry(it,e){
let r=it.rec,over=onWall(r.v)?{x:0,z:0}:floor(e);if(over&&visit(it,over.x,over.z,e))return showGaps()
if(onWall(r.v)){let q=wallAt(e);if(!q)return;r.wall=q.wall;r.line=q.line;r.u=q.u;r.y=q.y-r.v.h/200}
else if(isLoose(r.v))lay(it,e)
else{let p=ray(e).ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-Math.min(.6,r.v.h/200)),new T.Vector3());if(!p)return;bound(r,p.x,p.z)}
keepClear(it);position(it);footprint(it);showGaps(it);repaint()
}
// while something is dragged it stays at the last free place when there is none near the pointer
function keepClear(it){let r=it.rec,free=onWall(r.v)?fit(it):fit(it,r.x,r.z,.9);it.stuck=!free;if(free)it.good={x:r.x,y:r.y,z:r.z,on:r.on,u:r.u,wall:r.wall,line:r.line};else if(it.good){Object.assign(r,it.good);if(r.on===undefined)delete r.on}}
function close(undo=true){if(active)active.guest=null;if(scene.userData.picked){scene.userData.picked=null;refresh()}if(prior&&undo){Object.assign(active.rec,prior);position(active);repaint()}prior=active=null;apiState.moving=false;wheel.hidden=true;host.classList.remove('moving');showGaps();scene.userData.near?.(false)}
function ray(e){let r=c.getBoundingClientRect(),a=new T.Raycaster();cam.updateMatrixWorld();a.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),cam);return a}
function floor(e){return ray(e).ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())}
// how far a prop reaches beyond the size it is sold by: a leaf of a plant, the spout of a pot
function over(r){
let p=products[r.v.id];if(!p.prop||r.src)return [0,0];let k=[p.id,r.v.w,r.v.h,r.v.d].join();if(!overs.has(k)){let e=[0,0];try{let b=new T.Box3().setFromObject(furniture(r.v));e=[Math.max(0,b.max.x-r.v.w/200,-b.min.x-r.v.w/200),Math.max(0,b.max.z-r.v.d/200,-b.min.z-r.v.d/200)].map(n=>Math.min(.3,n))}catch{}overs.set(k,e)}
return overs.get(k)
}
function bound(r,x,z){
if(onWall(r.v))return hang(r)
if(isLoose(r.v)&&!products[r.v.id].solid){ // small things may sit right against the wall, on a shelf for instance
if(products[r.v.id].drape){let k=Math.max(r.v.w,r.v.d)/200,m=r.src?k>.25?k*.9:Math.min(k,.075):.2;r.x=Math.max(m-W/2,Math.min(W/2-m,x));r.z=Math.max(m-D/2,Math.min(D/2-m,z));if(shape?.cut)[r.x,r.z]=shape.fit(r.x,r.z,m,m);return}}
let [ex,ez]=over(r),w=r.v.w+ex*200,d=r.v.d+ez*200,a=r.deg*Math.PI/180,s=Math.abs(Math.sin(a)),t=Math.abs(Math.cos(a)),X=Math.max(0,W/2-(w*t+d*s)/200),Z=Math.max(0,D/2-(w*s+d*t)/200)
r.x=Math.max(-X,Math.min(X,x));r.z=Math.max(-Z,Math.min(Z,z))
if(shape?.cut)[r.x,r.z]=shape.fit(r.x,r.z,W/2-X,D/2-Z)
}
// the box goes beside the piece or above it, wherever it covers the least of it; the arrow points back at the piece
function anchor(){
if(sheeted()){let q=c.getBoundingClientRect(),top=wheel.getBoundingClientRect().top;wheel.style.left=wheel.style.top='';wheel.dataset.side='none';if(!document.body.classList.contains('decorating')){let box=screenBox(active.root,cam),free=Math.min(1,(top-10-q.top)/q.height);if(prior||scene.userData.near?.on||box&&box[3]>free)scene.userData.near?.(true,[prior?.05:.1,free-.03])}else if(prior)scene.userData.near?.(true,[.06,.94]);return prior?showGaps(active):0}
let box=screenBox(active.root,cam),q=c.getBoundingClientRect(),o=host.getBoundingClientRect(),X=q.left-o.left,Y=q.top-o.top;if(!box)return
let R=[X+Math.max(0,box[0])*q.width,Y+Math.max(0,box[1])*q.height,X+Math.min(1,box[2])*q.width,Y+Math.min(1,box[3])*q.height],mx=(R[0]+R[2])/2,my=(R[1]+R[3])/2
let foot=$('controls')?.getBoundingClientRect(),area=[X+10,Y+10,X+q.width-10,Math.min(Y+q.height,foot?.height?foot.top-o.top:1e9)-10]
let pal=$('decorDock')?.getBoundingClientRect();if(pal?.width){if(pal.width>q.width*.7)area[3]=Math.min(area[3],pal.top-o.top-10);else if(pal.left>q.left+q.width/2)area[2]=Math.min(area[2],pal.left-o.left-10);else area[0]=Math.max(area[0],pal.right-o.left+10)}
if(prior){ // ✓ and ✕ stay clear of the piece that is being dragged
let above=R[1]-34>area[1]+23;wheel.style.left=Math.max(area[0]+55,Math.min(area[2]-55,mx))+'px';wheel.style.top=Math.max(area[1]+23,Math.min(area[3]-23,above?R[1]-34:R[3]+34))+'px';return showGaps(active)}
let w=wheel.offsetWidth,h=wheel.offsetHeight,gap=q.width<760?13:20,fit=(v,lo,hi)=>Math.max(lo,Math.min(Math.max(lo,hi),v)),best=null,roomR=mx>=(area[0]+area[2])/2,hit=(l,t,r)=>Math.max(0,Math.min(l+w,r[2])-Math.max(l,r[0]))*Math.max(0,Math.min(t+h,r[3])-Math.max(t,r[1]))
// what must stay readable: the room title, the photo button, the decorating panel and the character card
let busy=['#roomTitle','.takeRoomPhoto','#personHud'].map(k=>host.querySelector(k)||document.querySelector(k)).filter(Boolean).map(e=>e.getBoundingClientRect()).filter(r=>r.width).map(r=>[r.left-o.left,r.top-o.top,r.right-o.left,r.bottom-o.top])
for(let [side,x,y,like] of [['right',R[2]+gap,my-h/2,roomR?0:1],['left',R[0]-gap-w,my-h/2,roomR?1:0],['top',mx-w/2,R[1]-gap-h,2],['bottom',mx-w/2,R[3]+gap,3]]){
let l=fit(x,area[0],area[2]-w),t=fit(y,area[1],area[3]-h),over=hit(l,t,R),cost=over/Math.max(1,Math.min(w*h,(R[2]-R[0])*(R[3]-R[1])))*100+like+busy.reduce((a,r)=>a+hit(l,t,r)/Math.max(1,(r[2]-r[0])*(r[3]-r[1]))*6,0)
if(!best||cost<best.cost)best={cost,side,l,t,over}}
wheel.style.left=best.l+'px';wheel.style.top=best.t+'px';wheel.dataset.side=best.over>40?'none':best.side
wheel.style.setProperty('--tip',(best.side==='right'||best.side==='left'?fit(my-best.t,26,h-26):fit(mx-best.l,26,w-26))+'px')
}
const icons={hangup:'M4 3h16M12 7v0M7 9h10v9H7zM12 3v6M10 21h4',floor:'M3 20h18M7 6h10v9H7zM12 15v4M9.500 17l2.500 2.500 2.500-2.500',power:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.5.400.500 1.100.500 1.600h6c0-.5 0-1.200.5-1.600A6 6 0 0 0 12 3',
fridge:'M6 2.500h12v19H6zM6 9.500h12M8.500 5.500v2M8.500 12v4',wash:'M4 3h16v18H4zM12 18a5 5 0 1 0 0-10 5 5 0 0 0 0 10M8 13.500c2-1.500 5 1.500 8 0M7 5.500h2M15 5.500h2',launder:'M4 10h16l-2 10H6zM8 10c0-3 1.500-5 4-5s4 2 4 5M9 13v4M12 13v4M15 13v4',washdry:'M12 6.500a1.800 1.800 0 1 1 1.800-1.800M12 6.500V8M12 8l8 5h-3v7H7v-7H4z',hang:'M12 6.500a1.800 1.800 0 1 1 1.800-1.800M12 6.500V8M12 8l8 5h-3v7H7v-7H4z',takein:'M4 13h16l-2 8H6zM12 2.500v7M9 7l3 3 3-3',washoff:'M4 3h16v18H4zM12 18a5 5 0 1 0 0-10 5 5 0 0 0 0 10M10 11l4 4M14 11l-4 4',read:'M12 6c-2-1.600-5-2-9-1.500V19c4-.5 7 0 9 1.500 2-1.500 5-2 9-1.500V4.500C17 4 14 4.400 12 6zM12 6v14.500',lighton:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.5.400.500 1.100.500 1.600h6c0-.5 0-1.200.5-1.600A6 6 0 0 0 12 3',lightoff:'M9 18h6M10 21h4M8 8.500A4.500 4.500 0 0 0 8.500 13.900c.5.400.500 1.100.500 1.600h5M4 4l16 16M10.500 3.200A6 6 0 0 1 17 12',flameon:'M8 12h8v9H8zM12 12V9.500M12 9c-1.600 0-2.500-1-2.500-2.300C9.500 5 11 4 12 2.500c1 1.500 2.500 2.500 2.500 4.200C14.500 8 13.600 9 12 9',flameoff:'M8 12h8v9H8zM12 12V9.500M9 3.500c2 0 2 2 4 2s2-2 4-2',watch:'M3 5h18v12H3zM8 21h8M12 17v4M10.500 8.500l4 2.500-4 2.500z',poweron:'M12 3v8M7 6.500a7.500 7.500 0 1 0 10 0',poweroff:'M12 3v8M7 6.500a7.500 7.500 0 1 0 10 0M8.500 11.500l7 7',type:'M3 7h18v11H3zM6.500 10.500h.01M10 10.500h.01M13.500 10.500h.01M17 10.500h.01M8 14.500h8',coolon:'M3 5h18v7H3zM6 9h8M7 15.500c0 2-2 2-2 4M12 15.500c0 2-2 2-2 4M17 15.500c0 2-2 2-2 4',cooloff:'M3 5h18v7H3zM6 9h8M9 15.500l6 5M15 15.500l-6 5',dance:'M12 5.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4M12 8v6M12 9.500 7 7M12 9.500l4.500-4M12 14l-3 7M12 14l4.500 2.500L15 21',drink:'M5 6h11v9a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 8.500h2.500a2 2 0 0 1 0 5.500H16M8 2.500v1.500M12 2.500v1.500',pour:'M6 9h10v7a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4zM16 11l5-3M6 11H4a2 2 0 0 0 0 5h2M8 9c0-3 6-3 6 0M11 6V4.500',eat:'M12 7.500c-2-1.500-7-1-7 5 0 4.500 3 8.500 5 8.500 1 0 1.300-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8.500 0-6-5-6.500-7-5zM12 7.500c0-2 1-4 3-4.500',water:'M4 10h9v9H4zM13 13l6-5M17.500 6.500l3 3M4 12.500H2.500v4H4M6 10c0-3.500 5-3.500 5 0M19 13v1.500M21 15v1.500',admire:'M4 3h16v18H4zM7.500 17l3-4 2.500 2.500 1.500-2 2 3.500zM9 8.500h.01',
wide:'M12 3v18M12 3 4 6v12l8 3M12 3l8 3v12l-8 3',half:'M4 3h16v18H4zM12 3v18M12 3l-5 3v12l5 3',shut:'M4 3h16v18H4zM12 3v18M9.5 11v3M14.5 11v3',
petdog:'M6 9 4.500 4 9 6.200h6L19.500 4 18 9c.6 1.200.7 2.600.4 4-.7 3.500-3.400 6-6.400 6s-5.700-2.500-6.400-6c-.3-1.400-.2-2.800.4-4zM9.500 11h.01M14.500 11h.01M10.600 14.200h2.800L12 15.700z',petcat:'M5.500 11 5 4l4.200 3a8 8 0 0 1 5.600 0L19 4l-.5 7c.3.8.5 1.600.5 2.500 0 3.300-3.100 5.500-7 5.500s-7-2.200-7-5.500c0-.9.2-1.700.5-2.500zM9 12v1M15 12v1M11.200 15h1.600l-.8.8z',kidsit:'M9 7.500a2.400 2.400 0 1 0 0-4.800 2.400 2.400 0 0 0 0 4.800M9 10v5h5v5M5 11v7h6M5 18v3',kidlie:'M3 18v-7M3 15h18v3M21 15v-1a3 3 0 0 0-3-3h-7v4M7 12.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3',playin:'M3 11 12 3l9 8M5 9.500V21h14V9.500M9.500 21v-7h5v7',slide:'M5 21V5h4M5 9h4M5 13h4M9 5c1 9 5 14 12 14',swing:'M5 21 8 3h8l3 18M10 3v11M14 3v11M8.500 14h7',ride:'M4 18c5 3.500 11 3.500 16 0M7 18l1-6h7l2 6M15 12l1-6 4 2-1 3M10 12c0-2 3-2 3 0',rock:'M3 15c5 6 13 6 18 0M12 5.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4M12 8v6M8 10h8M12 14l-2 4M12 14l2 4',
lie:'M3 18v-7M3 15h18v3M21 15v-1a3 3 0 0 0-3-3h-7v4M7 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M15 4h4l-4 4h4',nap:'M3 18v-7M3 15h18v3M21 15v-1a3 3 0 0 0-3-3h-7v4M7 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M15 4h4l-4 4h4',
edge:'M9 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4M9 9v6h6v6M3 18h9M9 11.5h5',sit:'M9 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4M9 9v6h6v6M5 9v9h7M5 18v3',work:'M4 5h16v10H4zM2 19h20M9 9l-2 1.5L9 12M14 9l2 1.5-2 1.5',
view:'M4 4h16v16H4zM4 15l5-5 4 4 3-3 4 4M15.5 8.5h.01',
open:'M5 3h14v18H5zM12 3v18M9.5 11v3M14.5 11v3',openup:'M4 3h16v8H4zM12 3v8M9.500 7v2M14.500 7v2M12 21v-6M9 17.500l3-3 3 3',look:'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',up:'M12 20V5M6 11l6-6 6 6',
paw:'M12 11.500c-2.600 0-5 2.700-5 5.200 0 1.600 1.200 2.500 2.600 2.500 1 0 1.600-.4 2.400-.4s1.400.4 2.400.4c1.400 0 2.600-.9 2.600-2.500 0-2.500-2.400-5.200-5-5.200zM5.500 12.700a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4M18.500 12.700a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4M9.300 8.500a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4M14.700 8.500a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4',dress:'M4 14h16v3H4zM6 17v4M18 17v4M8 14V9h4v5M15.500 14v-3M15.500 11c-2 0-2.500-2-2.500-3.500 2 0 2.500 1.500 2.500 3.500zM15.500 11c2 0 2.500-2 2.500-3.500-2 0-2.500 1.500-2.500 3.500z',right:'M20 4v6h-6M20 10a8 8 0 1 0-1 7',left:'M4 4v6h6M4 10a8 8 0 1 1 1 7',move:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',style:'M3 21l1-5L17 3l4 4L8 20zM14 6l4 4',fill:'M3 3h18v18H3zM8 3v18M12 3v18M16 3v18',copy:'M8 8h13v13H8zM16 8V3H3v13h5M14.5 11.5v6M11.5 14.5h6',remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7'}
icons.meal='M4 11h16a8 8 0 0 1-5 7.400V20H9v-1.600A8 8 0 0 1 4 11zM9 8c0-1.500 1.500-1.500 1.500-3M13.500 8c0-1.500 1.500-1.500 1.500-3';icons.floorsit='M12 6.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4M12 9v5M12 10.500l-4 4M12 10.500l4 4M12 14c-3 0-6 1.500-7.500 3.500L14 20M12 14c3 0 6 1.500 7.500 3.500L10 20';icons.rinse='M5 11V6a3 3 0 0 1 6 0v1M8.500 7h5M4 11h9M11 10v2M16.500 12.500c1.500 2 2.500 3.200 2.500 4.500a2.500 2.500 0 0 1-5 0c0-1.300 1-2.500 2.500-4.500zM3 21h18'
for(let k of gymKeys)icons[k]='M3 9.500v5M6 7v10M6 12h12M18 7v10M21 9.500v5'
// on a phone the card and the panel for moving are sheets at the foot of the screen: the room stays in sight
const sheeted=()=>onPhone()&&!wheel.hidden&&wheel.classList.contains('box')
function menu(item){
active=item;scene.userData.picked=item.root;refresh();let r=item.rec;wheel.hidden=false
if(prior&&onPhone()){
let pad=movePad(r.v.kind,dir=>push(item,dir));wheel.className='box mover';wheel.innerHTML=pad.html;pad.wire(wheel);wheel.querySelector('.mvNo').onclick=()=>close();wheel.querySelector('.mvOk').onclick=()=>{save();close(false)}
return anchor()
}
if(prior){
wheel.className='accept';wheel.innerHTML='<button type="button" aria-label="ยกเลิก">'+glyph('M6 6l12 12M18 6 6 18')+'</button><button type="button" aria-label="ยืนยัน">'+glyph('M5 12.500l4.500 4.500L19 7.500')+'</button>'
wheel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(i)save();close(!i)})
return anchor()
}
wheel.className='box'
let person=scene.userData.person,busy=person?.busy(item.uid),mine=!!busy
let glass=isWindow(r.v),flat=onWall(r.v),small=isLoose(r.v),shut=r.open??restOpen(r.v),door=isDoor(r.v)
let acts=glass?(door?[['wide','เปิดประตู','เปิดกว้างให้แสงเข้า',1],['half','แง้มประตู','เปิดไว้ครึ่งเดียว',.5],['shut','ปิดประตู','ปิดสนิท',0]]:[['wide','เปิดสุด','เปิดบานรับแสงเต็มที่',1],['half','แง้มครึ่ง','ให้แสงเข้าบางส่วน',.5],['shut','ปิดบาน','กันแสงไม่ให้เข้าห้อง',0]]).filter(a=>Math.abs(a[3]-shut)>.04).map(a=>a.slice(0,3)):flat&&isSlat(r.v)?[['fill','เต็มผนัง','ขยายระแนงให้เต็มผนังด้านนี้']]:person?mine?[['up',busy.pet?'พอแล้ว':['look','open','openup'].includes(busy.action)?'หยุด':'ลุกขึ้น','ให้หยุดกิจกรรมนี้'],...(busy.pet?[]:person.more(item)).map(a=>[a,person.verbs[a][0]+'อีกคน','ให้อีกคนทำพร้อมกัน'])]:person.tasks(item).map(a=>a.startsWith('pets:')?[a,person.petTask(a.slice(5))[0],'สั่งสัตว์เลี้ยง']:[a,person.verbs[a][0],products[r.v.id].kid&&a!=='look'?'เฉพาะตัวละครเด็ก':'สั่งตัวละคร']):[]
let parts=[...acts.map(a=>['act',...a]),['edit','right','ขวา 15°','หมุนเฟอร์นิเจอร์'],['edit','style','ปรับแต่ง',isProp(r.v)?'ขนาดและสี':'ขนาด วัสดุ และสี'],...(canSim(item)?[['edit','dress',simmed(item)?'เก็บพล็อพ':'จำลองพล็อพ',simmed(item)?'เอาของที่จำลองไว้ออก':'ลองวางของใช้จริงบนชิ้นนี้']]:[]),...(glass?[['edit','view','วิว','เลือกว่ามองออกไปเห็นอะไร']]:[]),...(products[r.v.id].lamp?[['edit','power',r.power===0?'เปิดไฟ':'ปิดไฟ','เปิดหรือปิดไฟดวงนี้']]:[]),...(r.v.up?[['edit','floor','วางพื้น','เอาลงจากผนัง']]:canHang(r.v)&&!r.src&&walls.length?[['edit','hangup','ติดผนัง','แขวนบนผนัง เลือกความสูงได้']]:[]),['edit','remove','นำออก','เอาออกจากห้องนี้'],...(small||flat&&!glass?[['edit','copy','ทำซ้ำ','เพิ่มอีกชิ้นข้างกัน']]:[]),['edit','move','ย้าย','ลากไปวางตำแหน่งใหม่'],['edit','left','ซ้าย 15°','หมุนเฟอร์นิเจอร์']].filter(p=>!flat||!['left','right'].includes(p[1]))
let ico=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(id.startsWith('pets:')?icons.paw:icons[id])+'"/></svg>',tile=([k,id,label,hint])=>'<button type="button" class="'+k+' '+id+'" data-id="'+id+'" aria-label="'+label+'" title="'+hint+'">'+ico(id)+'<span>'+label+'</span></button>'
let order=['move','style','dress','view','hangup','floor','power','copy','remove'],edits=parts.filter(p=>order.includes(p[1])).sort((a,b)=>order.indexOf(a[1])-order.indexOf(b[1])),does=parts.filter(p=>p[0]==='act')
wheel.innerHTML='<i class="tip"></i><div class="cardHead"><div><b>'+esc(r.v.kind)+'</b><small>'+r.v.w+' × '+(flat?r.v.h:r.v.d)+' ซม.</small>'+(isProp(r.v)?'':'<span class="cardPrice">'+money(cost(r.v))+'<i>ราคาโดยประมาณ</i></span>')+'</div><button type="button" class="shutCard" aria-label="ปิดเมนู"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'+
(does.length?'<div class="acts" style="--n:'+Math.min(4,does.length)+'">'+does.map(tile).join('')+'</div>':'')+'<div class="edits" style="--n:'+edits.length+'">'+edits.map(tile).join('')+'</div>'+
(glass?'<label class="dial"><span>เปิด</span><input type="range" min="0" max="100" step="5" value="'+Math.round(shut*100)+'" aria-label="เปิดกี่เปอร์เซ็นต์"><output>'+Math.round(shut*100)+'%</output></label>':
flat?'':'<div class="dial turn"><button type="button" class="left" data-id="left" aria-label="หมุนซ้ายเข้าฉาก" title="หมุนซ้ายเข้าฉาก 90°">'+ico('left')+'</button><input type="range" min="0" max="359" step="1" value="'+r.deg+'" aria-label="หมุน"><button type="button" class="right" data-id="right" aria-label="หมุนขวาเข้าฉาก" title="หมุนขวาเข้าฉาก 90°">'+ico('right')+'</button><label><input type="number" inputmode="numeric" min="0" max="359" value="'+r.deg+'" aria-label="องศา">°</label></div>')
if(door&&item.root.children[0]?.userData.hand){let g=item.root.children[0].userData,to=viewNow(r.view),next=to?.kind==='room'&&plans.find(p=>p.id===to.room)?.name,seg=(name,key,list)=>'<div class="swingRow" role="radiogroup" aria-label="'+name+'"><span>'+name+'</span>'+list.map(([k,n])=>'<button type="button" role="radio" data-'+key+'="'+k+'" aria-checked="'+(k===(r[key]?1:0))+'">'+n+'</button>').join('')+'</div>'
wheel.insertAdjacentHTML('beforeend','<div class="swings">'+seg(g.rolls?'รางอยู่':'บานเปิด','out',g.rolls?[[0,'ฝั่งห้องนี้'],[1,next?'ฝั่ง'+esc(next):'ด้านนอก']]:[[0,'เข้าห้องนี้'],[1,next?'ไป'+esc(next):'ออกนอกห้อง']])+(g.swings===1?seg('บานพับ','right',[[0,'ซ้าย'],[1,'ขวา']]):'')+'</div>')
wheel.querySelectorAll('.swings button').forEach(b=>b.onclick=()=>{let key=b.dataset.out!=null?'out':'right',on=+b.dataset[key];if(on===(r[key]?1:0))return;if(on)r[key]=1;else delete r[key];position(item);let n=untangle(item);save();for(let t of items.values())if(!onWall(t.rec.v)&&data[t.uid])data[t.uid]=t.rec;keepRoom();tellTwin(r);joinSoon();if(n)notify('ขยับของที่ขวางประตูให้แล้ว '+n+' ชิ้น');else if(meets(item,poseOf(item),obstacles(item)))notify('มีของขวางประตูอยู่ ลองย้ายออกก่อน');menu(item);if(!g.rolls&&(r.open??restOpen(r.v))<.3)openWindow(item,.8)})}
anchor()
let range=wheel.querySelector('input[type=range]'),number=wheel.querySelector('input[type=number]'),value=wheel.querySelector('output')
let dial=()=>{if(range){range.value=glass?Math.round((r.open??restOpen(r.v))*100):r.deg;range.style.setProperty('--v',range.value/range.max)}if(number&&document.activeElement!==number)number.value=r.deg}
dial()
// the box keeps its place while the piece turns, so a button can be pressed again and again
function turn(v,keep=true){let was={...r};r.deg=((Math.round(v)%360)+360)%360;if(item.wish?.key!==r.x+'_'+r.z)item.wish={x:r.x,z:r.z};r.x=item.wish.x;r.z=item.wish.z;bound(r,r.x,r.z);if(!fit(item,r.x,r.z,1.2)){Object.assign(r,was);if(keep)notify('หมุนไม่ได้ ชนกับของข้างๆ ลองย้ายออกก่อน')}item.wish.key=r.x+'_'+r.z;position(item);if(keep)save();else repaint();dial()}
if(number)number.onchange=()=>turn(+number.value||0)
if(range&&!glass){let snapTo=n=>{let q=Math.round(n/45)*45;return Math.abs(q-n)<=7?q%360:n};range.oninput=()=>turn(snapTo(+range.value),false);range.onchange=()=>turn(snapTo(+range.value))}
if(glass){range.oninput=()=>{let k=range.value/100;value.textContent=range.value+'%';range.style.setProperty('--v',k);item.run=(item.run||0)+1;item.aim=null;r.open=k;delete r.leaf;item.root.children[0].userData.setOpen(k);item.beam?.userData.shape();repaint()};range.onchange=()=>{save();tellTwin(r,true)}}
wheel.querySelector('.shutCard').onclick=()=>close()
let run={wide:()=>{openWindow(item,1);close()},half:()=>{openWindow(item,.5);close()},shut:()=>{openWindow(item,0);close()},
right:()=>turn((Math.floor((r.deg+.5)/90)+1)*90),
fill(){let on=wallOf(r),full=[Math.min(500,Math.floor(on.len*100)),Math.min(500,Math.floor(roomH*100-1))];r.v={...r.v,w:full[0],h:full[1]};r.u=on.mid;r.y=0;item.root.clear();item.root.add(furniture(r.v));position(item);save();close()},
copy(){if(small){let n={...r,added:true,home:0,v:{...r.v},x:r.x+r.v.w/100+.03},uid=crypto.randomUUID();if(n.x>W/2-.08||shape&&!shape.inside(n.x,n.z))n.x=r.x-r.v.w/100-.03;if(shape?.cut)bound(n,n.x,n.z);close();put(uid,n);active=items.get(uid);land(active,(r.y||0)+.12);fit(active,active.rec.x,active.rec.z,.7);position(active);save();return menu(active)}
let end=wallOf(r).b,step=r.v.w/100+(isSlat(r.v)?0:.08),side=r.u+step+r.v.w/200<=end+.01?1:-1,n={...r,added:true,v:{...r.v},u:r.u+side*step},uid=crypto.randomUUID();close();put(uid,n);active=items.get(uid);fit(active);position(active);save();menu(active)},left:()=>turn((Math.ceil((r.deg-.5)/90)-1)*90),up:()=>{person.stop(item.uid);close()},
dress(){let on=!simmed(item);simulate(item,on);save();if(on&&!isBed(r.v)&&![...items.values()].some(t=>t.rec.home===item.uid))notify('ชิ้นนี้ไม่มีที่วางของพอ');menu(item)},
move(){prior=flat?{wall:r.wall,line:r.line,u:r.u,y:r.y}:{x:r.x,y:r.y,z:r.z,on:r.on,at:r.at,da:r.da};apiState.moving=true;host.classList.add('moving');menu(item)},
style(){let g=item.root.children[0];roomEdit={key,uid:item.uid,rec:r,back:roomHash(),preview:g.userData.base?g:null};location.hash='design/'+r.v.id+'/piece'},
power(){if(r.power===0)delete r.power;else r.power=0;dressPower(item);scene.backdrop=null;save();menu(item)},
hangup(){let w=[...walls].filter(w=>ghostly(w)<2).sort((a,b)=>{let f=w=>Math.abs((alongX(w.k)?r.z:r.x)-w.p)+Math.max(0,Math.abs((alongX(w.k)?r.x:r.z)-w.mid)-w.len/2)*2;return f(a)-f(b)})[0]||walls[0]
for(let t of [...items.values()])if(t.rec.on===item.uid){delete t.rec.on;land(t,0)}
r.v={...r.v,up:1};if(products[r.v.id].prop==='shower_glass'&&r.v.w>r.v.d)[r.v.w,r.v.d]=[r.v.d,r.v.w];r.wall=w.k;r.line=w.p;r.u=alongX(w.k)?r.x:r.z;r.y=Math.max(.1,Math.min(roomH-r.v.h/100-.1,(r.v.h>110?1.15:1.5)-r.v.h/200));for(let k of ['on','at','da','hs','home'])delete r[k];r.added=true
item.root.clear();item.root.add(furniture(r.v));if(renderer)sunBlocks(item.root);fit(item);position(item);save();if(!item.root.visible)turnTo(item);notify('ติดผนังแล้ว กด “ย้าย” เพื่อเลื่อนขึ้นลงได้อิสระ');menu(item)},
floor(){let n=wallWay[wallOf(r).k],back=r.v.d/200+.03;r.v={...r.v};delete r.v.up;if(products[r.v.id].prop==='shower_glass'&&r.v.d>r.v.w)[r.v.w,r.v.d]=[r.v.d,r.v.w];for(let k of ['wall','line','u'])delete r[k];r.y=0;r.x+=n[0]*(back-r.v.d/200);r.z+=n[1]*(back-r.v.d/200)
item.root.clear();item.root.add(furniture(r.v));if(renderer)sunBlocks(item.root);bound(r,r.x,r.z);if(isLoose(r.v)&&!r.v.floor)land(item,.02);fit(item,r.x,r.z,3);position(item);save();menu(item)},
view(){viewCard(wheel,mode,item.uid,r,{back:()=>menu(item),shut:()=>close(),fit:anchor,pick(v){
let was=JSON.stringify([r.v,r.open]);joinView(mode,item.uid,r,v,uid=>items.get(uid)?.rec);
if(JSON.stringify([r.v,r.open])!==was){item.root.clear();item.root.add(furniture({...r.v,open:r.open??restOpen(r.v)}));if(renderer)sunBlocks(item.root);fit(item);position(item)}
for(let t of items.values())if(isWindow(t.rec.v)){dressView(t);t.beam?.userData.shape()}save();if((r.open??restOpen(r.v))<.3)openWindow(item,1)}})},
remove(){person?.release(item.uid);if(glass)joinView(mode,item.uid,r,null,uid=>items.get(uid)?.rec);discard(item);r.removed=true;save();close()}}
wheel.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{let id=b.dataset.id;if(run[id])run[id]();else whoCard(id,b.textContent)})
// who is to do it: only those who can. One tap more, and nobody is sent to a thing that is not for them
function whoCard(id,label){
let l=person.who(item,id),cross='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
wheel.innerHTML='<i class="tip"></i><div class="cardHead"><button type="button" class="shutCard backCard" aria-label="กลับ"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div><b>'+esc(label.replace(/อีกคน$/,''))+'</b><small>ให้ใครทำ</small></div><button type="button" class="shutCard endCard" aria-label="ปิดเมนู">'+cross+'</button></div>'+
(l.length?'<div class="whoList" role="group" aria-label="เลือกว่าให้ใครทำ">'+l.map(([k,name,here,doing])=>'<button type="button" data-who="'+k+'"><i>'+(whoIcon[k]||petIcon[k])+'</i><span><b>'+name+'</b><small>'+(doing||(here?'อยู่ในห้อง':'เรียกเข้ามาในห้อง'))+'</small></span></button>').join('')+'</div>':'<p class="viewNote">'+(id==='open'||id==='openup'?'มือจับสูงเกินกว่าที่ทุกคนจะเอื้อมถึง':'ตอนนี้ไม่มีที่ว่างให้ใครทำเพิ่ม')+'</p>')
wheel.querySelector('.backCard').onclick=()=>menu(item);wheel.querySelector('.endCard').onclick=()=>close()
wheel.querySelectorAll('[data-who]').forEach(b=>b.onclick=()=>{person.go(item.uid,id,b.dataset.who);close()})
anchor();(wheel.querySelector('[data-who]')||wheel.querySelector('.backCard')).focus({preventScroll:true})
}
wheel.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();close();c.focus()}}
}
let touches=new Map(),pinch=0
const spread2=()=>{let [a,b]=[...touches.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
c.onpointerdown=e=>{if(e.button)return;touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2&&(!prior||onPhone())){pinch=spread2();drag=null;c.setPointerCapture(e.pointerId);return}
drag={on:active&&!prior&&ray(e).intersectObject(active.root,true).length>0,x:e.clientX,y:e.clientY,x0:prior&&active.rec.x,z0:prior&&active.rec.z,p:floor(e),w:prior&&onWall(active.rec.v)&&(()=>{let q=wallAt(e,wallOf(active.rec));return q&&[active.rec.u-q.u,active.rec.y-q.y]})()};c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{
if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY])
if(pinch&&touches.size===2){let n=spread2();c.dispatchEvent(new WheelEvent('wheel',{deltaY:(pinch-n)*2.4,cancelable:true}));pinch=n;return}
if(!drag)return
if(!prior){ // turn the room, unless the customer is trying to pull a locked piece
let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(drag.on||!drag.turn&&Math.hypot(dx,dy)<7||working||$('roomDock'))return
if(!drag.turn){drag.up=Math.abs(dy)>Math.abs(dx)*1.2;drag.tilt=overhead?tiltMost:roomTilt}drag.turn=true
if(drag.up){overhead=false;gliding++;azimuth=aimed;roomTilt=Math.max(tiltLeast,Math.min(tiltMost,drag.tilt+dy*.22));return camera()}
if(Math.abs(dx)>52){drag.x=e.clientX;drag.y=e.clientY;if(performance.now()-(drag.at||0)>380){drag.at=performance.now();glide((aimed+(dx>0?270:90))%360)}}return}
if(onWall(active.rec.v)){
if(visit(active,0,0,e))return anchor()
let r=active.rec,q=wallAt(e),[a,b]=drag.w||[0,0];if(!q)return
if(q.wall!==r.wall||shape?.cut&&q.line!==r.line){r.wall=q.wall;r.line=q.line;a=0;b=-r.v.h/200;drag.w=[a,b]}
r.u=q.u+a;r.y=q.y+b;hang(r);keepClear(active);position(active);anchor();return repaint()}
if(isLoose(active.rec.v)){let q=floor(e);if(q&&visit(active,q.x,q.z,e))return anchor();lay(active,e);keepClear(active);tie(active);position(active);footprint(active);anchor();return repaint()}
let p=floor(e);if(!p||!drag.p)return
if(visit(active,drag.x0+p.x-drag.p.x,drag.z0+p.z-drag.p.z))return anchor()
bound(active.rec,drag.x0+p.x-drag.p.x,drag.z0+p.z-drag.p.z);keepClear(active);position(active);footprint(active);anchor();repaint()}
c.onpointercancel=e=>{touches.delete(e.pointerId);if(touches.size<2)pinch=0;drag=null;if(prior)close()}
c.onpointerup=e=>{
touches.delete(e.pointerId);if(touches.size<2)pinch=0
if(prior)footprint()
if(prior&&active?.stuck&&drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9){active.stuck=false;notify(onWall(active.rec.v)?'ผนังตรงนั้นมีประตูหรือของขวางอยู่ ลองผนังด้านอื่นหรือเลื่อนให้สูงขึ้น':'ตรงนั้นมีของขวางอยู่ วางไว้จุดว่างล่าสุดให้แล้ว')}
if(!drag)return
let dx=e.clientX-drag.x,dy=e.clientY-drag.y,turned=drag.turn,pulled=drag.on;drag=null;if(turned)return
if(prior||working||$('roomDock'))return
if(active&&pulled&&Math.hypot(dx,dy)>9)return notify('ของชิ้นนี้ล็อกอยู่ กด “ย้าย” ก่อนแล้วค่อยลาก')
if(Math.hypot(dx,dy)>9)return
let home=scene.userData.suite,far=home?.wallFar(ray(e).ray)??1e9 // what stands behind a wall of the home cannot be clicked through it
let hit=ray(e).intersectObjects([...items.values()].map(t=>t.root).filter(r=>r.visible),true).find(h=>h.object.visible&&h.distance<far)
let next=home?.hit(ray(e));if(next&&next.distance<far&&(!hit||next.distance<hit.distance)){close();return enterRoom(next.r.v.id,next.r.turn,next.uid)}
if(hit){let m=hit.object;while(!m.userData.uid)m=m.parent;menu(items.get(m.userData.uid))}
else{if(active)close();let p=floor(e),q=p&&(ray(e).ray.origin.distanceTo(p)>far?home.wallAt(ray(e).ray)?.r:!shape?.inside(p.x,p.z)&&home?.roomAt(p.x,p.z));if(q)enterRoom(q.v.id,q.turn)}
}
function palette(){
document.body.classList.toggle('decorating',decor)
$('decorate').setAttribute('aria-pressed',String(decor))
side?.remove()
if(!decor)return
side=document.createElement('aside');side.id='decorDock';side.setAttribute('aria-label','ตกแต่งห้อง');app.append(side)
const bagAt=rooms.length+1;if(filterRoom===rooms.length)filterRoom=0
let line=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
side.innerHTML='<div class="ddTop"><div class="ddTitle"><b>ตกแต่งห้อง</b><small>ลากเข้าห้อง หรือแตะเพื่อวาง</small></div><button type="button" class="ddLook" aria-label="ค้นหา" aria-expanded="false">'+line('M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20')+'</button><button type="button" class="ddBag" aria-pressed="false">'+line('M4 8h16l1 13H3z M8 10V6a4 4 0 0 1 8 0v4')+'<i></i></button><button type="button" class="ddShut" aria-label="ปิด">'+line('M6 6l12 12M18 6 6 18')+'</button></div>'+
'<div class="ddSeg" role="tablist" aria-label="ชนิดของ"><button type="button" role="tab" data-prop="0">'+line(shopIcon.sofa)+'เฟอร์นิเจอร์</button><button type="button" role="tab" data-prop="1">'+line(shopIcon.lamp)+'พล็อพ</button></div>'+
'<label class="ddFind">'+line('M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20')+'<input type="search"></label>'+
'<div class="ddRailBox"><div class="ddRail" role="group" aria-label="หมวด"></div><button type="button" class="ddMore" aria-label="เลื่อนดูหมวดอื่น">'+line('M9 5l7 7-7 7')+'</button></div><div class="ddKinds" role="group" aria-label="ประเภท"></div><div class="ddBagHead"><button type="button">'+line('M15 5l-7 7 7 7')+'เฟอร์นิเจอร์ทั้งหมด</button><b>ของในตะกร้า</b></div><div id="stock"></div>'
let get=q=>side.querySelector(q),search=get('input'),cats=get('.ddRail'),bag=get('.ddBag'),stock=$('stock')
get('.ddShut').onclick=()=>$('decorate').click()
get('.ddSeg').onclick=e=>{let b=e.target.closest('button');if(!b)return;propMode=b.dataset.prop==='1';if(filterRoom===bagAt)filterRoom=0;search.value='';cats.dataset.of='';show()}
bag.onclick=()=>{propMode=false;filterRoom=filterRoom===bagAt?0:bagAt;search.value='';show()};get('.ddBagHead button').onclick=()=>{filterRoom=0;show()}
get('.ddLook').onclick=()=>{let on=side.classList.toggle('finding');get('.ddLook').setAttribute('aria-expanded',on);if(on)search.focus();else if(search.value){search.value='';show()}}
get('.ddMore').onclick=()=>cats.scrollBy({left:cats.scrollLeft+cats.clientWidth>=cats.scrollWidth-4?-cats.scrollWidth:cats.clientWidth*.8,behavior:'smooth'})
let strip=el=>{el.addEventListener('wheel',e=>{if(el.scrollWidth>el.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();el.scrollLeft+=e.deltaY}},{passive:false})};strip(cats);strip(get('.ddKinds'))
cats.onscroll=()=>get('.ddRailBox').classList.toggle('end',cats.scrollLeft+cats.clientWidth>=cats.scrollWidth-4)
// the rail shows a real piece of every group
function rail(){
let of=propMode?'prop':'room',now=propMode?propGroup:filterRoom
if(cats.dataset.of!==of){cats.dataset.of=of
let face={1:goods.find(isBed),2:products[0],8:goods.find(v=>v.room===8),10:goods.find(v=>v.room===10)}
cats.innerHTML=(propMode?['ทั้งหมด',...propGroups].map((n,i)=>[n,i,i&&props.find(p=>p.group===n)]):roomOrder.map(i=>[rooms[i],i,i&&(face[i]||goods.find(v=>v.room===i))])).map(([n,i,v])=>'<button type="button" data-k="'+i+'"><span>'+(v?thumb(v):line(roomIcons[0]))+'</span>'+n+'</button>').join('')
cats.scrollLeft=0;requestAnimationFrame(()=>cats.onscroll())}
for(let b of cats.children)b.setAttribute('aria-pressed',+b.dataset.k===now);requestAnimationFrame(()=>{if(cats.isConnected&&cats.clientWidth)cats.onscroll()})}
cats.onclick=e=>{let b=e.target.closest('button');if(!b)return;if(propMode)propGroup=+b.dataset.k;else{filterRoom=+b.dataset.k;filterKind=''}show();b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})}
let was=[]
function show(e){
let inBag=!propMode&&filterRoom===bagAt,n=cart.reduce((a,v)=>a+v.qty,0)
side.classList.toggle('bagged',inBag);bag.setAttribute('aria-pressed',inBag);bag.setAttribute('aria-label','วางของจากตะกร้า '+n+' ชิ้น');bag.title='วางของจากตะกร้า';bag.querySelector('i').textContent=n||'';get('.ddSeg').style.setProperty('--at',propMode?1:0)
side.querySelectorAll('.ddSeg button').forEach(b=>b.setAttribute('aria-selected',!inBag&&(b.dataset.prop==='1')===propMode))
search.placeholder=propMode?'ค้นหาพล็อพ เช่น โคมไฟ แอร์':'ค้นหา เช่น โซฟา ตู้';search.setAttribute('aria-label',search.placeholder)
rail()
let list=propMode?props.filter(v=>!propGroup||v.group===propGroups[propGroup-1]):inBag?cart:goods.filter(v=>!filterRoom||v.room===filterRoom)
let kinds=[...new Set(list.map(v=>v.kind))],box=get('.ddKinds');if(propMode||inBag||!filterRoom||kinds.length<2)kinds=[];if(!kinds.includes(filterKind))filterKind=''
box.hidden=!kinds.length;let x=box.scrollLeft;box.innerHTML=kinds.length?['',...kinds].map(k=>'<button type="button" aria-pressed="'+(k===filterKind)+'" data-kind="'+esc(k)+'">'+(esc(k)||'ทุกประเภท')+'</button>').join(''):'';box.scrollLeft=x
box.onclick=e=>{let b=e.target.closest('button');if(b){filterKind=b.dataset.kind;show()}}
if(filterKind)list=list.filter(v=>v.kind===filterKind)
if(!inBag){list=list.filter(v=>(wordsOf(v)+' '+(v.group||'').toLowerCase()).includes(search.value.trim().toLowerCase()));if(!propMode)list=mixed(list,!filterKind)}
// letters that change nothing in the list leave its pictures alone
if(e?.type==='input'&&list.length&&list.length===was.length&&list.every((v,i)=>v===was[i]))return
was=list;stock.scrollTop=0
if(list.length)growList(stock,list,v=>'<button type="button" class="ddCard"><span class="ddPic">'+thumb(v)+'<i>'+line('M12 5v14M5 12h14')+'</i></span><b>'+esc(v.prop?v.kind:v.name)+'</b><small>'+esc(v.prop?v.group:v.kind)+'</small><span class="ddLine"><em>'+(v.prop?'':money(cost(v)))+'</em><u>'+v.w+'×'+v.d+'×'+v.h+'</u></span></button>',wire);else stock.innerHTML='<p>'+(inBag?'ตะกร้ายังว่าง เพิ่มแบบที่ชอบจากหน้าออกแบบเฟอร์นิเจอร์ แล้วกลับมาลองวางในห้องได้':'ไม่พบของที่ค้นหา ลองคำอื่นหรือดูหมวดทั้งหมด')+'</p>'
}
function wire(b,v){
let start,live
function place(p,e){
if(onWall(v)){
if(!walls.length)return notify('ห้องนี้ยังไม่มีผนังให้ติด เปิดผนังได้ที่ “แก้ไขห้อง”')
let glass=isWindow(v),first=k=>walls.some(w=>w.k===k)?k:walls[0].k,q=e&&wallAt(e)||{wall:first(glass&&!isDoor(v)?'L':'B'),u:0,y:(glass?1.5-v.h/200:products[v.id].high?roomH-.14-v.h/100:hangAt(v))+v.h/200},r={added:true,v:{...v},...(glass?{open:restOpen(v)}:{}),x:0,z:0,deg:0,wall:q.wall,line:q.line,u:q.u,y:q.y-v.h/200},uid=crypto.randomUUID()
if(v.w>wallOf(r).len*100||v.h>roomH*100)notify('ชิ้นนี้ใหญ่กว่าผนัง ปรับขนาดได้ที่เมนูปรับแต่ง')
if(!e){ // tap: first free stretch of wall
if(isDoor(v))r.y=0;if(!glass||isDoor(v))findSpot(r)
let taken=!glass||isDoor(v)?null:[...items.values()].filter(t=>isWindow(t.rec.v)).map(t=>t.rec)
search:for(let wall of taken?byChoice('L'):[])for(let k=0;k<=24;k++){let u=wall.mid+(k%2?-1:1)*Math.ceil(k/2)*.2;if(Math.abs(u-wall.mid)+v.w/200>wall.len/2)continue
if(!taken.some(t=>wallOf(t)===wall&&Math.abs(t.u-u)<(t.v.w+v.w)/200+.08)){r.wall=wall.k;r.line=wall.p;r.u=u;break search}}
}
close();put(uid,r);let it=items.get(uid);if(!isWindow(v)&&fit(it))position(it);if(glass)addBeam(it);active=it;save();if(isSlat(v)&&untangle(it))repaint();if(!it.root.visible)turnTo(it);menu(it);return
}
if(!p)return
if(v.w>W*100||v.d>D*100)notify('ชิ้นนี้ใหญ่กว่าห้อง ปรับขนาดได้ที่เมนูปรับแต่ง')
close();let uid=crypto.randomUUID(),r={added:true,bare:!isProp(v)||undefined,v:{...v},x:0,z:0,deg:0},low=products[v.id].room===13&&!e&&underStair(v,items.values());if(low){r.deg=low.deg;r.v.sl=low.sl;p=low}bound(r,p.x,p.z);put(uid,r);active=items.get(uid);if(isLoose(v)&&!v.floor)land(active,roomH-.25);if(!fit(active,r.x,r.z,Math.hypot(W,D)))notify('ห้องเต็มแล้ว ย้ายหรือนำของบางชิ้นออกก่อน');position(active);save();menu(active)
}
b.onpointerdown=e=>{if(e.button)return;start=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)}
b.onpointermove=e=>{if(!start||!ghost&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<6)return
if(!ghost){ // the furniture's own picture follows the pointer until it enters the room
ghost=document.createElement('div');ghost.className='ghost piece';let from=b.querySelector('canvas'),to=document.createElement('canvas');to.width=from?.width||1;to.height=from?.height||1;if(from)to.getContext('2d').drawImage(from,0,0);ghost.append(to);document.body.append(ghost);close();b.classList.add('taken')}
let R=c.getBoundingClientRect(),S=side.getBoundingClientRect(),within=(q)=>e.clientX>=q.left&&e.clientX<=q.right&&e.clientY>=q.top&&e.clientY<=q.bottom
if(within(R)&&!within(S)){
if(onWall(v)&&!walls.length){ghost.hidden=false;return}
if(!live){let uid=crypto.randomUUID();put(uid,{added:true,bare:!isProp(v)||undefined,v:{...v},...(isWindow(v)?{open:restOpen(v)}:{}),x:0,z:0,deg:0,...(onWall(v)?{wall:walls.some(w=>w.k==='B')?'B':walls[0].k,u:0,y:1}:{})});live=items.get(uid);if(isWindow(v))addBeam(live)}
ghost.hidden=true;carry(live,{clientX:e.clientX,clientY:e.clientY-(e.pointerType==='touch'?40:0)}) // keep it visible above a fingertip
}else{if(live){discard(live);live=null;footprint();repaint()}ghost.hidden=false}
ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}
b.onpointercancel=()=>{start=null;ghost?.remove();ghost=null;b.classList.remove('taken');footprint();if(live){discard(live);live=null;repaint()}}
b.onpointerup=e=>{if(!start)return;let tap=!ghost,it=live;live=null;b.onpointercancel()
if(tap)return place({x:0,z:0})
if(!it)return
if(it.guest)return commit(it)
commit(it);let w=it.rec.v.w/100,long=onWall(it.rec.v)?wallOf(it.rec).len:W
if(w>long||!onWall(it.rec.v)&&it.rec.v.d/100>D)notify('ชิ้นนี้ใหญ่กว่าห้อง ปรับขนาดได้ที่เมนูปรับแต่ง')}
b.onclick=e=>{if(!e.detail)place({x:0,z:0})}
}
search.oninput=show;apiState.redraw=show;show()
}
$('decorate').onclick=()=>{close();decor=!decor;palette()}
palette();return clean
}
