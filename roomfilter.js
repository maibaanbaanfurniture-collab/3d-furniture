// Rooms that are joined stand together on the front page. This small card chooses which of them are shown there; nothing else
// changes: the doors stay joined, and the walk-through still leads into every room.
const hiddenRooms=new Set((()=>{try{return JSON.parse(localStorage.getItem('tfw.hideRooms'))||[]}catch{return []}})())
let pickOpen=false
const keepHidden=()=>{try{localStorage.setItem('tfw.hideRooms',JSON.stringify([...hiddenRooms].filter(id=>plans.some(p=>p.id===id))))}catch{}}
const shownOf=h=>h.filter(v=>v===chosen||!hiddenRooms.has(v.id))
const pickIcon='M3 5h18M6.500 12h11M10 19h4'
const pickButton=h=>{let n=shownOf(h).length;return '<button type="button" class="roomPick'+(n<h.length?' on':'')+'" aria-haspopup="dialog" aria-expanded="'+pickOpen+'">'+glyph(pickIcon)+'<span>'+(n<h.length?'แสดง '+n+' จาก '+h.length+' ห้อง':'แสดงทุกห้อง')+'</span>'+glyph('M6 9l6 6 6-6')+'</button>'}
// on a phone the names of the rooms do not fit beside the model: this one opens the same card, where every room has its pencil
const editButton=()=>'<button type="button" class="roomPick roomEdit" aria-haspopup="dialog" aria-label="แก้ไขห้อง">'+glyph(penPath)+'<span>แก้ไข</span></button>'
// the outline of a room in its own colours
function roomMark(v){
 let s=roomShape(v),k=30/Math.max(v.w,v.d),f=n=>n.toFixed(1),rect=s.cells.map(c=>'<rect x="'+f(20+c.x0*k)+'" y="'+f(20+c.z0*k)+'" width="'+f((c.x1-c.x0)*k+.3)+'" height="'+f((c.z1-c.z0)*k+.3)+'"/>').join('')
 return '<svg class="roomMark" viewBox="0 0 40 40" aria-hidden="true"><g fill="'+v.floor+'">'+rect+'</g><path d="'+[...s.walls,...s.open].map(w=>alongX(w.k)?'M'+f(20+w.a*k)+' '+f(20+w.p*k)+'H'+f(20+w.b*k):'M'+f(20+w.p*k)+' '+f(20+w.a*k)+'V'+f(20+w.b*k)).join('')+'" stroke="'+v.wall+'"/></svg>'
}
function pickCard(){
 let old=$('pickRooms'),h=chosen?houseOf(chosen):[];if(!pickOpen||h.length<2||!$('intro')||working||$('roomDock')){old?.remove();pickOpen=false;return}
 let box=old||Object.assign(document.createElement('div'),{id:'pickRooms'}),on=shownOf(h),all=on.length===h.length,focus=box.contains(document.activeElement)&&document.activeElement.dataset
 box.setAttribute('role','dialog');box.setAttribute('aria-label','เลือกห้องที่แสดง')
 box.innerHTML='<div class="pickTop"><b>ห้องที่แสดง</b>'+tipDot('rooms')+'<button type="button" class="pickAll" data-pick-all="1"'+(all?' disabled':'')+'>แสดงทั้งหมด</button></div><div class="pickList">'+h.map(v=>{let yes=on.includes(v);return '<div class="pickRow'+(yes?' yes':'')+'"><button type="button" role="checkbox" aria-checked="'+yes+'" data-pick-room="'+esc(v.id)+'">'+roomMark(v)+'<span><b>'+esc(v.name)+'</b><small>'+sizeText(v)+'</small></span><i>'+glyph('M5 12.500l4.500 4.500L19 7.500')+'</i></button><button type="button" class="pickOnly" data-pick-only="'+esc(v.id)+'"'+(yes&&on.length===1?' disabled':'')+' aria-label="แสดงเฉพาะ '+esc(v.name)+'">เฉพาะ</button><button type="button" class="pickPen" data-pick-edit="'+esc(v.id)+'" aria-label="แก้ไขห้อง '+esc(v.name)+'">'+glyph(penPath)+'</button></div>'}).join('')+'</div>'
 if(!old)$('intro').append(box);if(focus)for(let [k,q] of [['pickRoom','pick-room'],['pickOnly','pick-only']])if(focus[k])box.querySelector('[data-'+q+'="'+CSS.escape(focus[k])+'"]')?.focus({preventScroll:true})
 let b=document.querySelector('.roomPick');if(b){let r=b.getBoundingClientRect(),o=$('intro').getBoundingClientRect(),t=$('roomTitle').getBoundingClientRect();box.style.left=Math.max(12,Math.min(o.width-box.offsetWidth-12,t.left-o.left))+'px';box.style.top=r.bottom-o.top+8+'px';b.setAttribute('aria-expanded','true')}
}
function shutPick(){if(!pickOpen)return;pickOpen=false;$('pickRooms')?.remove();document.querySelector('.roomPick')?.setAttribute('aria-expanded','false')}
// want: the rooms that are to be seen
function showRooms(want){
 let h=houseOf(chosen);want=h.filter(v=>want.includes(v));if(!want.length)return notify('ต้องแสดงอย่างน้อยหนึ่งห้อง')
 for(let v of h)want.includes(v)?hiddenRooms.delete(v.id):hiddenRooms.add(v.id);keepHidden()
 if(!want.includes(chosen)){let turns=studio?.suiteTurns?.()||{},to=want.find(v=>v.id in turns)||want[0];enterRoom(to.id,turns[to.id]||0)}else studio?.refilter?.()
 retitle();pickCard()
}
document.addEventListener('click',e=>{
 let b=e.target.closest?.('button'),d=b?.dataset||{};if(b?.classList.contains('roomPick')){if(pickOpen)return shutPick();pickOpen=true;return pickCard()}
 if(!e.target.closest?.('#pickRooms'))return e.target.closest?.('.tipPop')||!e.target.isConnected?undefined:shutPick();if(!chosen)return
 let h=houseOf(chosen),on=shownOf(h),v=h.find(v=>v.id===(d.pickRoom||d.pickOnly));if(d.pickEdit){let i=plans.findIndex(p=>p.id===d.pickEdit);shutPick();if(i>=0)editRoom(i);return}if(d.pickAll)showRooms(h);else if(d.pickOnly)showRooms([v]);else if(d.pickRoom)showRooms(on.includes(v)?on.filter(q=>q!==v):[...on,v])
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pickOpen){shutPick();document.querySelector('.roomPick')?.focus()}});addEventListener('resize',()=>pickOpen&&pickCard())
