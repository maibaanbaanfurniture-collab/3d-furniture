function roomKey(s){return s.normalize('NFKC').replace(/[\s\u200B-\u200F\uFEFF]+/g,'').toLowerCase()}
function roomValid(v){
return v&&typeof v.name==='string'&&v.name.length<=60&&roomKey(v.name)&&[v.w,v.d].every(x=>typeof x==='number'&&x>=.1&&x<=100&&Math.abs(x*100-Math.round(x*100))<.00001)&&[v.wall,v.floor].every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c))&&Number.isInteger(v.pattern)&&v.pattern>=0&&v.pattern<floorKinds.length&&[0,1,2].includes(v.set)&&kindOk(v)&&highOk(v.h)&&paintOk(v.paint)&&sidesOk(v.sides)&&shellOk(v)&&(v.cuts===undefined||Array.isArray(v.cuts)&&v.cuts.length<=maxCuts&&v.cuts.every(c=>cutOk(c,v.w,v.d))&&!shapeIssue(v))
}
const localKey='tfw.roomplans.1',sets=['ห้องเปล่า','ห้องนอน','ห้องนั่งเล่น']
let plans=[],chosen=null,working=null,backup=null
const sizeText=v=>roomShape(v).area.toLocaleString('th-TH',{maximumFractionDigits:4})+' ตร.ม.'
function localRooms(){try{return JSON.parse(localStorage.getItem(localKey)||'[]').filter(v=>roomValid(v)&&typeof v.id==='string')}catch{return []}}
const shapeLabel=v=>{let k=presetOf(v);return k>0?shapeNames[k]:'รูปทรงเฉพาะ'}
function hideRooms(){let dock=$('roomDock');if(dock)dock.remove();document.body.classList.remove('configuring');document.querySelector('.roomBtn')?.setAttribute('aria-expanded','false')}
function dock(title,body,back=false){
 hideRooms()
 let d=document.createElement('aside');d.id='roomDock';d.setAttribute('aria-label',title)
 d.innerHTML='<div class="dockHead"><h2>'+title+'</h2><button aria-label="ปิด" onclick="cancelPlan()">×</button></div>'+body
 app.appendChild(d);document.body.classList.add('configuring');document.querySelector('.roomBtn')?.setAttribute('aria-expanded','true');stageResize()
}
function cancelPlan(){if(location.hash==='#myrooms'&&!working){location.hash=roomHash();return}
 if(working){chosen=backup;working=backup=bucket=null;refreshIntro();if(location.hash==='#myrooms')roomList()}else{hideRooms();stageResize()}
}
function refreshIntro(){releaseStage();hideRooms();intro()}
function roomList(){
 let row=v=>{let i=plans.indexOf(v);return '<div class="saved"><button class="planItem '+(chosen?.id===v.id?'current':'')+'" onclick="chooseRoom('+i+')">'+shotBox(v.id)+'<span>'+esc(v.name)+'<small>'+v.w+' × '+v.d+' ม. · '+sizeText(v)+(openRoom(v)?' · '+roomKinds.find(k=>k[0]===v.kind)[1]:'')+(v.cuts?.length?' · '+shapeLabel(v):'')+'</small></span></button><a class="link" href="'+walkHash(v)+'">เดินชม</a><button class="link" onclick="editRoom('+i+')">แก้ไข</button><button class="link binRoom" aria-label="ลบ '+esc(v.name)+'" title="ลบห้อง" onclick="askDelete('+i+')">'+glyph(binPath)+'</button></div>'},saved=houses().map(h=>h.length>1?'<section class="house"><h4>'+esc(houseName(h))+'<small>'+h.length+' ห้องเชื่อมกัน · '+areaText(h)+'</small></h4>'+h.map(row).join('')+'</section>':row(h[0])).join('')
 dock('รูปแบบห้อง','<div class="dockBody"><button id="createRoom" class="cta" onclick="editRoom(-1)">＋ สร้างห้องใหม่</button><button class="link" style="padding:12px 0" id="scanRooms" onclick="scanRooms()">ค้นหาและกู้ห้องเดิมในเครื่อง</button><h3>ห้องของฉัน</h3>'+(saved||'<small>ยังไม่มีห้องที่บันทึก</small>')+'<p class="sub" id="roomCloud" role="status">'+(user?esc(cloudStatus):'เข้าสู่ระบบก่อนสร้างห้อง เพื่อเปิดแบบได้ทุกอุปกรณ์')+'</p></div>')
 fillShots()
}
const binPath='M4 6.500h16M9.500 6.500V4h5v2.500M6 6.500l1 13.500h10l1-13.500M10 10.500v6M14 10.500v6'
// taking a room away asks first: its furniture goes with it, and doors in other rooms that led to it look out on the garden again
function askDelete(i){
 let v=plans[i];if(!v)return
 let things=Object.values(readLayout(layoutKey(v))).filter(r=>r?.added&&!r.removed).length,joined=plans.filter(p=>p!==v&&Object.values(readLayout(layoutKey(p))).some(r=>r?.view?.room===v.id))
 dialog('ลบห้องนี้?','<div class="binCard">'+shotBox(v.id)+'<div><b>'+esc(v.name)+'</b><small>'+v.w+' × '+v.d+' ม. · '+(things?'มีของที่จัดไว้ '+things+' ชิ้น':'ยังไม่ได้จัดของ')+'</small></div></div><p>ห้องและของที่จัดไว้จะหายถาวร กู้คืนไม่ได้'+(joined.length?' ประตูที่เชื่อมจาก '+joined.map(p=>esc(p.name)).join(', ')+' จะกลับเป็นวิวธรรมชาติ':'')+'</p><div class="binBtns"><button type="button" class="stay" onclick="panel.close()">ไม่ลบ</button><button type="button" class="gone" onclick="deleteRoom(\''+esc(v.id)+'\',this)">ลบห้อง</button></div>')
 let old=shots.get(v.id);if(old){let box=panel.querySelector('.roomShot'),c=document.createElement('canvas');c.width=old.c.width;c.height=old.c.height;c.getContext('2d').drawImage(old.c,0,0);box.replaceChildren(c);box.classList.add('ready')}
}
async function deleteRoom(id,btn){
 let v=plans.find(p=>String(p.id)===id);if(!v)return panel.close()
 btn.disabled=true
 try{if(user)await api('rooms',{id:v.id,remove:true});else localStorage.setItem(localKey,JSON.stringify(localRooms().filter(p=>p.id!==v.id)))}catch{btn.disabled=false;return notify('ลบไม่สำเร็จ โปรดลองอีกครั้ง')}
 releaseStage()
 for(let set of [0,1,2])try{localStorage.removeItem(layoutKey({...v,set}))}catch{}
 for(let p of plans)if(p!==v){let k=layoutKey(p),data=readLayout(k),any=false;for(let r of Object.values(data))if(r?.view?.room===v.id){delete r.view;any=true}if(any)persist(k,data)}
 shots.delete(v.id);plans=plans.filter(p=>p!==v);if(chosen===v||chosen?.id===v.id)chosen=plans[0]||null
 panel.close();refreshIntro();if(plans.length)roomList();else history.replaceState(null,'','#home');notify('ลบห้อง '+v.name+' แล้ว')
}
function chooseRoom(i){
 chosen=plans[i]
 if(location.hash==='#myrooms'){location.hash=roomHash();return}history.replaceState(null,'',roomHash())
 refreshIntro()
}
function editRoom(i){
 if(!user)return login(()=>editRoom(i))
 if(!everything.done){notify('กำลังเตรียมโมเดล 3D…');return void bringAll().then(()=>{if(page==='home')editRoom(i)},()=>notify('โหลดโมเดลไม่ได้ กรุณาลองอีกครั้ง'))}
 backup=chosen
 working=i<0?{name:freeName('ห้องใหม่'),w:4,d:5,h:2.7,wall:'#e2d3bf',floor:'#b6875e',pattern:0,set:0,cuts:[],paint:{},sides:{},stairs:[]}:{...plans[i],h:wallHigh(plans[i]),sides:{...plans[i].sides},stairs:stairsIn(plans[i]),paint:{...plans[i].paint},cuts:(plans[i].cuts||[]).map(c=>({...c})),...(plans[i].posts?{posts:plans[i].posts.map(p=>({...p}))}:{})};delete working.beams
 bucket=null
 let v=working
 function tones(k,t,palette){
 return '<fieldset><legend>'+t+'</legend><div class="tones">'+palette.map(c=>'<button type="button" aria-label="'+t+' '+c+'" data-tone="'+k+'" data-c="'+c+'" style="background:'+c+'" onclick="setTone(this)"></button>').join('')+'<input aria-label="กำหนด'+t+'เอง" id="'+k+'" type="color" value="'+v[k]+'"></div></fieldset>'
 }
 let [tileBox,skirtBox,postBox]=shellHTML().match(/<fieldset.*?<\/fieldset>/g)
 dock(i<0?'สร้างห้องใหม่':'แก้ไขห้อง',planHTML(v,i<0,{
  size:(i<0?startsHTML():'')+'<fieldset class="nameBox"><legend><label for="roomName">ชื่อห้อง</label></legend><input id="roomName" maxlength="60" required placeholder="เช่น ห้องทำงานชั้นสอง" value="'+esc(v.name)+'"><div id="nameIssue" role="alert"></div></fieldset>'+kindHTML()+'<fieldset class="sizeBox"><legend>ขนาดห้อง'+tipDot('room')+'</legend>'+stepBox('roomw','กว้าง',v.w)+stepBox('roomd','ยาว',v.d)+'</fieldset>'+highHTML(v.h)+(v.set?'<div class="setRow"><span>มีชุดตัวอย่าง'+sets[v.set]+'วางอยู่<small id="fitNote"></small></span><button type="button" class="outline" onclick="working.set=0;this.parentNode.remove();readPlan()">เอาออก</button></div>':''),
  shape:shapeHTML()+sidesHTML(),
  wall:wallHTML(tones('wall','สีผนัง',wallTones))+tileBox+skirtBox,
  floor:'<fieldset class="floorBox"><legend><span>ลายพื้น <span id="floorName"></span>'+tipDot('floor')+'</span><button type="button" id="floorTone" onclick="toneTouched=false;pickFloor(working.pattern)">ใช้สีแนะนำ</button></legend><div class="floorTabs" role="group" aria-label="หมวดลายพื้น">'+floorGroups.map((n,k)=>'<button type="button" data-floors="'+k+'" onclick="showFloors('+k+')">'+n+'</button>').join('')+'</div><div class="textures">'+floorOrder.map(k=>'<button type="button" data-pattern="'+k+'" data-group="'+floorKinds[k][1]+'" onclick="pickFloor('+k+')"><canvas width="184" height="112"></canvas>'+floorKinds[k][0]+'</button>').join('')+'</div></fieldset>'+tones('floor','สีพื้น',isGrass(v.pattern)?grassTones:woodTonesFloor),
  extra:postBox+'<div id="mapSpot" hidden></div>'+stairsHTML()}))
 document.querySelector('#roomDock h2').insertAdjacentHTML('afterend','<output id="sqm" aria-label="พื้นที่ห้อง"></output>');document.querySelector('.stairHint').after(document.querySelector('.stairNow'))
 $('planForm').oninput=e=>{if(e.target.id==='floor')toneTouched=true;if(e.target.id==='wall')return pickWallTone(e.target.value);readPlan()}
 $('planForm').onsubmit=commitRoom
 $('roomName').onkeydown=e=>e.stopPropagation()
 cutBase=null;redrawShape=mountShape(()=>{cutBase=null;readPlan()})
 toneTouched=i>=0;showFloors(floorKinds[v.pattern][1])
 mountKinds();mountSides();mountShell();mountStairs();releaseStage();previewPlan();mountWalls();mountPlan(i<0);readPlan();redrawShape()
}
// the pieces as last drawn: typing 10 passes through 1, which must not squash them for good
let redrawShape=()=>{},cutBase=null
// a new room follows the colour each pattern looks best in, until the customer picks a floor colour
let toneTouched=false
function setTone(b){if(b.dataset.tone==='wall')return pickWallTone(b.dataset.c);toneTouched=true;$(b.dataset.tone).value=b.dataset.c;readPlan()}
const woodTonesFloor=['#ebd8ba','#d6ac7c','#b6875e','#86573a','#594134','#b4afaa','#494542'],grassTones=['#66893a','#4f8a38','#7f9f45','#93a653','#416f30','#9b9550','#b09a5c']
// a lawn is green and a floor is not, so changing from one to the other starts again from the suggested colour
function pickFloor(k){if(isGrass(k)!==isGrass(working.pattern))toneTouched=false;working.pattern=k;if(!toneTouched)$('floor').value=floorKinds[k][2];floorTones();readPlan()}
function floorTones(){let l=isGrass(working.pattern)?grassTones:woodTonesFloor;document.querySelectorAll('[data-tone=floor]').forEach((b,i)=>{b.dataset.c=l[i];b.style.background=l[i];b.setAttribute('aria-label','สีพื้น '+l[i])})}
function showFloors(k){document.querySelectorAll('[data-floors]').forEach(b=>{let on=+b.dataset.floors===k;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)});document.querySelectorAll('[data-pattern]').forEach(b=>b.hidden=+b.dataset.group!==k);floorPics()}
// only the group on show is drawn, a few at a time, so changing the colour stays quick
let picRun=0
function floorPics(){
 let tone=b=>toneTouched&&isGrass(+b.dataset.pattern)===isGrass(working.pattern)?working.floor:floorKinds[+b.dataset.pattern][2],run=++picRun,list=[...document.querySelectorAll('[data-pattern]:not([hidden])')].filter(b=>b.dataset.color!==tone(b))
 let next=()=>{let b=list.shift();if(run!==picRun||!b||!working||!b.isConnected)return;let k=+b.dataset.pattern,c=b.firstChild,w=floorKinds[k][3];surface(c,b.dataset.color=tone(b),k,w,w*c.height/c.width,false);setTimeout(next)};next()
}
function backToList(){cancelPlan();roomList()}
function problem(v){
 let key=roomKey(v.name)
 if(!key)return v.name?'กรุณาระบุชื่อห้อง':''
 return !roomValid({...v,w:4,d:4,cuts:[],h:2.7,paint:{}})||plans.some(p=>p.id!==v.id&&roomKey(p.name)===key)?'มีชื่อนี้แล้ว กรุณาเปลี่ยนชื่อห้อง':''
}
function readPlan(){
 let v=working
 v.name=$('roomName').value
 v.floor=$('floor').value
 let valid=['roomw','roomd','roomh'].every(k=>$(k).validity.valid)
 if(valid)v.h=+$('roomh').value
 if(valid){let w=+$('roomw').value,d=+$('roomd').value,w0=v.w,d0=v.d;if(w!==w0||d!==d0){cutBase??={w:w0,d:d0,cuts:v.cuts};v.w=w;v.d=d;v.cuts=cutBase.cuts.map(c=>({...c}));refitCuts(v,cutBase.w,cutBase.d);seatShell(v);redrawShape()}}
 seatShell(v);$('sqm').textContent=valid?sizeText(v):'—'
 $('nameIssue').textContent=problem(v)
 $('savePlan').disabled=!valid||!!shapeIssue(v)||!!problem(v)||!roomKey(v.name)
 document.querySelectorAll('[data-tone]').forEach(b=>b.classList.toggle('selected',(b.dataset.tone==='wall'&&bucket||{tone:v[b.dataset.tone]}).tone===b.dataset.c));showWalls();showKinds();showSides();showShell();showStairs()
 document.querySelectorAll('[data-pattern]').forEach(b=>{let on=+b.dataset.pattern===v.pattern;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)});$('floorName').textContent='· '+floorKinds[v.pattern][0];$('floorTone').hidden=v.floor===floorKinds[v.pattern][2];floorPics()
 if($('fitNote'))$('fitNote').textContent=fitPlan(v)?'':'ห้องเล็กกว่าชุดตัวอย่าง จึงแสดงเฉพาะห้องเปล่า'
 showPlan(valid);stageResize()
}
function fitPlan(v){let m=roomShape(v).main;return !v.set||!!m&&m.w>=2.5&&m.d>=2.6}
async function commitRoom(e){
 e.preventDefault()
 if(!user)return login(()=>editRoom(-1))
 let v={...working,name:working.name.trim(),paint:ownPaint(working),sides:ownSides(working)},steps=v.stairs;delete v.stairs;if(!v.cuts.length)delete v.cuts;if(!Object.keys(v.sides).length)delete v.sides;if(!Object.keys(v.paint).length)delete v.paint;if(!openRoom(v)){delete v.kind;delete v.view}delete v.beams;for(let k of ['tile','posts','skirt'])if(v[k]===undefined||v[k]?.length===0)delete v[k]
 if(!roomValid(v)||problem(v))return
 let btn=$('savePlan');btn.disabled=true
 try{
 if(user)v=await api('rooms',v)
 else{
 let local=localRooms()
 if(local.some(p=>p.id!==v.id&&roomKey(p.name)===roomKey(v.name)))throw Error('409')
 v.id=v.id||crypto.randomUUID()
 localStorage.setItem(localKey,JSON.stringify([v,...local.filter(p=>p.id!==v.id)]))
 }
 if(!btn.isConnected)return
 plans=[v,...plans.filter(p=>p.id!==v.id)];keepStairs(v,steps);chosen=v;working=backup=bucket=null;let there=location.hash===roomHash();location.hash=roomHash();if(there||!$('roomDock'))refreshIntro();notify('บันทึกในเครื่องแล้ว · กำลังซิงก์')
 }catch(error){btn.disabled=false;let msg=$('nameIssue');if(msg){msg.textContent=error.message==='409'?'มีชื่อนี้แล้ว กรุณาเปลี่ยนชื่อห้อง':'บันทึกไม่สำเร็จ โปรดลองอีกครั้ง';msg.scrollIntoView({block:'center'})}}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.open&&$('roomDock'))cancelPlan()})
