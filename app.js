const $=id=>document.getElementById(id),app=$('app'),panel=$('panel')
let page,room=0,kind='ทั้งหมด',o,edit=-1,angle=.58,tilt=.39,zoom=1,slide=0,user=null,cart=[],orders=[],busy=false,timer
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function notify(s){let sign=$('signin')?.querySelector('.signMsg');if(sign){sign.textContent=s;return}if(panel.open){$('msg').textContent=s;return}$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3200)}
function dialog(title,body){panel.innerHTML='<div class="row"><h2>'+title+'</h2><button style="font-size:27px" aria-label="ปิด" onclick="panel.close()">×</button></div>'+body+'<p id="msg" role="alert"></p>';if(!panel.open)panel.showModal();panel.scrollTop=0}
let bedroom=true
function route(){
releaseStage();hideRooms();working=backup=null;panel.close();$('sheetView')?.close();$('signin')?.close();let [r,id,tone]=location.hash.slice(1).split('/');document.body.style.overflow=''
if(r==='shop'){r='design';history.replaceState(null,'','#design'+(id?'/'+id:''))}if(r==='room'||r==='living')chosen=null;if(r==='home'||r==='living'||!r)bedroom=r!=='living';if(r==='room')bedroom=id!=='living'&&id!=='lounge'
if(r==='home'||!r||r==='living')chosen=r==='home'?plans.find(v=>String(v.id)===id)||null:null
if(r==='myrooms'||r==='room')decor=false
if(!location.hash.endsWith('/piece')&&r!=='home'&&r!=='living')roomEdit=null
if(r==='login'){history.replaceState(null,'','#home');setTimeout(()=>user?account():login(()=>{}),0)}
page=['design','inbox','about'].includes(r)?r:'home'
document.body.className=page
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page));slideNav()
if(page==='home'){if(r==='room'){home(false);if(id==='tour'||id==='lounge')history.replaceState(null,'',bedroom?'#room':'#room/living')}else{roomEdit=null;intro();if(r==='myrooms')roomList()}}
else if(page==='inbox')inbox()
else if(page==='about')about()
else if(id&&products[+id]&&(roomEdit||!isProp(products[+id]))){edit=-1;o={...(roomEdit?.rec.v||(/^[0-9a-f]{6}$/i.test(tone||'')?full(inTone(products[+id],'#'+tone.toLowerCase())):products[+id]))};editor()}
else catalog()
scrollTo(0,0)
}
async function expand(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('อุปกรณ์นี้ไม่รองรับโหมดเต็มจอ')}}
const roomIcons=["M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "M3 19v-8h18v8M3 15h18M5 11V6h14v5M8 11V9h3v2M13 11V9h3v2", "M4 12V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2zM5 18v2M19 18v2", "M4 10h16v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM2 10h20M9 7c0-1.2 1-1.3 1-2.5M14 7c0-1.2 1-1.3 1-2.5", "M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0M7 20l-1 2M17 20l1 2", "M2 12h20M4 12v8M20 12v8M8 4h8v5H8zM12 9v3", "M12 21v-9M12 12C12 7 8 4 4 4c0 5 3 8 8 8zM12 14c0-4 3-7 8-7 0 4-3 7-8 7zM8 21h8", "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z", "M4 3h16v18H4zM12 3v18M4 12h8M12 12h8M2 21h20", "M3 3h11v9H3zM3 10l3.500-3 2.500 2 2-1.500 3 2.500M17 3v9M20.500 3v9M3 17h18M6 17v3M18 17v3", "M6 21V3h12v18M3 21h18M9 6h6v5H9zM9 14h6v4H9zM15.500 12.500h.01"]
// what the piece looked like to begin with: a thing from a sample room has its own size
function origin(){return roomEdit?.preview?.userData.base||products[o.id]}
// wall pieces are thin, so they may be only 2 cm deep
const least=v=>isDecor(v)||isProp(v)?2:10
// colours part by part: the first line is the whole piece
function lookSpec(v){let l=lookLines(v);return l.length===1?l[0][1]:l.map(([a,b])=>a+' '+b).join(' · ')}
function spec(v){return v.w+' × '+v.d+' × '+v.h+' ซม. · '+woods[v.mat]+' · '+lookSpec(v)+(optionOf(v)&&decorKind[styleOf(v)]!=='shelf'?' · '+optionOf(v)[0]+' '+optionOf(v)[1][v.opt||0]:'')+(modSpec(v)?' · '+modSpec(v):'')}
const toneNames={'#c69867':'โอ๊คทอง','#dbbd95':'ทราย','#e1c391':'น้ำผึ้งอ่อน','#a37350':'น้ำตาลกลาง','#8a684e':'น้ำตาลหม่น','#673b22':'น้ำตาลเข้ม','#eee6d9':'ขาวครีม','#555e50':'เขียวเทา','#32302e':'ดำถ่าน','#ffffff':'ขาว','#111111':'ดำ','#808080':'เทา','#885339':'น้ำตาลแดง','#c0392b':'แดง','#e67e22':'ส้ม','#f1c40f':'เหลือง','#3f8f55':'เขียว','#2f6fb0':'น้ำเงิน','#a9c7e0':'ฟ้าอ่อน','#7d5ba6':'ม่วง','#e2a4b4':'ชมพู'}
// nearest everyday name, so customers never have to read a hex code
function toneName(c){let q=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=q(c),best,m=1e9;for(let k in toneNames){let b=q(k),d=2*(a[0]-b[0])**2+4*(a[1]-b[1])**2+3*(a[2]-b[2])**2;if(d<m){m=d;best=toneNames[k]}}return 'โทน'+best}
async function api(path,data){
let r=await fetch('/api/'+path,{headers:{'Content-Type':'application/json','Accept':'application/json'},method:data?'POST':'GET',body:data?JSON.stringify(data):undefined,cache:'no-store'})
if(!r.ok)throw Error(String(r.status))
return r.json()
}
const guestKey='tfw.cart.1'
function guestCart(){try{let v=JSON.parse(localStorage.getItem(guestKey));return Array.isArray(v)?v.filter(i=>products[i?.id]).map(full):[]}catch{return []}}
function countCart(){$('count').hidden=!cart.length;$('count').textContent=cart.reduce((n,v)=>n+v.qty,0);if($('palette'))studio?.redraw?.()}
// move whatever was picked before signing in into the account's cart
async function mergeGuest(){
let extra=guestCart();if(!extra.length)return
let next=cart.map(v=>({...v})),id=specKey
for(let v of extra){let same=next.find(n=>id(n)===id(v));if(same)same.qty=Math.min(99,same.qty+v.qty);else if(next.length<60)next.push(v)}
await sync({items:next});localStorage.removeItem(guestKey)
}
async function sync(data){
let state=await api('cart',data);cart=state.cart.map(full);orders=state.orders;if($('palette'))studio?.redraw?.()
$('count').hidden=!cart.length;$('count').textContent=cart.reduce((n,v)=>n+v.qty,0);$('userLabel').textContent='บัญชีของฉัน'
}
async function safe(fn){if(busy)return;busy=true;try{await fn()}catch(e){if(e.message==='401'){user=null;cart=[];orders=[];$('count').hidden=true;login()}else notify('ทำรายการไม่สำเร็จ กรุณาตรวจสอบข้อมูลแล้วลองอีกครั้ง')}finally{busy=false}}
function historyCard(v,admin=false){return '<div class="section"><strong>#'+v.id.slice(0,8)+' · '+(v.status==='done'?'ดำเนินการแล้ว':'รอร้านตรวจสอบ')+'</strong><p class="sub">'+new Date(v.submitted).toLocaleString('th-TH')+(admin?' · '+esc(v.email):'')+'</p>'+v.items.map(i=>'<p>'+products[i.id].name+' × '+i.qty+'<br><small>'+spec(i)+'</small></p>').join('')+(admin?'<button class="link" onclick="inbox(\''+v.id+'\',\''+(v.status==='done'?'new':'done')+'\')">'+(v.status==='done'?'เปิดรายการอีกครั้ง':'ทำเครื่องหมายว่าดำเนินการแล้ว')+'</button>':'')+'</div>'}
async function inbox(id,status){
app.innerHTML='<div class="wrap">กำลังตรวจสอบสิทธิ์ผู้ดูแล…</div>'
try{let rows=await api('inbox',id?{id,status}:null);if(page==='inbox')app.innerHTML='<div class="wrap"><h1>คำขอใบเสนอราคา</h1>'+(rows.map(v=>historyCard(v,true)).join('')||'<p class="section">ยังไม่มีคำขอ</p>')+'</div>'}catch{if(page==='inbox')app.innerHTML='<div class="wrap">เปิดหน้านี้ด้วยบัญชีผู้ดูแล Hatchable ของร้านเท่านั้น</div>'}}
function account(){if(!user)return login()
dialog('บัญชีของฉัน','<p>'+esc(user.email)+'</p><button class="link" onclick="logout()">ออกจากระบบ</button><h3 class="section">ประวัติขอใบเสนอราคา</h3>'+(orders.map(v=>historyCard(v)).join('')||'<small>ยังไม่มีรายการ</small>'))}
function logout(){safe(async()=>{await window.hatchable.auth.signOut();chosen=working=backup=null;user=null;plans=localRooms();filterRoom=0;if($('intro'))refreshIntro();user=null;cart=[];orders=[];edit=-1;$('count').hidden=true;$('userLabel').textContent='เข้าสู่ระบบ';panel.close();location.hash='home';notify('ออกจากระบบแล้ว')})}
function add(){let next=cart.slice();if(edit>=0&&next[edit])next[edit]={...o};else next.push({...o});save(next)}
function save(next){if(!user){if(next.length>60)return notify('ตะกร้าเต็มแล้ว (60 รายการ)');cart=next;edit=-1;try{localStorage.setItem(guestKey,JSON.stringify(cart))}catch{notify('เบราว์เซอร์นี้เก็บตะกร้าไม่ได้ รายการจะหายเมื่อปิดหน้า')}countCart();if($('settings'))settings();return basket()}safe(async()=>{await sync({items:next});edit=-1;if($('settings'))settings();basket()})}
function change(i,n){let next=cart.map(v=>({...v}));if(!n||next[i].qty+n<1)next.splice(i,1);else next[i].qty=Math.min(99,next[i].qty+n);save(next)}
function revise(i){roomEdit=null;releaseStage();o={...cart[i]};edit=i;page='design';history.replaceState(null,'','#design/'+o.id);document.body.className=page;document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#design'));slideNav();panel.close();editor();scrollTo(0,0)}
function basket(){
dialog('ตะกร้าของฉัน',cart.length?cart.map((v,i)=>'<div class="section"><div class="row"><div class="tiny">'+thumb(v)+'</div><div style="flex:1"><h3>'+v.name+'</h3><small>'+spec(v)+'</small></div></div><div class="row"><button class="link" onclick="revise('+i+')">แก้ไขแบบ</button><button onclick="change('+i+',0)">ลบ</button></div><div class="row"><span class="qty"><button onclick="change('+i+',-1)">−</button>'+v.qty+'<button onclick="change('+i+',1)">+</button></span><b>'+money(cost(v)*v.qty)+'</b></div></div>').join('')+'<div class="row section"><b>รวมโดยประมาณ</b><h2>'+money(cart.reduce((n,v)=>n+cost(v)*v.qty,0))+'</h2></div><small>เมื่อส่งคำขอ ร้านจะได้รับอีเมลติดต่อของคุณและรายการทั้งหมดเพื่อประเมินราคา ยังไม่มีการชำระเงิน'+(user?'':' · ขั้นถัดไปจะขออีเมลเพื่อส่งใบเสนอราคากลับ')+'</small><button class="cta" onclick="submitOrder()">ส่งคำขอใบเสนอราคา</button>':'<p>ยังไม่มีสินค้าในตะกร้า</p><a class="cta" href="#design" onclick="panel.close()">เลือกสินค้า</a>')
}
function submitOrder(){if(!user)return login(()=>{basket();notify('ตรวจรายการแล้วกดส่งคำขอได้เลย')});safe(async()=>{await sync({items:cart});await sync({items:cart,send:true});edit=-1;if($('settings'))settings();dialog('ร้านได้รับคำขอแล้ว','<p>เลขอ้างอิง #'+orders[0].id.slice(0,8)+'</p><button class="cta" onclick="account()">ดูประวัติคำขอ</button>')})}
let releaseStage=()=>{},stageResize=()=>{}
function intro(){
 app.innerHTML=studioHTML()
 if(chosen)previewPlan();else makeStage(true,false)
}
function home(tour){
 app.innerHTML=`<section id="hero"><canvas id="space" tabindex="0" aria-label="โชว์รูม 3 มิติ ลากเพื่อมองรอบห้อง ใช้ W A S D เพื่อเดิน"></canvas><a class="exitRoom" href="${bedroom?"#home":"#living"}">กลับไปดูโมเดล</a>
 <div id="markers"></div><button id="skip" class="skip">ข้ามฉาก</button><footer id="walkbar"><div class="row"><button aria-label="มุมก่อนหน้า" id="prev">‹</button><button id="resetCam">มุมเริ่มต้น</button><button aria-label="มุมถัดไป" id="next">›</button></div>
 <div class="row moves"><button aria-label="ซ้าย" data-dir="a">←</button><button aria-label="เดินหน้า" data-dir="w">↑</button><button aria-label="ถอยหลัง" data-dir="s">↓</button><button aria-label="ขวา" data-dir="d">→</button><button onclick="expand()" aria-label="เต็มจอ">⛶</button></div></footer></section>`
 makeStage(false,tour&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
}
function makeStage(mini,tour){
 let canvas=snap||$('space'),scene=new T.Scene(),cam=mini?new T.OrthographicCamera(-5,5,5,-5,.05,60):new T.PerspectiveCamera(65,1,.035,40)
 let door=new T.Group();door.position.set(-.64,0,2.64);scene.add(door)
 let key=lights(scene,true);if(!bedroom&&renderer){key.position.set(-2,6,3);key.intensity=1.75}
 let targets=[],pins=[],frame=0,live=true
 for(let {g,tag,col} of meshes.Studio){
 if(bedroom&&(mini||!/^(hall|shell|door)/.test(tag)))continue
 if(/^(hall|door)/.test(tag)||mini&&/^shell/.test(tag))continue
 let wood=['oak','door','hallwood','shellwood'].includes(tag)
 let m=new T.Mesh(g,mat(bedroom&&tag==='shell'?'#7d7068':col,wood,0,tag==='light'||tag==='hallglow',tag==='bronze'))
 if(/^(hall|shell|door)/.test(tag))m.userData.exterior=tag;if(tag==='light')m.userData.scanItem=true
 m.castShadow=!['shell','light','hallglow'].includes(tag);m.receiveShadow=true
 if(tag==='door'){m.position.copy(door.position).negate();door.add(m)}else{if(bedroom&&tag.startsWith('shell')){if(g.boundingBox===null)g.computeBoundingBox();if(g.boundingBox.min.z<2.58)m.scale.x=.822;if(g.boundingBox.min.y>3)m.scale.y=.956}scene.add(m)}
 }
 {
 if(!mini)scene.background=new T.Color('#e7e7d8')
 let sky=new T.Mesh(new T.PlaneGeometry(26,13),new T.MeshBasicMaterial({color:0xfff2d8,side:T.DoubleSide}));sky.userData.windowBackdrop=true;sky.rotation.y=Math.PI/2;sky.position.x=-3.48;if(mini){sky.scale.set(.1,.181,1);sky.position.set(-3.37,1.56,0)};if(!bedroom&&false)scene.add(sky)
 for(let i=0;i<0;i++){
 let bush=new T.Mesh(new T.IcosahedronGeometry(.55+.23*Math.sin(i),1),mat(['#829557','#a5b173','#657f45'][i%3]))
 bush.position.set(-4.5+Math.sin(i*3)*.6,.38+Math.cos(i*5)*.37,i*.47-3.7);bush.userData.windowBackdrop=true;scene.add(bush)}
 }
 for(let [x,y,z,intensity,range] of [[1.71,1.56,-1.14,2,3],[-2.25,1.68,-1.92,1,1.65],[2.25,1.68,-1.92,1,1.65],[0,2.54,4.12,6,4],[0,2.46,6.2,4,4]]){
 let l=new T.PointLight(0xffce94,intensity,range);l.position.set(x,y,z);scene.add(l)}
 if(!mini){ // plain wall where the entrance door used to be
 let w=bedroom?5.3:6.5,h=bedroom?2.96:3.14,back=new T.Mesh(new T.BoxGeometry(w,h,.05),mat(bedroom?'#655951':'#eee4d2')),skirt=new T.Mesh(new T.BoxGeometry(w,.1,.02),mat(bedroom?'#3a322d':'#d6c1a2'))
 back.position.set(0,h/2,2.6);skirt.position.set(0,.05,2.565);back.receiveShadow=true;back.userData.exterior=skirt.userData.exterior='wall';scene.add(back,skirt)
 // the sample bedroom's walls end a little below the ceiling: a cornice all round closes that seam
 if(bedroom)for(let [lx,lz,cx,cz] of [[.19,5.4,-2.645,0],[.19,5.4,2.645,0],[5.4,.19,0,-2.645],[5.4,.09,0,2.60]]){let m=new T.Mesh(new T.BoxGeometry(lx,.15,lz),mat('#5f554d'));m.position.set(cx,2.905,cz);m.receiveShadow=true;m.userData.exterior='wall';scene.add(m)}
 }
 if(bedroom){
 let links={Kumo:[4,-1.19,.55,1.52],Aki:[13,-.56,.87,-1.76],Ito:[15,1.72,1.48,-2],Hana:[9,-2.23,.7,.43]}
 for(let {g,baked,tag} of meshes.QuietHours){
 let m=new T.Mesh(g,baked);m.name=tag;scene.add(m)
 if(links[tag]){let [id,x,y,z]=links[tag];m.userData.product=id;targets.push(m)
 if(!mini){let b=document.createElement('button');b.className='hot';b.textContent='+';b.setAttribute('aria-label',products[id].kind+' '+products[id].name);b.onclick=()=>location.hash='design/'+id;$('markers').appendChild(b);pins.push([b,new T.Vector3(x,y,z)])}}
 }
 }else for(let [id,x,z,sx,sy,sz] of [[0,0,-1.65,1.26,1.1,1.08],[1,-1.02,-.46,.92,1,1],[2,2.26,-2.22,.72,1.22,1.2],[2,-2.26,-2.22,.72,1.22,1.2],[3,.21,-.31,1,1,1]]){
 let f=furniture(products[id]);f.position.set(x,id===2?0:.017,z);f.scale.set(sx,sy,sz);f.userData.piece=id===2?(x>0?'livingRight':'livingLeft'):'stock'+id;f.userData.stock=id+1;scene.add(f);targets.push(f)
 if(!mini&&x>-2){let b=document.createElement('button');b.className='hot';b.textContent='+';b.setAttribute('aria-label',products[id].kind+' '+products[id].name);b.onclick=()=>location.hash='design/'+id;$('markers').appendChild(b);pins.push([b,new T.Vector3(x,[.76,.46,1.47,.5][id],z+(id===2?.36:.1))])}
 }
 if(bedroom){
 const trim=(x,y,z,w,h,d,col)=>{let mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat(col));mesh.position.set(x,y,z);if(z===-1.643||z===-2.229)mesh.userData.piece='Aki';if(z===-2.127)mesh.userData.piece='Ito';scene.add(mesh)}
 for(let n=0;n<3;n++)trim(-1.54,.19+n*.23,-1.643,.155,.014,.034,'#251f1c')
 for(let s of [-1,1]){trim(-.41+s*.65,1.21,-2.229,.012,.56,.015,'#16181a');trim(-.41,1.21+s*.27,-2.229,1.31,.012,.015,'#16181a')}
 for(let i=0;i<5;i++)trim(2.11,.50+i*.50,-2.127,.66,.009,.008,'#f8daa0')
 for(let x of [-1.48,1.54])trim(x,.023,.4,.008,.002,2.72,'#70584a')
}else{
 for(let [x,y,z] of [[-2.22,1.33,-2.12],[2.22,1.35,-2.12],[-.02,2.74,-2.34]]){
 let lamp=new T.Mesh(new T.BoxGeometry(x===-.02?2.75:1,.016,.045),mat('#ffe5b1',false,0,true));lamp.position.set(x,y,z);if(Math.abs(x)>2)lamp.userData.piece=x>0?'livingRight':'livingLeft';scene.add(lamp)}
}
let az=bedroom?.758:.73,el=bedroom?.44:.53,scale=snap?.87:1,yaw=0,pitch=-.19,x=0,z=2.08,y=1.42,view=0,hold={},finger=null,started=0,last=0
 const cap=(n,a,b)=>Math.min(b,Math.max(a,n))
 function resize(){
 let w=canvas.clientWidth||1,h=canvas.clientHeight||1
 if(mini){let span=(bedroom?4.02:4.76)*scale*Math.max(.875,h/w);cam.left=-span*w/h;cam.right=-cam.left;cam.top=span;cam.bottom=-span}
 else {cam.aspect=w/h;cam.fov=cam.aspect<.85?83:64}
 cam.updateProjectionMatrix()
 }
 function paintStage(){
 if(!live)return
 if(mini){scene.userData.ghosts?.(az,el);cam.position.set(14*Math.sin(az)*Math.cos(el),1.1+14*Math.sin(el),14*Math.cos(az)*Math.cos(el));cam.lookAt(0,bedroom?1.32:1.12,0)}
 else{
 cam.position.set(x,y,z);cam.rotation.order='YXZ';cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
 for(let [b,p] of pins){let q=p.clone().project(cam);b.hidden=tour||Math.abs(q.x)>.92||q.y>.66||q.y<-.73||Math.abs(q.z)>1;b.style.left=(q.x+1)*50+'%';b.style.top=(1-q.y)*50+'%'}
 }
 let ratio=Math.min(finger||tour||Object.keys(hold).length?1:Math.max(1.65,Math.min(2.35,devicePixelRatio)),2600/Math.max(1,canvas.clientWidth))
 render3(canvas,scene,cam,Math.max(1,Math.round(canvas.clientWidth*ratio)),Math.max(1,Math.round(canvas.clientHeight*ratio)))
 }
 const ease=t=>{t=cap(t,0,1);return t*t*(3-2*t)}
 function finish(){
 tour=false;door.rotation.y=0;y=1.42;x=0;z=2.08;yaw=0;pitch=-.19;view=0
 $('skip').hidden=true;$('walkbar').hidden=false;$('resetCam').textContent='มุมเริ่มต้น'
 paintStage()
 }
 function move(dx,dz){
 let X=cap(x+Math.cos(yaw)*dx+Math.sin(yaw)*dz,-2.88,2.88),Z=cap(z-Math.sin(yaw)*dx+Math.cos(yaw)*dz,-2.12,2.31)
 function clear(a,b){if(bedroom)return Math.abs(a)<2.37&&b>-1.53&&!(a<-.27&&b>.7||a> .75&&b>-.15&&b<1.91||a<-.04&&a>-1.13&&b<-.59||a< -1.81&&b>.05);return !(Math.abs(a)<1.61&&b<-.96||a>-1.63&&a<1.1&&b> -1.1&&b<.17||Math.abs(a)>1.47&&b< -1.62||a< -1.98&&b> -1&&b<.15||a>2.1&&b>1.06)}
 if(clear(X,z))x=X;if(clear(x,Z))z=Z
 }
 function tick(now){
 frame=0;if(!live)return
 let dt=Math.min(.06,(now-last)/1000);last=now
 if(tour){
 if(!started)started=now
 let t=(now-started)/1000
 door.rotation.y=1.65*ease((t-1.05)/1.42)
 z=6.38-2.75*ease(t/2.32)-1.55*ease((t-2.2)/1.48)
 pitch=-.055-.135*ease((t-2.3)/1.35)
 if(t>3.7){finish();return}
 }else if(!mini&&!panel.open){
 move(((hold.d?1:0)-(hold.a?1:0))*dt*1.7,((hold.s?1:0)-(hold.w?1:0))*dt*1.7)
 }
 paintStage();if(tour||Object.keys(hold).length)request()
 }
 function request(){if(live&&!frame)frame=requestAnimationFrame(tick)}
 function onKey(e){if(mini||panel.open||tour||scene.userData.capturing)return;let k=e.key.toLowerCase();if(['w','a','s','d'].includes(k)){hold[k]=1;request()}}
 function up(e){delete hold[e.key.toLowerCase()]}
 function resetHold(){hold={}}
 if(!snap){window.addEventListener('keydown',onKey);window.addEventListener('keyup',up)}
 if(!snap)window.addEventListener('blur',resetHold)
 canvas.onpointerdown=e=>{if(!tour){finger=[e.clientX,e.clientY,az,el,yaw,pitch];canvas.setPointerCapture(e.pointerId)}}
 canvas.onpointermove=e=>{if(!finger)return;let dx=e.clientX-finger[0],dy=e.clientY-finger[1];if(mini){az=cap(finger[2]-dx*.007,.02,1.53);el=cap(finger[3]+dy*.006,.19,1.35)}else{yaw=finger[4]+dx*.005;pitch=cap(finger[5]+dy*.005,-1.21,1.1)}request()}
 canvas.onpointercancel=()=>finger=null
 canvas.onpointerup=e=>{
 if(!finger)return
 let tap=Math.hypot(e.clientX-finger[0],e.clientY-finger[1])<6;finger=null;if(!tap){request();return}
 if(mini)return
 let rect=canvas.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height),cam)
 if(scene.userData.tapWindow?.(ray,ray.intersectObjects(targets,true)[0]?.distance))return
 let hit=ray.intersectObjects(targets,true)[0];if(hit)location.hash='design/'+hit.object.userData.product
 }
 canvas.onwheel=e=>{e.preventDefault();if(tour)return;if(mini){scale=cap(scale+e.deltaY*.00075,.65,1.32);resize()}else move(0,cap(e.deltaY*.003,-.32,.32));request()}
 if(!snap)stageResize=()=>{resize();request()}
 resize()
 if(!mini){
 $('skip').onclick=finish;$('skip').hidden=!tour;$('walkbar').hidden=tour
 $('resetCam').onclick=finish
 function aim(d){view=(view+d+4)%4;let [px,pz,ry,rx,name]=(bedroom?[[0,2.08,0,-.19,'มุมเริ่มต้น'],[.38,.01,2.28,-.48,'Kumo'],[.19,.65,.32,-.29,'Aki'],[.51,.13,-.56,-.09,'Ito']]:[[0,2.08,0,-.19,'มุมเริ่มต้น'],[-1.72,1.33,-.5,-.39,'Nami'],[1.62,1.24,.72,-.52,'Tori'],[1.84,.58,-.14,-.08,'Haru']])[view];x=px;z=pz;yaw=ry;pitch=rx;$('resetCam').textContent=name;request()}
 $('next').onclick=()=>aim(1);$('prev').onclick=()=>aim(-1)
 document.querySelectorAll('[data-dir]').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);hold[b.dataset.dir]=1;request()}
 b.onpointerup=b.onpointercancel=()=>{delete hold[b.dataset.dir]}
 b.onclick=()=>{let d=b.dataset.dir;move(d==='a'?-.1:d==='d'?.1:0,d==='w'?-.1:d==='s'?.1:0);request()}
 })
 }
 if(snap){let stop=mountStudio(scene,cam,bedroom?'bedroom':'living',false,()=>{},()=>{});paintStage();stop();live=false;key.shadow.dispose();scene.traverse(m=>{if(m.isMesh&&['PlaneGeometry','BoxGeometry'].includes(m.geometry.type))m.geometry.dispose()});return}
 const stopCamera=mountRoomCamera(scene,cam,bedroom?'bedroom':'living',mini)
 const stopResident=addResident(scene,request,bedroom?'bedroom':'living',mini)
 const stopStudio=mountStudio(scene,cam,bedroom?'bedroom':'living',mini,request,(d,top,up,near)=>{az=d*Math.PI/180;el=top?Math.PI/2-.001:up-(bedroom?.10:.01);if(near)scale=1;resize();request()},pins)
 request()
 releaseStage=()=>{stopStudio();stopCamera();stopResident();live=false;cancelAnimationFrame(frame);window.removeEventListener('keydown',onKey);window.removeEventListener('keyup',up);window.removeEventListener('blur',resetHold);key.shadow.dispose();scene.traverse(m=>{if(m.isMesh&&['PlaneGeometry','IcosahedronGeometry','BoxGeometry'].includes(m.geometry.type))m.geometry.dispose()});stageResize=()=>{};releaseStage=()=>{}}
}

