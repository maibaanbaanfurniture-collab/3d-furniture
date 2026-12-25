function roomKey(s){return s.normalize('NFKC').replace(/[\s\u200B-\u200F\uFEFF]+/g,'').toLowerCase()}
function roomValid(v){
return v&&typeof v.name==='string'&&v.name.length<=60&&roomKey(v.name)&&!['ห้องนอน','ห้องนอนและมุมทำงาน','ห้องนั่งเล่น','quiet hours','living room'].map(roomKey).includes(roomKey(v.name))&&[v.w,v.d].every(x=>typeof x==='number'&&x>=.1&&x<=100&&Math.abs(x*100-Math.round(x*100))<.00001)&&[v.wall,v.floor].every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c))&&Number.isInteger(v.pattern)&&v.pattern>=0&&v.pattern<floorKinds.length&&[0,1,2].includes(v.set)&&highOk(v.h)&&paintOk(v.paint)&&(v.cuts===undefined||Array.isArray(v.cuts)&&v.cuts.length<=maxCuts&&v.cuts.every(c=>cutOk(c,v.w,v.d))&&!shapeIssue(v))
}
const localKey='tfw.roomplans.1',sets=['ห้องเปล่า','ห้องนอน','ห้องนั่งเล่น']
let plans=[],chosen=null,working=null,backup=null,sessionReady=false,loadingPlans=false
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
async function toggleRooms(){
 if($('roomDock'))return cancelPlan()
 if(loadingPlans)return
 loadingPlans=true
 try{
 await authReady
 plans=user?await api('rooms'):localRooms()
 if(!$('intro'))return
 roomList()
 }catch{notify('โหลดห้องไม่สำเร็จ โปรดลองอีกครั้ง')}finally{loadingPlans=false}
}
function roomList(){
 let built=['ห้องนอนและมุมทำงาน','ห้องนั่งเล่น'].map((title,i)=>'<button class="planItem '+(!chosen&&bedroom===!i?'current':'')+'" onclick="chooseRoom('+(-1-i)+')">'+shotBox(i?'living':'bedroom')+'<span>'+title+'<small>'+['5.20 × 5.20 ม. · 27.04 ตร.ม.','6.40 × 5.20 ม. · 33.28 ตร.ม.'][i]+'</small></span></button>').join('')
 let saved=plans.map((v,i)=>'<div class="saved"><button class="planItem '+(chosen?.id===v.id?'current':'')+'" onclick="chooseRoom('+i+')">'+shotBox(v.id)+'<span>'+esc(v.name)+'<small>'+v.w+' × '+v.d+' ม. · '+sizeText(v)+(v.cuts?.length?' · '+shapeLabel(v):'')+'</small></span></button><button class="link" onclick="editRoom('+i+')">แก้ไข</button></div>').join('')
 dock('รูปแบบห้อง','<div class="dockBody"><button id="createRoom" class="cta" onclick="editRoom(-1)">＋ สร้างห้องใหม่</button><h3>ห้องตัวอย่าง</h3>'+built+'<h3>ห้องของฉัน</h3>'+(saved||'<small>ยังไม่มีห้องที่บันทึก</small>')+'<p class="sub">'+(user?'บันทึกในบัญชีของคุณ':'บันทึกในเบราว์เซอร์นี้ · เข้าสู่ระบบก่อนสร้างหากต้องการเก็บไว้ในบัญชี')+'</p></div>')
 fillShots()
}
function chooseRoom(i){
 chosen=i>=0?plans[i]:null
 if(i<0)bedroom=i===-1
 if(location.hash==='#myrooms'){location.hash=roomHash();return}history.replaceState(null,'',roomHash())
 refreshIntro()
}
function editRoom(i){
 backup=chosen
 working=i<0?{name:'',w:4,d:5,h:2.7,wall:'#e2d3bf',floor:'#b6875e',pattern:0,set:0,cuts:[],paint:{}}:{...plans[i],h:wallHigh(plans[i]),paint:{...plans[i].paint},cuts:(plans[i].cuts||[]).map(c=>({...c}))}
 bucket=null
 let v=working
 function tones(k,t,palette){
 return '<fieldset><legend>'+t+'</legend><div class="tones">'+palette.map(c=>'<button type="button" aria-label="'+t+' '+c+'" data-tone="'+k+'" data-c="'+c+'" style="background:'+c+'" onclick="setTone(this)"></button>').join('')+'<input aria-label="กำหนด'+t+'เอง" id="'+k+'" type="color" value="'+v[k]+'"></div></fieldset>'
 }
 dock(i<0?'สร้างห้องใหม่':'แก้ไขห้อง','<form id="planForm"><div class="dockBody"><label>ชื่อห้อง<input id="roomName" maxlength="60" required placeholder="เช่น ห้องทำงานชั้นสอง" value="'+esc(v.name)+'"></label><div id="nameIssue" role="alert"></div><div class="measures">'+['w','d'].map((k,j)=>'<label>'+['กว้าง','ยาว'][j]+' (ม.)<input type="number" id="room'+k+'" min="0.1" max="100" step="0.01" required inputmode="decimal" value="'+v[k]+'"></label>').join('')+'</div>'+highHTML(v.h)+'<div class="areaLine">พื้นที่ห้อง <output id="sqm"></output></div>'+shapeHTML()+wallHTML(tones('wall','สีผนัง',wallTones))+tones('floor','สีพื้น',isGrass(v.pattern)?grassTones:woodTonesFloor)+'<fieldset class="floorBox"><legend><span>ลายพื้น <span id="floorName"></span></span><button type="button" id="floorTone" onclick="toneTouched=false;pickFloor(working.pattern)">ใช้สีแนะนำ</button></legend><div class="floorTabs" role="group" aria-label="หมวดลายพื้น">'+floorGroups.map((n,k)=>'<button type="button" data-floors="'+k+'" onclick="showFloors('+k+')">'+n+'</button>').join('')+'</div><div class="textures">'+floorOrder.map(k=>'<button type="button" data-pattern="'+k+'" data-group="'+floorKinds[k][1]+'" onclick="pickFloor('+k+')"><canvas width="184" height="112"></canvas>'+floorKinds[k][0]+'</button>').join('')+'</div></fieldset><label>จัดวางเฟอร์นิเจอร์<select id="fset">'+sets.map((s,k)=>'<option value="'+k+'" '+(k===v.set?'selected':'')+'>'+s+'</option>').join('')+'</select></label><small id="fitNote"></small></div><div class="dockFoot"><button type="button" class="outline" onclick="backToList()">กลับ</button><button class="cta" id="savePlan">บันทึกห้อง</button></div></form>')
 $('planForm').oninput=e=>{if(e.target.id==='floor')toneTouched=true;if(e.target.id==='wall')return pickWallTone(e.target.value);readPlan()}
 $('planForm').onsubmit=commitRoom
 $('roomName').onkeydown=e=>e.stopPropagation()
 cutBase=null;redrawShape=mountShape(()=>{cutBase=null;readPlan()})
 toneTouched=i>=0;showFloors(floorKinds[v.pattern][1])
 releaseStage();previewPlan();mountWalls();readPlan()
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
 v.floor=$('floor').value;v.set=+$('fset').value
 let valid=['roomw','roomd','roomh'].every(k=>$(k).validity.valid)
 if(valid)v.h=+$('roomh').value
 if(valid){let w=+$('roomw').value,d=+$('roomd').value,w0=v.w,d0=v.d;if(w!==w0||d!==d0){cutBase??={w:w0,d:d0,cuts:v.cuts};v.w=w;v.d=d;v.cuts=cutBase.cuts.map(c=>({...c}));refitCuts(v,cutBase.w,cutBase.d);redrawShape()}}
 $('sqm').textContent=valid?sizeText(v):'—'
 $('nameIssue').textContent=problem(v)
 $('savePlan').disabled=!valid||!!shapeIssue(v)||!!problem(v)||!roomKey(v.name)
 document.querySelectorAll('[data-tone]').forEach(b=>b.classList.toggle('selected',(b.dataset.tone==='wall'&&bucket||{tone:v[b.dataset.tone]}).tone===b.dataset.c));showWalls()
 document.querySelectorAll('[data-pattern]').forEach(b=>{let on=+b.dataset.pattern===v.pattern;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)});$('floorName').textContent='· '+floorKinds[v.pattern][0];$('floorTone').hidden=v.floor===floorKinds[v.pattern][2];floorPics()
 $('fitNote').textContent=fitPlan(v)?'':'ห้องเล็กกว่าชุดตัวอย่าง จึงแสดงเฉพาะห้องเปล่า'
 stageResize()
}
function fitPlan(v){let m=roomShape(v).main;return !v.set||!!m&&m.w>=2.5&&m.d>=2.6}
async function commitRoom(e){
 e.preventDefault()
 let v={...working,name:working.name.trim(),paint:ownPaint(working)};if(!v.cuts.length)delete v.cuts;if(!Object.keys(v.paint).length)delete v.paint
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
 plans=[v,...plans.filter(p=>p.id!==v.id)];chosen=v;working=backup=bucket=null;let there=location.hash===roomHash();location.hash=roomHash();if(there||!$('roomDock'))refreshIntro();notify('บันทึกห้องแล้ว')
 }catch(error){btn.disabled=false;let msg=$('nameIssue');if(msg){msg.textContent=error.message==='409'?'มีชื่อนี้แล้ว กรุณาเปลี่ยนชื่อห้อง':'บันทึกไม่สำเร็จ โปรดลองอีกครั้ง';msg.scrollIntoView({block:'center'})}}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.open&&$('roomDock'))cancelPlan()})