function surface(c,color,kind,w,d,shade=true){
 let g=c.getContext('2d'),W=c.width,H=c.height,seed=28
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 g.fillStyle=color;g.fillRect(0,0,W,H)
 let s=Math.max(6,Math.min(W/w,H/d))
 function plank(x,y,a,b,wood){
 g.fillStyle=rand()<.5?'rgba(255,239,209,'+rand()*.16+')':'rgba(49,21,5,'+rand()*.135+')';g.fillRect(x,y,a,b)
 g.strokeStyle='rgba(40,22,9,.35)';g.lineWidth=Math.max(.6,s*.0018);g.strokeRect(x,y,a,b)
 if(!wood)return
 if(floorTimber)return timber(g,x,y,a,b,s,rand)
 for(let n=0;n<Math.min(46,b);n++){let p=y+rand()*b;g.strokeStyle=rand()<.5?'#3c210d18':'#ffffef15';g.lineWidth=.3+rand();g.beginPath();g.moveTo(x,p);g.bezierCurveTo(x+a*.45,p+rand()*4,x+a*.68,p-rand()*3,x+a,p);g.stroke()}
 }
 if(kind===0){
 let b=Math.max(9,s*.19),a=b*7
 for(let i=0;i*b<H;i++)for(let x=-a*(i%3)/3;x<W;x+=a)plank(x,i*b,a,b,true)
 }else if(kind===1){
 g.save();g.translate(W/2,H/2);g.rotate(-Math.PI/4)
 let b=Math.max(12,s*.15),n=Math.ceil(Math.hypot(W,H)/b*.52)+7
 for(let i=-n;i<n;i++)for(let j=-n-8;j<n;j+=8){
 let x=(j+(8-i%8)%8)*b,y=i*b
 plank(x,y,4*b,b,true);g.save();g.translate(x+5*b,y);g.rotate(Math.PI/2);plank(0,0,4*b,b,true);g.restore()
 }
 g.restore()
 }else if(kind===2){
 let a=Math.max(12,s*.6)
 for(let y=0;y<H;y+=a)for(let x=0;x<W;x+=a){plank(x,y,a,a,false);g.strokeStyle='#fff8';g.strokeRect(x,y,a,a)}
 }else if(kind===3){
 for(let i=0;i<W*H/65;i++){g.fillStyle=['#f3eade88','#332b2366','#83685177','#fffc'][i%4];let x=rand()*W,y=rand()*H,r=rand()*3+.4;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x-r*.7,y+r);g.fill()}
 }
 if(kind>3)paintFloor(c,color,kind,Math.max(floorKinds[kind][4],Math.min(W/w,H/d)),rand)
 if(!shade)return
 let a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,'#24150d75');a.addColorStop(.08,'#24150d22');a.addColorStop(1,'#fff4d810');g.fillStyle=a;g.fillRect(0,0,W,H)
 a=g.createLinearGradient(0,0,W,0);a.addColorStop(0,'#1d110c58');a.addColorStop(.07,'#32190000');a.addColorStop(1,'#6b442412');g.fillStyle=a;g.fillRect(0,0,W,H)
}
let plateMemo={}
// a skirting board: straight up, then a small rounded shoulder. way: the side that looks into the room
function skirtingOf(u,h,q,[axis,way]){
 let g=new T.BoxGeometry(u,h,q,1,7,1),p=g.attributes.position,deep=axis==='x'?u:q,row=[[0,1],[.68,1],[.76,.93],[.80,.74],[.86,.70],[.93,.62],[.975,.48],[1,.30]]
 for(let i=0;i<p.count;i++){let k=Math.round((p.getY(i)/h+.5)*7),[y,d]=row[k];p.setY(i,(y-.5)*h);let v=axis==='x'?p.getX(i):p.getZ(i);if(v*way>0)axis==='x'?p.setX(i,way*(d-.5)*deep):p.setZ(i,way*(d-.5)*deep)}
 g.computeVertexNormals();return g
}
// boxes in one mesh: [x0,x1,y0,y1,z0,z1]. Plaster keeps its size; a painted canvas is spread over the whole wall: over=[along x, a, b, height]
function blockGeo(list,over){
 return joinGeo(list.map(([x0,x1,y0,y1,z0,z1])=>{let u=x1-x0,b=y1-y0,q=z1-z0,g=new T.BoxGeometry(u,b,q).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),U=g.attributes.uv,p=g.attributes.position
  for(let i=0;i<U.count;i++){let f=i>>2,X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);if(over){let s=over[0]?X:Z,t=(s-over[1])/(over[2]-over[1]);U.setXY(i,over[0]?t:1-t,Y/over[3])}else U.setXY(i,f<2?Z:X,f===2||f===3?Z:Y)}return g}))
}
function joinGeo(list){
 let P=[],N=[],U=[],I=[];for(let g of list){let o=P.length/3,a=g.attributes;for(let x of a.position.array)P.push(x);for(let x of a.normal.array)N.push(x);for(let x of a.uv.array)U.push(x);for(let i of g.index.array)I.push(i+o);g.dispose()}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g
}
function floorShape(shape,w,d){
 if(!shape.cut)return new T.PlaneGeometry(w,d)
 let P=[],U=[],N=[],I=[];shape.cells.forEach((c,n)=>{for(let [x,z] of [[c.x0,c.z1],[c.x1,c.z1],[c.x1,c.z0],[c.x0,c.z0]]){P.push(x,-z,0);U.push(x/w+.5,.5-z/d);N.push(0,0,1)}I.push(n*4,n*4+1,n*4+2,n*4,n*4+2,n*4+3)})
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g
}
// soft darkness on the floor along the foot of a wall, as a strip of its own that comes and goes with the wall
const footShade={}
function footMat(plain){
 return footShade[plain]??=(()=>{let c=document.createElement('canvas');c.width=4;c.height=128;let g=c.getContext('2d'),f=g.createLinearGradient(0,0,0,128);for(let [t,k] of plain?[[0,'#1e18144d'],[.35,'#1e18141a'],[1,'#1e181400']]:[[0,'#24150d75'],[.3,'#24150d26'],[1,'#24150d00']])f.addColorStop(t,k);g.fillStyle=f;g.fillRect(0,0,4,128)
  let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});m.userData.noSun=true
  if(!renderer){let f=document.createElement('canvas');f.width=4;f.height=128;let q=f.getContext('2d');q.translate(0,128);q.scale(1,-1);q.drawImage(c,0,0);m.pixels=q.getImageData(0,0,4,128)}return m})()
}
// walk: a walker (walk.js), or 'annex' for a room that is only looked into through a door: that one is built and handed back
let zoomKept=null // the distance of the camera, carried along when the customer goes on in the next room of the same home
function previewPlan(walk,only,within=false){
 let part=walk==='part',annex=walk==='annex'||part,suite=null;if(annex)walk=null;else within=!!walk
 let c=snap||$('space'),still=annex||!!snap,cam=walk?walk.cam:new T.OrthographicCamera(-4,4,4,-4,.005,600),a=.76,e=still?.54:roomTilt*Math.PI/180,z=still?.93:zoomKept??1,drag,scene,key,lastSpec='',frame=0,resources=[],alive=true
 let stopPerson,stopCamera;if(!still)zoomKept=null
 // near: while a piece is moved on a phone its room fills the free part of the picture (the shares of the height from and to). The view
 // goes there and back without a jump, also when the picture itself changes its size: near.seen is what was last drawn, in pixels
 let near={on:false,z:1,t:0,free:[0,1]},nearer=(on,free)=>{let old=near.on+'_'+near.free;if(on!==near.on){near.z=1;near.from=near.seen;near.t=performance.now()}near.on=nearer.on=!!on;if(free)near.free=free.map(n=>Math.round(n*200)/200);if(old!==near.on+'_'+near.free)refresh()}
 let stopStudio
 function free(){if(scene)scene.userData.gone=true;suite?.end();suite=null;stopStudio?.();stopCamera?.();stopPerson?.();key?.shadow.dispose();resources.forEach(r=>r.dispose());resources=[]}
 function own(r){resources.push(r);return r}
 function build(v){
 free();scene=new T.Scene();key=lights(scene,true)
 scene.userData.plot={W:v.w,D:v.d};let {w,d,floor,pattern}=v,h=wallHigh(v),th=Math.min(.115,w/8,d/8),X=-w/2,Z=-d/2,shape=roomShape(v),room=shape.main
 key.position.set(-2,6,3)
 let simple=(color)=>own(new T.MeshStandardMaterial({color,roughness:.75}))
 function box(x,y,l,u,b,q,m,lip){
 let mesh=new T.Mesh(own(lip?skirtingOf(u,b,q,lip):new T.BoxGeometry(u,b,q)),typeof m==='string'?simple(m):m)
 if(m.normalMap){let U=mesh.geometry.attributes.uv,s=[[q,b],[q,b],[u,q],[u,q],[u,b],[u,b]];for(let i=0;i<U.count;i++){let k=s[i>>2];U.setXY(i,U.getX(i)*k[0],U.getY(i)*k[1])}} // plaster keeps its size
 mesh.position.set(x,y,l);mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);return mesh
 }
 for(let c of shape.cells)box((c.x0+c.x1)/2,-.092,(c.z0+c.z1)/2,c.x1-c.x0,.18,c.z1-c.z0,isGrass(pattern)?'#6b5139':'#dedbd6')
 let plate=document.createElement('canvas'),unit=renderer&&floorTimber?[Math.min(330,1500/Math.max(w,d)),Math.min(460,2048/Math.max(w,d)),Math.min(640,3072/Math.max(w,d))][gfx.level]:pattern>3?Math.min(440,2048/Math.max(w,d)):Math.min(320,1400/Math.max(w,d));if(snap)unit=Math.min(unit,160)
 plate.width=Math.max(128,Math.round(w*unit));plate.height=Math.max(128,Math.round(d*unit))
 let g=plate.getContext('2d'),spec=[floor,pattern,w,d,plate.width].join()
 if(plateMemo.spec!==spec){let c=document.createElement('canvas');c.width=plate.width;c.height=plate.height;surface(c,floor,pattern,w,d,false);plateMemo={spec,c}}
 g.drawImage(plateMemo.c,0,0)
 function shade(x,y,r,b){
 g.save();g.translate((x-X)*plate.width/w,(y-Z)*plate.height/d);g.scale(r*plate.width/w,b*plate.height/d)
 let f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,'#160e08a6');f.addColorStop(.66,'#2113075c');f.addColorStop(1,'#20110a00');g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore()
 }
 let order=0;function put(id,x,y){
 let o=products[id],f=furniture(o);f.position.set(x,.01,y);f.userData.stock=id+1;f.userData.piece='custom'+order++;scene.add(f);if(working&&!shine())shade(x,y,o.w/135,o.d/122)
 }
 if(v.set&&fitPlan(v)){
 let x=room.x,z=room.z0
 if(v.set===1){put(4,x,z+1.14);if(room.w>=3){put(9,x-1.17,z+.35);put(9,x+1.17,z+.35)}}
 else{put(0,x,z+.56);put(3,x,z+1.81);if(room.w>=4)put(1,room.x0+.61,z+1.8)}
 }
 let texture=own(new T.CanvasTexture(plate));texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=16
 let real=!!(renderer&&tx['wall-n']&&shine()),fm
 const here={box:{value:new T.Vector3(w/2,d/2,h)},floor:{value:new T.Color(floor).lerp(new T.Color('#fff'),.25)},seat:{value:new T.Matrix4()}} // this room, for the shading of its walls and floor
 scene.userData.roomU=here
 if(real&&!isGrass(pattern)){ // boards, tiles and stone take light, shadow and reflections like the furniture does
 let group=floorKinds[pattern][1],bright=[.44,.22,.30,.96][group],relief=own(reliefOf(texture,plate.width,plate.height,[5,7,4,5][group]*(gfx.small?.7:1)));if(pattern===18)bright=.13;if(pattern===3)bright=.2;if(pattern===26||pattern===27||pattern===28)bright=.26
 fm=own(madeOf({map:texture,normalMap:relief.texture,normalScale:new T.Vector2(1,1),roughness:bright,envMap:shine(),envMapIntensity:group===3?.3:.85},{room:here}));if(group===0)Object.assign(fm,{roughness:.40})
 }else{fm=own(new T.MeshBasicMaterial({map:texture}));fm.userData.lawn=isGrass(pattern)}
  if(!renderer){let buf=document.createElement('canvas');buf.width=plate.width;buf.height=plate.height;let flip=buf.getContext('2d');flip.translate(0,buf.height);flip.scale(1,-1);flip.drawImage(plate,0,0);fm.pixels=flip.getImageData(0,0,buf.width,buf.height)}
 let ground=new T.Mesh(own(floorShape(shape,w,d)),fm);ground.rotation.x=-Math.PI/2;ground.position.y=.001;ground.receiveShadow=real;scene.add(ground)
 if(!still)scene.userData.turf=growTurf(scene,v,shape,texture,own)
 // the colour of a wall is painted on its own, so trying one out does not build the room again
 function plaster(base,w){
 if(real){let m=own(madeOf({color:wallTone(v,w.key),roughness:1,roughnessMap:tx['wall-m'],normalMap:tx['wall-n'],normalScale:new T.Vector2(.95,-.95),envMap:shine(),envMapIntensity:.7},{room:here,plaster:true}));m.userData.tint=c=>m.color.set(c);return m} // darker towards the floor and towards the corner it shares with another wall
 let c=document.createElement('canvas');c.width=512;c.height=512;let g=c.getContext('2d'),tex=own(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace
 let mat=own(new T.MeshBasicMaterial({map:tex}))
 mat.userData.tint=color=>{
 g.setTransform(1,0,0,1,0,0);g.fillStyle=color;g.fillRect(0,0,512,512)
 let sh=g.createLinearGradient(0,0,0,512);sh.addColorStop(0,'#fff5dd0d');sh.addColorStop(.7,'#24161209');sh.addColorStop(1,'#30190840');g.fillStyle=sh;g.fillRect(0,0,512,512)
 let a=g.createLinearGradient(base?0:512,0,base?512:0,0);let f=Math.min(.5,.4/w.len);a.addColorStop(0,w.inner?'#40231140':'#30190805');a.addColorStop(f,'#3019080b');a.addColorStop(Math.max(f,.95),'#ffebcd08');a.addColorStop(1,'#edc39912');g.fillStyle=a;g.fillRect(0,0,512,512)
 tex.needsUpdate=true;if(!renderer){g.translate(0,512);g.scale(1,-1);g.drawImage(c,0,0);mat.pixels=g.getImageData(0,0,512,512)}}
 mat.userData.tint(wallTone(v,w.key));return mat
 }
 let cap=simple('#fcfbf9'),flat=c=>{if(real)return own(madeOf({color:c,roughness:.5,envMap:shine(),envMapIntensity:.9},{room:here}));let k=document.createElement('canvas');k.width=k.height=4;let g=k.getContext('2d');g.fillStyle=c;g.fillRect(0,0,4,4);let t=own(new T.CanvasTexture(k));t.colorSpace=T.SRGBColorSpace;let m=own(new T.MeshBasicMaterial({map:t}));if(!renderer)m.pixels=g.getImageData(0,0,4,4);return m}
 let skirt=real?{B:flat('#fbfaf7'),L:flat('#fbfaf7')}:{B:flat('#e8dfcf'),L:flat('#dcd2c0')},see=m=>{let q=own(m.clone());if(m.userData.room)q.userData={room:here,plaster:m.userData.plaster};q.pixels=m.pixels;Object.assign(q,{transparent:true,opacity:.2,depthWrite:false});return q},capSee=see(cap);capSee.opacity=.5
 let thick=w=>w.gap>999?th:w.len<=1&&w.gap<=1?w.gap:Math.min(th,w.gap),every=[...shape.walls,...shape.open]
 scene.userData.walls=every.map(w=>{
 // outside the room the wall has a thickness; a slim gap or a column is filled up completely
 let flat2=alongX(w.k),out=wallWay[w.k][flat2?1:0]<0?1:-1,t=thick(w),a=w.a+(w.outer||out>0?.002:0),b=w.b-(w.outer||out>0?.002:0),m=plaster(w.k==='B'||w.k==='R',w);if(shape.cut&&!flat2&&!real)m.color.setScalar(.945)
 let put=(y,h,m,t0,t1,a0=a,b0=b,lip)=>flat2?box((a0+b0)/2,y,w.p+out*(t0+t1)/2,b0-a0,h,Math.abs(t0-t1),m,lip&&['z',-out]):box(w.p+out*(t0+t1)/2,y,(a0+b0)/2,Math.abs(t0-t1),h,b0-a0,m,lip&&['x',-out])
 let td=within?t/2-.0015:t,face=put(h/2,h,m,0,td),top=put(h+.009,.018,cap,0,td),board=put(.055,.11,skirt[flat2?'B':'L'],-.024,0,w.a,w.b+(w.outer?.024:0),real)
 face.castShadow=top.castShadow=board.castShadow=false;if(real){board.receiveShadow=true}
 // how far the floor reaches in front of it
 let reach=floorEven(pattern)?.6:1.1;for(let i=0;i<5;i++)for(let q=.1;q<reach;q+=.1){let u=w.a+w.len*(i+.5)/5,x=flat2?u:w.p-out*q,z=flat2?w.p-out*q:u;if(!shape.inside(x,z,-.001)){reach=q;break}}
 let foot=new T.Mesh(own(new T.PlaneGeometry(w.len,reach)),footMat(floorEven(pattern)));foot.rotation.set(-Math.PI/2,0,wallWay[w.k][2]*Math.PI/180,'XYZ');let q=-out*reach/2;foot.position.set(flat2?w.a+w.len/2:w.p+q,.0025,flat2?w.p+q:w.a+w.len/2);foot.renderOrder=1;foot.userData.beam=true;if(real)foot.scale.setScalar(1e-4);scene.add(foot)
 let tile=null,spots=patchesOn(v,w);if(real&&(tiled(v,w)||spots.length)&&sideOf(v,w.key)==='wall'){tile=new T.Mesh(own(new T.BufferGeometry()),own(tileMat(tileOf(v.tile,w.key),here)));tile.frustumCulled=false;for(let q of spots){let m=new T.Mesh(own(new T.BufferGeometry()),own(tileMat({p:q.p??v.tile.p,c:q.c},here)));m.receiveShadow=true;m.userData.beam=true;m.userData.spot=q;m.frustumCulled=false;tile.add(m)};tile.receiveShadow=true;tile.userData.beam=true;scene.add(tile)}
 if(v.skirt===0)board.layers.set(7)
 let q9={w,face,top,board,foot,tile,holes:[],through:[],t,looks:[m,shape.cut&&see(m),cap,capSee],ghost:false,shown:true,tone:wallTone(v,w.key),kind:sideOf(v,w.key),cuts:[]};if(v.kind==='garden'&&w.gap>999&&q9.kind==='wall')board.layers.set(7)
 // where a joined door stands the wall and its skirting are really open: [from, to, top] along the wall
 // cuts: joined doors, holes: doors and windows that are set into the wall: [from, to, top, bottom]
 q9.refit=()=>{let H=q9.high??h,gaps=[...q9.cuts.map(([p,q,y])=>[p,q,y,0]),...q9.holes,...q9.through],sig=JSON.stringify([H,gaps,q9.thin||0]);if(sig===(q9.sig??(tile?'':JSON.stringify([h,[],0]))))return false;q9.sig=sig
  let blocks=(top,list)=>{let xs=[...new Set([a,b,...list.flatMap(g=>[g[0],g[1]]).filter(x=>x>a+.002&&x<b-.002)])].sort((p,q)=>p-q),out=[];for(let i=0;i<xs.length-1;i++){let l=xs[i],r=xs[i+1],m=(l+r)/2,y=0;for(let [,,y1,y0] of list.filter(g=>m>g[0]&&m<g[1]).sort((p,q)=>p[3]-q[3])){if(y0>y+.002)out.push([l,r,y,Math.min(top,y0)]);y=Math.max(y,y1)}if(y<top-.002)out.push([l,r,y,top])}return out.filter(q=>q[3]-q[2]>.002)}
  if(tile){let t9=Math.min(H,v.tile.h||h);for(let m of tile.children){let s=m.userData.spot,a9=w.a+s.a,b9=w.a+s.b,list=blocks(H,gaps).map(([l,r,y0,y1])=>[Math.max(l,a9),Math.min(r,b9),Math.max(y0,s.y0),Math.min(y1,s.y1)]).filter(q=>q[1]-q[0]>.004&&q[3]-q[2]>.004),far=w.p-out*.0105;m.geometry.dispose();m.geometry=own(list.length?blockGeo(list.map(([l,r,y0,y1])=>flat2?[l,r,y0,y1,Math.min(w.p,far),Math.max(w.p,far)]:[Math.min(w.p,far),Math.max(w.p,far),y0,y1,l,r])):new T.BufferGeometry())}
   let list9=tiled(v,w)?blocks(t9,gaps):[];tile.geometry.dispose();tile.geometry=own(!list9.length?new T.BufferGeometry():blockGeo(list9.map(([l,r,y0,y1])=>flat2?[l,r,y0,y1,Math.min(w.p,w.p-out*.008),Math.max(w.p,w.p-out*.008)]:[Math.min(w.p,w.p-out*.008),Math.max(w.p,w.p-out*.008),y0,y1,l,r])))}
  if(!gaps.length&&!q9.open&&!q9.thin){face.scale.y=H/h;face.position.y=H/2;top.position.y=H+.009;return true}
  q9.open=true;let runs=(p,q,list)=>{let out=[],at=p;for(let [l,r] of [...list].sort((p,q)=>p[0]-q[0])){if(l>at+.002)out.push([at,l]);at=Math.max(at,r)}if(q>at+.002)out.push([at,q]);return out}
  let solid=blocks(H,gaps),deep=face.geometry.parameters?.[flat2?'depth':'width']??q9.deep;q9.deep??=deep;deep=q9.thin?Math.min(q9.deep,within?Math.max(.008,q9.thin/2-.001):q9.thin):q9.deep;let swap=(m,g)=>{m.geometry.dispose();m.geometry=own(g);m.scale.set(1,1,1);m.position.set(0,0,0)},mid=w.p+out*deep/2
  swap(face,blockGeo(solid.map(([l,r,y0,y1])=>flat2?[l,r,y0,y1,mid-deep/2,mid+deep/2]:[mid-deep/2,mid+deep/2,y0,y1,l,r]),m.normalMap?null:[flat2,a,b,h]))
  swap(top,blockGeo(runs(a,b,gaps.filter(c=>H<=c[2]+.01&&H>c[3])).map(([l,r])=>flat2?[l,r,H,H+.018,mid-deep/2,mid+deep/2]:[mid-deep/2,mid+deep/2,H,H+.018,l,r])))
  let lip=runs(w.a,w.b+(w.outer?.024:0),gaps.filter(c=>c[3]<.1)).map(([l,r])=>{let g=flat2?(real?skirtingOf(r-l,.11,.024,['z',-out]):new T.BoxGeometry(r-l,.11,.024)):(real?skirtingOf(.024,.11,r-l,['x',-out]):new T.BoxGeometry(.024,.11,r-l));return g.translate(flat2?(l+r)/2:w.p-out*.012,.055,flat2?w.p-out*.012:(l+r)/2)});swap(board,joinGeo(lip));return true}
 if(q9.kind!=='wall'){for(let m of [face,top,board,foot])m.removeFromParent();tile?.removeFromParent();q9.rail=sideRail(scene,v,q9,own,real)}
 return q9})
 // the corner between two walls is closed on top when both are drawn
 let ends=scene.userData.walls.filter(q=>q.kind==='wall'),posts=[];for(let p of ends)if(alongX(p.w.k))for(let q of ends)if(!alongX(q.w.k)){let x=q.w.p,z=p.w.p,o1=q.w.k==='L'?-1:1,o2=p.w.k==='B'?-1:1
 if((o1<0?p.w.a:p.w.b)!==x||(o2<0?q.w.a:q.w.b)!==z)continue
 let f=within?.49:1,m=box(x+o1*q.t*f/2,(h+.018)/2,z+o2*p.t*f/2,q.t*f,h+.018,p.t*f,cap);m.castShadow=false;posts.push([m,p,q])}
 // for the current point of view: walls behind the room are drawn, walls in front of it are left out, and an inner wall
 // that stands in front of floor turns to glass
 let shell=drawShell(scene,v,here,own)
 scene.userData.ghosts=(az,el)=>{let change=false;wallHoles(scene);for(let q of scene.userData.walls){
  if(q.kind!=='wall'){q.shown=az==='in'||wallFaces(q.w.k,az,el);continue}
  let on=az==='in'||wallFaces(q.w.k,az,el),g=on&&az!==null&&az!=='in'&&!q.mate&&hidesFloor(shape,q.w,az,el,h),low=on&&typeof az==='number'&&scene.userData.blocks?.(q,az,el,h)||0;if(on!==q.shown){q.shown=on;for(let m of [q.face,q.top,q.board,q.foot])m.visible=on;change=true}if(q.tile)q.tile.visible=on&&!g
  let top=Math.max(h,q.tall||0),high=top+(Math.min(.38,top)-top)*low;q.low=low;if(high!==(q.high??h)){q.high=high}
  if(q.refit())change=true // between two joined rooms the wall is cut low, like in an architect's model
  if(g!==q.ghost){q.ghost=g;q.face.material=q.looks[+g];q.top.material=q.looks[2+g];q.face.renderOrder=q.top.renderOrder=g?4:0;change=true}}
  shell(az,el);if(change){for(let [m,p,q] of posts){m.visible=p.shown&&q.shown&&!p.ghost&&!q.ghost;let H=(Math.min(p.high??h,q.high??h)+.018)/(h+.018);m.scale.y=H;m.position.y=H*(h+.018)/2;let f=within?.49:1,sx=Math.min(1,(q.thin||q.t)/q.t),sz=Math.min(1,(p.thin||p.t)/p.t);m.scale.x=sx;m.scale.z=sz;m.position.x=q.w.p+(q.w.k==='L'?-1:1)*q.t*f*sx/2;m.position.z=p.w.p+(p.w.k==='B'?-1:1)*p.t*f*sz/2}scene.backdrop=null}scene.userData.hung?.(az,el)}
 // a colour being tried on one wall wins over what is painted there
 scene.userData.dress=(v,trial)=>{for(let q of scene.userData.walls){let c=trial?.key===q.w.key?trial.tone:wallTone(v,q.w.key);if(c===q.tone)continue;q.tone=c;q.looks[0].userData.tint(c);if(q.looks[1]){q.looks[1].pixels=q.looks[0].pixels;q.looks[1].color.copy(q.looks[0].color)};scene.backdrop=null}}
 if(still)stopStudio=mountStudio(scene,cam,v,false,()=>{},()=>{})
 else if(walk){walk.enter(scene,refresh,own);stopPerson=addResident(scene,refresh,v,false);stopCamera=mountRoomCamera(scene,cam,v,false);stopStudio=mountStudio(scene,cam,v,false,refresh,()=>{});if(renderer)suite=mountSuite(scene,v,key,refresh,true);walk.start(suite)}
 else if(working){if(v.id&&renderer){doorMarks(scene,v);suite=mountSuite(scene,v,key,refresh,false,true)}}
 else{stopPerson=addResident(scene,refresh,v);stopCamera=mountRoomCamera(scene,cam,v,true);stopStudio=mountStudio(scene,cam,v,true,refresh,(deg,top,el,near)=>{a=deg*Math.PI/180;e=top?Math.PI/2-.001:el??homeTilt*Math.PI/180;if(near)z=1;refresh()});if(renderer)suite=mountSuite(scene,v,key,refresh)}
 if(renderer&&!still&&!walk&&!annex){let plain=roomShape(v).cells.map(q=>[q.x0,q.z0,q.x1,q.z1].map(n=>Math.round(n*100)/100));scene.userData.paper=mountPaper(scene,()=>suite?suite.plots():[{cells:plain,high:wallHigh(v)}],own)}
 }
 function draw(){
 frame=0;if(!alive)return
 let v=working||chosen;if(!v)return
 let spec=JSON.stringify([v.w,v.d,wallHigh(v),v.floor,v.pattern,v.set,v.cuts,v.sides,v.kind,v.view,shellSig(v),v.posts?.length?v.wall:0]),mid=wallHigh(v)/2-.1
 if(spec!==lastSpec){if(!roomShape(v).cells.length)return;build(v);lastSpec=spec;scene.userData.zoom=()=>z;if(!still&&!walk)scene.userData.near=nearer}
 scene.userData.dress(v,working&&bucket?.over&&{key:bucket.over,tone:bucket.tone});suite?.pose(walk?'in':a,walk?1.5:e);scene.userData.ghosts(walk?'in':a,walk?1.5:e);suite?.settle();scene.userData.paper?.update(a)
 if(working)drawStairs(scene,v)
 let cut=working&&v.cuts[cutSel];if(cut||scene.cutMark){ // the piece being cut, outlined on the ground
 let m=scene.cutMark;if(!m){m=scene.cutMark=new T.Mesh(own(new T.PlaneGeometry(1,1)),own(new T.MeshBasicMaterial({color:'#ff6a2b',transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide})));m.rotation.x=-Math.PI/2;m.renderOrder=6;scene.add(m)}
 m.visible=!!cut;if(cut){m.scale.set(cut.w,cut.d,1);m.position.set(cut.x+cut.w/2-v.w/2,-.17,cut.z+cut.d/2-v.d/2)}}
 let W=c.clientWidth,H=c.clientHeight;if(!W||!H)return
 if(walk){walk.aim(W,H);let k=gfxRatio(Math.min(2.1,Math.max(1.4,devicePixelRatio),2200/Math.max(W,H)),W,H);scene.userData.turf?.step();scene.userData.world=aroundRoom(v,suite?.list);return render3(c,scene,cam,Math.round(W*k),Math.round(H*k))}
 let w=v.w+.12,d=v.d+.12,r=W/H
 let ca=still?Math.abs(Math.cos(a)):.7072,sa=still?Math.abs(Math.sin(a)):.7072,span=Math.max((w*ca+d*sa)/r,(w*sa+d*ca)*Math.sin(e)+(wallHigh(v)+.25)*Math.cos(e))*.58*z
 let fit=suite?.frame(a,e,r,[0,mid*Math.cos(e),span/z]),mx=fit?.[0]||0,my=fit?fit[1]-mid*Math.cos(e):0;if(fit)span=fit[2]*z // joined rooms: the whole of them in the middle
 if(near.on){let ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e),U=[],V=[],[f0,f1]=near.free;for(let x of [-v.w/2-.1,v.w/2+.1])for(let q of [-v.d/2-.1,v.d/2+.1])for(let y of [0,wallHigh(v)]){U.push(x*ca-q*sa);V.push(y*ce-(x*sa+q*ca)*se)}
  let lo=Math.min(...V),hi=Math.max(...V);span=Math.max((Math.max(...U)-Math.min(...U))/2/r,(hi-lo)/2/Math.max(.2,f1-f0))*1.05*near.z;mx=(Math.max(...U)+Math.min(...U))/2;my=(lo+hi)/2-mid*ce-span*(1-f0-f1)}
 if(near.t){let k=near.from&&!matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(1,(performance.now()-near.t)/420):1;if(k<1){let [s,x,y]=near.from,was=H/2/s,mix=(p,q)=>p+(q-p)*k*k*(3-2*k);mx=mix(x+was*r,mx);my=mix(y-was,my);span=mix(was,span);refresh()}else near.t=0}
 near.seen=[H/2/span,mx-span*r,my+span]
 cam.left=mx-span*r;cam.right=mx+span*r;cam.bottom=my-span;cam.top=my+span
 cam.position.set(170*Math.sin(a)*Math.cos(e),mid+170*Math.sin(e),170*Math.cos(a)*Math.cos(e));cam.lookAt(0,mid,0);cam.updateProjectionMatrix()
 scene.userData.turf?.step();let ratio=gfxRatio(Math.min(2.1,Math.max(1.4,devicePixelRatio),2200/Math.max(W,H)),W,H),paint=q=>render3(q,scene,cam,Math.round(W*ratio),Math.round(H*ratio));if(suite)suite.draw(c,cam,W,H,paint);else paint(c)
 if(near.on||near.at){let at=[span,mx,my].map(n=>n.toFixed(3)).join();if(near.at!==at){near.at=near.on||near.t?at:'';scene.userData.anchor?.()}}
 if(openNext){let u=openNext;openNext=null;studio?.open?.(u)}
 }
 function refresh(){if(!frame)frame=requestAnimationFrame(draw)}
 if(annex){build(only);scene.userData.dress(only);if(part)return {scene,free};scene.userData.ghosts('in',1.5);closeRoom(scene,only,roomShape(only),own);return {scene,free}}
 let clamp=(v,x,y)=>Math.max(x,Math.min(y,v))
 if(!walk)c.onwheel=ev=>{ev.preventDefault();if(near.on)near.z=clamp(near.z+ev.deltaY*.0011,.4,3);else z=clamp(z+ev.deltaY*.0007,.57,1.6);refresh()}
 if(still){draw();alive=false;free();return}
 if(working)planView={turn(deg,near){a=deg*Math.PI/180;if(near)z=1;refresh()},walls:()=>scene?.userData.walls||[],cam,refresh}
 stageResize=refresh;refresh()
 releaseStage=()=>{alive=false;walk?.end();cancelAnimationFrame(frame);free();emptyBank();stageResize=()=>{};releaseStage=()=>{}}
}