window.addEventListener('resize',()=>{stageResize();stage?.refresh()})
let authDone,authReady=new Promise(r=>authDone=r)
async function start(){
app.innerHTML='<div class="loader">กำลังโหลดโมเดล 3D…</div>'
try{
 await Promise.all([ppReady,loadClean(),loadResident(),...['QuietHours','Studio','Props','Heads',...goods.filter(p=>!['window','wall','door'].includes(p.type)&&!p.make&&p.like==null).map(p=>p.name)].map(loadAsset)])
 plans=localRooms();cart=guestCart();countCart()
 try{let session=await window.hatchable?.auth?.getSession();if(session?.user){user=session.user;plans=[];await Promise.all([sync().then(mergeGuest),api('rooms').then(v=>plans=v)])}}catch{notify('โหลดข้อมูลบัญชีไม่สำเร็จ')}finally{authDone()}
 window.addEventListener('hashchange',route)
 route()
}catch(e){app.innerHTML='<div class="loader">โหลดโมเดลไม่ได้ <button onclick="location.reload()">ลองอีกครั้ง</button></div>';console.error(e);return}
}
start()
// ---- top bar: the orange chip glides to the page that is open, a soft light follows the pointer, the bag nods when something goes in
function slideNav(){
 let nav=document.querySelector('nav'),on=nav.querySelector('.active'),chip=nav.querySelector('.slider');chip.style.opacity=on?1:0;if(!on)return
 for(let a of nav.querySelectorAll('a'))on===a?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')
 nav.style.setProperty('--x',on.offsetLeft+'px');nav.style.setProperty('--w',on.offsetWidth+'px')
}
{let bar=document.querySelector('header'),nav=bar.querySelector('nav')
 new ResizeObserver(slideNav).observe(nav);document.fonts?.ready.then(slideNav)
 bar.addEventListener('pointermove',e=>{let r=bar.getBoundingClientRect();bar.style.setProperty('--mx',e.clientX-r.left+'px')})
 addEventListener('scroll',()=>bar.classList.toggle('scrolled',scrollY>6),{passive:true})
 let n=$('count').textContent;new MutationObserver(()=>{let t=$('count').textContent;if(t!==n&&+t>+n){let b=bar.querySelector('.bag');b.classList.remove('nod');void b.offsetWidth;b.classList.add('nod')}n=t}).observe($('count'),{childList:true,characterData:true,subtree:true})
 slideNav()}
