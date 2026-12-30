// Building a room: the four camera corners of the front page, the paint bucket that colours one side at a time, and the height
// of the walls. rooms.js draws the room and keeps the form; planView is its handle on the stage while a room is being built.
const wallTones=['#f6f2ea','#e2d3bf','#b98c77','#98aa95','#a8bdce','#74716f','#393a39']
const bucketIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 11.6 12.4 4.4l7 7-6.1 6.1a2.4 2.4 0 0 1-3.4 0l-4.7-4.7a.85.85 0 0 1 0-1.2zM10 2.6l3.6 3.6M5.4 12.2h13.4"/><path class="drop" d="M20.6 15.2s1.6 2.3 1.6 3.6a1.6 1.6 0 0 1-3.2 0c0-1.3 1.6-3.6 1.6-3.6z"/></svg>'
// bucket: {tone: the colour in it, over: the side the pointer is on}; planView: {turn, walls, cam, refresh}
let bucket=null,planView=null
const highs=[[2.4,'กะทัดรัด'],[2.7,'มาตรฐาน'],[3,'โปร่ง'],[3.5,'โถงสูง']]
function highHTML(h){
 // a wall next to somebody of 1.70 m, all at the same scale
 let art=q=>{let y=30-q*7.6;return '<svg viewBox="0 0 34 32" aria-hidden="true"><path class="wall" d="M4 30V'+y+'h26V30z"/><circle cx="17" cy="19.1" r="2"/><path class="man" d="M17 22v4.4M15.2 30l1.8-3.8 1.8 3.8M14.6 24.6h4.8"/></svg>'}
 return '<fieldset class="highBox"><legend>ความสูงผนัง'+tipDot('high')+'</legend><div class="highs">'+highs.map(([q,n])=>'<button type="button" data-high="'+q+'" onclick="setHigh('+q+')">'+art(q)+'<b>'+q.toFixed(1)+' ม.</b><small>'+n+'</small></button>').join('')+'</div><label class="highOwn">กำหนดเอง (ม.)<span><button type="button" aria-label="ลดความสูงผนัง" onclick="setHigh(+$(\'roomh\').value-.1)">−</button><input type="number" id="roomh" min="'+lowWall+'" max="'+highWall+'" step="0.01" required inputmode="decimal" value="'+h+'"><button type="button" aria-label="เพิ่มความสูงผนัง" onclick="setHigh(+$(\'roomh\').value+.1)">+</button></span></label></fieldset>'
}
function setHigh(q){$('roomh').value=Math.round(Math.max(lowWall,Math.min(highWall,q||2.7))*100)/100;readPlan()}
// the wall colours of the form, with the choice between the whole room and one side at a time
function wallHTML(tones){
 return tones.replace('<fieldset>','<fieldset class="paintBox">').replace('</legend>',tipDot('bucket')+'</legend><div class="paintMode" role="radiogroup" aria-label="ทาสีผนัง"><button type="button" role="radio" data-paint="" onclick="setBucket(false)">ทั้งห้อง</button><button type="button" role="radio" data-paint="1" onclick="setBucket(true)">'+bucketIcon+'ทีละด้าน</button></div>')
 .replace('</fieldset>','<div id="sides" hidden><p>เลือกสี แล้วคลิกผนังในห้อง หรือกดชื่อด้าน</p><div class="sideList"></div><button type="button" class="oneTone" onclick="clearPaint()">ใช้สีเดียวทั้งห้อง</button></div></fieldset>')
}
function setBucket(on){
 if(on===!!bucket)return;if(on&&planAt!=='wall')openPane('wall')
 // the bucket starts with a colour that shows on the wall
 bucket=on?{tone:['#98aa95','#b98c77'].find(c=>c!==working.wall),over:null}:null
 $('wall').value=bucket?.tone||working.wall;readPlan()
}
function pickWallTone(c){
 if(bucket)bucket.tone=c;else{working.wall=c;working.paint={}}
 $('wall').value=c;readPlan()
}
// only the sides the room still has, and only those that differ from the rest
const ownPaint=v=>{let s=roomShape(v);return Object.fromEntries([...s.walls,...s.open].map(w=>[w.key,v.paint?.[w.key]]).filter(([,c])=>c&&c!==v.wall))}
function paintSide(key){working.paint={...working.paint,[key]:bucket.tone};if(bucket)bucket.over=null;readPlan()}
function clearPaint(){working.paint={};readPlan()}
function showWalls(){
 let v=working,h=wallHigh(v),s=roomShape(v),list=[...s.walls,...s.open].filter(w=>isWall(v,w)).sort((a,b)=>'BRFL'.indexOf(a.k)-'BRFL'.indexOf(b.k)||a.key.localeCompare(b.key,'en',{numeric:true}))
 document.querySelectorAll('[data-high]').forEach(b=>{let on=+b.dataset.high===h;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)})
 document.querySelectorAll('[data-paint]').forEach(b=>{let on=!!b.dataset.paint===!!bucket;b.classList.toggle('selected',on);b.setAttribute('aria-checked',on)})
 let box=$('sides');if(!box)return;box.hidden=!bucket
 if(bucket){let html=list.map(w=>'<button type="button" data-side="'+w.key+'"><i style="background:'+wallTone(v,w.key)+'"></i>'+w.name+'</button>').join(''),row=box.querySelector('.sideList');if(row.innerHTML!==html){let at=document.activeElement?.dataset?.side;row.innerHTML=html;if(at)row.querySelector('[data-side="'+at+'"]')?.focus()}
  box.querySelector('.oneTone').hidden=!Object.keys(ownPaint(v)).length}
 let bar=$('planBar');if(!bar)return
 bar.classList.toggle('painting',!!bucket);bar.querySelector('.bucket').setAttribute('aria-pressed',!!bucket);bar.style.setProperty('--pour',bucket?.tone||'#ff6a2b')
 bar.querySelectorAll('[data-pour]').forEach(b=>b.setAttribute('aria-checked',b.dataset.pour===bucket?.tone))
 $('space').classList.toggle('pouring',!!bucket)
}
function mountWalls(){
 $('planBar')?.remove();let c=$('space'),bar=document.createElement('div'),now=homeTurn,aimed=homeTurn,run=0;bar.id='planBar'
 bar.innerHTML='<div class="pours glass" role="radiogroup" aria-label="สีในถัง"><span>คลิกผนังที่จะทา</span>'+wallTones.map(t=>'<button type="button" role="radio" data-pour="'+t+'" aria-label="สี '+t+'" style="--c:'+t+'"></button>').join('')+'</div>'+
 '<div class="glass cornerBar">'+cornersHTML(homeTurn)+'<button type="button" class="home" aria-label="รีเซตมุมกล้อง" title="รีเซตมุมกล้อง">'+glyph('M4 12a8 8 0 1 0 3-6.2M4 4v5h5')+'</button><button type="button" class="bucket" aria-pressed="false" title="ทาสีผนังทีละด้าน">'+bucketIcon+'<span>ถังสี</span></button></div>'
 $('intro').append(bar)
 // a quarter turn at a time, the short way round, like the rooms on the front page
 function glide(to,near=false){
  aimed=to;for(let b of bar.querySelectorAll('[data-turn]'))b.setAttribute('aria-checked',+b.dataset.turn===to)
  bar.querySelector('.home').classList.toggle('idle',to===homeTurn)
  let from=now,t0=performance.now(),me=++run,by=((to-from)%360+540)%360-180;if(matchMedia('(prefers-reduced-motion: reduce)').matches)t0=-1e6
  let step=t=>{if(me!==run||!bar.isConnected||!planView)return;let k=Math.max(0,Math.min(1,(t-t0)/460)),f=k*k*(3-2*k);now=k===1?to:((from+by*f)%360+360)%360;planView.turn(now,near&&k===1);if(k<1)requestAnimationFrame(step)}
  requestAnimationFrame(step)
 }
 bar.querySelector('.corners').onclick=e=>{let b=e.target.closest('[data-turn]');if(b)glide(+b.dataset.turn)}
 bar.querySelector('.home').onclick=()=>glide(homeTurn,true)
 bar.querySelector('.bucket').onclick=()=>{setBucket(!bucket);if(bucket&&bar.firstChild.offsetWidth===0)document.querySelector('.paintBox').scrollIntoView({behavior:'smooth'})}
 bar.querySelector('.pours').onclick=e=>{let b=e.target.closest('[data-pour]');if(b)pickWallTone(b.dataset.pour)}
 // the side under the pointer; glass walls only when there is nothing solid behind them
 let ray=new T.Raycaster()
 function side(e){let r=c.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),planView.cam)
  let up=planView.walls().filter(q=>q.shown),hits=ray.intersectObjects(up.flatMap(q=>[q.face,q.top,q.board]),false).map(h=>up.find(q=>[q.face,q.top,q.board].includes(h.object)));return (hits.find(q=>!q.ghost)||hits[0])?.w.key||null}
 let over=k=>{if(bucket&&bucket.over!==k){bucket.over=k;planView.refresh()}},drag=null,fingers=new Map(),pinch=0,spread=()=>{let [p,q]=[...fingers.values()];return Math.hypot(p[0]-q[0],p[1]-q[1])}
 c.onpointerdown=e=>{if(e.button)return;c.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===2){pinch=spread();drag=null;return}drag={x:e.clientX,y:e.clientY}}
 c.onpointermove=e=>{
  if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(pinch&&fingers.size===2){let n=spread();c.dispatchEvent(new WheelEvent('wheel',{deltaY:(pinch-n)*2.4,cancelable:true}));pinch=n;return}
  if(!drag){if(bucket&&e.pointerType!=='touch')over(side(e));return}
  let dx=e.clientX-drag.x;if(!drag.turn&&Math.hypot(dx,e.clientY-drag.y)<7)return
  drag.turn=true;over(null);if(Math.abs(dx)>52){drag.x=e.clientX;if(performance.now()-(drag.at||0)>380){drag.at=performance.now();glide((aimed+(dx>0?270:90))%360)}}}
 c.onpointerup=e=>{let tap=drag&&!drag.turn&&bucket;fingers.delete(e.pointerId);if(!fingers.size)pinch=0;drag=null;if(tap){let k=side(e);if(k)paintSide(k)}}
 c.onpointercancel=e=>{fingers.delete(e.pointerId);pinch=0;drag=null;over(null)}
 c.onpointerleave=()=>over(null)
 // a side chosen by name: turn it to the back first, so the paint is seen going on
 $('sides').onclick=e=>{let b=e.target.closest('[data-side]');if(!b)return;let k=b.dataset.side,n=wallWay[k[0]];paintSide(k)
  if(!wallFaces(k[0],aimed*Math.PI/180))glide(corners.reduce((m,a)=>{let f=q=>wallFaces(k[0],q*Math.PI/180)?Math.abs(((q-aimed)%360+540)%360-180):1e3;return f(a)<f(m)?a:m}))}
}