// ---- small pictures of every room, drawn with the furniture and colours the customer has put in it
var snap=null
const shots=new Map(),shotBox=id=>'<i class="roomShot" data-room="'+esc(id)+'" aria-hidden="true"></i>'
const layoutKey=v=>'tfw.layout.2.'+(user?.id||user?.email||'guest')+'.'+v.id+'.'+v.set
function shotState(id){
 let v=plans.find(p=>p.id===id),key=v?layoutKey(v):'tfw.layout.2.guest.'+id
 return {v,sig:JSON.stringify([key,v&&[v.w,v.d,v.h,v.wall,v.paint,v.floor,v.pattern,v.set,v.cuts,v.sides,v.kind,v.view,...shellSig(v)],localStorage.getItem(key)])}
}
function roomShot(id){
 let {v,sig}=shotState(id),old=shots.get(id);if(old?.sig===sig)return old.c
 let c=document.createElement('canvas'),keep=chosen,w=132,h=96
 for(let [k,n] of [['clientWidth',w],['clientHeight',h]])Object.defineProperty(c,k,{value:n})
 snap=c;chosen=v
 try{previewPlan()}finally{snap=null;chosen=keep}
 shots.set(id,{sig,c});return c
}
// one at a time and only when scrolled into view, so the list opens at once
let shotRun=0
function fillShots(){
 let run=++shotRun,queue=[],busyShot=false
 let next=()=>{if(run!==shotRun||working)return;let box=queue.shift();if(!box){busyShot=false;return}
  if(box.isConnected)try{box.replaceChildren(roomShot(box.dataset.room));box.classList.add('ready')}catch(e){console.error(e);box.classList.add('ready')}
  stageResize();setTimeout(next,30)}
 let see=new IntersectionObserver(rows=>{for(let r of rows)if(r.isIntersecting){see.unobserve(r.target);queue.push(r.target)}
  if(queue.length&&!busyShot){busyShot=true;setTimeout(next,320)}})
 document.querySelectorAll('.roomShot').forEach(b=>{let {sig}=shotState(b.dataset.room),old=shots.get(b.dataset.room);if(old){b.replaceChildren(old.c);b.classList.add('ready')}if(old?.sig!==sig)see.observe(b)})
}