function surface(c,color,kind,w,d,shade=true){
 let g=c.getContext('2d'),W=c.width,H=c.height,seed=28
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 g.fillStyle=color;g.fillRect(0,0,W,H)
 function plank(x,y,a,b,wood){
 g.fillStyle=rand()<.5?'rgba(255,239,209,'+rand()*.16+')':'rgba(49,21,5,'+rand()*.135+')';g.fillRect(x,y,a,b)
 g.strokeStyle='rgba(40,22,9,.35)';g.lineWidth=Math.max(.6,W/1450);g.strokeRect(x,y,a,b)
 if(!wood)return
 for(let n=0;n<Math.min(46,b);n++){let p=y+rand()*b;g.strokeStyle=rand()<.5?'#3c210d18':'#ffffef15';g.lineWidth=.3+rand();g.beginPath();g.moveTo(x,p);g.bezierCurveTo(x+a*.45,p+rand()*4,x+a*.68,p-rand()*3,x+a,p);g.stroke()}
 }
 let s=Math.max(6,Math.min(W/w,H/d))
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
function previewPlan(){
 let c=snap||$('space'),still=!!snap,cam=new T.OrthographicCamera(-4,4,4,-4,.005,600),a=.76,e=.54,z=still?.93:1,drag,scene,key,lastSpec='',frame=0,resources=[],alive=true
 let stopPerson,stopCamera
 let stopStudio
 function free(){stopStudio?.();stopCamera?.();stopPerson?.();key?.shadow.dispose();resources.forEach(r=>r.dispose());resources=[]}
 function own(r){resources.push(r);return r}
 function build(v){
 free();scene=new T.Scene();key=lights(scene,true)
 let {w,d,floor,pattern}=v,h=wallHigh(v),th=Math.min(.115,w/8,d/8),X=-w/2,Z=-d/2,shape=roomShape(v),room=shape.main
 key.position.set(-2,6,3)
 let simple=(color)=>own(new T.MeshStandardMaterial({color,roughness:.75}))
 function box(x,y,l,u,b,q,m){
 let mesh=new T.Mesh(own(new T.BoxGeometry(u,b,q)),typeof m==='string'?simple(m):m)
 mesh.position.set(x,y,l);mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);return mesh
 }
 for(let c of shape.cells)box((c.x0+c.x1)/2,-.092,(c.z0+c.z1)/2,c.x1-c.x0,.18,c.z1-c.z0,isGrass(pattern)?'#6b5139':'#a59684')
 let plate=document.createElement('canvas'),unit=pattern>3?Math.min(440,2048/Math.max(w,d)):Math.min(320,1400/Math.max(w,d))
 plate.width=Math.max(128,Math.round(w*unit));plate.height=Math.max(128,Math.round(d*unit))
 let g=plate.getContext('2d'),spec=[floor,pattern,w,d].join()
 if(plateMemo.spec!==spec){let c=document.createElement('canvas');c.width=plate.width;c.height=plate.height;surface(c,floor,pattern,w,d,false);plateMemo={spec,c}}
 g.drawImage(plateMemo.c,0,0)
 function shade(x,y,r,b){
 g.save();g.translate((x-X)*plate.width/w,(y-Z)*plate.height/d);g.scale(r*plate.width/w,b*plate.height/d)
 let f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,'#160e08a6');f.addColorStop(.66,'#2113075c');f.addColorStop(1,'#20110a00');g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore()
 }
 let order=0;function put(id,x,y){
 let o=products[id],f=furniture(o);f.position.set(x,.01,y);f.userData.stock=id+1;f.userData.piece='custom'+order++;scene.add(f);if(working)shade(x,y,o.w/135,o.d/122)
 }
 if(v.set&&fitPlan(v)){
 let x=room.x,z=room.z0
 if(v.set===1){put(4,x,z+1.14);if(room.w>=3){put(9,x-1.17,z+.35);put(9,x+1.17,z+.35)}}
 else{put(0,x,z+.56);put(3,x,z+1.81);if(room.w>=4)put(1,room.x0+.61,z+1.8)}
 }
 let texture=own(new T.CanvasTexture(plate));texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=16
 let fm=own(new T.MeshBasicMaterial({map:texture}));fm.userData.lawn=isGrass(pattern)
 if(!renderer){let buf=document.createElement('canvas');buf.width=plate.width;buf.height=plate.height;let flip=buf.getContext('2d');flip.translate(0,buf.height);flip.scale(1,-1);flip.drawImage(plate,0,0);fm.pixels=flip.getImageData(0,0,buf.width,buf.height)}
 let ground=new T.Mesh(own(floorShape(shape,w,d)),fm);ground.rotation.x=-Math.PI/2;ground.position.y=.001;scene.add(ground)
 if(!still)scene.userData.turf=growTurf(scene,v,shape,texture,own)
 // the colour of a wall is painted on its own, so trying one out does not build the room again
 function plaster(base,w){ // darker towards the floor and towards the corner it shares with another wall
 let c=document.createElement('canvas');c.width=512;c.height=512;let g=c.getContext('2d'),tex=own(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace
 let mat=own(new T.MeshBasicMaterial({map:tex}))
 mat.userData.tint=color=>{
 g.setTransform(1,0,0,1,0,0);g.fillStyle=color;g.fillRect(0,0,512,512)
 let sh=g.createLinearGradient(0,0,0,512);sh.addColorStop(0,'#fff5dd0d');sh.addColorStop(.7,'#24161209');sh.addColorStop(1,'#30190840');g.fillStyle=sh;g.fillRect(0,0,512,512)
 let a=g.createLinearGradient(base?0:512,0,base?512:0,0);let f=Math.min(.5,.4/w.len);a.addColorStop(0,w.inner?'#40231140':'#30190805');a.addColorStop(f,'#3019080b');a.addColorStop(Math.max(f,.95),'#ffebcd08');a.addColorStop(1,'#edc39912');g.fillStyle=a;g.fillRect(0,0,512,512)
 tex.needsUpdate=true;if(!renderer){g.translate(0,512);g.scale(1,-1);g.drawImage(c,0,0);mat.pixels=g.getImageData(0,0,512,512)}}
 mat.userData.tint(wallTone(v,w.key));return mat
 }
 let cap=simple('#eee7d9'),flat=c=>{let k=document.createElement('canvas');k.width=k.height=4;let g=k.getContext('2d');g.fillStyle=c;g.fillRect(0,0,4,4);let t=own(new T.CanvasTexture(k));t.colorSpace=T.SRGBColorSpace;let m=own(new T.MeshBasicMaterial({map:t}));if(!renderer)m.pixels=g.getImageData(0,0,4,4);return m}
 let skirt={B:flat('#e8dfcf'),L:flat('#dcd2c0')},see=m=>{let q=own(m.clone());q.pixels=m.pixels;Object.assign(q,{transparent:true,opacity:.2,depthWrite:false});return q},capSee=see(cap);capSee.opacity=.5
 let thick=w=>w.gap>999?th:w.len<=1&&w.gap<=1?w.gap:Math.min(th,w.gap),every=[...shape.walls,...shape.open]
 scene.userData.walls=every.map(w=>{
 // outside the room the wall has a thickness; a slim gap or a column is filled up completely
 let flat2=alongX(w.k),out=wallWay[w.k][flat2?1:0]<0?1:-1,t=thick(w),a=w.a+(w.outer||out>0?.002:0),b=w.b-(w.outer||out>0?.002:0),m=plaster(w.k==='B'||w.k==='R',w);if(shape.cut&&!flat2)m.color.setScalar(.945)
 let put=(y,h,m,t0,t1,a0=a,b0=b)=>flat2?box((a0+b0)/2,y,w.p+out*(t0+t1)/2,b0-a0,h,Math.abs(t0-t1),m):box(w.p+out*(t0+t1)/2,y,(a0+b0)/2,Math.abs(t0-t1),h,b0-a0,m)
 let face=put(h/2,h,m,0,t),top=put(h+.009,.018,cap,0,t),board=put(.055,.11,skirt[flat2?'B':'L'],-.024,0,w.a,w.b+(w.outer?.024:0))
 face.castShadow=top.castShadow=board.castShadow=false
 // how far the floor reaches in front of it
 let reach=floorEven(pattern)?.6:1.1;for(let i=0;i<5;i++)for(let q=.1;q<reach;q+=.1){let u=w.a+w.len*(i+.5)/5,x=flat2?u:w.p-out*q,z=flat2?w.p-out*q:u;if(!shape.inside(x,z,-.001)){reach=q;break}}
 let foot=new T.Mesh(own(new T.PlaneGeometry(w.len,reach)),footMat(floorEven(pattern)));foot.rotation.set(-Math.PI/2,0,wallWay[w.k][2]*Math.PI/180,'XYZ');let q=-out*reach/2;foot.position.set(flat2?w.a+w.len/2:w.p+q,.0025,flat2?w.p+q:w.a+w.len/2);foot.renderOrder=1;foot.userData.beam=true;scene.add(foot)
 return {w,face,top,board,foot,t,looks:[m,shape.cut&&see(m),cap,capSee],ghost:false,shown:true,tone:wallTone(v,w.key)}})
 // the corner between two walls is closed on top when both are drawn
 let ends=scene.userData.walls,posts=[];for(let p of ends)if(alongX(p.w.k))for(let q of ends)if(!alongX(q.w.k)){let x=q.w.p,z=p.w.p,o1=q.w.k==='L'?-1:1,o2=p.w.k==='B'?-1:1
 if((o1<0?p.w.a:p.w.b)!==x||(o2<0?q.w.a:q.w.b)!==z)continue
 let m=box(x+o1*q.t/2,(h+.018)/2,z+o2*p.t/2,q.t,h+.018,p.t,cap);m.castShadow=false;posts.push([m,p,q])}
 // for the current point of view: walls behind the room are drawn, walls in front of it are left out, and an inner wall
 // that stands in front of floor turns to glass
 scene.userData.ghosts=(az,el)=>{let change=false;for(let q of scene.userData.walls){
  let on=wallFaces(q.w.k,az,el),g=on&&az!==null&&hidesFloor(shape,q.w,az,el,h);if(on!==q.shown){q.shown=on;for(let m of [q.face,q.top,q.board,q.foot])m.visible=on;change=true}
  if(g!==q.ghost){q.ghost=g;q.face.material=q.looks[+g];q.top.material=q.looks[2+g];q.face.renderOrder=q.top.renderOrder=g?4:0;change=true}}
  if(change){for(let [m,p,q] of posts)m.visible=p.shown&&q.shown&&!p.ghost&&!q.ghost;scene.backdrop=null}scene.userData.hung?.(az,el)}
 // a colour being tried on one wall wins over what is painted there
 scene.userData.dress=(v,trial)=>{for(let q of scene.userData.walls){let c=trial?.key===q.w.key?trial.tone:wallTone(v,q.w.key);if(c===q.tone)continue;q.tone=c;q.looks[0].userData.tint(c);if(q.looks[1])q.looks[1].pixels=q.looks[0].pixels;scene.backdrop=null}}
 if(still)stopStudio=mountStudio(scene,cam,v,false,()=>{},()=>{})
 else if(!working){stopPerson=addResident(scene,refresh,v);stopCamera=mountRoomCamera(scene,cam,v,true);stopStudio=mountStudio(scene,cam,v,true,refresh,(deg,top,el,near)=>{a=deg*Math.PI/180;e=top?Math.PI/2-.001:el??.54;if(near)z=1;refresh()})}
 }
 function draw(){
 frame=0;if(!alive)return
 let v=working||chosen;if(!v)return
 let spec=JSON.stringify([v.w,v.d,wallHigh(v),v.floor,v.pattern,v.set,v.cuts]),mid=wallHigh(v)/2-.1
 if(spec!==lastSpec){if(!roomShape(v).cells.length)return;build(v);lastSpec=spec}
 scene.userData.dress(v,working&&bucket?.over&&{key:bucket.over,tone:bucket.tone});scene.userData.ghosts(a,e)
 let cut=working&&v.cuts[cutSel];if(cut||scene.cutMark){ // the piece being cut, outlined on the ground
 let m=scene.cutMark;if(!m){m=scene.cutMark=new T.Mesh(own(new T.PlaneGeometry(1,1)),own(new T.MeshBasicMaterial({color:'#ff6a2b',transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide})));m.rotation.x=-Math.PI/2;m.renderOrder=6;scene.add(m)}
 m.visible=!!cut;if(cut){m.scale.set(cut.w,cut.d,1);m.position.set(cut.x+cut.w/2-v.w/2,-.17,cut.z+cut.d/2-v.d/2)}}
 let W=c.clientWidth,H=c.clientHeight;if(!W||!H)return
 let w=v.w+.12,d=v.d+.12,r=W/H
 let ca=Math.abs(Math.cos(a)),sa=Math.abs(Math.sin(a)),span=Math.max((w*ca+d*sa)/r,(w*sa+d*ca)*Math.sin(e)+(wallHigh(v)+.25)*Math.cos(e))*.58*z
 cam.left=-span*r;cam.right=span*r;cam.bottom=-span;cam.top=span
 cam.position.set(170*Math.sin(a)*Math.cos(e),mid+170*Math.sin(e),170*Math.cos(a)*Math.cos(e));cam.lookAt(0,mid,0);cam.updateProjectionMatrix()
 scene.userData.turf?.step();let ratio=Math.min(2.1,Math.max(1.4,devicePixelRatio),2200/Math.max(W,H));render3(c,scene,cam,Math.round(W*ratio),Math.round(H*ratio))
 }
 function refresh(){if(!frame)frame=requestAnimationFrame(draw)}
 let clamp=(v,x,y)=>Math.max(x,Math.min(y,v))
 c.onwheel=ev=>{ev.preventDefault();z=clamp(z+ev.deltaY*.0007,.57,1.6);refresh()}
 if(still){draw();alive=false;free();return}
 if(working)planView={turn(deg,near){a=deg*Math.PI/180;if(near)z=1;refresh()},walls:()=>scene?.userData.walls||[],cam,refresh}
 stageResize=refresh;refresh()
 releaseStage=()=>{alive=false;cancelAnimationFrame(frame);free();stageResize=()=>{};releaseStage=()=>{}}
}

// ---- small pictures of every room, drawn with the furniture and colours the customer has put in it
var snap=null
const shots=new Map(),shotBox=id=>'<i class="roomShot" data-room="'+esc(id)+'" aria-hidden="true"></i>'
function shotState(id){
 let v=plans.find(p=>p.id===id),key='tfw.layout.2.'+(user?.id||user?.email||'guest')+'.'+(v?v.id+'.'+v.set:id)
 return {v,sig:JSON.stringify([key,v&&[v.w,v.d,v.h,v.wall,v.paint,v.floor,v.pattern,v.set,v.cuts],localStorage.getItem(key)])}
}
function roomShot(id){
 let {v,sig}=shotState(id),old=shots.get(id);if(old?.sig===sig)return old.c
 let c=document.createElement('canvas'),keep=[chosen,bedroom],w=132,h=96
 for(let [k,n] of [['clientWidth',w],['clientHeight',h]])Object.defineProperty(c,k,{value:n})
 snap=c;chosen=v||null;bedroom=id==='bedroom'
 try{if(v)previewPlan();else makeStage(true,false)}finally{snap=null;[chosen,bedroom]=keep}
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
