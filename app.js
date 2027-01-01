const $=id=>document.getElementById(id),app=$('app'),panel=$('panel')
let page,room=0,kind='ทั้งหมด',o,edit=-1,angle=.58,tilt=.39,zoom=1,slide=0,user=null,cart=[],orders=[],busy=false,timer
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function notify(s){let sign=$('signin')?.querySelector('.signMsg');if(sign){sign.textContent=s;return}if(panel.open){$('msg').textContent=s;return}$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3200)}
function dialog(title,body){panel.innerHTML='<div class="row"><h2>'+title+'</h2><button style="font-size:27px" aria-label="ปิด" onclick="panel.close()">×</button></div>'+body+'<p id="msg" role="alert"></p>';if(!panel.open)panel.showModal();panel.scrollTop=0}
// waits with the usual line in the middle of the page and goes on by itself
let waitingFor=0
function hold(ready,then){
 let me=++waitingFor;app.innerHTML='<div class="loader">กำลังโหลดโมเดล 3D…</div>'
 ready.then(()=>{if(me===waitingFor)then()},e=>{console.error(e);if(me===waitingFor)app.innerHTML='<div class="loader">โหลดโมเดลไม่ได้ <button onclick="location.reload()">ลองอีกครั้ง</button></div>'})
}
// what the page of this address cannot do without; nothing = it can be shown right away
function pageNeeds(){
 let [r,id]=location.hash.slice(1).split('/')
 if(['design','shop'].includes(r)&&products[+id]&&id){let v=roomEdit?.rec.v||products[+id];return here(v)&&Object.hasOwn(meshes,'Props')?null:bring(v,'Props')}
 if(['design','shop','about','coupon','inbox','order','guide','prices'].includes(r)||everything.done||!plans.length)return null
 return bringAll()
}
function route(){
waitingFor++;releaseStage();hideRooms();working=backup=null;panel.close();$('sheetView')?.close();$('signin')?.close();let [r,id,tone]=location.hash.slice(1).split('/');document.body.style.overflow=''
{let need=pageNeeds();if(need)return hold(need,route)}
if(r==='shop'){r='design';history.replaceState(null,'','#design'+(id?'/'+id:''))}
// a room by its address; without one, the newest
if(!r||r==='living'||r==='room'&&!plans.some(v=>String(v.id)===id)){r='home';history.replaceState(null,'','#home')}
if(r==='home'||r==='room'){chosen=plans.find(v=>String(v.id)===id)||(user&&plans.find(v=>v.id===textOf('tfw.lastRoom.'+user.id)))||plans[0]||null;if(r==='home'&&id&&String(chosen?.id)!==id)history.replaceState(null,'',roomHash())}
if(r==='myrooms'||r==='room')decor=false
if(!location.hash.endsWith('/piece')&&r!=='home')roomEdit=null
if(r==='login'){history.replaceState(null,'','#home');setTimeout(()=>user?account():login(()=>{}),0)}
page=['design','inbox','about','coupon','order','guide','prices'].includes(r)?r:'home'
document.body.className=page
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page));slideNav()
if(page==='home'){roomEdit=null;if(r==='room')walkIn(chosen);else{intro();if(r==='plan'&&id)importOutline(id);if(r==='myrooms'){roomList();if(id==='recover')scanRooms()}}}
else if(page==='inbox')inbox()
else if(page==='prices')booksPage(id)
else if(page==='about')about()
else if(page==='coupon')couponPage()
else if(page==='guide')guidePage(id)
else if(page==='order'){if(id==='mine'){orderTab='old';orderDone=null}else if(!orderDone)orderTab='new';orderPage()}
else if(id&&products[+id]&&(roomEdit||!isProp(products[+id]))){edit=-1;o={...(roomEdit?.rec.v||(madeHere?.id===+id?madeHere:null)||(/^[0-9a-f]{6}$/i.test(tone||'')?full(inTone(products[+id],'#'+tone.toLowerCase())):products[+id]))};madeHere=null;editor()}
else catalog()
if(page!=='home'&&page!=='about')pageShown=page
scrollTo(0,0)
}
async function expand(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('อุปกรณ์นี้ไม่รองรับโหมดเต็มจอ')}}
const roomIcons=["M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", "M3 19v-8h18v8M3 15h18M5 11V6h14v5M8 11V9h3v2M13 11V9h3v2", "M4 12V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2zM5 18v2M19 18v2", "M4 10h16v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM2 10h20M9 7c0-1.2 1-1.3 1-2.5M14 7c0-1.2 1-1.3 1-2.5", "M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0M7 20l-1 2M17 20l1 2", "M2 12h20M4 12v8M20 12v8M8 4h8v5H8zM12 9v3", "M12 21v-9M12 12C12 7 8 4 4 4c0 5 3 8 8 8zM12 14c0-4 3-7 8-7 0 4-3 7-8 7zM8 21h8", "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z", "M4 3h16v18H4zM12 3v18M4 12h8M12 12h8M2 21h20", "M3 3h11v9H3zM3 10l3.500-3 2.500 2 2-1.500 3 2.500M17 3v9M20.500 3v9M3 17h18M6 17v3M18 17v3", "M6 21V3h12v18M3 21h18M9 6h6v5H9zM9 14h6v4H9zM15.500 12.500h.01", "M12 12.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9M12 3.500c0-1 .7-1.500 1.500-1.500M10.500 8h.01M13.500 8h.01M10.800 10q1.200.9 2.400 0M5 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M9.500 15v3h5v-3", "M12 12c-3 0-5.500 2.700-5.500 5.200 0 1.800 1.300 2.800 2.800 2.800 1 0 1.700-.5 2.700-.5s1.700.5 2.700.5c1.500 0 2.800-1 2.800-2.800C17.500 14.700 15 12 12 12zM5 9.500a1.700 2.200 0 1 0 0 .01M9.500 5a1.700 2.300 0 1 0 0 .01M14.500 5a1.700 2.300 0 1 1 0 .01M19 9.500a1.700 2.200 0 1 1 0 .01","M3 21V17h4v-4h4V9h4V5h6v16zM10 21v-4h4v4M17 12h.01"]
// what the piece looked like to begin with: a thing from a sample room has its own size
function origin(){return roomEdit?.preview?.userData.base||products[o.id]}
// wall pieces are thin, so they may be only 2 cm deep
const least=v=>isDecor(v)||isProp(v)?2:10
// colours part by part: the first line is the whole piece
function lookSpec(v){let l=lookLines(v);return l.length===1?l[0][1]:l.map(([a,b])=>a+' '+b).join(' · ')}
function spec(v){return v.w+' × '+v.d+' × '+v.h+' ซม. · '+woods[v.mat||0]+' · '+lookSpec(v)+(optionOf(v)&&decorKind[styleOf(v)]!=='shelf'?' · '+optionOf(v)[0]+' '+optionOf(v)[1][v.opt||0]:'')+(products[v.id].room===13?' · '+slopeText(v):'')+(modSpec(v)?' · '+modSpec(v):'')}
async function api(path,data){return deviceAccountData(path,data)}
const guestKey='tfw.cart.1'
function guestCart(){try{let v=JSON.parse(localStorage.getItem(guestKey));return Array.isArray(v)?v.filter(i=>products[i?.id]).map(full):[]}catch{return []}}
function countCart(){$('count').hidden=!cart.length;$('count').textContent=cart.reduce((n,v)=>n+v.qty,0);if($('decorDock'))studio?.redraw?.()}
// move whatever was picked before signing in into the account's cart
async function mergeGuest(){
let extra=guestCart();if(!extra.length)return
let next=cart.map(v=>({...v})),id=specKey
for(let v of extra){let same=next.find(n=>id(n)===id(v));if(same)same.qty=Math.min(99,same.qty+v.qty);else if(next.length<60)next.push(v)}
await sync({items:next});localStorage.removeItem(guestKey)
}
async function sync(data){
if(data?.items&&!data.send){let now=await api('cart');data={...data,items:joinCart(now.cart,data.items)}}
let state=await api('cart',data);cart=state.cart.map(full);cartBase=state.cart;orders=state.orders;if($('decorDock'))studio?.redraw?.()
$('count').hidden=!cart.length;$('count').textContent=cart.reduce((n,v)=>n+v.qty,0);$('userLabel').textContent='บัญชีของฉัน'
}
async function safe(fn){if(busy)return;busy=true;try{await fn()}catch(e){if(e.message==='401'){if(!user)login();else notify('กรุณาลองใหม่อีกครั้ง')}else notify('ทำรายการไม่สำเร็จ กรุณาตรวจสอบข้อมูลแล้วลองอีกครั้ง')}finally{busy=false}}
function historyCard(v,admin=false){return '<div class="section"><strong>#'+v.id.slice(0,8)+' · '+(v.status==='done'?'ดำเนินการแล้ว':'รอร้านตรวจสอบ')+'</strong><p class="sub">'+new Date(v.submitted).toLocaleString('th-TH')+(admin?' · '+esc(v.email):'')+'</p>'+(v.coupon?'<p class="sub">คูปอง <b>'+esc(v.coupon)+'</b>'+(admin?' · ตรวจเงื่อนไขก่อนให้ส่วนลด':'')+'</p>':'')+(admin&&v.ship?.by&&v.ship.by!=='shop'?'<p class="sub"><b>'+wayName(v.ship.by)+'</b><br><b>'+esc(v.ship.name)+'</b> · '+esc(v.ship.phone)+(v.ship.note?'<br>หมายเหตุ: '+esc(v.ship.note):'')+'<br>ไม่มีค่าส่ง</p>':admin&&v.ship?'<p class="sub"><b>'+esc(v.ship.name)+'</b> · '+esc(v.ship.phone)+'<br>'+esc(addressLine(v.ship))+(v.ship.note?'<br>หมายเหตุ: '+esc(v.ship.note):'')+'<br><a class="link" target="_blank" rel="noopener" href="'+mapsLink([v.ship.lat,v.ship.lng])+'">เปิดหมุดใน Google Maps</a> · '+v.ship.km+' กม. · ค่าส่ง '+money(v.ship.fee)+'</p>':'')+v.items.map((i,n)=>'<p>'+products[i.id].name+' × '+i.qty+(v.quote?.each?.[n]!=null?' · '+money(v.quote.each[n]*i.qty):'')+'<br><small>'+spec(i)+'</small></p>').join('')+(v.quote?'<p class="sub">ราคาที่ลูกค้าเห็นตอนสั่ง <b>'+money(v.quote.total)+'</b>'+(v.quote.off?' หลังหักส่วนลด '+money(v.quote.off):'')+'</p>':'')+(admin?'<button class="link" onclick="orderCost(\''+v.id+'\')">เปิดใบต้นทุน</button> <button class="link" onclick="inbox(\''+v.id+'\',\''+(v.status==='done'?'new':'done')+'\')">'+(v.status==='done'?'เปิดรายการอีกครั้ง':'ทำเครื่องหมายว่าดำเนินการแล้ว')+'</button>':'')+'</div>'}
let inboxRows=[]
function orderCost(id){let v=inboxRows.find(q=>q.id===id);if(!v)return;costOf={...costOf,list:v.items.map(full),charge:{},name:'#'+id.slice(0,8)};bookTab='cost';location.hash='prices/cost'}
async function inbox(id,status){
app.innerHTML='<div class="wrap">กำลังตรวจสอบสิทธิ์ผู้ดูแล…</div>'
try{let rows=inboxRows=await api('inbox',id?{id,status}:null);askBook();if(page==='inbox')app.innerHTML='<div class="wrap"><h1>คำสั่งซื้อจากลูกค้า</h1>'+(rows.map(v=>historyCard(v,true)).join('')||'<p class="section">ยังไม่มีคำขอ</p>')+'</div>'}catch{if(page==='inbox')app.innerHTML='<div class="wrap">เปิดหน้านี้ด้วยบัญชีผู้ดูแล Hatchable ของร้านเท่านั้น</div>'}}
function account(){if(!user)return login()
dialog('บัญชีของฉัน','<p>'+esc(user.email)+'</p><p class="syncLine" id="syncLine" role="status"></p><button class="link" onclick="panel.close();location.hash=&quot;myrooms&quot;">ห้องของฉัน ('+plans.length+')</button> · <button class="link" onclick="syncCloud()">ซิงก์ตอนนี้</button> · <button class="link" onclick="logout()">ออกจากระบบ</button><a class="accountOrders" href="#order/mine" onclick="panel.close()"><b>คำสั่งซื้อของฉัน</b><span>'+(orders.length?orders.length+' รายการ':'ยังไม่มีรายการ')+'</span></a><div id="shopLinks"></div>');accountLine();askBook().then(b=>{let e=$('shopLinks');if(b&&e)e.innerHTML='<a class="accountOrders" href="#prices" onclick="panel.close()"><b>ราคาและต้นทุน</b><span>สำหรับร้าน</span></a><a class="accountOrders" href="#inbox" onclick="panel.close()"><b>คำสั่งซื้อจากลูกค้า</b><span>สำหรับร้าน</span></a>'})}
function logout(){safe(async()=>{if(!await leaveAccount())return;await (await storeAuth()).logout();chosen=working=backup=null;user=null;plans=localRooms();filterRoom=0;if($('intro'))refreshIntro();user=null;cart=[];orders=[];edit=-1;$('count').hidden=true;$('userLabel').textContent='เข้าสู่ระบบ';panel.close();location.hash='home';notify('ออกจากระบบแล้ว')})}
function add(){if(!user)return login(add);dropDraft();let next=cart.slice();if(edit>=0&&next[edit])next[edit]={...o};else next.push({...o});save(next)}
function save(next){if(!user){if(next.length>60)return notify('ตะกร้าเต็มแล้ว (60 รายการ)');cart=next;edit=-1;try{localStorage.setItem(guestKey,JSON.stringify(cart))}catch{notify('เบราว์เซอร์นี้เก็บตะกร้าไม่ได้ รายการจะหายเมื่อปิดหน้า')}countCart();if($('settings'))settings();return basket()}safe(async()=>{await sync({items:next});edit=-1;if($('settings'))settings();basket()})}
function change(i,n){let next=cart.map(v=>({...v}));if(!n||next[i].qty+n<1)next.splice(i,1);else next[i].qty=Math.min(99,next[i].qty+n);save(next)}
const revise=i=>resume(cart[i],i)
// goes on with a piece; at: its place in the basket, -1 when it is not in there
function resume(v,i=-1){if(!here(v)||!meshes.Props)return void bring(v,'Props').then(()=>resume(v,i))
roomEdit=null;releaseStage();o={...v};edit=i;page='design';history.replaceState(null,'','#design/'+o.id);document.body.className=page;document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#design'));slideNav();panel.close();editor();scrollTo(0,0)}
function basket(){
dialog('ตะกร้าของฉัน',cart.length?cart.map((v,i)=>'<div class="section"><div class="row"><div class="tiny">'+thumb(v)+'</div><div style="flex:1"><h3>'+v.name+'</h3><small>'+spec(v)+'</small></div></div><div class="row"><button class="link" onclick="revise('+i+')">แก้ไขแบบ</button><button onclick="change('+i+',0)">ลบ</button></div><div class="row"><span class="qty"><button onclick="change('+i+',-1)">−</button>'+v.qty+'<button onclick="change('+i+',1)">+</button></span><b>'+money(cost(v)*v.qty)+'</b></div></div>').join('')+basketSum()+'<small>ขั้นถัดไปปักหมุดจุดจัดส่งเพื่อดูค่าส่ง ยังไม่มีการชำระเงิน</small><a class="cta" href="#order" onclick="panel.close()">ไปหน้าสั่งซื้อ</a>':'<p>ยังไม่มีสินค้าในตะกร้า</p><a class="cta" href="#design" onclick="panel.close()">เลือกสินค้า</a>')
}
let releaseStage=()=>{},stageResize=()=>{}
function intro(){
 pageIn()
 chosen??=plans[0]||null
 rememberRoomSpecs()
 if(user&&chosen&&plans.includes(chosen))putText('tfw.lastRoom.'+user.id,chosen.id)
 if(chosen&&!everything.done)return hold(bringAll(),()=>{if(page==='home')intro()})
 app.innerHTML=chosen?studioHTML():firstRoomHTML()
 if(chosen)previewPlan()
}
window.addEventListener('resize',()=>{stageResize();stage?.refresh()})
async function start(){
app.innerHTML='<div class="loader">กำลังโหลดโมเดล 3D…</div>'
try{
 plans=localRooms();cart=guestCart();countCart()
 pageNeeds()?.catch(()=>{}) // on its way while the account is asked
 let fares=loadPrices()
 try{let session={user:(await storeAuth()).current()};if(session?.user){user=session.user;plans=[];let n=await enterAccount();if(n)setTimeout(()=>notify('ย้าย '+n+' ห้องที่สร้างไว้เข้าบัญชีแล้ว'),1500);askBook()}}catch{notify('โหลดข้อมูลบัญชีไม่สำเร็จ')}
 await Promise.race([fares,new Promise(r=>setTimeout(r,2500))])
 window.addEventListener('hashchange',route)
 route()
 // the first page is there; now the rest, so every other page opens without waiting. The full size of the surfaces comes last
 let then=()=>bringAll().then(()=>sharpen()).then(()=>stage?.refresh()).catch(e=>console.warn('rest',e))
 ;(pageNeeds()||new Promise(r=>setTimeout(r,60))).then(then,then)
}catch(e){app.innerHTML='<div class="loader">โหลดโมเดลไม่ได้ <button onclick="location.reload()">ลองอีกครั้ง</button></div>';console.error(e);return}
}
start()
// ---- top bar: the orange chip glides to the page that is open, a soft light follows the pointer, the bag nods when something goes in
var shutMenu=()=>{}
function slideNav(){
 appBar();let nav=document.querySelector('nav'),on=nav.querySelector('.active'),chip=nav.querySelector('.slider');chip.style.opacity=on?1:0;if(!on)return
 for(let a of nav.querySelectorAll('a'))on===a?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')
 nav.style.setProperty('--x',on.offsetLeft+'px');nav.style.setProperty('--w',on.offsetWidth+'px')
}
{let bar=document.querySelector('header'),nav=bar.querySelector('nav')
 new ResizeObserver(slideNav).observe(nav);document.fonts?.ready.then(slideNav)
 bar.addEventListener('pointermove',e=>{let r=bar.getBoundingClientRect();bar.style.setProperty('--mx',e.clientX-r.left+'px')})
 addEventListener('scroll',()=>bar.classList.toggle('scrolled',scrollY>6),{passive:true})
 let n=$('count').textContent;new MutationObserver(()=>{let t=$('count').textContent;if(t!==n&&+t>+n){let b=bar.querySelector('.bag');b.classList.remove('nod');void b.offsetWidth;b.classList.add('nod')}n=t}).observe($('count'),{childList:true,characterData:true,subtree:true})
 slideNav()
 // small screens: the menu comes down from the top bar
 let burger=bar.querySelector('.burger'),me=nav.querySelector('.menuMe'),name=()=>{me.querySelector('b').textContent=user?'บัญชีของฉัน':'เข้าสู่ระบบ / สมัครสมาชิก';me.querySelector('small').textContent=user?.email||'เก็บแบบและห้องไว้ในบัญชี'}
 let small=matchMedia('(max-width:900px)'),set=on=>{on=on&&small.matches;name();bar.classList.toggle('menuOpen',on);burger.setAttribute('aria-expanded',on);burger.setAttribute('aria-label',on?'ปิดเมนู':'เปิดเมนู');nav.inert=small.matches&&!on;document.documentElement.classList.toggle('menuLock',on)}
 shutMenu=()=>set(false);burger.onclick=()=>set(!bar.classList.contains('menuOpen'))
 nav.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});bar.querySelector('.menuShade').onclick=shutMenu;small.addEventListener('change',shutMenu);addEventListener('hashchange',shutMenu)
 addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('menuOpen')){set(false);burger.focus()}});set(false)}

