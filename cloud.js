// Sync complete rooms, including all three furnishing presets. Firebase owns the session.
const roomEndpoint='https://tfw-room-sync.hatchable.site/api/rooms'
let cloudTask=null,cloudTimer,cloudOwner='',cloudStatus='',cloudPending=false
const syncKey=id=>'tfw.cloud.1.'+id
function cloudLine(message){
 cloudStatus=message
 for(const id of ['roomCloud','syncLine','emptySync'])if($(id)&&user)$(id).textContent=message
}
function queueCloud(wait=600){
 if(!user)return
 cloudPending=true
 cloudLine('กำลังซิงก์ห้อง…')
 clearTimeout(cloudTimer)
 cloudTimer=setTimeout(()=>syncCloud(),wait)
}
function roomSnapshot(uid){
 const list=JSON.parse(localStorage.getItem('tfw.device.v1.'+uid+'.rooms')||'[]')
 return list.filter(roomValid).map(plan=>({plan,layouts:[0,1,2].map(n=>JSON.parse(localStorage.getItem(layPrefix(uid)+plan.id+'.'+n)||'{}'))}))
}
async function signatures(rows){
 return Object.fromEntries(await Promise.all(rows.map(async r=>{
  const bytes=new TextEncoder().encode(plainText(r))
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
  return [r.plan.id,btoa(String.fromCharCode(...hash))]
 })))
}
function flagDeletion(uid,id){
 const key=syncKey(uid),state=readMap(textOf(key))
 state.deleted=[...new Set([...(state.deleted||[]),id])]
 localStorage.setItem(key,JSON.stringify(state))
}
async function exchange(uid,body){
 const auth=await storeAuth()
 if(auth.current()?.id!==uid)throw Error('session')
 const token=await auth.token(uid)
 const data=JSON.stringify({...body,token})
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000)
 try{
  const r=await fetch(roomEndpoint,{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'text/plain'},body:data,signal:ctrl.signal,keepalive:document.hidden&&data.length<15000})
  if(!r.ok)throw Error(String(r.status))
  const packet=await r.json()
  if(!Number.isInteger(packet.rev)||ownerOfPage()!==uid)throw Error('session')
  return packet
 }finally{clearTimeout(timer)}
}
function combineRooms(local,remote,base,deleted,L,R){
 const result=[],seen=new Set(),byId=new Map(local.map(r=>[r.plan.id,r]))
 const add=r=>{if(r)result.push(r)}
 for(const other of remote){
  const id=other.plan.id,mine=byId.get(id)
  seen.add(id)
  if(!mine){if(!deleted.includes(id)||R[id]!==base[id])add(other);continue}
  if(L[id]===R[id]||L[id]===base[id])add(other)
  else if(R[id]===base[id])add(mine)
  else{
   add(other)
   add({...mine,plan:{...mine.plan,id:crypto.randomUUID(),name:mine.plan.name.slice(0,45)+' (สำเนา)'}})
  }
 }
 for(const r of local){
  const id=r.plan.id
  if(!seen.has(id)&&L[id]!==base[id])add(r)
 }
 const names=new Set()
 return result.map(r=>{
  let name=r.plan.name,i=1
  while(names.has(roomKey(name)))name=r.plan.name.slice(0,50)+' '+(++i)
  names.add(roomKey(name))
  return name===r.plan.name?r:{...r,plan:{...r.plan,name}}
 })
}
function installRooms(uid,rows){
 const prefix='tfw.device.v1.'+uid+'.',raw=JSON.parse(localStorage.getItem(prefix+'rooms')||'[]')
 const keep=raw.filter(v=>!roomValid(v)&&!rows.some(r=>r.plan.id===v?.id))
 const writes=new Map(),saves=JSON.parse(localStorage.getItem(prefix+'saves')||'[]')
 openBook()
 const updated={}
 for(const {plan,layouts} of rows)layouts.forEach((layout,n)=>{
  const k=layPrefix(uid)+plan.id+'.'+n,name='room:'+plan.id+'.'+n
  const data=JSON.stringify(layout)
  if((textOf(k)||'{}')===data)return
  writes.set(k,data)
  const i=saves.findIndex(r=>r.name===name),rev=(saves[i]?.rev||0)+1
  saves[i<0?saves.length:i]={name,rev,data:layout}
  updated[name]={rev,data}
 })
 writes.set(prefix+'saves',JSON.stringify(saves))
 writes.set(prefix+'rooms',JSON.stringify([...rows.map(r=>r.plan),...keep]))
 const backups=[]
 try{for(const [k,t] of writes){backups.push([k,textOf(k)]);localStorage.setItem(k,t)}}
 catch(e){for(const [k,t] of backups.reverse())putText(k,t);throw e}
 Object.assign(book,updated);keepBook()
 plans=rows.map(r=>r.plan)
 chosen=plans.find(v=>v.id===chosen?.id)||plans.find(v=>v.id===textOf('tfw.lastRoom.'+uid))||plans[0]||null
}
async function syncCloud(initial=false){
 if(!user)return false
 const uid=ownerOfPage()
 if(cloudTask){
  if(cloudOwner===uid)return cloudTask
  await cloudTask
  if(ownerOfPage()!==uid)return false
 }
 cloudOwner=uid
 cloudTask=(async()=>{
  try{
   if(initial||cloudPending)cloudLine('กำลังซิงก์ห้อง…')
   const key=syncKey(uid)
   for(let attempt=0;attempt<4;attempt++){
    const packet=await exchange(uid,{})
    const remote=packet.rooms
    if(!Array.isArray(remote)||!remote.every(r=>roomValid(r.plan)&&/^[\w-]+$/.test(r.plan.id)&&Array.isArray(r.layouts)&&r.layouts.length===3&&r.layouts.every(v=>v&&typeof v==='object'&&!Array.isArray(v))))throw Error('version')
    const current=textOf(key),state=readMap(current),local=roomSnapshot(uid)
    const [L,R]=await Promise.all([signatures(local),signatures(remote)])
    const merged=combineRooms(local,remote,state.base||{},state.deleted||[],L,R)
    const base=await signatures(merged)
    const stable=()=>ownerOfPage()===uid&&current===textOf(key)&&plainText(local)===plainText(roomSnapshot(uid))
    if(ownerOfPage()!==uid)return false
    if(!stable())continue
    const changed=plainText(base)!==plainText(L)
    if(changed&&!initial&&(working||studio?.moving||roomEdit||($('wheel')&&!$('wheel').hidden)))throw Error('editing')
    let rev=packet.rev
    if(plainText(base)!==plainText(R)){
     const reply=await exchange(uid,{rev,rooms:merged})
     if(reply.rooms)continue
     rev=reply.rev
    }
    if(!stable()){
     if(!changed&&ownerOfPage()===uid&&current===textOf(key))putText(key,JSON.stringify({base,rev}))
     continue
    }
    if(changed)installRooms(uid,merged)
    localStorage.setItem(key,JSON.stringify({base,rev}))
    cloudPending=false
    cloudLine('ซิงก์ห้องกับบัญชีแล้ว · '+merged.length+' ห้อง')
    if(changed&&!initial&&page==='home'&&!working&&!roomEdit){
     const docked=!!$('roomDock')
     if(location.hash.startsWith('#room/'))route()
     else{refreshIntro();if(docked)roomList()}
    }
    return true
   }
   throw Error('retry')
  }catch(e){
   if(ownerOfPage()===uid){
    cloudPending=true
    cloudLine(e.message==='editing'?'จะซิงก์เมื่อแก้ไขเสร็จ':'ยังไม่ซิงก์ · เก็บการแก้ไขในเครื่องและจะลองใหม่')
   }
   return false
  }
 })()
 try{return await cloudTask}finally{cloudTask=null}
}
addEventListener('online',()=>{if(user)queueCloud(100)})
addEventListener('pagehide',()=>{if(user&&cloudPending)syncCloud()})
document.addEventListener('visibilitychange',()=>{if(user&&(!document.hidden||cloudPending))syncCloud()})
setInterval(()=>{if(user&&!document.hidden&&!cloudTask&&(page==='home'||cloudPending))syncCloud()},8000)
