// What is being made: a room, a balcony or a garden (v.kind). A balcony and a garden have open sides, a floor that belongs
// outdoors and something to look at (v.view: garden, city, sea, hill); a room needs no view of its own.
const roomKinds=[['room','ห้อง','ผนังรอบด้าน','M4 20V8l8-4 8 4v12zM10 20v-6h4v6'],['balcony','ระเบียง','ราวกันตก + วิว','M3 12h18M3 20h18M5 12v8M9.500 12v8M14.500 12v8M19 12v8M7 8.500a5 5 0 0 1 10 0'],['garden','สวน','กำแพงเดิม + หลังบ้าน','M12 21v-8M12 13c-4 0-6-2-6-5s2.500-5 6-5 6 2 6 5-2 5-6 5zM3 21h18M5 21c0-2 .8-3.500 2.500-4M19 21c0-2-.8-3.500-2.500-4']]
const openRoom=v=>v?.kind==='garden'||v?.kind==='balcony',bestView={garden:'yard',balcony:'city'},outViews=()=>viewKinds.filter(k=>k[0]!=='room'),outView=v=>v.kind==='garden'&&(!v.view||v.view==='garden')?'yard':v.view||'garden'
const kindOk=v=>(v.kind===undefined||roomKinds.some(k=>k[0]===v.kind))&&(v.view===undefined||outViews().some(k=>k[0]===v.view))
// how each one starts: sides, floor and, for a room that is new, its size
const kindStart={room:{sides:()=>'wall',floor:0,w:4,d:5},balcony:{sides:k=>k[0]==='F'?'wall':'glass',floor:6,w:4,d:2.5},garden:{sides:()=>'wall',floor:30}}
let kindMemo={}
const kindHTML=()=>'<fieldset class="kindBox"><legend>ประเภท'+tipDot('kind')+'</legend><div class="kindPick" role="radiogroup" aria-label="ประเภท">'+roomKinds.map(([k,n,s,d])=>'<button type="button" role="radio" data-room-kind="'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg><b>'+n+'</b><small>'+s+'</small></button>').join('')+'</div><div class="outBox"><span class="outTitle">วิวรอบนอก <small>เห็นตอนกด “เดินชมห้อง”</small></span><div class="outPick" role="radiogroup" aria-label="วิวรอบนอก">'+outViews().map(q=>viewTile(q,'role="radio"','out','<em>แนะนำ</em>')).join('')+'</div></div></fieldset>'
function mountKinds(){
 kindMemo={};let box=document.querySelector('.kindBox');if(!box)return
 box.onclick=e=>{let a=e.target.closest('[data-room-kind]'),b=e.target.closest('[data-out]');if(b){working.view=b.dataset.out;return readPlan()}if(!a)return
  let v=working,now=v.kind||'room',k=a.dataset.roomKind;if(k===now)return
  // coming back to a kind brings back what was set there
  kindMemo[now]={sides:{...v.sides},pattern:v.pattern,floor:v.floor,view:v.view,w:v.w,d:v.d,tone:toneTouched};let old=kindMemo[k],s=kindStart[k];v.kind=k;v.view=openRoom(v)?old?.view||bestView[k]:undefined
  let fresh=!v.id&&!v.cuts.length&&!v.stairs.length,base=kindStart[now],plain=fresh&&(v.w===base.w&&v.d===base.d||old);if(plain){$('roomw').value=old?.w??s.w??(kindMemo.room||v).w;$('roomd').value=old?.d??s.d??(kindMemo.room||v).d;v.w=+$('roomw').value;v.d=+$('roomd').value;cutBase=null}
  v.sides=old?old.sides:k==='garden'?{...(kindMemo.room||v).sides}:Object.fromEntries(allSides(v).map(w=>[w.key,s.sides(w.key)]).filter(([,q])=>q!=='wall'));v.pattern=old?old.pattern:s.floor;toneTouched=old?.tone||false;$('floor').value=old?old.floor:floorKinds[v.pattern][2]
  floorTones();showFloors(floorKinds[v.pattern][1]);readPlan();redrawShape()}
}
function showKinds(){
 let box=document.querySelector('.kindBox');if(!box)return;let k=working.kind||'room'
 box.querySelectorAll('[data-room-kind]').forEach(b=>b.setAttribute('aria-checked',b.dataset.roomKind===k));box.querySelector('.outBox').hidden=k==='room'
 box.querySelectorAll('[data-out]').forEach(b=>{b.setAttribute('aria-checked',b.dataset.out===outView(working));b.hidden=k==='garden'&&b.dataset.out==='garden';b.classList.toggle('best',b.dataset.out===bestView[k])})
}
