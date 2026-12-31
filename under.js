// Furniture under the stairs: the shape of the space (slope, square, triangle, steps) with its angle, and on the design page
// a stair like the one at home drawn over the piece. The stair is only a picture: it is not part of the order.
const underFits=p=>{let k=stairOf(p);return !!p.stairs&&!/^(spiral|arc)$/.test(k.plan||'')&&k.body!=='solid'}
const isUnder=v=>products[v.id].room===13&&products[v.id].make?.f==='slope'
// corners of the top, [distance from the low end, height]
function slopeCorners(v){
 let q=slopeOf(v),W=v.w/100,H=v.h/100,{run,lean,Y}=slopeTop(q,W,H,makeOf(v).bh)
 if(q.f!=='step')return q.f==='box'?[[0,H]]:[[0,Y(0)],[run,H]]
 let c=makeOf(v).cols.split('|').map(c=>c.includes(':')?+c.split(':')[0]:1),sum=c.reduce((a,b)=>a+b,0),x=0,at=c.map(n=>{let a=x;x+=W*n/sum;return a}),end=at.at(-1);return at.map(a=>[a,Math.max(.24,Math.min(H,H-(end-a)*lean))])
}
const underGap=k=>k.carry==='spine'?.25:.19
// how a flight has to stand above the piece: a = its first step measured from the low end of the piece
function underRun(v,r,k){
 let gap=underGap(k),t=r.rise/r.len,H=v.h/100,W=v.w/100,a=Math.min(...slopeCorners(v).map(([u,y])=>u-(y+gap-r.y)/t));if(r.y>.3)a=Math.min(0,a)
 return {r,a,t,room:r.y+r.rise-gap,ok:H<=r.y+r.rise-gap+.004,over:Math.max(0,W-a-r.len-1)}
}
function bestRun(v,k,runs){
 let list=runs.filter(r=>!r.arc&&r.rise>.3).map(r=>underRun(v,r,k));list.forEach(q=>q.bad=(q.ok?0:20+(v.h/100-q.room))+q.over*2+q.r.y*.6+Math.max(0,-q.a-q.r.len*.6))
 return list.sort((a,b)=>a.bad-b.bad)[0]||null
}
// in a room: under one of its stairs, the front looking to the middle of the room
function underStair(v,items){
 items=[...items];let best=null
 for(let it of items){let s=it.rec;if(!products[s.v.id].stairs||!underFits(products[s.v.id])||items.some(t=>products[t.rec.v.id].room===13&&Math.hypot(t.rec.x-s.x,t.rec.z-s.z)<1.9))continue
  let k=stairOf(s.v),q=isUnder(v)&&!v.sl?{...slopeOf(v)}:slopeOf(v),angle=pitchOf(s.v);if(isUnder(v)&&!v.sl&&/slope|cut|step/.test(q.f)&&angle)q.a=Math.max(20,Math.min(50,angle))
  let p={...v,sl:q},m=bestRun(p,k,stairParts(s.v).runs||[]);if(!m)continue
  let A=s.deg*Math.PI/180,c=Math.cos(A),n=Math.sin(A),turn=(x,z)=>[x*c+z*n,-x*n+z*c],[fx,fz]=turn(m.r.dx,m.r.dz),[px,pz]=turn(m.r.x,m.r.z)
  for(let side of [1,-1]){let nx=-fz*side,nz=fx*side,along=v.w/200-m.a,out=m.r.w/2-v.d/200,x=s.x+px+fx*along+nx*out,z=s.z+pz+fz*along+nz*out,deg=Math.round(Math.atan2(nx,nz)*180/Math.PI),th=Math.atan2(nx,nz),right=Math.cos(th)*fx-Math.sin(th)*fz>0,bad=m.bad+((nx*-x+nz*-z)<0?1:0)
   if(!best||bad<best.bad)best={bad,x,z,deg:(deg+360)%360,sl:{...q,s:right?0:1}}}}
 return best
}
// ---- the stair on the design page: the choice stays on this device
const simKey='tfw.mystair';let sim=(()=>{try{return JSON.parse(localStorage.getItem(simKey))}catch(e){return null}})()
function simNow(){let list=stairProps().filter(underFits);if(!sim||!list.some(p=>p.id===sim.id))sim={id:list.find(p=>stairType(p)===1&&!stairOf(p).plan).id,on:1};sim.h=Math.max(220,Math.min(500,sim.h||270));return sim}
const simKeep=()=>{try{localStorage.setItem(simKey,JSON.stringify(sim))}catch(e){}}
const simStair=()=>{let s=simNow(),[w,d]=stairSize(s.id,s.h,s.pitch);return {...products[s.id],w,d,h:s.h,opt:slopeOf(o).s?1:0,qty:1}}
let simFit=null
// the stair as a group standing where it would be above the piece o
function simUnit(v){
 let s=simStair(),k=stairOf(s),dir=s.opt?-1:1,m=bestRun(v,k,stairParts(s).runs);simFit=m;if(!m)return null
 let g=stairUnit(s),r=m.r,th=Math.atan2(r.dz*dir,r.dx*dir),c=Math.cos(th),n=Math.sin(th),x=dir*(m.a-v.w/200),z=v.d/200-r.w/2
 g.rotation.y=th;g.position.set(x-(r.x*c+r.z*n),0,z-(-r.x*n+r.z*c));g.traverse(q=>{delete q.userData.product});g.updateMatrixWorld(true);return g
}
const simTell=()=>{let m=simFit;if(!m)return '';let cm=x=>Math.round(x*100);return m.ok?m.over>.02?'ตู้ยาวเลยช่วงบันไดนี้ '+cm(m.over)+' ซม.':'วางใต้บันไดนี้ได้ สูงได้ไม่เกิน '+cm(m.room)+' ซม.':'ตู้สูงกว่าใต้บันไดนี้ '+Math.max(1,cm(o.h/100-m.room))+' ซม. ลดความสูง หรือกด “ปรับเฟอร์ให้พอดี”'}
function simShow(on){simNow().on=on?1:0;simKeep();let b=$('simBtn');if(b)b.setAttribute('aria-pressed',!!sim.on);stage?.stair();settings()}
// ---- the controls
const slopeMost=(v,f)=>f==='tri'?Math.min(55,Math.floor(Math.atan((Math.min(280,origin().h*2.1)-3)/v.w)*180/Math.PI)):Math.min(50,Math.max(16,Math.floor(Math.atan((v.h-16)/(v.w*(f==='cut'?.6:1)))*180/Math.PI))),slopeLeast=(v,f)=>f==='tri'?Math.min(20,slopeMost(v,f)):10
function setSlope(part,quick){
 let q={...slopeOf(o),...part};if(part.f==='tri'&&!part.a)q.a=Math.max(20,Math.min(slopeMost(o,'tri'),35));if(q.f!=='box')q.a=Math.max(slopeLeast(o,q.f),Math.min(slopeMost(o,q.f),Math.round(q.a)))
 if(q.f!==slopeOf(o).f||q.s!==slopeOf(o).s){delete o.sw;delete o.pc;delete o.cp}
 if(q.f==='tri')o.h=Math.round(Math.tan(q.a*Math.PI/180)*o.w)+3
 o.sl={f:q.f,a:q.a,s:q.s?1:0};delete o.opt;if(!quick)return settings()
 drawDims();refreshPrices();track();slopeLabels()
}
function slopeLabels(){let r=$('sl-a'),n=slopeAngle(o);if(r){let f=slopeOf(o).f;r.min=slopeLeast(o,f);r.max=slopeMost(o,f);if(document.activeElement!==r)r.value=n;r.style.setProperty('--p',((n-r.min)/((r.max-r.min)||1)*100)+'%');$('sl-n').textContent=n+'°'}if($('simTell')){$('simTell').textContent=simTell();$('simTell').classList.toggle('bad',!!simFit&&(!simFit.ok||simFit.over>.02))}}
function fitToStair(){
 let s=simStair(),k=stairOf(s),p=pitchOf(s),runs=stairParts(s).runs,f=slopeOf(o).f,r=runs.find(r=>r.y<.3&&r.len>1.2)||[...runs].sort((a,b)=>b.len-a.len)[0],top=Math.floor((r.y+r.rise-underGap(k))*100),t=Math.tan(p*Math.PI/180),b=origin(),low=q=>Math.ceil(b[q]*.5)
 let next={d:Math.max(low('d'),Math.min(o.d,Math.round(r.w*100)))},w=o.w,h=o.h
 if(f==='tri'){w=Math.max(low('w'),Math.min(w,Math.floor((top-3)/t)));h=Math.round(w*t)+3}
 else{h=Math.max(low('h'),Math.min(h,top));if(f!=='box'){let need=Math.round(w*(f==='cut'?.6:1)*t)+20;if(need>h)h=Math.min(need,top);if(need>h)w=Math.max(low('w'),Math.floor((h-20)/t/(f==='cut'?.6:1)))}}
 Object.assign(o,next,{w,h,sl:{f,a:p,s:slopeOf(o).s?1:0}});delete o.opt;settings();notify('ปรับองศาเป็น '+p+'° ให้ตรงกับบันไดแล้ว')
}
function underCard(part){
 let q=slopeOf(o),n=slopeAngle(o),s=simNow(),st=simStair(),p=pitchOf(st)
 return part?'<fieldset class="pcard slopeCard"><legend>'+svg('M3 20V13L20 4v16z')+'รูปทรงใต้บันได'+tipDot('slope')+'</legend><div class="slopeForms" role="radiogroup" aria-label="รูปทรง">'+slopeForms.map(([k,name,d])=>'<button type="button" role="radio" id="sl-'+k+'" aria-checked="'+(q.f===k)+'" onclick="setSlope({f:\''+k+'\'})">'+svg(d)+'<span>'+name+'</span></button>').join('')+'</div>'+
 (q.f==='box'?'':'<label class="pitchRow"><span>องศา</span><input type="range" id="sl-a" min="'+slopeLeast(o,q.f)+'" max="'+slopeMost(o,q.f)+'" step="1" value="'+n+'" aria-label="องศาของเฟอร์นิเจอร์" oninput="setSlope({a:+this.value},1)"><output id="sl-n">'+n+'°</output></label>')+
 '<div class="slopeSide" role="radiogroup" aria-label="'+(q.f==='box'?'ทิศบันได':'ด้านสูง')+'">'+[[1,'M4 4v16h16z'],[0,'M20 4v16H4z']].map(([k,d])=>'<button type="button" role="radio" id="sl-s'+k+'" aria-checked="'+((q.s?1:0)===k)+'" onclick="setSlope({s:'+k+'})">'+svg(d)+(k?'สูงด้านซ้าย':'สูงด้านขวา')+'</button>').join('')+'</div></fieldset>':
 '<fieldset class="pcard simCard"><legend>'+svg('M3 20h5v-5h5v-5h5V5h3')+'จำลองบันไดบ้านคุณ'+tipDot('stair')+'</legend><label class="simOn"><span>แสดงบันไดในภาพ<small>เป็นภาพจำลอง ไม่รวมในราคา</small></span><input type="checkbox" role="switch" id="simOn" '+(s.on?'checked ':'')+'onchange="simShow(this.checked)"></label>'+
 (s.on?'<p class="stairHint">เลือกแบบที่ใกล้เคียงบันไดที่บ้าน</p><div class="stairTypes" role="tablist" aria-label="ประเภทบ้าน"></div><div class="stairKinds"></div>'+
 '<label class="pitchRow"><span>ความชัน</span><input type="range" id="sim-a" style="--p:'+(p-24)/26*100+'%" min="24" max="50" step="1" value="'+p+'" aria-label="ความชันบันได องศา" oninput="simSet({pitch:+this.value})"><output id="sim-n">'+p+'°</output></label>'+
 '<label class="pitchRow"><span>ความสูงชั้น</span><input type="range" id="sim-h" style="--p:'+(s.h-220)/280*100+'%" min="220" max="500" step="5" value="'+s.h+'" aria-label="ความสูงจากพื้นถึงชั้นบน" oninput="simSet({h:+this.value})"><output id="sim-hn">'+(s.h/100).toFixed(2)+' ม.</output></label>'+
 '<p class="simTell" id="simTell" role="status"></p><button type="button" class="pillBtn" id="simMatch" onclick="fitToStair()">'+svg('M4 20 20 4M4 20h16M20 4v16')+'ปรับเฟอร์ให้พอดีบันได</button>':'')+'</fieldset>'
}
function simSet(part){Object.assign(simNow(),part);simKeep();let st=simStair();if($('sim-n')){$('sim-n').textContent=pitchOf(st)+'°';$('sim-hn').textContent=(sim.h/100).toFixed(2)+' ม.'}stage?.stair();slopeLabels()}
function mountUnder(){
 let box=document.querySelector('.simCard');if(!box)return;let tabs=box.querySelector('.stairTypes'),grid=box.querySelector('.stairKinds');if(tabs){stairShelf(tabs,grid,simNow().id,underFits);grid.onclick=e=>{let b=e.target.closest('[data-stair]');if(!b)return;sim.id=+b.dataset.stair;delete sim.pitch;grid.querySelectorAll('[data-stair]').forEach(q=>q.setAttribute('aria-pressed',q===b));simSet({});let p=pitchOf(simStair());$('sim-a').value=p;$('sim-a').style.setProperty('--p',(p-24)/26*100+'%')};let q=grid.querySelector('[aria-pressed=true]');if(q)grid.scrollLeft=q.offsetLeft-grid.offsetLeft-12;let t=tabs.querySelector('[aria-selected=true]');if(t)tabs.scrollLeft=t.offsetLeft-tabs.offsetLeft-16}
 slopeLabels()
}
// a stair that stands in a room already: its angle and the way it turns
function stairCard(){
 if(!products[o.id].stairs)return '';let p=pitchOf(o)
 return '<fieldset class="pcard slopeCard"><legend>'+svg('M3 20h5v-5h5v-5h5V5h3')+'บันได</legend>'+(p?'<label class="pitchRow"><span>ความชัน</span><input type="range" id="st-a" style="--p:'+(p-24)/26*100+'%" min="24" max="50" step="1" value="'+p+'" aria-label="ความชันบันได องศา" oninput="[o.w,o.d]=stairSize(o.id,o.h,+this.value,o.w);$(\'st-n\').textContent=this.value+\'°\';drawDims();track();paint()"><output id="st-n">'+p+'°</output></label>':'')+
 '<div class="slopeSide" role="radiogroup" aria-label="ทิศทาง">'+[[0,'เลี้ยวซ้าย','M20 20V9H6M10 5 6 9l4 4'],[1,'เลี้ยวขวา','M4 20V9h14M14 5l4 4-4 4']].map(([k,n,d])=>'<button type="button" role="radio" id="st-s'+k+'" aria-checked="'+((o.opt||0)===k)+'" onclick="o.opt='+k+';settings()">'+svg(d)+n+'</button>').join('')+'</div></fieldset>'
}
