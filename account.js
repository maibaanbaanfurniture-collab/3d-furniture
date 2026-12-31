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
function touchSaves(wait=1200){if(!user)return;clearTimeout(saveWait);saveWait=setTimeout(sendSaves,wait)}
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
function takeSaves(rows){
 openBook();let changed=false,seen=new Set()
 for(let {name,data,rev} of rows){seen.add(name);let s=book[name],text=nowOf(name),mine=text??'{}';if(s?.rev===rev)continue
  let dirty=text!=null&&(s?plainText(readMap(mine))!==plainText(readMap(s.data)):mine!=='{}'),isRoom=name.startsWith('room:');if(isRoom&&page==='home'&&studio&&roomBusy()){stirred=true;continue}
  let next=!dirty?data:name==='prefs'&&!s?prefsJoin(data,readMap(mine)):name==='draft'?((readMap(mine).at||0)>(data.at||0)?readMap(mine):data):threeWay(readMap(s?.data||'{}'),data,readMap(mine))
  if(isRoom&&plainText(next)!==plainText(readMap(mine)))changed=true;setNow(name,next);book[name]={rev,data:plainText(next)===plainText(data)?nowOf(name)??'{}':JSON.stringify(data)}}
 // records that are gone from the account belong to rooms that were taken away on another device
 for(let name of Object.keys(book))if(!seen.has(name)){if(name.startsWith('room:')&&!plans.some(v=>name.startsWith('room:'+v.id+'.')))putText(saveSpot(name),null);delete book[name]}
 keepBook();return changed
}
// ---- rooms made before signing in move into the account with everything in them; doors between them stay joined
async function adoptRooms(){
 let guests=localRooms(),map=new Map(),list=layPrefix('guest');if(!guests.length)return 0
 for(let v of [...guests].reverse()){
  let {id,...spec}=v,base=spec.name.trim(),made=null;for(let n=1;n<30&&!made;n++){let name=n>1?base.slice(0,56)+' '+n:base;if(plans.some(p=>roomKey(p.name)===roomKey(name)))continue;try{made=await api('rooms',{...spec,name})}catch(e){if(e.message!=='409')throw e}}
  if(!made)continue;map.set(id,made.id);plans=[made,...plans];for(let set of [0,1,2]){let t=textOf(list+id+'.'+set);if(t&&t!=='{}')putText(layoutKey({...made,set}),t);putText(list+id+'.'+set,null)}
  putText(localKey,JSON.stringify(localRooms().filter(p=>p.id!==id)))}
 for(let v of plans)for(let set of [0,1,2]){let k=layoutKey({...v,set}),data=readMap(textOf(k)||'{}'),any=false;for(let r of Object.values(data))if(map.has(r?.view?.room)){r.view={...r.view,room:map.get(r.view.room)};any=true}if(any)putText(k,JSON.stringify(data))}
 if(chosen&&map.has(chosen.id))chosen=plans.find(p=>p.id===map.get(chosen.id));return map.size
}
// after signing in, and when a page opens with somebody signed in
async function enterAccount(){
 openBook();let was=chosen?.id,bad=null,ask=p=>p.catch(e=>{bad??=e;return null}),[list,rows]=await Promise.all([ask(api('rooms')),ask(api('saves')),ask(sync().then(mergeGuest))])
 if(list){plans=list;chosen=null}if(list&&rows)takeSaves(rows)
 let moved=0;if(list)try{chosen=localRooms().find(v=>v.id===was)||null;moved=await adoptRooms();if(!plans.includes(chosen))chosen=null}catch(e){bad??=e;chosen=null}
 chosen??=plans.find(v=>v.id===was)||null;askedAt=Date.now();touchSaves(300);if(bad)throw bad;return moved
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
// before signing out everything goes up; then this device forgets it, others may use it
async function leaveAccount(){
 let o=ownerOfPage();clearTimeout(saveWait);await saveRun;await sendSaves();if(unsent().length)return false
 for(let k of Object.keys(localStorage))if(k.startsWith(layPrefix(o)))putText(k,null);for(let k of [bookKey(o),'tfw.draft','tfw.likes','tfw.coupons','tfw.hideRooms'])putText(k,null);book={};bookOf=null;prefsPut({});return true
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
function accountLine(){let e=$('syncLine');if(!e)return;let n=unsent().length;e.className='syncLine'+(n?' wait':'');e.innerHTML=svg(n?'M4 12a8 8 0 0 1 14-5.300L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.300L4 15M4 20v-5h5':'M5 12.500l4.500 4.500L19 7.500')+'<span>'+(n?saveBad?'ยังส่งขึ้นบัญชีไม่ได้ จะลองใหม่เมื่อมีอินเทอร์เน็ต':'กำลังบันทึกขึ้นบัญชี':'บันทึกแยกตามบัญชีในเครื่องนี้แล้ว')+'</span>'}