// Compact import link: centimetres, front-left recess, finishes and corner columns.
function importOutline(code){
 if(!user)return login(()=>importOutline(code))
 const parts=code.split('-')
 if(!/^([0-9]{1,5}-){5}([a-f0-9]{6}-){3}([0-9]{1,3}-){4}[0-9]{1,3}$/i.test(code))return notify('ลิงก์แบบห้องไม่ถูกต้อง')
 const [w,d,a,b,h,,,,pw,pd,qw,qd]=parts.map(n=>+n/100)
 const wall='#'+parts[5],green='#'+parts[6],floor='#'+parts[7]
 const spec={name:'ห้องใหม่',w,d,h,set:0,wall,paint:{L0:green},floor,pattern:+parts[12],skirt:0,
  cuts:[{x:0,z:Math.round((d-b)*100)/100,w:a,d:b}],
  posts:[{x:pw/2,z:pd/2,w:pw,d:pd,c:green,at:'00'},{x:w-qw/2,z:qd/2,w:qw,d:qd,c:wall,at:'20'}]}
 if(a>=w||b>=d||pw+qw>=w||Math.max(pd,qd)>=d-b||!roomValid(spec))return notify('ขนาดห้องไม่ถูกต้อง')
 const same=plans.find(v=>v.outline===code)
 dialog('ห้องใหม่ · '+sizeText(spec),'<p>กว้าง '+w+' ม. × ลึก '+d+' ม. · เว้ามุมซ้าย '+a+' × '+b+' ม.</p><p class="sub">'+(same?'เพิ่มแบบนี้ไว้แล้ว':user?'บันทึกเป็นห้องใหม่ในบัญชี · '+esc(user.email):'บันทึกในเบราว์เซอร์นี้ เมื่อเข้าสู่ระบบห้องจะย้ายเข้าบัญชี')+'</p><button id="useOutline" class="cta">'+(same?'เปิดห้องที่บันทึกไว้':'เพิ่มในห้องของฉัน')+'</button>')
 $('useOutline').onclick=()=>{
  if(same){panel.close();location.hash='#home/'+same.id;return}
  const key=user?'tfw.device.v1.'+user.id+'.rooms':localKey
  try{
   const rows=JSON.parse(localStorage.getItem(key)||'[]')
   if(!Array.isArray(rows))throw Error()
   let v=rows.find(r=>r?.outline===code&&roomValid(r))
   if(!v){
    let name=spec.name,i=1
    while(rows.some(r=>roomKey(String(r?.name))===roomKey(name)))name=spec.name+' '+(++i)
    v={...spec,id:crypto.randomUUID(),name,outline:code}
    localStorage.setItem(key,JSON.stringify([v,...rows]))
   }
   plans=[v,...plans.filter(r=>r.id!==v.id)];queueCloud(150)
   panel.close();location.hash='#home/'+v.id
  }catch{$('msg').textContent='บันทึกไม่ได้ โปรดตรวจสอบพื้นที่ว่างในเครื่อง'}
 }
}