// Search only this account and unclaimed guest records on this origin.
function rememberRoomSpecs(){
 const who=ownerOfPage()||'guest'
 for(const v of plans){
  const k='tfw.roomSpec.'+who+'.'+v.id,raw=JSON.stringify(v)
  if(textOf(k)!==raw)putText(k,raw)
 }
}
function scanRooms(){
 const owner=ownerOfPage(),found=[],seen=new Set(),specs=new Map()
 let errors=false
 function parse(t,fallback){try{return JSON.parse(t||'null')??fallback}catch{errors=true;return fallback}}
 function add(suffix,data,source,guest=false){
  const match=/^([\w-]+)\.([012])$/.exec(suffix)
  if(!match||!data||typeof data!=='object'||Array.isArray(data))return
  const [,id,n]=match,set=Number(n),live=(guest?localRooms():plans).find(p=>p.id===id),spec=specs.get(guest+'|'+id),original=live||spec?.room
  const count=Object.values(data).filter(r=>r?.v&&!r.removed).length
  const active=!!live&&original.set===set&&(!owner||!guest)&&plainText(readLayout(layoutKey(original)))===plainText(data)
  if(!active&&!count&&(!original||original.set!==set))return
  const sig=guest+'|'+suffix+'|'+plainText(data)
  if(seen.has(sig))return
  seen.add(sig)
  found.push({original,set,data,count,active,source:!live&&spec?spec.label:source})
 }
 try{
  for(const who of (owner?[owner,'guest']:['guest'])){
   const prefix=layPrefix(who),guest=who==='guest'
   const records=parse(textOf(guest?localKey:'tfw.device.v1.'+owner+'.rooms'),[])
   const savedPrefix='tfw.roomSpec.'+who+'.'
   const candidates=Object.keys(localStorage).filter(k=>k.startsWith(savedPrefix)).map(k=>parse(textOf(k),null))
   for(const raw of [...candidates,...(Array.isArray(records)?records:[])]){
    if(!raw||typeof raw.id!=='string'||!/^[\w-]+$/.test(raw.id))continue
    let room=raw,label='ข้อมูลห้องสำรอง'
    try{
     if(!roomValid(raw)){
      const color=c=>/^#[a-f0-9]{6}$/i.test(c)
      room={id:raw.id,name:String(raw.name||'ห้องเดิม').slice(0,60),w:+raw.w,d:+raw.d,
       wall:color(raw.wall)?raw.wall:'#ede1cf',floor:color(raw.floor)?raw.floor:'#bb895d',
       pattern:floorKinds[+raw.pattern]?+raw.pattern:0,set:[1,2].includes(+raw.set)?+raw.set:0}
      if(!roomValid(room))continue
      for(const key of ['h','cuts','paint','sides','tile','posts','skirt','kind','view']){
       if(raw[key]!==undefined&&roomValid({...room,[key]:raw[key]}))room[key]=raw[key]
      }
      label='กู้บางส่วน · รายละเอียดที่อ่านไม่ได้ใช้ค่าเริ่มต้น'
     }
     specs.set(guest+'|'+room.id,{room,label})
    }catch{errors=true}
   }
   for(const v of guest?localRooms():plans)add(v.id+'.'+v.set,readLayout(prefix+v.id+'.'+v.set),'ในเครื่อง',guest)
   for(const k of Object.keys(localStorage)){
    if(k.startsWith(prefix))add(k.slice(prefix.length),parse(textOf(k),{}),guest?'ก่อนเข้าสู่ระบบ':'ผังในเครื่อง',guest)
   }
   for(const [key,{room:v}] of specs)if(key.startsWith(guest+'|'))add(v.id+'.'+v.set,readLayout(prefix+v.id+'.'+v.set),'ห้องเดิม',guest)
  }
  if(owner){
   const backup='tfw.restore.'+owner+'.'
   for(const k of Object.keys(localStorage))if(k.startsWith(backup))add(k.slice(backup.length),parse(textOf(k),{}),'สำเนาก่อนซิงก์')
   for(const r of parse(textOf('tfw.device.v1.'+owner+'.saves'),[]))if(r.name?.startsWith('room:'))add(r.name.slice(5),r.data,'ข้อมูลที่บันทึก')
   for(const [name,s] of Object.entries(parse(textOf(bookKey(owner)),{})))if(name.startsWith('room:'))add(name.slice(5),parse(s.data,{}),'ประวัติในเครื่อง')
  }
 }catch{errors=true}
 found.sort((a,b)=>Number(a.active)-Number(b.active))
 dialog('ค้นหาห้องเดิม','<p class="sub">'+(owner?esc(user.email):'โหมดผู้เยี่ยมชม · เข้าสู่ระบบเพื่อค้นหาของบัญชี')+'</p>'+
 (errors?'<p>อ่านข้อมูลบางส่วนไม่ได้ กรุณาเก็บข้อมูลเว็บไซต์ไว้</p>':'')+
 (found.length?'':'<p>ไม่พบห้องในพื้นที่นี้ ลองเปิดจากเบราว์เซอร์หรือไอคอนแอปที่ใช้สร้างงาน แล้วตรวจสอบบัญชีเดิม</p>')+
 found.map((v,i)=>'<div style="border-top:1px solid #bbb6;padding:14px 0"><b>'+esc(v.original?.name||'ผังเดิม '+(i+1))+'</b><p class="sub">'+v.source+(v.original?' · '+v.original.w+' × '+v.original.d+' ม.':'')+' · '+sets[v.set]+' · บันทึกไว้ '+v.count+' ชิ้น'+(!v.original?' · ไม่พบขนาดเดิม จะใช้ 5 × 4.5 ม.':'')+'</p><button class="link" data-restore="'+i+'">'+(v.active?'เปิดห้องนี้':'กู้เป็นห้องใหม่')+'</button></div>').join(''))
 for(const btn of panel.querySelectorAll('[data-restore]'))btn.onclick=()=>{
  if(owner!==ownerOfPage())return panel.close()
  const {original,set,data,active}=found[+btn.dataset.restore]
  if(!user)return login(scanRooms)
  if(active){panel.close();return chooseRoom(plans.indexOf(original))}
  let name=original?.name||'ห้องกู้คืน',i=1
  while(plans.some(p=>roomKey(p.name)===roomKey(name)))name='ห้องกู้คืน '+(++i)
  const v={...(original||{w:5,d:4.5,wall:'#ede1cf',floor:'#bb895d',pattern:1}),id:crypto.randomUUID(),name,set}
  const key=layoutKey(v),store=owner?'tfw.device.v1.'+owner+'.rooms':localKey
  try{
   const rows=JSON.parse(localStorage.getItem(store)||'[]')
   if(!Array.isArray(rows)||!roomValid(v))throw Error()
   const copy=structuredClone(data)
   for(const r of Object.values(copy))if(r?.view?.room)delete r.view
   const value=JSON.stringify(copy)
   localStorage.setItem(key,value)
   if(localStorage.getItem(key)!==value)throw Error()
   localStorage.setItem(store,JSON.stringify([v,...rows]))
  }catch{putText(key,null);$('msg').textContent='กู้สำเนาไม่สำเร็จ ตรวจพื้นที่ว่าง ข้อมูลต้นทางยังอยู่';return}
  plans.unshift(v);touchSaves();panel.close();chooseRoom(0)
 }
}

