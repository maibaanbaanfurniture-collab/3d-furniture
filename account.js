// ---- one account, every device. The rooms and the basket have always been kept in the account; here are the rest: how every room
// is furnished, what the customer likes and collects, and the piece he was working on. Everything is written on the device first,
// so the page never waits, and goes up to the account a moment later (api/saves.js). Without a connection it goes up the next time.
// book: what the account and this device last agreed on, {name:{rev,data}} with data as text. Whatever differs from it is new here.
let book={},bookOf=null,saveWait=0,saveRun=null,saveBad=0,askedAt=0,stirred=false
const ownerOfPage=()=>user?String(user.id||user.email):null,bookKey=o=>'tfw.sync.'+o,layPrefix=o=>'tfw.layout.2.'+o+'.'
const textOf=k=>{try{return localStorage.getItem(k)}catch{return null}},putText=(k,t)=>{try{t==null?localStorage.removeItem(k):localStorage.setItem(k,t);return true}catch{return false}}
const readMap=t=>{try{let v=JSON.parse(t);return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}}
const keepBook=()=>putText(bookKey(bookOf),JSON.stringify(book))
// the same thing written in the same way, whatever order its fields are in
const plainText=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(n=>[n,v[n]])):v)??''
// two sets of changes made from the same beginning: what was changed here stays, everything else comes from the other device
function threeWay(base,there,mine){let out={};for(let k of new Set([...Object.keys(there),...Object.keys(mine)])){let v=plainText(mine[k])===plainText(base[k])?there[k]:mine[k];if(v!==undefined)out[k]=v}return out}
// ---- choices that belong to the person and not to the device
const prefKeys={likes:'tfw.likes',coupons:'tfw.coupons',who:'tfw.who',pets:'tfw.pets',hide:'tfw.hideRooms',stair:'tfw.mystair'}
function prefsNow(){let out={};for(let k in prefKeys){let t=textOf(prefKeys[k]);if(t!=null&&t!==''&&t.length<20000)out[k]=t}for(let k of Object.keys(people||{})){let t=textOf('tfw.height.'+k);if(t)out['tall:'+k]=t}return out}
function prefsPut(p){
 for(let k in prefKeys)if(typeof p[k]==='string')putText(prefKeys[k],p[k]);for(let k in p)if(k.startsWith('tall:')&&people?.[k.slice(5)])putText('tfw.height.'+k.slice(5),p[k])
 try{likes=new Set(JSON.parse(textOf('tfw.likes')||'[]'))}catch{}
 try{let v=JSON.parse(textOf('tfw.coupons')||'{}');couponBag=Array.isArray(v.bag)?v.bag:[];couponPick=v.pick||''}catch{}
 try{hiddenRooms.clear();for(let id of JSON.parse(textOf('tfw.hideRooms')||'[]'))hiddenRooms.add(id)}catch{}
}
// the first time on a device: what was liked or collected before signing in is added, not lost
function prefsJoin(there,mine){
 let out={...mine,...there},list=t=>{try{let v=JSON.parse(t);return Array.isArray(v)?v:[]}catch{return []}};if(mine.likes&&there.likes)out.likes=JSON.stringify([...new Set([...list(there.likes),...list(mine.likes)])])
 if(mine.coupons&&there.coupons){let a=readMap(there.coupons),b=readMap(mine.coupons);out.coupons=JSON.stringify({bag:[...new Set([...(a.bag||[]),...(b.bag||[])])],pick:a.pick||b.pick||''})}return out
}
// ---- names in the account <-> places on the device
const saveSpot=name=>name==='draft'?'tfw.draft':name.startsWith('room:')?layPrefix(bookOf)+name.slice(5):null
const nowOf=name=>name==='prefs'?JSON.stringify(prefsNow()):textOf(saveSpot(name))
const setNow=(name,map)=>name==='prefs'?prefsPut(map):putText(saveSpot(name),Object.keys(map).length?JSON.stringify(map):name==='draft'?null:'{}')
function openBook(){let o=ownerOfPage();if(bookOf!==o){bookOf=o;book=o?readMap(textOf(bookKey(o))):{}}return !!o}
// everything on this device that the account does not have yet
function unsent(){
 if(!openBook())return [];let out=[],p=layPrefix(bookOf);for(let v of plans)for(let set of [0,1,2]){let n='room:'+v.id+'.'+set,t=textOf(p+v.id+'.'+set);if(t!=null&&t!==book[n]?.data&&(t!=='{}'||book[n]))out.push(n)}
 for(let n of ['prefs','draft']){let t=nowOf(n)??'{}';if(plainText(readMap(t))!==plainText(readMap(book[n]?.data||'{}')))out.push(n)}return out
}
// a room that is being looked at is only changed when nobody has a hand on it
const roomBusy=()=>page==='home'&&(!!studio?.moving||!!working||!!$('roomDock')||panel.open||!!document.querySelector('dialog[open]')||location.hash.startsWith('#room')||$('wheel')&&!$('wheel').hidden)
function touchSaves(wait=1200){if(!user)return;queueCloud(Math.min(wait,600));clearTimeout(saveWait);saveWait=setTimeout(sendSaves,wait)}
async function postSave(name,text,rev){return api('saves',{name,data:readMap(text),rev})}
function sendSaves(last){return saveRun??=(async()=>{
 let again=false;await null // so that saveRun is set before anything here ends
 try{for(let name of unsent()){
  for(let n=0;n<4;n++){
   let owner=bookOf,text=nowOf(name)??'{}',s=book[name]||{rev:0,data:'{}'},r;try{r=await postSave(name,text,s.rev,last===true)}catch(e){if(['400','404','413'].includes(e.message)){book[name]={...s,data:text};break}throw e}
   if(bookOf!==owner)return;if(!r.clash){book[name]={rev:r.rev,data:text};break}
   // somebody saved from another device meanwhile
   if(name.startsWith('room:')&&roomBusy()){again=true;break}
   let there=r.data||{},joined=name==='prefs'&&!book[name]?prefsJoin(there,readMap(text)):threeWay(readMap(s.data),there,readMap(text));if((nowOf(name)??'{}')!==text)continue
   setNow(name,joined);book[name]={rev:r.rev,data:JSON.stringify(there)};if(name.startsWith('room:')&&page==='home')refreshIntro();if(plainText(joined)===plainText(there)){book[name].data=nowOf(name)??'{}';break}
  }}
  saveBad=0
 }catch(e){saveBad++;if(e.message!=='401')again=true}finally{if(bookOf)keepBook();saveRun=null;accountLine()}
 if(again)touchSaves(Math.min(60000,3000*2**saveBad))
})()}
// what the account has and this device has not. Gives back whether a room looks different now
function takeSaves(rows,initial=false){
 openBook();let changed=false,seen=new Set()
 for(let {name,data,rev} of rows){seen.add(name);let s=book[name],text=nowOf(name),mine=text??'{}';if(s?.rev===rev&&!(name.startsWith('room:')&&text==null))continue
  let dirty=text!=null&&(s?plainText(readMap(mine))!==plainText(readMap(s.data)):mine!=='{}'),isRoom=name.startsWith('room:');if(!initial&&isRoom&&page==='home'&&studio&&roomBusy()){stirred=true;continue}
  let next=!dirty?data:name==='prefs'&&!s?prefsJoin(data,readMap(mine)):name==='draft'?((readMap(mine).at||0)>(data.at||0)?readMap(mine):data):threeWay(readMap(s?.data||'{}'),data,readMap(mine))
  if(isRoom&&plainText(next)!==plainText(readMap(mine)))changed=true
  if(isRoom){
   const value=JSON.stringify(next)
   if(text!==value&&(!putText(saveSpot(name),value)||textOf(saveSpot(name))!==value))throw Error('storage')
  }else setNow(name,next)
  book[name]={rev,data:plainText(next)===plainText(data)?nowOf(name)??'{}':JSON.stringify(data)}}
 // records that are gone from the account belong to rooms that were taken away on another device
 for(let name of Object.keys(book))if(!seen.has(name)){delete book[name]}
 keepBook();return changed
}
// ---- rooms made before signing in move into the account with everything in them; doors between them stay joined
async function adoptRooms(){
 const guests=localRooms()
 if(!guests.length)return 0
 const owner=ownerOfPage(),roomStore='tfw.device.v1.'+owner+'.rooms'
 const raw=JSON.parse(localStorage.getItem(roomStore)||'[]')
 const used=new Set(raw.map(v=>v.id)),names=new Set(raw.map(v=>roomKey(v.name)))
 const map=new Map(),pending=[],writes=[]
 for(const v of guests){
  let id=v.id,base=v.name.trim(),name=base
  while(used.has(id)||[0,1,2].some(set=>localStorage.getItem(layoutKey({id,set}))!==null))id=crypto.randomUUID()
  for(let n=2;names.has(roomKey(name));n++)name=base.slice(0,51)+' '+n
  used.add(id);names.add(roomKey(name));map.set(v.id,id);pending.push({...v,id,name})
 }
 // Stage the entire linked house before changing the guest index.
 for(const v of guests)for(const set of [0,1,2]){
  const from=layPrefix('guest')+v.id+'.'+set,to=layoutKey({id:map.get(v.id),set})
  const src=localStorage.getItem(from)
  if(src===null)continue
  const layout=JSON.parse(src)
  for(const piece of Object.values(layout))if(map.has(piece?.view?.room))piece.view.room=map.get(piece.view.room)
  writes.push({from,to,src,value:JSON.stringify(layout)})
 }
 const created=[]
 try{
  for(const {to,value} of writes){
   localStorage.setItem(to,value);created.push(to)
   if(localStorage.getItem(to)!==value)throw Error('storage')
  }
  const saved=JSON.stringify([...pending,...raw])
  localStorage.setItem(roomStore,saved)
  if(localStorage.getItem(roomStore)!==saved)throw Error('storage')
 }catch(e){for(const k of created)putText(k,null);throw e}
 plans=[...pending,...plans]
 if(chosen&&map.has(chosen.id))chosen=pending.find(p=>p.id===map.get(chosen.id))
 const rest=JSON.parse(localStorage.getItem(localKey)||'[]').filter(v=>!map.has(v.id))
 localStorage.setItem(localKey,JSON.stringify(rest))
 for(const {from,src} of writes)if(textOf(from)===src)putText(from,null)
 return pending.length
}
function protectLayout(name,data){
 const key='tfw.restore.'+ownerOfPage()+'.'+name.slice(5)
 if(data&&Object.keys(data).length&&!textOf(key))putText(key,JSON.stringify(data))
}
// after signing in, and when a page opens with somebody signed in
async function enterAccount(){
 openBook();let was=chosen?.id,bad=null,ask=p=>p.catch(e=>{bad??=e;return null}),[list,rows]=await Promise.all([ask(api('rooms')),ask(api('saves')),ask(sync().then(mergeGuest))])
 if(list){plans=list;chosen=null}if(list&&rows){
  // Preserve conflicting local snapshots before reconciliation can replace either version.
  const sources=new Map(rows.map(r=>[r.name,r.data]))
  for(const [name,s] of Object.entries(book))if(name.startsWith('room:')){
   const old=readMap(s.data),saved=sources.get(name)
   if(!saved&&nowOf(name)==null&&plans.some(p=>name.startsWith('room:'+p.id+'.')))setNow(name,old)
   if(Object.keys(old).length&&plainText(old)!==plainText(saved)&&plainText(old)!==plainText(readMap(nowOf(name))))protectLayout(name,old)
  }
  for(const [name,data] of sources)if(name.startsWith('room:')&&nowOf(name)!=null){
   const local=readMap(nowOf(name))
   if(plainText(local)!==plainText(data))protectLayout(name,Object.keys(local).length?local:data)
  }
  takeSaves(rows,true)
 }
 let moved=0;if(list)try{chosen=localRooms().find(v=>v.id===was)||null;moved=await adoptRooms();if(!plans.includes(chosen))chosen=null}catch(e){bad??=e;chosen=null}
 chosen??=plans.find(v=>v.id===was)||plans.find(v=>v.id===textOf('tfw.lastRoom.'+ownerOfPage()))||null;askedAt=Date.now();if(bad)throw bad
 await syncCloud(true)
 clearTimeout(saveWait);saveWait=setTimeout(sendSaves,300)
 return moved
}
// ---- the same account open somewhere else: look again when the page comes back to the front
async function lookAgain(){
 if(!user||document.hidden||Date.now()-askedAt<8000)return;askedAt=Date.now();stirred=false
 try{
  await sendSaves();let [list,rows,state]=await Promise.all([api('rooms'),api('saves'),edit<0&&!busy?api('cart'):null]);if(!user)return
  if(state&&edit<0&&!busy){let next=state.cart.map(full);if(plainText(next)!==plainText(cart)){cart=next;countCart();if(page==='order')orderPage()}cartBase=state.cart;orders=state.orders}
  let same=plainText(list)===plainText(plans),busyNow=roomBusy();if(!same&&!busyNow){let id=chosen?.id;plans=list;chosen=plans.find(v=>v.id===id)||null}
  let changed=takeSaves(rows);if((changed||!same&&!busyNow)&&page==='home'&&!roomBusy()){refreshIntro();if(changed)notify('อัปเดตห้องแล้ว')}if(stirred||!same&&busyNow)setTimeout(()=>{askedAt=0;lookAgain()},9000)
 }catch(e){if(e.message!=='401')console.warn('account',e)}
}
addEventListener('focus',lookAgain);addEventListener('online',()=>{saveBad=0;touchSaves(200)})
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(user&&unsent().length){clearTimeout(saveWait);sendSaves(true)}}else lookAgain()});addEventListener('pagehide',()=>{if(user&&unsent().length)sendSaves(true)})
setInterval(()=>{if(user&&!document.hidden&&!saveRun&&unsent().length)touchSaves(0)},20000)
// Layouts are already keyed by UID. Never erase them on logout.
async function leaveAccount(){
 let o=ownerOfPage();clearTimeout(saveWait);clearTimeout(cloudTimer);await saveRun;await sendSaves()
 if(cloudTask)await cloudTask
 if(cloudPending&&!(await syncCloud())&&!confirm('ยังซิงก์ไม่สำเร็จ งานล่าสุดจะอยู่ในเครื่องนี้จนกว่าจะเข้าสู่ระบบบัญชีเดิมอีกครั้ง ต้องการออกจากระบบไหม?'))return false
 cloudStatus='';cloudPending=false
 for(let k of [bookKey(o),'tfw.draft','tfw.likes','tfw.coupons','tfw.hideRooms'])putText(k,null);book={};bookOf=null;prefsPut({});return true
}
// ---- the basket on two devices at once: things put in or taken out elsewhere since are kept
let cartBase=null
function joinCart(there,mine){
 let id=v=>plainText({...v,qty:0}),count=(l,k)=>l.filter(v=>id(v)===k).reduce((n,v)=>n+v.qty,0),base=(cartBase||there).map(full);there=there.map(full);if(plainText(base)===plainText(there))return mine
 let out=[];for(let v of [...mine,...there]){let k=id(v);if(out.some(q=>id(q)===k))continue;let n=count(mine,k)+count(there,k)-count(base,k);if(n>0)out.push({...v,qty:Math.min(99,n)})}return out.slice(0,60)
}
// ---- the piece somebody was working on
let draftWait=0
function keepDraft(){
 if(roomEdit)return;clearTimeout(draftWait);let v=o,at=edit;draftWait=setTimeout(()=>{if(v!==o||page!=='design'||roomEdit)return;let from=at>=0&&cart[at]?plainText(cart[at]):null;if(from?plainText(v)===from:!changed())return;let {name,kind,room,price,type,...rest}=v;putText('tfw.draft',JSON.stringify({v:rest,at:Date.now(),...(from?{from}:{})}));touchSaves(4000)},900)
}
function dropDraft(){clearTimeout(draftWait);if(textOf('tfw.draft')!=null){putText('tfw.draft',null);touchSaves(1500)}}
const draftNow=()=>{let d=readMap(textOf('tfw.draft')||'{}');try{return d.v&&products[d.v.id]&&!isProp(products[d.v.id])?{...d,v:full({...d.v,qty:d.v.qty||1})}:null}catch{return null}}
function draftHTML(){
 let d=draftNow();if(!d)return '';let t=new Date(d.at),today=new Date().toDateString()===t.toDateString();return '<div class="draftBar" id="draftBar"><span class="draftPic">'+thumb(d.v)+'</span><div><b>'+esc(d.v.name)+' ที่แก้ค้างไว้</b><small>'+d.v.w+' × '+d.v.d+' × '+d.v.h+' ซม. · '+(today?'วันนี้ '+t.toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'}):t.toLocaleDateString('th-TH',{day:'numeric',month:'short'}))+'</small></div><button type="button" class="draftGo" onclick="openDraft()">ทำต่อ</button><button type="button" class="draftNo" aria-label="ไม่ทำต่อ" onclick="dropDraft();$(\'draftBar\')?.remove()">'+svg('M6 6l12 12M18 6 6 18')+'</button></div>'
}
function openDraft(){let d=draftNow();if(d)resume(d.v,d.from?cart.findIndex(v=>plainText(v)===d.from):-1)}
// ---- said in the account card
function accountLine(){if(user)cloudLine(cloudStatus||'กำลังตรวจสอบห้อง…')}

